import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Castle,
  CheckCircle2,
  Compass,
  Crown,
  Flag,
  HeartHandshake,
  Lock,
  MapPin,
  Shield,
  ShieldCheck,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  SUPPLY_ART,
  TROOP_CLASSES,
} from '../data/gameData';
import { formatRewardBundleLabel } from '../data/progressionData';
import {
  PROVINCE_CAMPAIGN_ACTS,
  PROVINCE_DEFS,
  PROVINCE_SCENARIO_LORE,
  buildProvinceSiegeMission,
  getEnemyDifficultyMilitiaInfo,
} from '../data/strategyExpansionData';
import { resolveBossMechanicForMission } from '../data/bossMechanicsData';
import { GameSaveState, MissionDef } from '../types/game';
import {
  computeProvinceRebellionChancePct,
  evaluateExpeditionMatchup,
  getImperialRank,
  getProvinceDomesticConfig,
  getTotalDailyTribute,
  isProvinceAttackable,
  normalizeProvinceStates,
} from '../utils/progressionLogic';
import { useDetailInspect } from '../context/DetailInspectContext';
import {
  evaluateCastleMatchup,
  normalizeCastleStates,
} from '../systems/territory/castleManagementSystem';
import { HeroPortrait } from './HeroPortrait';
import { SmartImg } from './SmartImg';

interface UnificationMapPanelProps {
  save: GameSaveState;
  compact?: boolean;
  compactLandscape?: boolean;
  onStartBattle: (mission: MissionDef) => void;
  onPatrolProvince?: (provinceId: string) => string;
  onPacifyProvince?: (provinceId: string) => string;
  onDevelopProvince?: (provinceId: string) => string;
  onOpenCastleManager?: (provinceId: string) => void;
}

export const UnificationMapPanel: React.FC<UnificationMapPanelProps> = ({
  save,
  compact = false,
  compactLandscape = false,
  onStartBattle,
  onPatrolProvince,
  onPacifyProvince,
  onDevelopProvince,
  onOpenCastleManager,
}) => {
  const isCompactView = compact || compactLandscape;
  const { inspectEnemy, inspectGeneric } = useDetailInspect();
  const conqueredIds = save.conqueredProvinceIds ?? [];
  const conqueredSet = useMemo(() => new Set(conqueredIds), [conqueredIds]);
  const rebelliousIds = save.rebelliousProvinceIds ?? [];
  const rebelliousSet = useMemo(() => new Set(rebelliousIds), [rebelliousIds]);
  const provinceStates = useMemo(
    () => normalizeProvinceStates(conqueredIds, save.provinceStates),
    [conqueredIds, save.provinceStates]
  );
  const castleStates = useMemo(
    () => normalizeCastleStates(conqueredIds, save.castleStates, save.day),
    [conqueredIds, save.castleStates, save.day]
  );

  const castleMatchupMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof evaluateCastleMatchup> | null> = {};
    for (const pid of conqueredIds) {
      const cState = castleStates[pid];
      const prov = PROVINCE_DEFS.find((p) => p.id === pid);
      if (cState && cState.activeThreat && prov) {
        map[pid] = evaluateCastleMatchup(cState, prov, save.roster, cState.activeThreat);
      } else {
        map[pid] = null;
      }
    }
    return map;
  }, [conqueredIds, castleStates, save.roster]);

  const rankInfo = useMemo(() => getImperialRank(conqueredIds), [conqueredIds]);
  const tribute = useMemo(
    () => getTotalDailyTribute(conqueredIds, provinceStates, rebelliousIds),
    [conqueredIds, provinceStates, rebelliousIds]
  );

  const nextFrontlineProv = useMemo(
    () => PROVINCE_DEFS.find((p) => !conqueredSet.has(p.id) && isProvinceAttackable(p.id, conqueredIds)),
    [conqueredIds, conqueredSet]
  );

  const defaultProvinceId = useMemo(() => {
    if (rebelliousIds.length > 0) return rebelliousIds[0];
    return nextFrontlineProv?.id ?? PROVINCE_DEFS[0].id;
  }, [rebelliousIds, nextFrontlineProv]);

  const [selectedProvId, setSelectedProvId] = useState<string>(defaultProvinceId);
  const [domesticFeedback, setDomesticFeedback] = useState<string | null>(null);
  const [conqueredTab, setConqueredTab] = useState<'DOMESTIC' | 'TRIBUTE'>('DOMESTIC');

  const selectedProv = useMemo(
    () => PROVINCE_DEFS.find((p) => p.id === selectedProvId) ?? PROVINCE_DEFS[0],
    [selectedProvId]
  );
  const siegeMission = useMemo(
    () => buildProvinceSiegeMission(selectedProv.id),
    [selectedProv.id]
  );
  const matchup = useMemo(
    () => evaluateExpeditionMatchup(save, siegeMission),
    [save, siegeMission]
  );

  const isConquered = conqueredSet.has(selectedProv.id);
  const isRebellious = isConquered && rebelliousSet.has(selectedProv.id);
  const isAttackable = isProvinceAttackable(selectedProv.id, conqueredIds);
  const provState = provinceStates[selectedProv.id] ?? { order: 80, domesticLv: 1 };
  const domesticCfg = getProvinceDomesticConfig(selectedProv);
  const rebelChancePct = computeProvinceRebellionChancePct(selectedProv, provState);

  const bossTpl = ENEMY_TEMPLATES[selectedProv.governorBossId];
  const bossClass = bossTpl ? TROOP_CLASSES[bossTpl.defaultClass] : null;
  const bossElem = bossTpl ? ELEMENT_INFO[bossTpl.element] : null;
  const enemyFormDef = FORMATIONS[selectedProv.enemyFormationId];
  const enemyFormName = enemyFormDef.name.split(' ')[0];
  const counterFormText =
    enemyFormDef.weakToList.length > 0
      ? enemyFormDef.weakToList
          .slice(0, 2)
          .map((f) => FORMATIONS[f].name.split(' ')[0])
          .join('·')
      : '균형 진형';

  const scenarioLore = PROVINCE_SCENARIO_LORE[selectedProv.id];
  const enemyMilitiaNormal = getEnemyDifficultyMilitiaInfo(selectedProv.difficulty, false);
  const enemyMilitiaBoss = getEnemyDifficultyMilitiaInfo(selectedProv.difficulty, true);
  const terrainSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const row of siegeMission.tiles) {
      for (const cell of row) {
        counts[cell] = (counts[cell] ?? 0) + 1;
      }
    }
    const items: { key: string; label: string; count: number; cls: string }[] = [
      { key: 'FOREST', label: '숲', count: counts.FOREST ?? 0, cls: 'bg-[#1A2F16] border-[#609E4A]/75 text-[#D2F5BF]' },
      { key: 'WATERSIDE', label: '물가', count: counts.WATERSIDE ?? 0, cls: 'bg-[#0C3342] border-[#67E8F9]/75 text-[#CFFAFE]' },
      { key: 'SWAMP', label: '늪', count: counts.SWAMP ?? 0, cls: 'bg-[#212B17] border-[#9FBF68]/75 text-[#E4F4C4]' },
      { key: 'RIVER', label: '강', count: counts.RIVER ?? 0, cls: 'bg-[#0E2E47] border-[#7DD3FC]/70 text-[#BAE6FD]' },
      { key: 'MOUNTAIN', label: '산', count: counts.MOUNTAIN ?? 0, cls: 'bg-[#2B251F] border-[#A89476]/70 text-[#E6D6BC]' },
      { key: 'FORTRESS', label: '성채', count: counts.FORTRESS ?? 0, cls: 'bg-[#332718] border-[#DFB970]/70 text-[#FDECC4]' },
    ];
    return items.filter((it) => it.count > 0);
  }, [siegeMission.tiles]);

  const routeEdges = useMemo(() => {
    const seen = new Set<string>();
    const edges: {
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      secured: boolean;
      frontline: boolean;
    }[] = [];
    for (const p of PROVINCE_DEFS) {
      for (const nId of p.neighbors) {
        const key = [p.id, nId].sort().join('__');
        if (seen.has(key)) continue;
        seen.add(key);
        const nb = PROVINCE_DEFS.find((x) => x.id === nId);
        if (!nb) continue;
        const pOwned = conqueredSet.has(p.id) && !rebelliousSet.has(p.id);
        const nOwned = conqueredSet.has(nb.id) && !rebelliousSet.has(nb.id);
        edges.push({
          key,
          x1: p.mapX,
          y1: p.mapY,
          x2: nb.mapX,
          y2: nb.mapY,
          secured: pOwned && nOwned,
          frontline: pOwned !== nOwned,
        });
      }
    }
    return edges;
  }, [conqueredSet, rebelliousSet]);

  const food = save.food ?? 0;
  const herbs = save.herbs ?? 0;
  const giftWine = save.giftWine ?? 0;
  const gold = save.gold ?? 0;
  const wood = save.wood ?? 0;
  const iron = save.iron ?? 0;
  const stoneMat = save.stone ?? 0;

  const powerTotal = Math.max(1, matchup.allyPower + matchup.enemyPower);
  const allySharePct = Math.max(12, Math.min(88, Math.round((matchup.allyPower / powerTotal) * 100)));

  const maxDomesticLv = 5;
  const patrolOrderGain = 18;
  const pacifyOrderGain = 25;
  const tierDomesticStep = selectedProv.tier === 3 ? 0.3 : selectedProv.tier === 2 ? 0.25 : 0.2;
  const baseTierLootBonus = selectedProv.tier === 3 ? 0.5 : selectedProv.tier === 2 ? 0.25 : 0;
  const lootMultiplier = (1 + baseTierLootBonus) * (1 + (provState.domesticLv - 1) * tierDomesticStep);

  const tierStars = '★'.repeat(selectedProv.tier);

  return (
    <div
      data-testid="unification-map-panel"
      className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain @xl:grid @xl:grid-cols-12 @xl:overflow-hidden"
    >
      {/* Left 7 Cols: Grand Strategy Map Table */}
      <div
        className={`shrink-0 @xl:h-full @xl:col-span-7 relative min-h-0 overflow-hidden border-b @xl:border-b-0 @xl:border-r border-[#57422B] bg-[#110D0A] flex flex-col ${
          compactLandscape ? 'h-[260px]' : compact ? 'h-[310px]' : 'h-[370px]'
        }`}
      >
        {/* Top Docked Imperial Command Bar (Clean single-line header, never overlaps map cities) */}
        <div
          className={`relative z-20 shrink-0 flex items-center justify-between gap-2 border-b border-[#5D4329] bg-gradient-to-r from-[#1D150E] via-[#271C12] to-[#1D150E] ${
            isCompactView ? 'px-2 py-1' : 'px-3 py-1.5'
          }`}
        >
          <div className="min-w-0 flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-[#F2C15A] shrink-0" />
            <span className={`${isCompactView ? 'text-[10.5px]' : 'text-xs'} font-bold text-[#FAF0DC] truncate`}>
              {rankInfo.current.title}
            </span>
            <span className="text-[10px] font-mono-num text-[#5ED098] shrink-0">
              전군 +{rankInfo.current.allStatsPct}%
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#14100C] border border-[#4D3B26] text-[#DFCAA2]">
              점령 <strong className="text-[#5ED098]">{conqueredIds.length}</strong>/12주
            </span>
            <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#14100C] border border-[#4D3B26] text-[#E5BC66]">
              조공 +{tribute.gold}
              {tribute.wood + tribute.iron + tribute.stoneMat > 0
                ? ` · 자재+${tribute.wood + tribute.iron + tribute.stoneMat}`
                : ''}
            </span>
            {conqueredIds.length > 0 && onOpenCastleManager && (
              <button
                type="button"
                data-testid="unification-header-open-castles"
                onClick={() =>
                  onOpenCastleManager(
                    conqueredSet.has(selectedProv.id) ? selectedProv.id : conqueredIds[0]
                  )
                }
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-[#D4A853] bg-[#2D2011] text-[#FFE8B3] hover:bg-[#3B2B17] text-[9.5px] font-bold cursor-pointer whitespace-nowrap"
              >
                <Castle className="w-2.5 h-2.5" />
                <span>성채 관리</span>
              </button>
            )}
            {(rebelliousIds.length > 0 || nextFrontlineProv) && (
              <button
                type="button"
                onClick={() => {
                  const jumpId = rebelliousIds[0] ?? nextFrontlineProv?.id;
                  if (jumpId) {
                    setSelectedProvId(jumpId);
                    setDomesticFeedback(null);
                  }
                }}
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] font-bold cursor-pointer whitespace-nowrap ${
                  rebelliousIds.length > 0
                    ? 'border-[#FF6B5B] bg-[#3E1414] text-[#FFD0C8]'
                    : 'border-[#D4A853] bg-[#2D2011] text-[#FFE8B3] hover:bg-[#3B2B17]'
                }`}
              >
                <Compass className="w-2.5 h-2.5" />
                <span>{rebelliousIds.length > 0 ? '반란지' : '최전선'}</span>
              </button>
            )}
          </div>
        </div>

        {/* 4-Act Unification Campaign Progress Strip */}
        <div className="relative z-20 shrink-0 grid grid-cols-4 gap-1 border-b border-[#4A3826] bg-[#140F0B] px-1.5 py-1">
          {PROVINCE_CAMPAIGN_ACTS.map((act) => {
            const cleared = act.provinceIds.filter((id) => conqueredSet.has(id)).length;
            const total = act.provinceIds.length;
            const isCurrentAct = scenarioLore?.act === act.act;
            const isDone = cleared >= total;
            return (
              <button
                key={act.act}
                type="button"
                data-testid={`unification-act-${act.act}`}
                onClick={() => {
                  const nextTarget =
                    act.provinceIds.find((id) => !conqueredSet.has(id)) ?? act.provinceIds[0];
                  setSelectedProvId(nextTarget);
                  setDomesticFeedback(null);
                }}
                title={`${act.title} — ${act.subtitle}`}
                className={`rounded px-1.5 py-[3px] border text-left transition-colors cursor-pointer ${
                  isCurrentAct
                    ? 'bg-[#281E14] border-[#E5BC66]'
                    : isDone
                    ? 'bg-[#14261C] border-[#4CA97E]/70'
                    : 'bg-[#18130E] border-[#3C2F22] hover:border-[#785E3E]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[9.5px] leading-none">
                  <span
                    className="font-bold truncate"
                    style={{ color: isDone ? '#8CF0BF' : isCurrentAct ? '#FFE8B3' : '#C8B89A' }}
                  >
                    제{act.act}장
                  </span>
                  <span className="font-mono-num font-bold text-[#EAE0CC]">
                    {cleared}/{total}
                  </span>
                </div>
                <div className="mt-[2.5px] h-[2.5px] rounded-full bg-[#0C0A08] overflow-hidden">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${Math.round((cleared / total) * 100)}%`,
                      backgroundColor: isDone ? '#5ED098' : act.accent,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Map Canvas */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <SmartImg
            src={BACKDROP_WAR_MAP}
            alt="중원 12주 천하통일 지도"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover opacity-72"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(16,13,10,0.16) 28%, rgba(10,8,6,0.82) 100%)',
            }}
          />

          {/* Territory Supply & Siege Lines */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
          >
            {routeEdges.map((edge) => (
              <line
                key={edge.key}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke={
                  edge.secured
                    ? '#5ED098'
                    : edge.frontline
                    ? '#F2C15A'
                    : '#7A6852'
                }
                strokeOpacity={edge.secured ? 0.8 : edge.frontline ? 0.65 : 0.3}
                strokeWidth={edge.secured ? 0.95 : edge.frontline ? 0.7 : 0.45}
                strokeDasharray={edge.secured ? undefined : '1.8 1.4'}
              />
            ))}
          </svg>

          {/* 12 Fortified Province Pins */}
          {PROVINCE_DEFS.map((prov) => {
            const owned = conqueredSet.has(prov.id);
            const rebel = owned && rebelliousSet.has(prov.id);
            const open = isProvinceAttackable(prov.id, conqueredIds);
            const isSel = prov.id === selectedProv.id;
            const pState = provinceStates[prov.id];
            const pinName = prov.id === 'sili' ? '낙양' : prov.name;

            return (
              <button
                key={prov.id}
                type="button"
                data-testid={`province-node-${prov.id}`}
                onClick={() => {
                  setSelectedProvId(prov.id);
                  setDomesticFeedback(null);
                }}
                style={{
                  left: `${prov.mapX}%`,
                  top: `${prov.mapY}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute flex flex-col items-center group cursor-pointer transition-transform ${
                  isSel ? 'scale-110 z-30' : open || rebel ? 'hover:scale-105 z-20' : 'hover:scale-105 z-10'
                }`}
              >
                {/* Territory Aura */}
                {(rebel || (open && !owned) || isSel) && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -inset-1 rounded-full ${
                      rebel
                        ? 'bg-[#FF5A47]/45'
                        : isSel
                        ? 'bg-[#F2C15A]/35'
                        : 'bg-[#E05A47]/30'
                    }`}
                  />
                )}

                <div
                  className={`relative flex items-center justify-center rounded-md border-2 shadow-lg transition-colors ${
                    isCompactView ? 'w-6 h-6' : 'w-7 h-7 sm:w-8 sm:h-8'
                  } ${
                    rebel
                      ? 'bg-[#4E1414] border-[#FF6B5B] text-[#FFE0DB]'
                      : isSel
                      ? 'bg-[#3D2812] border-[#F6CF72] text-[#FFF4D1]'
                      : owned
                      ? 'bg-[#173626] border-[#5ED098] text-[#8CF0BF]'
                      : open
                      ? 'bg-[#321716] border-[#E86652] text-[#FFC6BC]'
                      : 'bg-[#161310]/90 border-[#4A3C2E] text-[#7D6E5D]'
                  }`}
                >
                  {rebel ? (
                    <AlertTriangle className="w-3 h-3" />
                  ) : owned ? (
                    <Flag className="w-3 h-3" />
                  ) : open ? (
                    <Swords className="w-3 h-3" />
                  ) : (
                    <Lock className="w-2.5 h-2.5" />
                  )}
                </div>

                {/* Compact City Name Plate */}
                <div
                  className={`mt-0.5 px-1.5 py-[1px] rounded bg-[#14100C]/95 border text-center leading-tight whitespace-nowrap shadow ${
                    rebel
                      ? 'border-[#FF6B5B] text-[#FFB0A6]'
                      : isSel
                      ? 'border-[#F2C15A] text-[#FFF3D1]'
                      : owned
                      ? 'border-[#4CA97E]/75 text-[#89E8BA]'
                      : open
                      ? 'border-[#B8634B] text-[#FFE2B8]'
                      : 'border-[#32281E] text-[#8F806C]'
                  }`}
                >
                  <span className={`${isCompactView ? 'text-[9px]' : 'text-[9.5px]'} font-bold`}>
                    {pinName}
                  </span>
                  {owned && (() => {
                    const cState = castleStates[prov.id];
                    const match = castleMatchupMap[prov.id] ?? null;
                    const needsAlert =
                      !rebel &&
                      cState &&
                      (cState.wallIntegrity < 60 || (match && match.winRatePct < 50));
                    return (
                      <>
                        {!isCompactView && cState && (
                          <div className="text-[8px] font-mono-num leading-none mt-[1px] text-[#DFCAA2]">
                            {cState.garrisonTroops}명 · {match ? `${match.winRatePct}%` : `벽${cState.wallIntegrity}%`}
                            {needsAlert ? ' !' : ''}
                          </div>
                        )}
                        {!rebel && pState && (
                          <div className="w-full h-[2px] rounded-full bg-[#24322A] overflow-hidden mt-[1px]">
                            <div
                              className="h-full"
                              style={{
                                width: `${Math.max(8, pState.order)}%`,
                                backgroundColor:
                                  pState.order >= 65 ? '#5ED098' : pState.order >= 40 ? '#F2C15A' : '#FF7664',
                              }}
                            />
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Slim Map Legend */}
        <div className="relative z-20 shrink-0 px-2.5 py-1 border-t border-[#4B3826] bg-[#14100C]/95 flex items-center justify-between gap-2 text-[9.5px] text-[#B8A890]">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1 text-[#89E8BA]">
              <span className="w-2 h-2 rounded-sm bg-[#5ED098]" />
              아군
            </span>
            <span className="inline-flex items-center gap-1 text-[#FFB8AD]">
              <span className="w-2 h-2 rounded-sm bg-[#E86652]" />
              공략 가능
            </span>
            <span className="inline-flex items-center gap-1 text-[#8F806C]">
              <span className="w-2 h-2 rounded-sm bg-[#4A3C2E]" />
              봉쇄
            </span>
            {rebelliousIds.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[#FF7664] font-bold">
                <span className="w-2 h-2 rounded-sm bg-[#FF6B5B]" />
                반란
              </span>
            )}
          </div>
          <span className="truncate text-[#C8B89A]">
            전쟁터 선택 후 우측에서 출정 또는 내정 관리
          </span>
        </div>
      </div>

      {/* Right 5 Cols: Authentic Command Dossier (Zero Truncation Clutter, Fits One Screen) */}
      <div
        className={`@xl:col-span-5 flex flex-col justify-between @xl:min-h-0 @xl:overflow-y-auto overscroll-contain bg-gradient-to-b from-[#231B14] via-[#1C1610] to-[#15110C] ${
          isCompactView ? 'p-2 gap-1' : 'p-3.5 gap-2'
        }`}
      >
        <div className={isCompactView ? 'space-y-1.5' : 'space-y-2'}>
          {/* 1. Province Header Plaque */}
          <div className="border-b border-[#4A3828] pb-1.5 space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className={`${isCompactView ? 'text-sm' : 'text-base @2xl:text-lg'} font-bold text-[#F8EBD2] truncate`}>
                  {selectedProv.name} ({selectedProv.hanja})
                </h2>
                <span
                  className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold shrink-0 ${
                    isRebellious
                      ? 'border-[#FF6B5B]/80 bg-[#3B1313] text-[#FFB0A6]'
                      : isConquered
                      ? 'border-[#4CA97E]/70 bg-[#15281F] text-[#89E8BA]'
                      : isAttackable
                      ? 'border-[#E05A47]/70 bg-[#2E1715] text-[#FFB8AD]'
                      : 'border-[#4A3C2E] bg-[#181410] text-[#9E8E78]'
                  }`}
                >
                  {isRebellious ? '반란 봉기' : isConquered ? '아군 영지' : isAttackable ? '공략 가능' : '봉쇄됨'}
                </span>
              </div>
              <span className="text-[10.5px] font-mono-num font-bold text-[#E5BC66] shrink-0">
                {tierStars} · Lv.{selectedProv.recommendedLevel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-[10px] text-[#C4B49C]">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-[#D4A853] shrink-0" />
                {selectedProv.regionLabel} · {selectedProv.factionName}
              </span>
              <span className="shrink-0 text-[#DFCAA2]">진형 {enemyFormName}</span>
            </div>

            {scenarioLore && (
              <div className="pt-1 mt-1 border-t border-[#3A2C1E]/80 space-y-0.5">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[10.5px] font-black text-[#F5D689] truncate">
                    제{scenarioLore.act}장 · {scenarioLore.chapterTitle}
                  </span>
                  {enemyMilitiaNormal.pct > 0 && (
                    <span
                      data-testid="province-enemy-militia-badge"
                      className="shrink-0 px-1.5 py-[1px] rounded bg-[#3A1614] border border-[#E06B58]/80 text-[9px] font-mono-num font-bold text-[#FFD0C4]"
                    >
                      적 의병 +{enemyMilitiaNormal.pct}% (보스+{enemyMilitiaBoss.pct}%)
                    </span>
                  )}
                </div>
                <p className="text-[10px] italic text-[#E2D2B6]/90 leading-snug">
                  {scenarioLore.quote}
                </p>
                <p className="text-[9.5px] text-[#9ED8BA] leading-snug">
                  ▸ {scenarioLore.tacticalHint}
                </p>
              </div>
            )}

            {terrainSummary.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 pt-1">
                {terrainSummary.map((ts) => (
                  <span
                    key={ts.key}
                    className={`inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded border text-[9px] font-bold ${ts.cls}`}
                  >
                    <span>{ts.label}</span>
                    <span className="font-mono-num opacity-90">{ts.count}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Conquered Dossier Mode Tabs (Cleanly separates Governance & Tribute without stacking clutter) */}
          {isConquered && (
            <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#120E0A] border border-[#453526]">
              <button
                type="button"
                onClick={() => setConqueredTab('DOMESTIC')}
                className={`py-1 rounded text-[10.5px] font-bold transition-colors cursor-pointer ${
                  conqueredTab === 'DOMESTIC'
                    ? 'bg-[#223228] border border-[#5ED098]/70 text-[#D7FFE9]'
                    : 'text-[#A8967E] hover:text-[#EAE0D0]'
                }`}
              >
                치안 · 내정 관리
              </button>
              <button
                type="button"
                onClick={() => setConqueredTab('TRIBUTE')}
                className={`py-1 rounded text-[10.5px] font-bold transition-colors cursor-pointer ${
                  conqueredTab === 'TRIBUTE'
                    ? 'bg-[#2C2014] border border-[#E5BC66]/70 text-[#FFF2D6]'
                    : 'text-[#A8967E] hover:text-[#EAE0D0]'
                }`}
              >
                일일 조공 · 수비군
              </button>
            </div>
          )}

          {/* 2A. Conquered Domestic Governance Panel */}
          {isConquered && conqueredTab === 'DOMESTIC' && (
            <div
              data-testid="province-domestic-panel"
              className={`rounded-lg border p-2 space-y-1.5 text-xs ${
                isRebellious
                  ? 'border-[#E05A47] bg-[#281312]'
                  : 'border-[#4D785F] bg-[#121D17]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="font-extrabold text-[#D7FFE9] flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#5ED098]" />
                  <span>{domesticCfg.tierLabel}</span>
                </span>
                <span className="font-mono-num">
                  내정 <strong className="text-[#6BB5F5]">Lv.{provState.domesticLv}/{maxDomesticLv}</strong>
                </span>
              </div>

              {/* Visual Public Order Meter */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-[10px] font-mono-num">
                  <span className="text-[#C8B89A]">
                    치안{' '}
                    <strong
                      className={
                        provState.order >= 65
                          ? 'text-[#5ED098]'
                          : provState.order >= 40
                          ? 'text-[#F2C15A]'
                          : 'text-[#FF7664]'
                      }
                    >
                      {provState.order}/100
                    </strong>
                    <span className="text-[#8F806C]"> (경계 {domesticCfg.rebellionThreshold})</span>
                  </span>
                  <span className="text-[#C8B89A]">
                    반란 위험{' '}
                    <strong className={rebelChancePct === 0 ? 'text-[#5ED098]' : 'text-[#FF7664]'}>
                      {isRebellious ? '발발' : `${rebelChancePct}%`}
                    </strong>
                    {' · '}조공 <strong className="text-[#E5BC66]">×{lootMultiplier.toFixed(2)}</strong>
                  </span>
                </div>
                <div className="relative h-2 rounded-full bg-[#0C1410] border border-[#344C3D] overflow-hidden">
                  <div
                    className="h-full transition-all duration-200"
                    style={{
                      width: `${provState.order}%`,
                      backgroundColor:
                        provState.order >= 65 ? '#5ED098' : provState.order >= 40 ? '#F2C15A' : '#FF7664',
                    }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#FF7664]/85"
                    style={{ left: `${domesticCfg.rebellionThreshold}%` }}
                    title={`반란 위험 임계치 (${domesticCfg.rebellionThreshold})`}
                  />
                </div>
              </div>

              {!isRebellious ? (
                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    data-testid="province-patrol-btn"
                    disabled={gold < domesticCfg.patrolCost.gold || food < domesticCfg.patrolCost.food || provState.order >= 100}
                    onClick={() => onPatrolProvince && setDomesticFeedback(onPatrolProvince(selectedProv.id))}
                    className="px-1.5 py-1.5 rounded border border-[#4CA97E]/60 bg-[#172B20] hover:bg-[#1E3A2B] disabled:opacity-45 disabled:cursor-not-allowed text-center cursor-pointer transition-colors"
                  >
                    <div className="text-[10px] font-bold text-[#89E8BA] flex items-center justify-center gap-1">
                      <Shield className="w-3 h-3" />
                      치안 순찰
                    </div>
                    <div className="text-[9px] text-[#C8B89A] font-mono-num mt-0.5">
                      +{patrolOrderGain} · 은{domesticCfg.patrolCost.gold} 식{domesticCfg.patrolCost.food}
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="province-pacify-btn"
                    disabled={
                      gold < domesticCfg.pacifyCost.gold ||
                      giftWine < domesticCfg.pacifyCost.giftWine ||
                      herbs < domesticCfg.pacifyCost.herbs ||
                      provState.order >= 100
                    }
                    onClick={() => onPacifyProvince && setDomesticFeedback(onPacifyProvince(selectedProv.id))}
                    className="px-1.5 py-1.5 rounded border border-[#D4A853]/60 bg-[#291F12] hover:bg-[#3A2B18] disabled:opacity-45 disabled:cursor-not-allowed text-center cursor-pointer transition-colors"
                  >
                    <div className="text-[10px] font-bold text-[#F5D689] flex items-center justify-center gap-1">
                      <HeartHandshake className="w-3 h-3" />
                      민심 안무
                    </div>
                    <div className="text-[9px] text-[#C8B89A] font-mono-num mt-0.5">
                      +{pacifyOrderGain} · 은{domesticCfg.pacifyCost.gold} 주{domesticCfg.pacifyCost.giftWine} 약{domesticCfg.pacifyCost.herbs}
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="province-develop-btn"
                    disabled={
                      provState.domesticLv >= maxDomesticLv ||
                      gold < domesticCfg.developCost.gold ||
                      wood < domesticCfg.developCost.wood ||
                      iron < domesticCfg.developCost.iron ||
                      stoneMat < domesticCfg.developCost.stoneMat
                    }
                    onClick={() => onDevelopProvince && setDomesticFeedback(onDevelopProvince(selectedProv.id))}
                    className="px-1.5 py-1.5 rounded border border-[#6BB5F5]/60 bg-[#142232] hover:bg-[#1A2D42] disabled:opacity-45 disabled:cursor-not-allowed text-center cursor-pointer transition-colors"
                  >
                    <div className="text-[10px] font-bold text-[#93C5FD] flex items-center justify-center gap-1">
                      <Building2 className="w-3 h-3" />
                      내정 개발
                    </div>
                    <div className="text-[9px] text-[#C8B89A] font-mono-num mt-0.5">
                      {provState.domesticLv >= maxDomesticLv
                        ? '최대 Lv'
                        : `은${domesticCfg.developCost.gold} 목${domesticCfg.developCost.wood} 철${domesticCfg.developCost.iron}`}
                    </div>
                  </button>
                </div>
              ) : (
                <div className="text-[10.5px] font-bold text-[#FFB0A6]">
                  반란군 봉기로 일일 조공이 중단되었습니다. 즉시 진압군을 출정시키세요!
                </div>
              )}

              {onOpenCastleManager && (
                <button
                  type="button"
                  data-testid={`unification-open-castle-${selectedProv.id}`}
                  onClick={() => onOpenCastleManager(selectedProv.id)}
                  className="w-full py-1.5 px-2.5 rounded-lg bg-gradient-to-r from-[#3D2C18] via-[#4E381F] to-[#3D2C18] hover:brightness-110 border border-[#D4A853] text-[10.5px] font-extrabold text-[#FFF0CE] cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>치소 성채 도독부 · 관직·타워·방어전 시뮬 관리 →</span>
                </button>
              )}

              {domesticFeedback && (
                <div className="text-[10px] font-semibold text-[#89E8BA]">
                  {domesticFeedback}
                </div>
              )}
            </div>
          )}

          {/* 2B. Garrison Preview + Matchup Power Bar (Shown when Unconquered OR on Tribute Tab) */}
          {(!isConquered || conqueredTab === 'TRIBUTE') && bossTpl && bossClass && bossElem && (
            <div className="rounded-lg border border-[#6B4E31] bg-[#18120D] p-2 space-y-1.5">
              <div className="flex items-center gap-2">
                <HeroPortrait
                  src={bossTpl.portraitUrl}
                  name={bossTpl.name}
                  element={bossTpl.element}
                  size={isCompactView ? 'xs' : 'sm'}
                  isEnemy
                  onClick={() =>
                    inspectEnemy({
                      enemyId: selectedProv.governorBossId,
                      level: selectedProv.recommendedLevel,
                      isBoss: true,
                      bossMechanicId: resolveBossMechanicForMission(siegeMission)?.id,
                    })
                  }
                  title={`${bossTpl.name} 상세정보`}
                  className={`border-[#F2C15A] shrink-0 shadow ${isCompactView ? '!w-8 !h-8' : ''}`}
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className="font-black text-[#FFF4DC] truncate">
                      수비 총수 · {bossTpl.name}
                    </span>
                    <span className="text-[10px] text-[#D7C4A5] shrink-0">
                      {bossClass.name} · <span style={{ color: bossElem.color }}>{bossElem.name}</span> · {siegeMission.enemies.length}부대
                    </span>
                  </div>

                  {/* Power Comparison Meter */}
                  <div className="flex items-center justify-between text-[10px] font-mono-num">
                    <span className="text-[#B7A68F]">
                      아군 <strong className="text-[#5ED098]">{matchup.allyPower.toLocaleString()}</strong> vs 적{' '}
                      <strong className="text-[#F06A59]">{matchup.enemyPower.toLocaleString()}</strong>
                    </span>
                    <span className="font-bold" style={{ color: matchup.verdictColor }}>
                      {matchup.verdictLabel}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#2E1614] overflow-hidden flex">
                    <div
                      className="h-full bg-gradient-to-r from-[#3FA874] to-[#5ED098]"
                      style={{ width: `${allySharePct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-[9.5px] text-[#B7A68F] pt-0.5 border-t border-[#2E2217]">
                <span>
                  적 진형 <strong className="text-[#F06A59]">{enemyFormName}</strong> · 추천{' '}
                  <strong className="text-[#5ED098]">{counterFormText}</strong>
                </span>
                <span className="truncate">{matchup.troopTip}</span>
              </div>
            </div>
          )}

          {/* 2C. Clean Side-by-Side Conquest Loot & Daily Tribute Cards */}
          {(!isConquered || conqueredTab === 'TRIBUTE') && (
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  inspectGeneric({
                    title: `${selectedProv.name} (${selectedProv.hanja}) 점령 보상`,
                    subtitle: `${selectedProv.factionName} · ${domesticCfg.tierLabel}`,
                    badge: isConquered ? '수령 완료' : '최초 점령 보상',
                    accentColor: '#F2C15A',
                    imageUrl: SUPPLY_ART.scroll,
                    summary: formatRewardBundleLabel(selectedProv.captureReward),
                    details: [
                      `최초 점령 전리품: ${formatRewardBundleLabel(selectedProv.captureReward)}`,
                      `일일 조공: ${selectedProv.dailyTributeLabel}`,
                    ],
                  })
                }
                className="text-left rounded-lg border border-[#6E5333] bg-[#16110C] hover:border-[#D4A853] p-1.5 space-y-0.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold text-[#F2C15A] inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    점령 전리품
                  </span>
                  <span className={isConquered ? 'text-[#5ED098] font-bold' : 'text-[#DFCAA2]'}>
                    {isConquered ? '완료' : '최초 1회'}
                  </span>
                </div>
                <div className="text-[9.5px] text-[#F5E6C8] leading-snug line-clamp-2">
                  {formatRewardBundleLabel(selectedProv.captureReward)}
                </div>
              </button>

              <div className="rounded-lg border border-[#3B624B] bg-[#111B15] p-1.5 space-y-0.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold text-[#7BE3B0] inline-flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    일일 조공
                  </span>
                  {isConquered && !isRebellious && (
                    <span className="inline-flex items-center gap-0.5 text-[#7BE3B0] font-bold">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      수령중
                    </span>
                  )}
                </div>
                <div className="text-[9.5px] text-[#D7FFE9] leading-snug line-clamp-2">
                  {selectedProv.dailyTributeLabel}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Pinned Launch Siege CTA */}
        <div className="shrink-0 border-t border-[#4A3828] pt-1.5 space-y-1">
          {!isAttackable && (
            <div className="text-[10px] text-[#F06A59] text-center font-semibold">
              인접 주({selectedProv.neighbors
                .map((id) => PROVINCE_DEFS.find((p) => p.id === id)?.name)
                .filter(Boolean)
                .join('·')}) 점령 후 출정 가능
            </div>
          )}
          <button
            type="button"
            disabled={!isAttackable || save.formationSlots.length === 0}
            onClick={() => onStartBattle(siegeMission)}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-lg font-bold transition-all whitespace-nowrap ${
              isCompactView ? 'py-1.5 text-xs' : 'py-2 text-sm'
            } ${
              isAttackable && save.formationSlots.length > 0
                ? 'bg-gradient-to-r from-[#B83232] via-[#D64242] to-[#B83232] hover:brightness-110 border border-[#E8A559]/75 text-[#FFF7E8] cursor-pointer shadow'
                : 'bg-[#262019] border border-[#3E3328] text-[#7A6B5A] cursor-not-allowed'
            }`}
          >
            <Swords className="w-4 h-4" />
            <span>
              {isRebellious
                ? `${selectedProv.name} 반란 진압 출정`
                : isConquered
                ? `${selectedProv.name} 방어 연무`
                : `${selectedProv.name} 점령 출정`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
