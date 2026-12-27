import React, { useEffect, useMemo, useState } from 'react';
import {
  Castle,
  Shield,
  Swords,
  Warehouse,
  Users,
  Coins,
  Wheat,
  Hammer,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Sparkles,
  Flag,
  Target,
  RefreshCw,
  ArrowLeftRight,
  ScrollText,
  TrendingUp,
  BarChart3,
  Landmark,
  Scroll,
  Crosshair,
  Award,
  MessageSquareWarning,
} from 'lucide-react';
import { HERO_TEMPLATES } from '../../data/gameData';
import { PROVINCE_DEFS } from '../../data/strategyExpansionData';
import {
  CastleDecreeId,
  CastleDefenseSimResult,
  CastleFacilityKey,
  CastleManagementState,
  CastleRoleId,
  CastleTrapId,
  CastleWarehouseStock,
  GameSaveState,
} from '../../types/game';
import {
  CASTLE_FACILITY_DEFS,
  CASTLE_FACILITY_ORDER,
  CASTLE_ROLE_DEFS,
  CASTLE_ROLE_ORDER,
  evaluateCastleFinance,
  evaluateCastleMatchup,
  evaluateCastleRoleEfficiency,
  getCastleFacilityUpgradeCost,
  getCastleMeta,
  normalizeCastleStates,
} from '../../systems/territory/castleManagementSystem';
import {
  CASTLE_DECREE_ORDER,
  CASTLE_DECREES,
  CASTLE_EVENTS,
  CASTLE_MILESTONES,
  CASTLE_TRAP_ORDER,
  CASTLE_TRAPS,
  getCastleLandmark,
  getLandmarkUpgradeCost,
  getTrapUpgradeCost,
} from '../../systems/territory/castleExpansionData';
import { getHeroDomesticStats } from '../../systems/rpg/heroGrowthSystem';
import { HeroPortrait } from '../HeroPortrait';
const LazyCitadelRegionalD2Chart = React.lazy(() =>
  import('./CitadelRegionalD2Chart').then((m) => ({ default: m.CitadelRegionalD2Chart }))
);

type CastleSubTab =
  | 'ROLES'
  | 'FACILITIES'
  | 'GARRISON'
  | 'POLITICS'
  | 'DEFENSE_OPS'
  | 'SIMULATION'
  | 'ANALYTICS';

const STAT_KO: Record<string, string> = {
  str: '무력',
  int: '지력',
  ldr: '통솔',
  pol: '정치',
  chr: '매력',
};

const RESOURCE_META: { key: keyof CastleWarehouseStock; label: string; step: number }[] = [
  { key: 'gold', label: '은화', step: 200 },
  { key: 'food', label: '군량', step: 150 },
  { key: 'wood', label: '목재', step: 15 },
  { key: 'iron', label: '철광', step: 10 },
  { key: 'stone', label: '석재', step: 10 },
];

export interface CitadelCastlePanelProps {
  save: GameSaveState;
  initialProvinceId?: string | null;
  onAssignRole: (provinceId: string, roleId: CastleRoleId, heroId: string | null) => string;
  onAutoAssignRoles: (provinceId: string) => string;
  onUpgradeFacility: (provinceId: string, facilityKey: CastleFacilityKey) => string;
  onRecruitTroops: (provinceId: string, amount: number) => string;
  onTrainTroops: (provinceId: string, mode: 'DRILL' | 'FEAST') => string;
  onRepairWall: (provinceId: string) => string;
  onTransferSupply: (
    provinceId: string,
    resource: keyof CastleWarehouseStock,
    direction: 'TO_CASTLE' | 'TO_CITADEL',
    amount: number
  ) => string;
  onPerformDuty: (provinceId: string) => string;
  onRunDefenseSim: (provinceId: string) => { message: string; result?: CastleDefenseSimResult };
  onToggleAutoDefend: (provinceId: string) => string;
  onScoutThreat: (provinceId: string) => string;
  onTransferTroops?: (fromProvinceId: string, toProvinceId: string, amount: number) => string;
  onReinforceFromCitadel?: (provinceId: string, amount: number) => string;
  onAutoAssignAllRoles?: () => string;
  onPerformAllDuty?: () => string;
  onRunAllDefenseSim?: () => string;
  onRepairAllWalls?: () => string;
  onUpgradeLandmark?: (provinceId: string) => string;
  onEnactDecree?: (provinceId: string, decreeId: CastleDecreeId) => string;
  onUpgradeTrap?: (provinceId: string, trapId: CastleTrapId) => string;
  onRollEvent?: (provinceId: string) => string;
  onResolveEvent?: (provinceId: string, option: 'A' | 'B') => string;
  onClaimMilestone?: (milestoneId: string) => string;
  onOpenUnification?: () => void;
}

export const CitadelCastlePanel: React.FC<CitadelCastlePanelProps> = React.memo(({
  save,
  initialProvinceId,
  onAssignRole,
  onAutoAssignRoles,
  onUpgradeFacility,
  onRecruitTroops,
  onTrainTroops,
  onRepairWall,
  onTransferSupply,
  onPerformDuty,
  onRunDefenseSim,
  onToggleAutoDefend,
  onScoutThreat,
  onTransferTroops,
  onReinforceFromCitadel,
  onAutoAssignAllRoles,
  onPerformAllDuty,
  onRunAllDefenseSim,
  onRepairAllWalls,
  onUpgradeLandmark,
  onEnactDecree,
  onUpgradeTrap,
  onRollEvent,
  onResolveEvent,
  onClaimMilestone,
  onOpenUnification,
}) => {
  const conqueredIds = save.conqueredProvinceIds ?? [];
  const castleStates = useMemo(
    () => normalizeCastleStates(conqueredIds, save.castleStates, save.day),
    [conqueredIds, save.castleStates, save.day]
  );

  const [selectedProvId, setSelectedProvId] = useState<string>(() => {
    if (initialProvinceId && conqueredIds.includes(initialProvinceId)) return initialProvinceId;
    return conqueredIds[0] ?? PROVINCE_DEFS[0].id;
  });
  const [subTab, setSubTab] = useState<CastleSubTab>('ROLES');
  const [feedback, setFeedback] = useState<{ text: string; tone: 'GOOD' | 'WARN' } | null>(null);
  const [latestSim, setLatestSim] = useState<CastleDefenseSimResult | null>(null);
  const [transferTargetId, setTransferTargetId] = useState<string>('');

  useEffect(() => {
    if (initialProvinceId && conqueredIds.includes(initialProvinceId)) {
      setSelectedProvId(initialProvinceId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProvinceId]);

  useEffect(() => {
    if (conqueredIds.length > 0 && !conqueredIds.includes(selectedProvId)) {
      setSelectedProvId(conqueredIds[0]);
    }
  }, [conqueredIds, selectedProvId]);

  const heroList = useMemo(() => Object.values(save.roster), [save.roster]);
  const isConquered = conqueredIds.includes(selectedProvId);
  const selectedCastle: CastleManagementState | undefined = isConquered
    ? castleStates[selectedProvId]
    : undefined;
  const selectedProv = PROVINCE_DEFS.find((p) => p.id === selectedProvId);

  // Single-pass memoization for all conquered castles (eliminates redundant calls in cards & summary)
  const castleMatchupMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof evaluateCastleMatchup> | null> = {};
    for (const pid of conqueredIds) {
      const c = castleStates[pid];
      const p = PROVINCE_DEFS.find((d) => d.id === pid);
      if (c && c.activeThreat) {
        map[pid] = evaluateCastleMatchup(c, p, save.roster, c.activeThreat);
      } else {
        map[pid] = null;
      }
    }
    return map;
  }, [conqueredIds, castleStates, save.roster]);

  const evalData = isConquered ? castleMatchupMap[selectedProvId] ?? null : null;

  const finance =
    evalData?.finance ??
    (selectedCastle ? evaluateCastleFinance(selectedCastle, selectedProv, save.roster) : null);

  const totalSummary = useMemo(() => {
    let totalGarrison = 0;
    let totalNetGold = 0;
    let totalDefPower = 0;
    let totalRoles = 0;
    let pendingEvents = 0;
    for (const pid of conqueredIds) {
      const c = castleStates[pid];
      if (!c) continue;
      const p = PROVINCE_DEFS.find((d) => d.id === pid);
      const f = castleMatchupMap[pid]?.finance ?? evaluateCastleFinance(c, p, save.roster);
      totalGarrison += c.garrisonTroops;
      totalNetGold += f.netGold;
      totalDefPower += f.totalCombatPower;
      totalRoles += CASTLE_ROLE_ORDER.filter((r) => Boolean(c.roles[r])).length;
      if (c.pendingEvent) pendingEvents += 1;
    }
    return { totalGarrison, totalNetGold, totalDefPower, totalRoles, pendingEvents };
  }, [conqueredIds, castleStates, castleMatchupMap, save.roster]);

  const milestoneStatuses = useMemo(() => {
    const claimedSet = new Set(save.claimedCastleMilestoneIds ?? []);
    return CASTLE_MILESTONES.map((def) => {
      const res = def.check(save, castleStates);
      const claimed = claimedSet.has(def.id);
      return { def, ...res, claimed, claimable: res.done && !claimed };
    });
  }, [save, castleStates]);

  const claimableMilestoneCount = useMemo(
    () => milestoneStatuses.filter((m) => m.claimable).length,
    [milestoneStatuses]
  );

  const assignedElsewhereMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of Object.values(castleStates)) {
      for (const r of CASTLE_ROLE_ORDER) {
        const hid = c.roles[r];
        if (hid) {
          map[hid] = `${c.castleName}·${CASTLE_ROLE_DEFS[r].hanja}`;
        }
      }
    }
    return map;
  }, [castleStates]);

  const showMsg = (text: string, tone: 'GOOD' | 'WARN' = 'GOOD') => {
    setFeedback({ text, tone });
  };

  const displaySim = latestSim && latestSim.provinceId === selectedProvId
    ? latestSim
    : selectedCastle?.lastBattleResult ?? null;

  return (
    <div data-testid="citadel-castle-panel" className="space-y-3 text-[#F4E6CE]">
      {/* Header Banner */}
      <div className="rounded-xl bg-gradient-to-r from-[#241A12] via-[#312316] to-[#1A130D] border-2 border-[#8D6C3E] p-3.5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <div className="flex items-center gap-2">
              <Castle className="w-5 h-5 text-[#F5CF6E]" />
              <h2 className="text-base sm:text-lg font-extrabold text-[#FFE9BE] font-display">
                군현 성채 도독부 · 장악 성 직접 관리
              </h2>
              <span className="px-2 py-0.5 rounded bg-[#182C21] border border-[#5ED098]/70 text-[10.5px] font-mono-num font-bold text-[#B7F7D6]">
                장악 {conqueredIds.length}/12성
              </span>
            </div>
            <p className="text-xs text-[#CBB89C] mt-0.5">
              천하통일에서 장악한 성마다 태수·참모·도독·창고관·순찰관·공조를 배속해 장수를 육성하고, 성벽·타워·포대·창고·병력·운영비와 자동 방어전 시뮬레이션을 직접 총괄합니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {conqueredIds.length > 0 && onAutoAssignAllRoles && (
              <button
                type="button"
                data-testid="castle-batch-auto-assign"
                onClick={() => showMsg(onAutoAssignAllRoles())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2A3B2F] hover:bg-[#354C3C] border border-[#5ED098]/80 text-[11px] font-bold text-[#C8FCE0] cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3 h-3" />
                <span>전 성 배속</span>
              </button>
            )}
            {conqueredIds.length > 0 && onPerformAllDuty && (
              <button
                type="button"
                data-testid="castle-batch-duty"
                onClick={() => showMsg(onPerformAllDuty())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#4A3418] hover:bg-[#5E421F] border border-[#E7B963] text-[11px] font-bold text-[#FFF0CE] cursor-pointer whitespace-nowrap"
              >
                <span>전 성 성무</span>
              </button>
            )}
            {conqueredIds.length > 0 && onRepairAllWalls && (
              <button
                type="button"
                data-testid="castle-batch-repair"
                onClick={() => showMsg(onRepairAllWalls())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#233245] hover:bg-[#2F445E] border border-[#6BB2F0]/80 text-[11px] font-bold text-[#CBE6FF] cursor-pointer whitespace-nowrap"
              >
                <Hammer className="w-3 h-3" />
                <span>전 성 보수</span>
              </button>
            )}
            {conqueredIds.length > 0 && onRunAllDefenseSim && (
              <button
                type="button"
                data-testid="castle-batch-sim"
                onClick={() => showMsg(onRunAllDefenseSim())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#5A2418] hover:bg-[#732F20] border border-[#E07A5F] text-[11px] font-bold text-[#FFE0D6] cursor-pointer whitespace-nowrap"
              >
                <Swords className="w-3 h-3" />
                <span>전 성 방어시뮬</span>
              </button>
            )}
            {onOpenUnification && (
              <button
                type="button"
                data-testid="castle-panel-open-unification"
                onClick={onOpenUnification}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#162C21] hover:bg-[#1E3B2D] border border-[#5ED098]/80 text-[11px] font-bold text-[#B7F7D6] cursor-pointer whitespace-nowrap"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>12주 천하통일</span>
              </button>
            )}
          </div>
        </div>

        {/* Empire-wide Summary Strip */}
        <div className="mt-2.5 pt-2.5 border-t border-[#D4A853]/20 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono-num">
          <span>
            총 주둔병 <strong className="text-[#FFE08A]">{totalSummary.totalGarrison.toLocaleString()}명</strong>
          </span>
          <span>
            배속 관원 <strong className="text-[#A5D8FF]">{totalSummary.totalRoles}명</strong>
          </span>
          <span>
            총 성채 전력 <strong className="text-[#F5CF6E]">{totalSummary.totalDefPower.toLocaleString()}</strong>
          </span>
          <span>
            전 성 일일 순수지{' '}
            <strong className={totalSummary.totalNetGold >= 0 ? 'text-[#75E29C]' : 'text-[#FCA5A5]'}>
              {totalSummary.totalNetGold >= 0 ? `+${totalSummary.totalNetGold}` : totalSummary.totalNetGold}은
            </strong>
          </span>
          <span className="text-[#DFCAA2]">
            치소 보유: 은 {save.gold.toLocaleString()} · 량 {(save.food ?? 0).toLocaleString()} · 목 {save.wood} · 철 {save.iron} · 석 {save.stone}
          </span>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2 ${
            feedback.tone === 'WARN'
              ? 'bg-[#361B17] border-[#E06C58] text-[#FFD8D0]'
              : 'bg-[#1D2B22] border-[#5ED098] text-[#C8FCE0]'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] opacity-80 hover:opacity-100 cursor-pointer shrink-0"
          >
            닫기
          </button>
        </div>
      )}

      {/* 12 Province / Castle Selector Strip */}
      <div className="rounded-xl bg-[#18120C] border border-[#5D462B] p-2.5 space-y-2">
        <div className="text-[11px] font-bold text-[#DFCAA2] flex items-center justify-between">
          <span>관할 성 목록 (장악한 성만 직접 관리 가능 · 미장악 성은 천하통일 정벌 필요)</span>
          <span className="font-mono-num text-[#B7A07D]">{conqueredIds.length}/12 장악</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-1.5">
          {PROVINCE_DEFS.map((prov) => {
            const meta = getCastleMeta(prov.id);
            const conquered = conqueredIds.includes(prov.id);
            const c = conquered ? castleStates[prov.id] : undefined;
            const active = selectedProvId === prov.id;
            const match = conquered ? castleMatchupMap[prov.id] ?? null : null;
            return (
              <button
                key={prov.id}
                type="button"
                data-testid={`castle-select-${prov.id}`}
                onClick={() => setSelectedProvId(prov.id)}
                className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                  active
                    ? conquered
                      ? 'bg-[#3A2B1A] border-[#F5CF6E] ring-1 ring-[#F5CF6E]/50'
                      : 'bg-[#22262E] border-[#8E96A4]'
                    : conquered
                    ? 'bg-[#211811] border-[#6B5030] hover:border-[#D4A853]'
                    : 'bg-[#141518] border-[#2C3038] opacity-70 hover:opacity-95'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-xs font-extrabold truncate ${conquered ? 'text-[#FFE9BE]' : 'text-[#9AA3B2]'}`}>
                    {meta.castleName}
                  </span>
                  {conquered ? (
                    <span className="text-[9.5px] font-mono-num text-[#7AE0AC] shrink-0">
                      승률 {match?.winRatePct ?? 0}%
                    </span>
                  ) : (
                    <Lock className="w-3 h-3 text-[#6B7280] shrink-0" />
                  )}
                </div>
                <div className="text-[10px] text-[#B7A07D] truncate">
                  {prov.name} · {conquered ? `병 ${c?.garrisonTroops ?? 0}` : '미장악'}
                </div>
                {conquered && match && (
                  <div className="mt-1 flex items-center justify-between text-[9.5px] font-mono-num">
                    <span className={match.finance.netGold >= 0 ? 'text-[#7AE0AC]' : 'text-[#FCA5A5]'}>
                      {match.finance.netGold >= 0 ? `+${match.finance.netGold}` : match.finance.netGold}은/일
                    </span>
                    <span className="text-[#F5B041]">벽 {c?.wallIntegrity ?? 100}%</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty / Locked State */}
      {!isConquered || !selectedCastle || !finance ? (
        <div className="rounded-xl border-2 border-dashed border-[#5D462B] bg-[#18130E] p-8 text-center space-y-3">
          <Lock className="w-8 h-8 text-[#D4A853] mx-auto" />
          <div className="text-base font-extrabold text-[#FFE9BE]">
            {getCastleMeta(selectedProvId).castleName} ({selectedProv?.name ?? selectedProvId}) — 미장악 성
          </div>
          <p className="text-xs text-[#C4B297] max-w-md mx-auto">
            {conqueredIds.length === 0
              ? '아직 천하통일에서 장악한 성이 없습니다. 먼저 12주 천하통일 출정으로 첫 번째 주(성)를 평정하면 태수·참모·도독 배속, 타워/포대/창고 증축, 자동 방어 시뮬레이션이 열립니다.'
              : '미장악 성은 관리할 수 없습니다. 12주 천하통일에서 해당 주를 평정하면 직접 관리할 수 있습니다.'}
          </p>
          {onOpenUnification && (
            <button
              type="button"
              onClick={onOpenUnification}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-b from-[#2E7D5B] to-[#1E543D] border border-[#7CE2AC] text-xs font-extrabold text-white cursor-pointer"
            >
              <Flag className="w-4 h-4" />
              <span>12주 천하통일 정벌하러 가기 →</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Selected Castle KPI Bar */}
          <div className="rounded-xl bg-[#1E160F] border border-[#7A5C36] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-[#FFE9BE] font-display">
                    {selectedCastle.castleName}
                  </span>
                  <span className="text-xs text-[#CBB89C]">
                    ({selectedProv?.name} · {getCastleMeta(selectedProvId).specialtyNote})
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#2A1E13] border border-[#8E6D3B] text-[10.5px] font-mono-num text-[#FFE29E]">
                    수비 {selectedCastle.totalDefensesWon}승 {selectedCastle.totalDefensesLost}패
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="castle-toggle-autodefend"
                  onClick={() => showMsg(onToggleAutoDefend(selectedProvId))}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    selectedCastle.autoDefend
                      ? 'bg-[#183324] border-[#5ED098] text-[#B7F7D6]'
                      : 'bg-[#261D15] border-[#6B5030] text-[#CBB89C]'
                  }`}
                >
                  자동 수비 {selectedCastle.autoDefend ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  data-testid="castle-duty-btn"
                  disabled={selectedCastle.dutyUsedToday}
                  onClick={() => showMsg(onPerformDuty(selectedProvId))}
                  className="px-2.5 py-1 rounded-lg bg-gradient-to-b from-[#6B4A22] to-[#422D12] hover:brightness-110 disabled:opacity-45 border border-[#E7B963] text-[11px] font-extrabold text-[#FFF0CE] cursor-pointer"
                >
                  {selectedCastle.dutyUsedToday ? '금일 성무 완료' : '성무 집무 · 장수 육성'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-[11px] font-mono-num">
              <div className="p-2 rounded-lg bg-[#140E09] border border-[#453425]">
                <div className="text-[#B7A07D]">성 총 방어력</div>
                <div className="text-sm font-black text-[#A5D8FF]">{finance.totalDefensePower.toLocaleString()}</div>
              </div>
              <div className="p-2 rounded-lg bg-[#140E09] border border-[#453425]">
                <div className="text-[#B7A07D]">타워·공격 화력</div>
                <div className="text-sm font-black text-[#FFB89E]">{finance.totalAttackPower.toLocaleString()}</div>
              </div>
              <div className="p-2 rounded-lg bg-[#140E09] border border-[#453425]">
                <div className="text-[#B7A07D]">주둔 병력</div>
                <div className="text-sm font-black text-[#FFE08A]">
                  {selectedCastle.garrisonTroops.toLocaleString()}/{finance.maxGarrison.toLocaleString()}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-[#140E09] border border-[#453425]">
                <div className="text-[#B7A07D]">성벽 내구 / 훈련</div>
                <div className="text-sm font-black text-[#9CF2C1]">
                  {selectedCastle.wallIntegrity}% / {selectedCastle.trainingLevel}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-[#140E09] border border-[#453425]">
                <div className="text-[#B7A07D]">일일 수지 (세수-운영)</div>
                <div className={`text-sm font-black ${finance.netGold >= 0 ? 'text-[#75E29C]' : 'text-[#FCA5A5]'}`}>
                  {finance.netGold >= 0 ? `+${finance.netGold}` : finance.netGold}은
                </div>
              </div>
              <div className="p-2 rounded-lg bg-[#140E09] border border-[#453425]">
                <div className="text-[#B7A07D]">예상 방어 승률</div>
                <div
                  className={`text-sm font-black ${
                    (evalData?.winRatePct ?? 0) >= 62
                      ? 'text-[#75E29C]'
                      : (evalData?.winRatePct ?? 0) >= 44
                      ? 'text-[#F5CF6E]'
                      : 'text-[#FCA5A5]'
                  }`}
                >
                  {evalData?.winRatePct ?? 0}% ({evalData?.verdictLabel ?? '-'})
                </div>
              </div>
            </div>
          </div>

          {/* 7 Sub-tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#16100B] border border-[#5D462B]">
            {(
              [
                { id: 'ROLES', label: '관직 · 장수육성', icon: <Users className="w-3.5 h-3.5" /> },
                { id: 'FACILITIES', label: '12대 시설 · 창고 · 운영비', icon: <Warehouse className="w-3.5 h-3.5" /> },
                { id: 'GARRISON', label: '주둔 병력 · 증원 · 이동', icon: <Shield className="w-3.5 h-3.5" /> },
                {
                  id: 'POLITICS',
                  label: `명소 · 칙령 · 민원${selectedCastle.pendingEvent ? ' !' : ''}`,
                  icon: <Landmark className="w-3.5 h-3.5" />,
                },
                {
                  id: 'DEFENSE_OPS',
                  label: `함정 · 위업${claimableMilestoneCount > 0 ? ` (${claimableMilestoneCount})` : ''}`,
                  icon: <Crosshair className="w-3.5 h-3.5" />,
                },
                { id: 'SIMULATION', label: '방어전 시뮬레이션', icon: <Swords className="w-3.5 h-3.5" /> },
                { id: 'ANALYTICS', label: '영토 D2 분석 차트', icon: <BarChart3 className="w-3.5 h-3.5" /> },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                data-testid={`castle-subtab-${t.id.toLowerCase()}`}
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                  subTab === t.id
                    ? 'bg-gradient-to-b from-[#593F22] to-[#342312] border border-[#E7BC66] text-[#FFF3D4]'
                    : 'text-[#CBB89C] hover:text-[#FFF0CE] border border-transparent'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* TAB 1: 삼국지 관직 배속 · 장수 역할 육성 */}
          {subTab === 'ROLES' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="text-xs text-[#DFCAA2]">
                  배속된 장수는 <strong className="text-[#FFE08A]">하루 결산 · 성무 집무 · 방어전 시뮬</strong>을 통해 출정 없이도 레벨·경험치·관직 스탯이 꾸준히 성장합니다.
                </div>
                <button
                  type="button"
                  data-testid="castle-auto-assign-roles"
                  onClick={() => showMsg(onAutoAssignRoles(selectedProvId))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2A3B2F] hover:bg-[#354C3C] border border-[#5ED098] text-xs font-bold text-[#C8FCE0] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>최적 장수 자동 배속</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {CASTLE_ROLE_ORDER.map((roleId) => {
                  const def = CASTLE_ROLE_DEFS[roleId];
                  const heroId = selectedCastle.roles[roleId];
                  const hero = heroId ? save.roster[heroId] : undefined;
                  const tpl = hero ? HERO_TEMPLATES[hero.id] : undefined;
                  const eff = evaluateCastleRoleEfficiency(roleId, hero);
                  return (
                    <div
                      key={roleId}
                      data-testid={`castle-role-card-${roleId}`}
                      className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-extrabold text-[#FFE5A8]">
                            {def.title} <span className="text-[#B7A07D] font-serif">({def.hanja})</span>
                          </div>
                          <div className="text-[10.5px] text-[#C8B290] mt-0.5">{def.effectSummary}</div>
                        </div>
                        <span className="text-[10.5px] font-mono-num text-[#FCA5A5] shrink-0">
                          봉록 -{def.dailySalary}은
                        </span>
                      </div>

                      {hero && tpl ? (
                        <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#241A12] border border-[#5D462B]">
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={hero.promotionTier}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1 text-[11px]">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-extrabold text-[#FFF0CE] truncate">
                                {tpl.name} <span className="text-[#F5CF6E] font-mono-num">Lv.{hero.level}</span>
                              </span>
                              <span className="font-mono-num font-bold text-[#75E29C]">효율 {eff.pct}%</span>
                            </div>
                            <div className="text-[10px] font-mono-num text-[#DFCAA2]">
                              {STAT_KO[def.primaryStat]} {eff.primaryVal} · {STAT_KO[def.secondaryStat]} {eff.secondaryVal} · 직무Lv.{hero.domesticProfile?.jobLevel ?? 1}
                            </div>
                            <div className="text-[10px] text-[#9CF2C1] flex items-center gap-1 mt-0.5">
                              <TrendingUp className="w-3 h-3" />
                              <span>성장: {def.growthLabel}</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-2 rounded-lg bg-[#120D08] border border-dashed border-[#453425] text-[11px] text-[#9E8B74] text-center">
                          미배속 · {STAT_KO[def.primaryStat]}/{STAT_KO[def.secondaryStat]} 우수 장수 권장
                        </div>
                      )}

                      <select
                        data-testid={`castle-role-select-${roleId}`}
                        value={heroId ?? ''}
                        onChange={(e) =>
                          showMsg(onAssignRole(selectedProvId, roleId, e.target.value || null))
                        }
                        className="w-full px-2 py-1.5 rounded-lg bg-[#120D08] border border-[#5D462B] text-xs text-[#FAF0DC]"
                      >
                        <option value="">-- 관직 해제 --</option>
                        {heroList.map((h) => {
                          const t = HERO_TEMPLATES[h.id];
                          const ds = getHeroDomesticStats(h);
                          const elsewhere = assignedElsewhereMap[h.id];
                          const isCurrent = heroId === h.id;
                          return (
                            <option key={h.id} value={h.id}>
                              {t?.name ?? h.id} (Lv.{h.level} · {STAT_KO[def.primaryStat]} {ds[def.primaryStat]} / {STAT_KO[def.secondaryStat]} {ds[def.secondaryStat]})
                              {!isCurrent && elsewhere ? ` [${elsewhere} 배치중]` : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: 성벽 · 타워 · 포대 · 병영 · 창고 · 시장 · 운영비 */}
          {subTab === 'FACILITIES' && (
            <div className="space-y-3">
              {/* 시설 증축 카드 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {CASTLE_FACILITY_ORDER.map((key) => {
                  const def = CASTLE_FACILITY_DEFS[key];
                  const lv = selectedCastle.facilities[key] ?? 0;
                  const maxed = lv >= def.maxLv;
                  const cost = getCastleFacilityUpgradeCost(key, lv, finance.engineerDiscountPct);
                  const canAfford =
                    !maxed &&
                    save.gold >= cost.gold &&
                    save.wood >= cost.wood &&
                    save.iron >= cost.iron &&
                    save.stone >= cost.stone;
                  return (
                    <div
                      key={key}
                      data-testid={`castle-facility-${key}`}
                      className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#FFE5A8]">
                            {def.name} <span className="text-[#B7A07D] font-serif">({def.hanja})</span>
                          </span>
                          <span className="font-mono-num text-xs font-bold text-[#9CF2C1]">
                            Lv.{lv}/{def.maxLv}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#C8B290]">{def.effectText}</p>
                        <div className="text-[10px] font-mono-num text-[#FCA5A5]">
                          유지비: {lv * def.dailyUpkeepGold}은/일
                        </div>
                      </div>
                      <div className="space-y-1.5 pt-2 border-t border-[#3E2E20]">
                        {!maxed && (
                          <div className="text-[10px] font-mono-num text-[#DFCAA2]">
                            은 {cost.gold} · 목 {cost.wood} · 철 {cost.iron} · 석 {cost.stone}
                            {finance.engineerDiscountPct > 0 && (
                              <span className="text-[#75E29C]"> (-{finance.engineerDiscountPct}%)</span>
                            )}
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => showMsg(onUpgradeFacility(selectedProvId, key), canAfford ? 'GOOD' : 'WARN')}
                          className="w-full py-1.5 rounded-lg bg-gradient-to-b from-[#6B4A22] to-[#422D12] hover:brightness-110 disabled:opacity-45 border border-[#D4A853] text-xs font-bold text-[#FFF0CE] cursor-pointer"
                        >
                          {maxed ? '최대 단계 완료' : lv === 0 ? '신규 건설' : `Lv.${lv + 1} 증축`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 성벽 수리 + 운영비 상세 명세표 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#FFE5A8] flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-[#F5CF6E]" />
                      <span>일일 운영비 · 세수 정산표</span>
                    </span>
                    <button
                      type="button"
                      disabled={selectedCastle.wallIntegrity >= 100}
                      onClick={() => showMsg(onRepairWall(selectedProvId))}
                      className="px-2.5 py-1 rounded bg-[#233245] hover:bg-[#2F445E] disabled:opacity-45 border border-[#6BB2F0] text-[10.5px] font-bold text-[#CBE6FF] cursor-pointer"
                    >
                      성벽 보수 ({selectedCastle.wallIntegrity}%)
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono-num">
                    <div className="p-2 rounded bg-[#142018] border border-[#3E6B4F]">
                      <div className="text-[#9CF2C1]">세수 수입</div>
                      <div className="font-bold text-[#E6FFF0]">+{finance.taxGold}은 / +{finance.foodYield}량</div>
                    </div>
                    <div className="p-2 rounded bg-[#291815] border border-[#7A3F36]">
                      <div className="text-[#FFB89E]">총 운영비 (참모 -{finance.strategistUpkeepDiscountPct}%)</div>
                      <div className="font-bold text-[#FFDAD4]">-{finance.totalUpkeepGold}은 / -{finance.troopFoodNeed}량</div>
                    </div>
                    <div className="col-span-2 px-2 py-1.5 rounded bg-[#120D08] border border-[#3E2E20] text-[10.5px] text-[#DFCAA2]">
                      세부: 병력 급료 {finance.troopWageGold}은 · 시설 유지 {finance.facilityUpkeepGold}은 · 관직 봉록 {finance.officerSalaryGold}은
                    </div>
                    <div className="col-span-2 flex items-center justify-between px-2 py-1.5 rounded bg-[#140E09] border border-[#5D462B]">
                      <span>순수지 (성 창고 우선 정산)</span>
                      <span className={finance.netGold >= 0 ? 'font-bold text-[#75E29C]' : 'font-bold text-[#FCA5A5]'}>
                        {finance.netGold >= 0 ? `+${finance.netGold}` : finance.netGold}은 / {finance.netFood >= 0 ? `+${finance.netFood}` : finance.netFood}량
                      </span>
                    </div>
                  </div>
                </div>

                {/* 성 창고 입출고 */}
                <div className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#A5D8FF]">
                    <span className="flex items-center gap-1.5">
                      <ArrowLeftRight className="w-4 h-4" />
                      <span>성채 창고 · 본성 자원 입출고</span>
                    </span>
                    <span className="text-[10.5px] font-mono-num text-[#9CF2C1]">
                      약탈 보호 {finance.lootProtectionPct}%
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {RESOURCE_META.map((r) => {
                      const stored = selectedCastle.warehouse[r.key];
                      const cap = finance.warehouseCaps[r.key];
                      return (
                        <div
                          key={r.key}
                          className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#120D08] border border-[#3E2E20] text-[11px]"
                        >
                          <div className="min-w-0">
                            <span className="font-bold text-[#FFE9BE]">{r.label}</span>{' '}
                            <span className="font-mono-num text-[#DFCAA2]">
                              {stored.toLocaleString()}/{cap.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => showMsg(onTransferSupply(selectedProvId, r.key, 'TO_CASTLE', r.step))}
                              className="px-2 py-0.5 rounded bg-[#1A3324] hover:bg-[#234732] border border-[#5ED098]/70 text-[10px] font-bold text-[#B7F7D6] cursor-pointer"
                            >
                              +{r.step} 보급
                            </button>
                            <button
                              type="button"
                              onClick={() => showMsg(onTransferSupply(selectedProvId, r.key, 'TO_CITADEL', r.step))}
                              className="px-2 py-0.5 rounded bg-[#2B2014] hover:bg-[#3C2D1C] border border-[#9E7B48] text-[10px] font-bold text-[#FFE5A8] cursor-pointer"
                            >
                              -{r.step} 회수
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: 주둔 병력 · 징병 · 훈련 */}
          {subTab === 'GARRISON' && (
            <div className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-[#120D08] border border-[#453425] space-y-1.5">
                  <div className="text-xs text-[#B7A07D]">주둔 병력</div>
                  <div className="text-lg font-black font-mono-num text-[#FFE08A]">
                    {selectedCastle.garrisonTroops.toLocaleString()} / {finance.maxGarrison.toLocaleString()}명
                  </div>
                  <div className="h-2 rounded bg-[#221A12] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#D4A853] to-[#7CE2AC]"
                      style={{
                        width: `${Math.min(100, Math.round((selectedCastle.garrisonTroops / Math.max(1, finance.maxGarrison)) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#120D08] border border-[#453425] space-y-1.5">
                  <div className="text-xs text-[#B7A07D]">병사 훈련도</div>
                  <div className="text-lg font-black font-mono-num text-[#A5D8FF]">{selectedCastle.trainingLevel}/100</div>
                  <div className="h-2 rounded bg-[#221A12] overflow-hidden">
                    <div className="h-full bg-[#4F94D4]" style={{ width: `${selectedCastle.trainingLevel}%` }} />
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#120D08] border border-[#453425] space-y-1.5">
                  <div className="text-xs text-[#B7A07D]">주둔군 사기</div>
                  <div className="text-lg font-black font-mono-num text-[#75E29C]">{selectedCastle.morale}/100</div>
                  <div className="h-2 rounded bg-[#221A12] overflow-hidden">
                    <div className="h-full bg-[#4CA97E]" style={{ width: `${selectedCastle.morale}%` }} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#221911] border border-[#5D462B] space-y-2">
                  <div className="text-xs font-extrabold text-[#FFE5A8] flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-[#F5CF6E]" />
                    <span>주둔병 직접 징병 (독우 배속 시 비용 절감)</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[100, 300, 500].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        data-testid={`castle-recruit-${amt}`}
                        onClick={() => showMsg(onRecruitTroops(selectedProvId, amt))}
                        className="py-2 rounded-lg bg-gradient-to-b from-[#6B4A22] to-[#422D12] hover:brightness-110 border border-[#D4A853] text-xs font-extrabold text-[#FFF0CE] cursor-pointer"
                      >
                        +{amt}명 징병
                      </button>
                    ))}
                  </div>
                  <div className="text-[10.5px] text-[#C8B290]">
                    100명당 약 은화 72 · 군량 45 (현재 치소 은화 {save.gold.toLocaleString()} · 군량 {(save.food ?? 0).toLocaleString()})
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#221911] border border-[#5D462B] space-y-2">
                  <div className="text-xs font-extrabold text-[#A5D8FF] flex items-center gap-1.5">
                    <Hammer className="w-4 h-4 text-[#7CC3F7]" />
                    <span>정예 훈련 (도독 EXP↑) · 사기 진작 연회</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="castle-train-drill"
                      onClick={() => showMsg(onTrainTroops(selectedProvId, 'DRILL'))}
                      className="py-2 rounded-lg bg-[#1A2D42] hover:bg-[#233E5C] border border-[#5B8FD6] text-xs font-extrabold text-[#CFE6FF] cursor-pointer"
                    >
                      정예 훈련 (은90·량55)
                    </button>
                    <button
                      type="button"
                      data-testid="castle-train-feast"
                      onClick={() => showMsg(onTrainTroops(selectedProvId, 'FEAST'))}
                      className="py-2 rounded-lg bg-[#183324] hover:bg-[#214732] border border-[#5ED098] text-xs font-extrabold text-[#C8FCE0] cursor-pointer"
                    >
                      사기 연회 (은60·량110)
                    </button>
                  </div>
                  <div className="text-[10.5px] text-[#C8B290]">
                    군량 보급 상태: {finance.hasFoodSupply ? '충분 (전투력 100%)' : '부족 경고 (전투력 -28%)'}
                  </div>
                </div>
              </div>

              {/* 본성 병력 증원 & 성채 간 병력 이동 */}
              {(onReinforceFromCitadel || (onTransferTroops && conqueredIds.length >= 2)) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {onReinforceFromCitadel && (
                    <div className="p-3 rounded-xl bg-[#18221D] border border-[#4D855E] space-y-2">
                      <div className="flex items-center justify-between text-xs font-extrabold text-[#B7F7D6]">
                        <span>본성 현역군 → {selectedCastle.castleName} 증원</span>
                        <span className="font-mono-num text-[10.5px] text-[#FFE08A]">
                          가용 {(save.nationalMilitary?.activeTroops ?? 0).toLocaleString()}명
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[100, 300, 500].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            data-testid={`castle-reinforce-${amt}`}
                            onClick={() => showMsg(onReinforceFromCitadel(selectedProvId, amt))}
                            className="py-1.5 rounded-lg bg-[#1F4A35] hover:bg-[#286145] border border-[#5ED098]/80 text-xs font-bold text-[#E2FFF0] cursor-pointer"
                          >
                            +{amt}명 증원
                          </button>
                        ))}
                      </div>
                      <div className="text-[10.5px] text-[#C4DEC9]">
                        은화 없이 수송 군량(100명당 10)만으로 본성 병력을 성채에 즉시 증원합니다.
                      </div>
                    </div>
                  )}

                  {onTransferTroops && conqueredIds.length >= 2 && (
                    <div className="p-3 rounded-xl bg-[#181F2A] border border-[#4F78A8] space-y-2">
                      <div className="text-xs font-extrabold text-[#CFE6FF] flex items-center gap-1.5">
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        <span>타 장악 성채로 주둔병 이동 (훈련도 승계)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={
                            transferTargetId && transferTargetId !== selectedProvId && conqueredIds.includes(transferTargetId)
                              ? transferTargetId
                              : conqueredIds.find((id) => id !== selectedProvId) ?? ''
                          }
                          onChange={(e) => setTransferTargetId(e.target.value)}
                          className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-[#10151D] border border-[#4F78A8]/70 text-xs text-[#E8F2FF]"
                        >
                          {conqueredIds
                            .filter((id) => id !== selectedProvId)
                            .map((id) => (
                              <option key={id} value={id}>
                                {getCastleMeta(id).castleName} (주둔 {castleStates[id]?.garrisonTroops ?? 0}명)
                              </option>
                            ))}
                        </select>
                        {[150, 300].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            data-testid={`castle-transfer-${amt}`}
                            onClick={() => {
                              const dest =
                                transferTargetId && transferTargetId !== selectedProvId && conqueredIds.includes(transferTargetId)
                                  ? transferTargetId
                                  : conqueredIds.find((id) => id !== selectedProvId) ?? '';
                              if (dest) showMsg(onTransferTroops(selectedProvId, dest, amt));
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#233A57] hover:bg-[#2E4D73] border border-[#6BB5F5] text-xs font-bold text-[#DCEEFF] cursor-pointer whitespace-nowrap"
                          >
                            {amt}명 이동
                          </button>
                        ))}
                      </div>
                      <div className="text-[10.5px] text-[#B8CDE6]">
                        최소 수비 50명을 남기고 전선 성채로 병력을 재배치합니다 (100명당 군량 12).
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono-num">
                <div className="p-2.5 rounded-lg bg-[#140E09] border border-[#3E2E20]">
                  <div className="text-[#B7A07D]">성벽 방어력</div>
                  <div className="font-bold text-[#A5D8FF]">{finance.wallDefensePower.toLocaleString()}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#140E09] border border-[#3E2E20]">
                  <div className="text-[#B7A07D]">화살타워 화력</div>
                  <div className="font-bold text-[#FFE08A]">{finance.towerAttackPower.toLocaleString()}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#140E09] border border-[#3E2E20]">
                  <div className="text-[#B7A07D]">투석포대 화력</div>
                  <div className="font-bold text-[#FFB89E]">{finance.catapultPower.toLocaleString()}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#140E09] border border-[#3E2E20]">
                  <div className="text-[#B7A07D]">주둔군 공 / 방</div>
                  <div className="font-bold text-[#9CF2C1]">
                    {finance.garrisonAttackPower} / {finance.garrisonDefensePower}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3.5: 고유 명소 · 12종 칙령 · 15종 돌발 사건/민원 */}
          {subTab === 'POLITICS' && (() => {
            const lmDef = getCastleLandmark(selectedProvId);
            const lmLv = selectedCastle.landmarkLevel ?? 0;
            const lmMaxed = lmLv >= lmDef.maxLv;
            const lmCost = getLandmarkUpgradeCost(selectedProvId, lmLv, finance.engineerDiscountPct);
            const canAffordLm =
              !lmMaxed &&
              save.gold >= lmCost.gold &&
              save.wood >= lmCost.wood &&
              save.iron >= lmCost.iron &&
              save.stone >= lmCost.stone;
            const pendingDef = selectedCastle.pendingEvent
              ? CASTLE_EVENTS.find((e) => e.id === selectedCastle.pendingEvent?.eventId)
              : null;

            return (
              <div className="space-y-3">
                {/* 고유 명소 + 민원/사건 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <div
                    data-testid="castle-landmark-card"
                    className="rounded-xl bg-[#1A130D] border border-[#8D6C3E] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold text-[#FFE9BE] flex items-center gap-1.5">
                          <Landmark className="w-4 h-4 text-[#F5CF6E]" />
                          <span>{lmDef.name}</span>
                          <span className="text-xs font-serif text-[#B7A07D]">({lmDef.hanja})</span>
                        </div>
                        <p className="text-[11px] text-[#C8B290] mt-0.5">{lmDef.description}</p>
                      </div>
                      <span className="font-mono-num text-xs font-bold text-[#9CF2C1] shrink-0">
                        Lv.{lmLv}/{lmDef.maxLv}
                      </span>
                    </div>
                    <div className="px-2.5 py-1.5 rounded-lg bg-[#120D08] border border-[#453425] text-[11px] text-[#FFE08A]">
                      {lmDef.effectSummary} · 장수 성무 EXP 보너스 +{finance.heroExpMultPct}%
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {!lmMaxed ? (
                        <span className="text-[10.5px] font-mono-num text-[#DFCAA2]">
                          은 {lmCost.gold} · 목 {lmCost.wood} · 철 {lmCost.iron} · 석 {lmCost.stone}
                          {finance.engineerDiscountPct > 0 && (
                            <span className="text-[#75E29C]"> (-{finance.engineerDiscountPct}%)</span>
                          )}
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-[#75E29C]">명소 최대 단계 완공</span>
                      )}
                      {onUpgradeLandmark && (
                        <button
                          type="button"
                          data-testid="castle-landmark-upgrade"
                          disabled={!canAffordLm}
                          onClick={() =>
                            showMsg(onUpgradeLandmark(selectedProvId), canAffordLm ? 'GOOD' : 'WARN')
                          }
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#6B4A22] to-[#422D12] hover:brightness-110 disabled:opacity-45 border border-[#E7B963] text-xs font-extrabold text-[#FFF0CE] cursor-pointer"
                        >
                          {lmMaxed ? '완공 완료' : lmLv === 0 ? '명소 건립' : `Lv.${lmLv + 1} 증축`}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 민원 / 돌발 사건 */}
                  <div
                    data-testid="castle-event-card"
                    className="rounded-xl bg-[#1A130D] border border-[#7A5C36] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-extrabold text-[#FFE9BE] flex items-center gap-1.5">
                        <MessageSquareWarning className="w-4 h-4 text-[#F5B041]" />
                        <span>성채 민원 · 돌발 사건</span>
                      </div>
                      <span className="text-[10.5px] font-mono-num text-[#CBB89C]">
                        누적 해결 {selectedCastle.eventsResolvedCount ?? 0}건
                      </span>
                    </div>

                    {pendingDef ? (
                      <div className="space-y-2">
                        <div className="p-2.5 rounded-lg bg-[#241A12] border border-[#D4A853]/70 space-y-1">
                          <div className="flex items-center justify-between text-xs font-extrabold text-[#FFE5A8]">
                            <span>{pendingDef.title}</span>
                            <span className="text-[10px] text-[#9CF2C1]">{pendingDef.category}</span>
                          </div>
                          <p className="text-[11px] text-[#DFCAA2]">{pendingDef.description}</p>
                        </div>
                        {onResolveEvent && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                              type="button"
                              data-testid="castle-event-choice-a"
                              onClick={() => showMsg(onResolveEvent(selectedProvId, 'A'))}
                              className="p-2 rounded-lg bg-[#1E3325] hover:bg-[#284733] border border-[#5ED098] text-left cursor-pointer"
                            >
                              <div className="text-xs font-extrabold text-[#D8FCE7]">
                                [갑] {pendingDef.optionA.label}
                              </div>
                              <div className="text-[10px] text-[#B7DFC6] mt-0.5">
                                {pendingDef.optionA.effectText}
                              </div>
                            </button>
                            <button
                              type="button"
                              data-testid="castle-event-choice-b"
                              onClick={() => showMsg(onResolveEvent(selectedProvId, 'B'))}
                              className="p-2 rounded-lg bg-[#2C2014] hover:bg-[#3B2B1B] border border-[#D4A853] text-left cursor-pointer"
                            >
                              <div className="text-xs font-extrabold text-[#FFE9BE]">
                                [을] {pendingDef.optionB.label}
                              </div>
                              <div className="text-[10px] text-[#DFCAA2] mt-0.5">
                                {pendingDef.optionB.effectText}
                              </div>
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-4 rounded-lg bg-[#120D08] border border-dashed border-[#453425] text-center space-y-2">
                        <div className="text-xs text-[#C8B290]">
                          현재 대기 중인 민원이 없습니다. 하루 결산 시 자동으로 발생하거나 직접 접수할 수 있습니다.
                        </div>
                        {onRollEvent && (
                          <button
                            type="button"
                            data-testid="castle-event-roll"
                            onClick={() => showMsg(onRollEvent(selectedProvId))}
                            className="px-3 py-1.5 rounded-lg bg-[#2B2014] hover:bg-[#3C2D1C] border border-[#9E7B48] text-xs font-bold text-[#FFE5A8] cursor-pointer"
                          >
                            민원·사건 즉시 접수
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 12종 성채 칙령 */}
                <div className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-[#FFE5A8] flex items-center gap-1.5">
                      <Scroll className="w-4 h-4 text-[#F5CF6E]" />
                      <span>성채 칙령 · 운영 방침 (12종 · 성별 1종 시행, 반포 은화 40)</span>
                    </div>
                    <span className="text-[11px] font-bold text-[#9CF2C1]">
                      시행 중:{' '}
                      {selectedCastle.activeDecreeId
                        ? CASTLE_DECREES[selectedCastle.activeDecreeId].name
                        : '없음'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                    {CASTLE_DECREE_ORDER.map((dId) => {
                      const d = CASTLE_DECREES[dId];
                      const active = selectedCastle.activeDecreeId === dId;
                      return (
                        <div
                          key={dId}
                          data-testid={`castle-decree-${dId}`}
                          className={`rounded-lg border p-2.5 flex flex-col justify-between gap-2 ${
                            active
                              ? 'bg-[#253123] border-[#5ED098]'
                              : 'bg-[#120D08] border-[#453425]'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-extrabold text-[#FFE9BE]">{d.name}</span>
                              <span className="text-[10px] font-serif text-[#B7A07D]">{d.hanja}</span>
                            </div>
                            <div className="text-[10.5px] text-[#9CF2C1]">{d.effectText}</div>
                            <div className="text-[10px] text-[#FCA5A5]">대가: {d.tradeoffText}</div>
                          </div>
                          {onEnactDecree && (
                            <button
                              type="button"
                              disabled={active || save.gold < 40}
                              onClick={() => showMsg(onEnactDecree(selectedProvId, dId))}
                              className={`w-full py-1 rounded text-[11px] font-bold cursor-pointer disabled:opacity-50 ${
                                active
                                  ? 'bg-[#1A3B28] border border-[#5ED098] text-[#B7F7D6]'
                                  : 'bg-[#2E2115] hover:bg-[#3F2E1E] border border-[#8D6C3E] text-[#FFE5A8]'
                              }`}
                            >
                              {active ? '시행 중' : '반포 (은 40)'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB 3.7: 수성 함정 10종 · 도독부 위업 10종 */}
          {subTab === 'DEFENSE_OPS' && (
            <div className="space-y-3">
              {/* 수성 함정 10종 */}
              <div className="rounded-xl bg-[#1A130D] border border-[#6E5332] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-[#FFE5A8] flex items-center gap-1.5">
                    <Crosshair className="w-4 h-4 text-[#FF9C7A]" />
                    <span>수성 함정 · 방어 병기 (10종 · 방어전 매복 라운드 직결)</span>
                  </div>
                  <span className="text-[11px] font-mono-num font-bold text-[#FFB89E]">
                    현재 함정 총 화력: {finance.trapPower.toLocaleString()}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                  {CASTLE_TRAP_ORDER.map((tId) => {
                    const def = CASTLE_TRAPS[tId];
                    const lv = selectedCastle.unlockedTraps?.[tId] ?? 0;
                    const maxed = lv >= def.maxLv;
                    const cost = getTrapUpgradeCost(tId, lv, finance.engineerDiscountPct);
                    const canAfford =
                      !maxed &&
                      save.gold >= cost.gold &&
                      save.wood >= cost.wood &&
                      save.iron >= cost.iron &&
                      save.stone >= cost.stone;
                    return (
                      <div
                        key={tId}
                        data-testid={`castle-trap-${tId}`}
                        className={`rounded-lg border p-2.5 flex flex-col justify-between gap-2 ${
                          lv > 0 ? 'bg-[#211711] border-[#9E6240]' : 'bg-[#120D08] border-[#453425]'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11.5px] font-extrabold text-[#FFE9BE] truncate">
                              {def.name}
                            </span>
                            <span className="font-mono-num text-[10px] font-bold text-[#9CF2C1] shrink-0">
                              Lv.{lv}/{def.maxLv}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#FFB89E] font-mono-num">
                            화력 {def.baseDamage}/Lv · 공성 -{def.siegeReducePct}%
                          </div>
                          <p className="text-[10px] text-[#B7A07D] leading-snug">{def.description}</p>
                        </div>
                        <div className="space-y-1 pt-1 border-t border-[#3E2E20]">
                          {!maxed && (
                            <div className="text-[9.5px] font-mono-num text-[#DFCAA2]">
                              은{cost.gold} 목{cost.wood} 철{cost.iron} 석{cost.stone}
                            </div>
                          )}
                          {onUpgradeTrap && (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() =>
                                showMsg(onUpgradeTrap(selectedProvId, tId), canAfford ? 'GOOD' : 'WARN')
                              }
                              className="w-full py-1 rounded bg-[#3A2417] hover:bg-[#4E3120] disabled:opacity-45 border border-[#C97B4B] text-[10.5px] font-bold text-[#FFE5D0] cursor-pointer"
                            >
                              {maxed ? '최대 강화' : lv === 0 ? '설치' : `Lv.${lv + 1} 강화`}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 도독부 위업 10종 */}
              <div className="rounded-xl bg-[#1A130D] border border-[#8D6C3E] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-[#FFE5A8] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#F5CF6E]" />
                    <span>도독부 위업 · 성채 업적 보상 (10종)</span>
                  </div>
                  <span className="text-[11px] font-mono-num text-[#75E29C]">
                    수령 {milestoneStatuses.filter((m) => m.claimed).length}/10
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {milestoneStatuses.map(({ def, done, progress, claimed, claimable }) => (
                    <div
                      key={def.id}
                      data-testid={`castle-milestone-${def.id}`}
                      className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 ${
                        claimed
                          ? 'bg-[#141F17] border-[#3F6B4E] opacity-80'
                          : claimable
                          ? 'bg-[#2B2214] border-[#F5CF6E]'
                          : 'bg-[#120D08] border-[#453425]'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-extrabold text-[#FFE9BE] flex items-center gap-2">
                          <span className="truncate">{def.title}</span>
                          <span className="font-mono-num text-[10px] text-[#9CF2C1] shrink-0">
                            {progress}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-[#C8B290] truncate">{def.conditionText}</div>
                        <div className="text-[10px] font-mono-num text-[#FFE08A]">
                          은+{def.rewardGold} 량+{def.rewardFood} 목+{def.rewardWood} 철+{def.rewardIron} 석+{def.rewardStone} 위명+{def.rewardFame}
                        </div>
                      </div>
                      {onClaimMilestone && (
                        <button
                          type="button"
                          disabled={!claimable}
                          onClick={() => showMsg(onClaimMilestone(def.id))}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold shrink-0 cursor-pointer disabled:opacity-45 ${
                            claimed
                              ? 'bg-[#1E3B28] border border-[#5ED098]/60 text-[#B7F7D6]'
                              : claimable
                              ? 'bg-gradient-to-b from-[#9E7128] to-[#6B4A14] border border-[#FFE08A] text-[#FFF6DC]'
                              : 'bg-[#231B13] border border-[#5D462B] text-[#B7A07D]'
                          }`}
                        >
                          {claimed ? '수령 완료' : done ? '보상 수령' : '진행 중'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: 자동 방어전 시뮬레이션 */}
          {subTab === 'SIMULATION' && selectedCastle.activeThreat && evalData && (
            <div className="space-y-3">
              {/* Threat vs Castle Matchup */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#18221D] border-2 border-[#4D855E] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#B7F7D6] flex items-center gap-1.5">
                      <Shield className="w-4 h-4" />
                      <span>아군: {selectedCastle.castleName}</span>
                    </span>
                    <span className="font-mono-num text-sm font-black text-[#FFE08A]">
                      전력 {evalData.allyPower.toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono-num text-[#DFCAA2]">
                    <div>주둔 병력: {selectedCastle.garrisonTroops.toLocaleString()}명</div>
                    <div>성벽 방어: {finance.wallDefensePower.toLocaleString()}</div>
                    <div>타워 화력: {finance.towerAttackPower.toLocaleString()}</div>
                    <div>투석 포대: {finance.catapultPower.toLocaleString()}</div>
                    <div>수성 함정: {finance.trapPower.toLocaleString()}</div>
                    <div>혜민서 환원: {finance.clinicRecoveryPct}%</div>
                    <div>도독: {finance.roleEfficiencies.COMMANDER.heroName}</div>
                    <div>참모: {finance.roleEfficiencies.STRATEGIST.heroName}</div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#2A1614] border-2 border-[#C95A49] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#FFD5C7] flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-[#F59E0B]" />
                      <span>적군: {selectedCastle.activeThreat.name}</span>
                    </span>
                    <span className="font-mono-num text-sm font-black text-[#FCA5A5]">
                      전력 {evalData.enemyPower.toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono-num text-[#F3C8C0]">
                    <div>적 병력: {selectedCastle.activeThreat.troops.toLocaleString()}명</div>
                    <div>적 공격력: {selectedCastle.activeThreat.attack.toLocaleString()}</div>
                    <div>공성 병기: {selectedCastle.activeThreat.siege.toLocaleString()}</div>
                    <div>위협 등급: {selectedCastle.activeThreat.threatLevel}</div>
                    <div className="col-span-2 text-[#FFE08A]">
                      승리 보상: 은화 +{selectedCastle.activeThreat.rewardGold} · 위명 +{selectedCastle.activeThreat.rewardFame} · 군량 +{selectedCastle.activeThreat.rewardFood}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="rounded-xl bg-[#1E160F] border border-[#7A5C36] p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[200px] space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>시뮬레이션 예상 승률</span>
                    <span
                      className={
                        evalData.winRatePct >= 62
                          ? 'text-[#75E29C]'
                          : evalData.winRatePct >= 44
                          ? 'text-[#F5CF6E]'
                          : 'text-[#FCA5A5]'
                      }
                    >
                      {evalData.winRatePct}% ({evalData.verdictLabel})
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#2C1816] overflow-hidden border border-[#5D462B]">
                    <div
                      className="h-full bg-gradient-to-r from-[#3E9A68] to-[#7CE2AC] transition-all"
                      style={{ width: `${evalData.winRatePct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="castle-scout-threat"
                    onClick={() => showMsg(onScoutThreat(selectedProvId))}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#241E17] hover:bg-[#332A20] border border-[#8D6E45] text-xs font-bold text-[#FFE5A8] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>신규 적군 정찰</span>
                  </button>
                  <button
                    type="button"
                    data-testid="castle-run-sim-btn"
                    onClick={() => {
                      const out = onRunDefenseSim(selectedProvId);
                      if (out.result) setLatestSim(out.result);
                      showMsg(out.message, out.result?.victory ? 'GOOD' : 'WARN');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-b from-[#A83A20] to-[#742210] hover:brightness-110 border border-[#F5B041] text-xs font-extrabold text-[#FFF3D6] cursor-pointer shadow"
                  >
                    <Target className="w-4 h-4" />
                    <span>방어전 자동 시뮬 실행</span>
                  </button>
                </div>
              </div>

              {/* Latest Simulation Result & Round-by-Round Logs */}
              {displaySim && (
                <div
                  data-testid="castle-sim-result"
                  className={`rounded-xl border-2 p-3.5 space-y-2.5 ${
                    displaySim.victory
                      ? 'bg-[#132018] border-[#5ED098]'
                      : 'bg-[#281412] border-[#E05A47]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-extrabold">
                      {displaySim.victory ? (
                        <CheckCircle2 className="w-5 h-5 text-[#75E29C]" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-[#FCA5A5]" />
                      )}
                      <span className={displaySim.victory ? 'text-[#B7F7D6]' : 'text-[#FFD5C7]'}>
                        {displaySim.victory ? '수비 대승!' : '수비 패배 (재정비 필요)'} — 제 {displaySim.day}일 {displaySim.castleName}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono-num text-[#DFCAA2]">
                      아군 -{displaySim.allyLosses}명 · 적군 -{displaySim.enemyLosses}명 · 성벽 -{displaySim.wallDamage}%
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {displaySim.rounds.map((r) => (
                      <div
                        key={r.round}
                        className="px-2.5 py-1.5 rounded-lg bg-black/35 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                      >
                        <div>
                          <span className="font-bold text-[#F5CF6E]">[{r.round}R · {r.phase}]</span>{' '}
                          <span className="text-[#F4E6CE]">{r.text}</span>
                        </div>
                        <span className="font-mono-num text-[10px] text-[#B7A07D]">
                          잔여 아군 {r.allyTroopsLeft} / 적군 {r.enemyTroopsLeft}
                        </span>
                      </div>
                    ))}
                  </div>

                  {displaySim.heroGrowthNotes.length > 0 && (
                    <div className="pt-2 border-t border-white/10 text-[11px] text-[#9CF2C1] space-y-0.5">
                      <div className="font-bold flex items-center gap-1">
                        <ScrollText className="w-3.5 h-3.5" />
                        <span>배속 장수 실전 육성 결과</span>
                      </div>
                      <div>{displaySim.heroGrowthNotes.join(' · ')}</div>
                    </div>
                  )}
                </div>
              )}

              {/* Recent Battle History */}
              {(save.castleBattleHistory ?? []).length > 0 && (
                <div className="rounded-xl bg-[#1A130D] border border-[#5D462B] p-3 space-y-1.5">
                  <div className="text-xs font-bold text-[#FFE5A8]">최근 성채 방어전 기록</div>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {(save.castleBattleHistory ?? []).slice(0, 8).map((h, i) => (
                      <div
                        key={`${h.provinceId}-${h.day}-${i}`}
                        className="px-2.5 py-1 rounded bg-[#120D08] border border-[#3E2E20] flex flex-wrap items-center justify-between gap-2 text-[11px]"
                      >
                        <span>
                          <strong className={h.victory ? 'text-[#75E29C]' : 'text-[#FCA5A5]'}>
                            {h.victory ? '승리' : '패배'}
                          </strong>{' '}
                          제 {h.day}일 · {h.castleName}
                        </span>
                        <span className="font-mono-num text-[#DFCAA2]">
                          전력 {h.allyPower} vs {h.enemyPower} · 손실 {h.allyLosses}명
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: 영토 현황 D2 분석 차트 */}
          {subTab === 'ANALYTICS' && (
            <React.Suspense
              fallback={
                <div className="p-6 text-center text-xs text-[#C7B391] bg-[#16100C] rounded-lg border border-[#3E3123]">
                  영토 분석 차트를 불러오는 중...
                </div>
              }
            >
              <LazyCitadelRegionalD2Chart
                save={save}
                onSelectCastle={(pid) => {
                  setSelectedProvId(pid);
                  setSubTab('SIMULATION');
                }}
                onOpenUnification={onOpenUnification}
              />
            </React.Suspense>
          )}
        </div>
      )}
    </div>
  );
});
CitadelCastlePanel.displayName = 'CitadelCastlePanel';
