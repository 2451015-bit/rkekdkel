import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  Activity,
  BarChart3,
  Coins,
  Flag,
  Shield,
  TrendingUp,
} from 'lucide-react';
import { PROVINCE_DEFS } from '../../data/strategyExpansionData';
import { GameSaveState, RegionalTrendSnapshot } from '../../types/game';
import {
  getProvinceDomesticConfig,
  getTotalDailyTribute,
  normalizeProvinceStates,
} from '../../utils/progressionLogic';
import {
  buildRegionalTrendSnapshot,
  evaluateCastleMatchup,
  generateCastleThreat,
  getCastleMeta,
  normalizeCastleStates,
} from '../../systems/territory/castleManagementSystem';

type D2ChartMode = 'STABILITY' | 'TROOPS' | 'ECONOMY';
type EconomySubView = 'BY_PROVINCE' | 'TREND';
type SortMode = 'DEFAULT' | 'RISK' | 'TROOPS' | 'PROFIT';

interface ProvinceD2Datum {
  provinceId: string;
  provinceName: string;
  castleName: string;
  shortLabel: string;
  tier: number;
  order: number;
  rebellionThreshold: number;
  isRebellious: boolean;
  wallIntegrity: number;
  morale: number;
  trainingLevel: number;
  garrisonTroops: number;
  maxGarrison: number;
  threatTroops: number;
  winRatePct: number;
  verdictLabel: string;
  tributeGold: number;
  castleTaxGold: number;
  castleUpkeepGold: number;
  totalNetGold: number;
  foodYield: number;
  netFood: number;
}

export interface CitadelRegionalD2ChartProps {
  save: GameSaveState;
  compact?: boolean;
  onSelectCastle?: (provinceId: string) => void;
  onOpenUnification?: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number | string;
    color?: string;
    dataKey?: string;
  }>;
  label?: string;
}

const BronzeChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg bg-[#140F0A]/96 border border-[#9E7B48] px-3 py-2 text-[11px] shadow-xl">
      <div className="font-bold text-[#FFE9BE] pb-1 mb-1 border-b border-[#5D462B]/60">
        {label}
      </div>
      <div className="space-y-0.5 tabular-nums font-mono-num">
        {payload.map((entry, idx) => (
          <div key={`${entry.dataKey ?? idx}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#DFCAA2]">
              <span
                className="inline-block w-2 h-2 rounded-sm shrink-0"
                style={{ backgroundColor: entry.color ?? '#D4A853' }}
                aria-hidden="true"
              />
              <span>{entry.name}</span>
            </span>
            <strong className="text-[#FFF5DF]">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CitadelRegionalD2Chart: React.FC<CitadelRegionalD2ChartProps> = React.memo(({
  save,
  compact = false,
  onSelectCastle,
  onOpenUnification,
}) => {
  const [mode, setMode] = useState<D2ChartMode>('STABILITY');
  const [economySubView, setEconomySubView] = useState<EconomySubView>('BY_PROVINCE');
  const [sortMode, setSortMode] = useState<SortMode>('DEFAULT');

  const conqueredIds = save.conqueredProvinceIds ?? [];
  const rebelliousSet = useMemo(
    () => new Set(save.rebelliousProvinceIds ?? []),
    [save.rebelliousProvinceIds]
  );

  const provinceRows: ProvinceD2Datum[] = useMemo(() => {
    if (conqueredIds.length === 0) return [];
    const provStates = normalizeProvinceStates(conqueredIds, save.provinceStates);
    const castles = normalizeCastleStates(conqueredIds, save.castleStates, save.day);

    const rows: ProvinceD2Datum[] = [];
    for (const pid of conqueredIds) {
      const prov = PROVINCE_DEFS.find((p) => p.id === pid);
      if (!prov) continue;
      const meta = getCastleMeta(pid);
      const st = provStates[pid];
      const castle = castles[pid];
      const cfg = getProvinceDomesticConfig(prov);
      const threat = castle.activeThreat ?? generateCastleThreat(castle, prov, save.day, 0);
      const matchup = evaluateCastleMatchup(castle, prov, save.roster, threat);
      const fin = matchup.finance;
      const isRebellious = rebelliousSet.has(pid);

      const singleTribute = isRebellious
        ? 0
        : getTotalDailyTribute([pid], { [pid]: st }, []).gold;

      rows.push({
        provinceId: pid,
        provinceName: prov.name,
        castleName: meta.castleName,
        shortLabel: prov.id === 'sili' ? '낙양' : prov.name,
        tier: prov.tier,
        order: st.order,
        rebellionThreshold: cfg.rebellionThreshold,
        isRebellious,
        wallIntegrity: castle.wallIntegrity,
        morale: castle.morale,
        trainingLevel: castle.trainingLevel,
        garrisonTroops: castle.garrisonTroops,
        maxGarrison: fin.maxGarrison,
        threatTroops: threat.troops,
        winRatePct: matchup.winRatePct,
        verdictLabel: matchup.verdictLabel,
        tributeGold: singleTribute,
        castleTaxGold: fin.taxGold,
        castleUpkeepGold: fin.totalUpkeepGold,
        totalNetGold: singleTribute + fin.netGold,
        foodYield: fin.foodYield,
        netFood: fin.netFood,
      });
    }

    if (sortMode === 'RISK') {
      rows.sort((a, b) => {
        if (a.isRebellious !== b.isRebellious) return a.isRebellious ? -1 : 1;
        return a.order + a.winRatePct - (b.order + b.winRatePct);
      });
    } else if (sortMode === 'TROOPS') {
      rows.sort((a, b) => b.garrisonTroops - a.garrisonTroops);
    } else if (sortMode === 'PROFIT') {
      rows.sort((a, b) => b.totalNetGold - a.totalNetGold);
    }

    return rows;
  }, [conqueredIds, save.provinceStates, save.castleStates, save.day, save.roster, rebelliousSet, sortMode]);

  const liveSnapshot: RegionalTrendSnapshot = useMemo(
    () => buildRegionalTrendSnapshot(save),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [save.conqueredProvinceIds, save.provinceStates, save.castleStates, save.rebelliousProvinceIds, save.day, save.roster]
  );

  const trendSeries: (RegionalTrendSnapshot & { label: string; grossIncome: number })[] = useMemo(() => {
    const history = [...(save.regionalTrendHistory ?? [])];
    const withoutToday = history.filter((h) => h.day !== liveSnapshot.day);
    const merged = [...withoutToday, liveSnapshot].sort((a, b) => a.day - b.day).slice(-14);
    return merged.map((snap) => ({
      ...snap,
      label: `제${snap.day}일`,
      grossIncome: snap.tributeGold + snap.castleTaxGold,
    }));
  }, [save.regionalTrendHistory, liveSnapshot]);

  const summary = useMemo(() => {
    if (provinceRows.length === 0) {
      return {
        avgOrder: 0,
        avgWall: 0,
        atRiskCount: 0,
        totalGarrison: 0,
        totalThreat: 0,
        totalNetGold: 0,
        totalNetFood: 0,
      };
    }
    const n = provinceRows.length;
    return {
      avgOrder: Math.round(provinceRows.reduce((a, r) => a + r.order, 0) / n),
      avgWall: Math.round(provinceRows.reduce((a, r) => a + r.wallIntegrity, 0) / n),
      atRiskCount: provinceRows.filter(
        (r) => r.isRebellious || r.order < r.rebellionThreshold || r.winRatePct < 50
      ).length,
      totalGarrison: provinceRows.reduce((a, r) => a + r.garrisonTroops, 0),
      totalThreat: provinceRows.reduce((a, r) => a + r.threatTroops, 0),
      totalNetGold: provinceRows.reduce((a, r) => a + r.totalNetGold, 0),
      totalNetFood: provinceRows.reduce((a, r) => a + r.netFood, 0),
    };
  }, [provinceRows]);

  const chartHeight = compact ? 230 : 280;

  return (
    <section
      data-testid="citadel-regional-d2-chart"
      className="rounded-xl bg-[#18130E] border border-[#6E5332] p-4 space-y-3"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#4A3826]/70">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#CBB89C]">
            <h3 className="text-sm font-extrabold text-[#FFE9BE] flex items-center gap-1.5 whitespace-nowrap">
              <BarChart3 className="w-4 h-4 text-[#D4A853]" />
              <span>영토 현황 D2 분석 차트</span>
            </h3>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">장악 {conqueredIds.length}/12주</span>
            {summary.atRiskCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#FFA090] font-semibold tabular-nums">
                  주의 성채 {summary.atRiskCount}곳
                </span>
              </>
            )}
          </div>
          <p className="text-[11px] text-[#B7A07D] mt-0.5">
            장악한 주의 치안·성벽 안정도, 주둔 병력 대비 적 위협 분포, 조공·성채 경제 산출 추이를 한눈에 비교합니다.
          </p>
        </div>

        {/* Mode Segmented Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#120D08] border border-[#5D462B]">
            {(
              [
                { id: 'STABILITY', label: '지역 안정도', icon: <Activity className="w-3.5 h-3.5" /> },
                { id: 'TROOPS', label: '병력 분포', icon: <Shield className="w-3.5 h-3.5" /> },
                { id: 'ECONOMY', label: '경제 산출', icon: <Coins className="w-3.5 h-3.5" /> },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-testid={`d2-chart-mode-${tab.id.toLowerCase()}`}
                onClick={() => setMode(tab.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  mode === tab.id
                    ? 'bg-[#463119] text-[#FFF1CF]'
                    : 'text-[#CBB89C] hover:text-[#FFF0CE]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {mode === 'ECONOMY' && (
            <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#120D08] border border-[#5D462B]">
              <button
                type="button"
                data-testid="d2-economy-view-province"
                onClick={() => setEconomySubView('BY_PROVINCE')}
                className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  economySubView === 'BY_PROVINCE'
                    ? 'bg-[#2E4234] text-[#D8FCE7]'
                    : 'text-[#B7A07D] hover:text-[#FFE9BE]'
                }`}
              >
                주별 비교
              </button>
              <button
                type="button"
                data-testid="d2-economy-view-trend"
                onClick={() => setEconomySubView('TREND')}
                className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  economySubView === 'TREND'
                    ? 'bg-[#2E4234] text-[#D8FCE7]'
                    : 'text-[#B7A07D] hover:text-[#FFE9BE]'
                }`}
              >
                일별 추이 ({trendSeries.length}일)
              </button>
            </div>
          )}

          {provinceRows.length > 1 && !(mode === 'ECONOMY' && economySubView === 'TREND') && (
            <select
              aria-label="정렬 기준"
              data-testid="d2-chart-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="px-2 py-1.5 rounded-lg bg-[#120D08] border border-[#5D462B] text-[11px] text-[#F4E6CE] cursor-pointer"
            >
              <option value="DEFAULT">기본 순서</option>
              <option value="RISK">위험도 우선</option>
              <option value="TROOPS">병력 많은순</option>
              <option value="PROFIT">순수익 높은순</option>
            </select>
          )}
        </div>
      </div>

      {/* Empty State when no provinces conquered yet */}
      {provinceRows.length === 0 ? (
        <div className="py-10 px-4 text-center space-y-2.5 border border-dashed border-[#5D462B] rounded-lg bg-[#120D08]">
          <TrendingUp className="w-7 h-7 text-[#D4A853] mx-auto" />
          <div className="text-sm font-extrabold text-[#FFE9BE]">
            아직 집계할 장악 영토가 없습니다
          </div>
          <p className="text-xs text-[#C4B297] max-w-md mx-auto">
            12주 천하통일 출정으로 첫 번째 주를 평정하면 지역 안정도(치안·성벽·사기), 병력 분포(주둔·위협·승률), 일일 경제 산출 추이가 D2 차트로 실시간 집계됩니다.
          </p>
          {onOpenUnification && (
            <button
              type="button"
              onClick={onOpenUnification}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E4A36] hover:bg-[#276046] border border-[#5ED098] text-xs font-bold text-[#E6FFF2] cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>12주 천하통일 지도 열기</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Compact Flat KPI Summary Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] tabular-nums font-mono-num">
            <div className="px-2.5 py-2 rounded-lg bg-[#120D08] border border-[#453425]">
              <div className="text-[#B7A07D]">평균 치안 / 성벽</div>
              <div className="text-sm font-bold text-[#9CF2C1]">
                {summary.avgOrder}% / {summary.avgWall}%
              </div>
            </div>
            <div className="px-2.5 py-2 rounded-lg bg-[#120D08] border border-[#453425]">
              <div className="text-[#B7A07D]">총 주둔병 / 위협 병력</div>
              <div className="text-sm font-bold text-[#FFE08A]">
                {summary.totalGarrison.toLocaleString()} / {summary.totalThreat.toLocaleString()}명
              </div>
            </div>
            <div className="px-2.5 py-2 rounded-lg bg-[#120D08] border border-[#453425]">
              <div className="text-[#B7A07D]">일일 통합 순수지 (조공+성)</div>
              <div
                className={`text-sm font-bold ${
                  summary.totalNetGold >= 0 ? 'text-[#75E29C]' : 'text-[#FCA5A5]'
                }`}
              >
                {summary.totalNetGold >= 0 ? `+${summary.totalNetGold.toLocaleString()}` : summary.totalNetGold.toLocaleString()}은
              </div>
            </div>
            <div className="px-2.5 py-2 rounded-lg bg-[#120D08] border border-[#453425]">
              <div className="text-[#B7A07D]">일일 성채 순군량</div>
              <div
                className={`text-sm font-bold ${
                  summary.totalNetFood >= 0 ? 'text-[#93C5FD]' : 'text-[#FCA5A5]'
                }`}
              >
                {summary.totalNetFood >= 0 ? `+${summary.totalNetFood.toLocaleString()}` : summary.totalNetFood.toLocaleString()}량
              </div>
            </div>
          </div>

          {/* Main Recharts D2 Viewport */}
          <div className="w-full rounded-lg bg-[#120D08] border border-[#453425] p-2.5" style={{ height: chartHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              {mode === 'STABILITY' ? (
                <ComposedChart
                  data={provinceRows}
                  margin={{ top: 10, right: 12, left: -8, bottom: 4 }}
                  onClick={(state) => {
                    const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
                    if (idx >= 0 && provinceRows[idx] && onSelectCastle) {
                      onSelectCastle(provinceRows[idx].provinceId);
                    }
                  }}
                >
                  <CartesianGrid stroke="#3A2D20" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="shortLabel" tick={{ fill: '#DFCAA2', fontSize: 11 }} axisLine={{ stroke: '#5D462B' }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#B7A07D', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<BronzeChartTooltip />} />
                  <ReferenceLine
                    y={45}
                    stroke="#FF7664"
                    strokeDasharray="4 4"
                    label={{ value: '위험선 45', position: 'insideTopRight', fill: '#FFA090', fontSize: 10 }}
                  />
                  <Bar dataKey="order" name="치안(%)" fill="#5ED098" radius={[3, 3, 0, 0]} maxBarSize={24} />
                  <Bar dataKey="wallIntegrity" name="성벽 내구(%)" fill="#6BB5F5" radius={[3, 3, 0, 0]} maxBarSize={24} />
                  <Line type="monotone" dataKey="morale" name="사기(%)" stroke="#F5CF6E" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="trainingLevel" name="훈련도" stroke="#E0A5FF" strokeWidth={1.8} strokeDasharray="4 2" dot={{ r: 2.5 }} />
                </ComposedChart>
              ) : mode === 'TROOPS' ? (
                <ComposedChart
                  data={provinceRows}
                  margin={{ top: 10, right: 10, left: -4, bottom: 4 }}
                  onClick={(state) => {
                    const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
                    if (idx >= 0 && provinceRows[idx] && onSelectCastle) {
                      onSelectCastle(provinceRows[idx].provinceId);
                    }
                  }}
                >
                  <CartesianGrid stroke="#3A2D20" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="shortLabel" tick={{ fill: '#DFCAA2', fontSize: 11 }} axisLine={{ stroke: '#5D462B' }} />
                  <YAxis yAxisId="left" tick={{ fill: '#B7A07D', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fill: '#75E29C', fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip content={<BronzeChartTooltip />} />
                  <Bar yAxisId="left" dataKey="garrisonTroops" name="주둔 병력(명)" fill="#D4A853" radius={[3, 3, 0, 0]} maxBarSize={26} />
                  <Bar yAxisId="left" dataKey="threatTroops" name="적 위협(명)" fill="#E06C58" radius={[3, 3, 0, 0]} maxBarSize={26} />
                  <Line yAxisId="left" type="monotone" dataKey="maxGarrison" name="수용 상한(명)" stroke="#93C5FD" strokeWidth={1.8} strokeDasharray="4 3" dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="winRatePct" name="예상 승률(%)" stroke="#5ED098" strokeWidth={2.2} dot={{ r: 3.5 }} />
                </ComposedChart>
              ) : economySubView === 'BY_PROVINCE' ? (
                <ComposedChart
                  data={provinceRows}
                  margin={{ top: 10, right: 12, left: -4, bottom: 4 }}
                  onClick={(state) => {
                    const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
                    if (idx >= 0 && provinceRows[idx] && onSelectCastle) {
                      onSelectCastle(provinceRows[idx].provinceId);
                    }
                  }}
                >
                  <CartesianGrid stroke="#3A2D20" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="shortLabel" tick={{ fill: '#DFCAA2', fontSize: 11 }} axisLine={{ stroke: '#5D462B' }} />
                  <YAxis tick={{ fill: '#B7A07D', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<BronzeChartTooltip />} />
                  <ReferenceLine y={0} stroke="#8D6C3E" />
                  <Bar dataKey="tributeGold" name="주 조공 은화" stackId="income" fill="#5ED098" maxBarSize={24} />
                  <Bar dataKey="castleTaxGold" name="성 시전 세수" stackId="income" fill="#D4A853" radius={[3, 3, 0, 0]} maxBarSize={24} />
                  <Bar dataKey="castleUpkeepGold" name="성 운영비" fill="#E06C58" radius={[3, 3, 0, 0]} maxBarSize={20} />
                  <Line type="monotone" dataKey="totalNetGold" name="통합 순수지(은)" stroke="#FFE9BE" strokeWidth={2.2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="foodYield" name="군량 생산" stroke="#6BB5F5" strokeWidth={1.8} strokeDasharray="4 2" dot={{ r: 2.5 }} />
                </ComposedChart>
              ) : (
                <ComposedChart data={trendSeries} margin={{ top: 10, right: 12, left: -4, bottom: 4 }}>
                  <CartesianGrid stroke="#3A2D20" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#DFCAA2', fontSize: 11 }} axisLine={{ stroke: '#5D462B' }} />
                  <YAxis yAxisId="left" tick={{ fill: '#B7A07D', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fill: '#9CF2C1', fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip content={<BronzeChartTooltip />} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="grossIncome"
                    name="총 수입(조공+세수)"
                    fill="#D4A853"
                    fillOpacity={0.2}
                    stroke="#D4A853"
                    strokeWidth={2}
                  />
                  <Bar yAxisId="left" dataKey="castleUpkeepGold" name="총 성 운영비" fill="#E06C58" maxBarSize={20} radius={[2, 2, 0, 0]} />
                  <Line yAxisId="left" type="monotone" dataKey="foodYield" name="총 군량 생산" stroke="#6BB5F5" strokeWidth={2} dot={{ r: 2.5 }} />
                  <Line yAxisId="right" type="monotone" dataKey="avgOrder" name="평균 치안(%)" stroke="#5ED098" strokeWidth={2} dot={{ r: 3 }} />
                </ComposedChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Legend Explanation */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#CBB89C]">
            <div className="flex flex-wrap items-center gap-3">
              {mode === 'STABILITY' && (
                <>
                  <span>■ 치안(녹)</span>
                  <span>■ 성벽 내구(청)</span>
                  <span>━ 사기(금)</span>
                  <span>┄ 훈련도(자)</span>
                </>
              )}
              {mode === 'TROOPS' && (
                <>
                  <span>■ 주둔 병력(금)</span>
                  <span>■ 적 위협(적)</span>
                  <span>┄ 수용 상한(청)</span>
                  <span>━ 예상 승률(녹, 우측축)</span>
                </>
              )}
              {mode === 'ECONOMY' && economySubView === 'BY_PROVINCE' && (
                <>
                  <span>■ 조공 은화(녹) + 시전 세수(금)</span>
                  <span>■ 성 운영비(적)</span>
                  <span>━ 통합 순수지(백금)</span>
                  <span>┄ 군량 생산(청)</span>
                </>
              )}
              {mode === 'ECONOMY' && economySubView === 'TREND' && (
                <>
                  <span>
                    {trendSeries.length < 2
                      ? '하루 결산을 진행할 때마다 실제 일별 추이 데이터가 최대 14일까지 누적됩니다.'
                      : `최근 ${trendSeries.length}일 실제 결산 기준 추이입니다.`}
                  </span>
                </>
              )}
            </div>
            {onSelectCastle && !(mode === 'ECONOMY' && economySubView === 'TREND') && (
              <span className="text-[#DFCAA2]">차트 막대 또는 아래 표 행을 클릭해 해당 성채 관리로 이동</span>
            )}
          </div>

          {/* Compact High-Density Data Table */}
          {!compact && (
            <div className="overflow-x-auto rounded-lg border border-[#453425] bg-[#120D08]">
              <table className="w-full text-left text-[11px] tabular-nums">
                <thead>
                  <tr className="border-b border-[#453425] text-[#CBB89C] bg-[#1A130D]">
                    <th className="py-1.5 px-2.5 font-semibold">성채 (주)</th>
                    <th className="py-1.5 px-2 font-semibold text-right">치안</th>
                    <th className="py-1.5 px-2 font-semibold text-right">성벽</th>
                    <th className="py-1.5 px-2 font-semibold text-right">주둔/위협</th>
                    <th className="py-1.5 px-2 font-semibold text-right">승률 판정</th>
                    <th className="py-1.5 px-2 font-semibold text-right">일일 순은</th>
                    <th className="py-1.5 px-2.5 font-semibold text-right">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2E2218]">
                  {provinceRows.map((row) => {
                    const riskText = row.isRebellious
                      ? '반란'
                      : row.order < row.rebellionThreshold
                      ? '불안'
                      : '안정';
                    return (
                      <tr
                        key={row.provinceId}
                        className="hover:bg-[#221911] transition-colors"
                      >
                        <td className="py-1.5 px-2.5 font-bold text-[#FFE9BE] whitespace-nowrap">
                          {row.castleName}{' '}
                          <span className="font-normal text-[#B7A07D]">({row.provinceName})</span>
                        </td>
                        <td
                          className={`py-1.5 px-2 text-right font-mono-num whitespace-nowrap ${
                            row.isRebellious || row.order < row.rebellionThreshold
                              ? 'text-[#FFA090]'
                              : 'text-[#9CF2C1]'
                          }`}
                        >
                          {row.order}% · {riskText}
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono-num text-[#93C5FD]">
                          {row.wallIntegrity}%
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono-num text-[#DFCAA2] whitespace-nowrap">
                          {row.garrisonTroops.toLocaleString()} / {row.threatTroops.toLocaleString()}
                        </td>
                        <td
                          className={`py-1.5 px-2 text-right font-mono-num whitespace-nowrap ${
                            row.winRatePct >= 62
                              ? 'text-[#75E29C]'
                              : row.winRatePct >= 44
                              ? 'text-[#F5CF6E]'
                              : 'text-[#FCA5A5]'
                          }`}
                        >
                          {row.winRatePct}% ({row.verdictLabel})
                        </td>
                        <td
                          className={`py-1.5 px-2 text-right font-mono-num whitespace-nowrap ${
                            row.totalNetGold >= 0 ? 'text-[#75E29C]' : 'text-[#FCA5A5]'
                          }`}
                        >
                          {row.totalNetGold >= 0 ? `+${row.totalNetGold}` : row.totalNetGold}
                        </td>
                        <td className="py-1.5 px-2.5 text-right whitespace-nowrap">
                          {onSelectCastle ? (
                            <button
                              type="button"
                              onClick={() => onSelectCastle(row.provinceId)}
                              className="px-2 py-0.5 rounded bg-[#2D2116] hover:bg-[#3F2E1E] border border-[#8D6C3E] text-[10.5px] font-bold text-[#FFE5A8] cursor-pointer"
                            >
                              관리
                            </button>
                          ) : (
                            <span className="text-[#8E7C64]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
});
CitadelRegionalD2Chart.displayName = 'CitadelRegionalD2Chart';
