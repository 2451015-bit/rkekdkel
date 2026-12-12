import React, { useMemo, useState } from 'react';
import { CheckCircle2, Crown, Flag, Lock, MapPin, Shield, Swords } from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  SUPPLY_ART,
  TROOP_CLASSES,
  WEATHER_INFO,
} from '../data/gameData';
import { formatRewardBundleLabel } from '../data/progressionData';
import {
  PROVINCE_DEFS,
  buildProvinceSiegeMission,
} from '../data/strategyExpansionData';
import { resolveBossMechanicForMission } from '../data/bossMechanicsData';
import { GameSaveState, MissionDef } from '../types/game';
import {
  evaluateExpeditionMatchup,
  getImperialRank,
  getTotalDailyTribute,
  isProvinceAttackable,
} from '../utils/progressionLogic';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait } from './HeroPortrait';
import { SmartImg } from './SmartImg';

interface UnificationMapPanelProps {
  save: GameSaveState;
  compact?: boolean;
  onStartBattle: (mission: MissionDef) => void;
}

export const UnificationMapPanel: React.FC<UnificationMapPanelProps> = ({
  save,
  compact = false,
  onStartBattle,
}) => {
  const { inspectEnemy, inspectGeneric } = useDetailInspect();
  const conqueredIds = save.conqueredProvinceIds ?? [];
  const conqueredSet = useMemo(() => new Set(conqueredIds), [conqueredIds]);
  const rankInfo = useMemo(() => getImperialRank(conqueredIds), [conqueredIds]);
  const tribute = useMemo(() => getTotalDailyTribute(conqueredIds), [conqueredIds]);

  const defaultProvinceId = useMemo(() => {
    const nextOpen = PROVINCE_DEFS.find(
      (p) => !conqueredSet.has(p.id) && isProvinceAttackable(p.id, conqueredIds)
    );
    return nextOpen?.id ?? PROVINCE_DEFS[0].id;
  }, [conqueredIds, conqueredSet]);

  const [selectedProvId, setSelectedProvId] = useState<string>(defaultProvinceId);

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
  const isAttackable = isProvinceAttackable(selectedProv.id, conqueredIds);
  const bossTpl = ENEMY_TEMPLATES[selectedProv.governorBossId];
  const bossClass = bossTpl ? TROOP_CLASSES[bossTpl.defaultClass] : null;
  const bossElem = bossTpl ? ELEMENT_INFO[bossTpl.element] : null;
  const enemyFormName = FORMATIONS[selectedProv.enemyFormationId].name.split(' ')[0];

  const routeEdges = useMemo(() => {
    const seen = new Set<string>();
    const edges: { key: string; x1: number; y1: number; x2: number; y2: number; secured: boolean }[] = [];
    for (const p of PROVINCE_DEFS) {
      for (const nId of p.neighbors) {
        const key = [p.id, nId].sort().join('__');
        if (seen.has(key)) continue;
        seen.add(key);
        const nb = PROVINCE_DEFS.find((x) => x.id === nId);
        if (!nb) continue;
        edges.push({
          key,
          x1: p.mapX,
          y1: p.mapY,
          x2: nb.mapX,
          y2: nb.mapY,
          secured: conqueredSet.has(p.id) && conqueredSet.has(nb.id),
        });
      }
    }
    return edges;
  }, [conqueredSet]);

  return (
    <div
      data-testid="unification-map-panel"
      className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain @xl:grid @xl:grid-cols-12 @xl:overflow-hidden"
    >
      {/* Left 7 Cols: 12-Province Conquest Map */}
      <div className="shrink-0 h-[310px] sm:h-[360px] @xl:h-full @xl:col-span-7 relative min-h-0 overflow-hidden border-b @xl:border-b-0 @xl:border-r border-[#57422B] bg-[#120F0C] flex flex-col">
        <SmartImg
          src={BACKDROP_WAR_MAP}
          alt="중원 12주 천하통일 지도"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(18,14,10,0.28) 25%, rgba(12,10,8,0.85) 100%)',
          }}
        />

        {/* Top Plaque: Imperial Rank & Territory Count */}
        <div
          className={`relative z-10 shrink-0 flex items-center justify-between gap-2 ${
            compact ? 'p-2' : 'p-3.5'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-[#7A5E3B]/90 bg-[#17120D]/92 backdrop-blur-sm shadow">
            <Crown className="w-3.5 h-3.5 text-[#F2C15A] shrink-0" />
            <span className={`${compact ? 'text-[11px]' : 'text-xs'} font-bold text-[#FAF0DC]`}>
              작위: {rankInfo.current.title} ({rankInfo.current.hanja})
            </span>
            {!compact && (
              <span className="text-[11px] font-mono-num text-[#5ED098]">
                · 전군 공방 +{rankInfo.current.allStatsPct}%
              </span>
            )}
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-[#5D4930]/85 bg-[#17120D]/92 backdrop-blur-sm text-[11px] font-mono-num text-[#DFCAA2]">
            <span>
              점령 <strong className="text-[#5ED098]">{conqueredIds.length}</strong> / 12주
            </span>
            {!compact && tribute.gold > 0 && (
              <span>· 일일 조공 은화 +{tribute.gold}</span>
            )}
          </div>
        </div>

        {/* Interactive Node Map */}
        <div className="relative z-10 flex-1 min-h-0">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {routeEdges.map((edge) => (
              <line
                key={edge.key}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke={edge.secured ? '#5ED098' : '#C99E4C'}
                strokeOpacity={edge.secured ? 0.72 : 0.35}
                strokeWidth={edge.secured ? 0.85 : 0.55}
                strokeDasharray={edge.secured ? undefined : '1.6 1.4'}
              />
            ))}
          </svg>

          {PROVINCE_DEFS.map((prov) => {
            const owned = conqueredSet.has(prov.id);
            const open = isProvinceAttackable(prov.id, conqueredIds);
            const isSel = prov.id === selectedProv.id;

            return (
              <button
                key={prov.id}
                type="button"
                onClick={() => setSelectedProvId(prov.id)}
                style={{
                  left: `${prov.mapX}%`,
                  top: `${prov.mapY}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute flex flex-col items-center group cursor-pointer transition-transform ${
                  isSel ? 'scale-110 z-20' : 'hover:scale-105 z-10'
                }`}
              >
                <div
                  className={`flex items-center justify-center rounded-lg border-2 shadow-lg transition-colors ${
                    compact ? 'w-7 h-7' : 'w-9 h-9'
                  } ${
                    isSel
                      ? 'bg-[#3A2713] border-[#F2C15A] text-[#FFF4D1]'
                      : owned
                      ? 'bg-[#173325] border-[#5ED098] text-[#8CF0BF]'
                      : open
                      ? 'bg-[#2C1717] border-[#E05A47] text-[#FFB8AD]'
                      : 'bg-[#171411]/90 border-[#4A3C2E] text-[#7D6E5D]'
                  }`}
                >
                  {owned ? (
                    <Flag className="w-3.5 h-3.5" />
                  ) : open ? (
                    <Swords className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3 h-3" />
                  )}
                </div>
                <span
                  className={`mt-1 px-1.5 py-0.5 rounded bg-[#14100C]/92 border text-[10px] font-bold whitespace-nowrap shadow ${
                    isSel
                      ? 'border-[#F2C15A] text-[#FFF3D1]'
                      : owned
                      ? 'border-[#4CA97E]/70 text-[#89E8BA]'
                      : open
                      ? 'border-[#8D513A] text-[#F5DFAD]'
                      : 'border-[#32281E] text-[#8F806C]'
                  }`}
                >
                  {prov.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Daily Tribute Strip */}
        {!compact && (
          <div className="relative z-10 shrink-0 px-3.5 py-2 border-t border-[#4B3826] bg-[#14100C]/92 flex items-center justify-between text-[11px] text-[#C8B89A]">
            <span>인접 영지부터 순차 공략하여 중원 12주를 통일하세요.</span>
            <span className="font-mono-num text-[#E5BC66]">
              매일 정산 조공: 은화 +{tribute.gold}
              {tribute.wood > 0 ? ` · 목 +${tribute.wood}` : ''}
              {tribute.iron > 0 ? ` · 철 +${tribute.iron}` : ''}
              {tribute.stoneMat > 0 ? ` · 석 +${tribute.stoneMat}` : ''}
              {tribute.seals > 0 ? ` · 인장 +${tribute.seals}` : ''}
              {tribute.masterBooks > 0 ? ` · 비결 +${tribute.masterBooks}` : ''}
            </span>
          </div>
        )}
      </div>

      {/* Right 5 Cols: Selected Province Siege Briefing */}
      <div
        className={`@xl:col-span-5 flex flex-col justify-between @xl:min-h-0 @xl:overflow-y-auto overscroll-contain bg-gradient-to-b from-[#231B14] via-[#1C1610] to-[#15110C] ${
          compact ? 'p-2.5 gap-2' : 'p-4 @2xl:p-5 gap-3.5'
        }`}
      >
        <div className={compact ? 'space-y-2' : 'space-y-3.5'}>
          <div className="border-b border-[#4A3828] pb-2.5 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-[#F2C15A]">
                {selectedProv.factionName} · {isConquered ? '아군 점령지' : '미점령 요충'}
              </span>
              <span className="font-mono-num font-bold text-[#E5BC66]">
                권장 Lv.{selectedProv.recommendedLevel}
              </span>
            </div>
            <h2
              className={`${
                compact ? 'text-sm' : 'text-lg @2xl:text-xl'
              } font-bold text-[#F8EBD2] truncate`}
            >
              {selectedProv.name} ({selectedProv.hanja})
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#C4B49C]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#D4A853]" />
                {selectedProv.regionLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>기상 {WEATHER_INFO[selectedProv.weather].name}</span>
              <span aria-hidden="true">·</span>
              <span>진형 {enemyFormName}</span>
            </div>
          </div>

          {/* Governor Boss Preview */}
          {bossTpl && bossClass && bossElem && (
            <div className="relative overflow-hidden rounded-xl border-2 border-[#7E5A34] bg-[#18120D] p-3.5 space-y-2 shadow-lg">
              <SmartImg
                src={BACKDROP_WAR_MAP}
                alt={selectedProv.name}
                className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
              />
              <div className="relative z-10 flex items-center gap-3">
                <HeroPortrait
                  src={bossTpl.portraitUrl}
                  name={bossTpl.name}
                  element={bossTpl.element}
                  size={compact ? 'sm' : 'md'}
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
                  className="border-[#F2C15A] shrink-0 shadow"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-[11px] font-extrabold text-[#F5C469] truncate">
                    수비 총수 · {bossTpl.title}
                  </div>
                  <div className="text-sm font-black text-[#FFF4DC] truncate">
                    {bossTpl.name}
                  </div>
                  <div className="text-[11px] text-[#D7C4A5] truncate">
                    {bossClass.name} ·{' '}
                    <span style={{ color: bossElem.color }}>
                      {bossElem.name}({bossElem.hanja})
                    </span>{' '}
                    · 적 {siegeMission.enemies.length}부대
                  </div>
                </div>
              </div>
              <p className="relative z-10 text-[11px] text-[#E5D5BC] italic">“{bossTpl.quote}”</p>
            </div>
          )}

          {(() => {
            const bossMech = resolveBossMechanicForMission(siegeMission);
            if (!bossMech) return null;
            return (
              <div
                className="rounded-lg border p-2.5 space-y-1 text-[11px]"
                style={{
                  borderColor: `${bossMech.accentColor}77`,
                  backgroundColor: 'rgba(26, 16, 14, 0.92)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold" style={{ color: bossMech.accentColor }}>
                    수비 총수 특수기 · {bossMech.name} ({bossMech.hanja})
                  </span>
                  <span className="text-[10px] text-[#CBB89A]">{bossMech.triggerLabel}</span>
                </div>
                <p className="text-[#E5D5BC] leading-snug">{bossMech.effectSummary}</p>
                <p className="text-[10px] text-[#5ED098]">{bossMech.counterTip}</p>
              </div>
            );
          })()}

          {/* Matchup Report */}
          <div className="rounded-lg border border-[#4D3B29] bg-[#14100C] p-2.5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#DFCAA2]">공성 전력 평가</span>
              <span className="font-bold" style={{ color: matchup.verdictColor }}>
                {matchup.verdictLabel}
              </span>
            </div>
            <div className="flex items-center justify-between font-mono-num text-[11px] text-[#B7A68F]">
              <span>
                아군 <strong className="text-[#5ED098]">{matchup.allyPower.toLocaleString()}</strong>
              </span>
              <span>
                수비군 <strong className="text-[#F06A59]">{matchup.enemyPower.toLocaleString()}</strong>
              </span>
            </div>
            <div className="text-[10.5px] text-[#C8B89A] space-y-0.5">
              <div>{matchup.formationTip}</div>
              <div>{matchup.troopTip}</div>
            </div>
          </div>

          {/* Territory Benefits */}
          <div className="rounded-xl border-2 border-[#6E5333] bg-[#16110C] overflow-hidden text-xs shadow">
            <div
              className="px-3 py-1.5 flex items-center justify-between border-b border-black/40"
              style={{ background: 'linear-gradient(135deg, #215739 0%, #123320 100%)' }}
            >
              <span className="font-extrabold text-[#D7FFE9] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#7BE3B0]" />
                <span>영지 일일 조공 특전</span>
              </span>
              {isConquered && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7BE3B0]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  조공 중
                </span>
              )}
            </div>
            <div className="p-3 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  inspectGeneric({
                    title: `${selectedProv.name} (${selectedProv.hanja}) 조공 특전`,
                    subtitle: `${selectedProv.factionName} · ${selectedProv.regionLabel}`,
                    badge: isConquered ? '점령 완료 · 매일 조공' : '미점령 영지',
                    accentColor: '#5ED098',
                    imageUrl: SUPPLY_ART.scroll,
                    summary: selectedProv.dailyTributeLabel,
                    details: [
                      `일일 조공 혜택: ${selectedProv.dailyTributeLabel}`,
                      `최초 점령 보상 (${isConquered ? '수령 완료' : '미수령'}): ${formatRewardBundleLabel(selectedProv.captureReward)}`,
                      `현재 작위: ${rankInfo.current.title} (${rankInfo.current.hanja}) — 전군 공방 +${rankInfo.current.allStatsPct}%`,
                    ],
                  })
                }
                title={`${selectedProv.name} 조공 상세보기`}
                className="w-10 h-10 rounded-lg overflow-hidden border border-[#5ED098]/70 hover:border-[#9AF0C5] bg-[#0F0B08] shrink-0 shadow cursor-pointer transition-transform hover:scale-105"
              >
                <SmartImg src={SUPPLY_ART.scroll} alt="영지 조공" className="w-full h-full object-cover" />
              </button>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-bold text-[#FAF0DC] truncate">
                  {selectedProv.dailyTributeLabel}
                </div>
                <div className="text-[11px] font-semibold text-[#E5BC66] truncate">
                  최초 점령 ({isConquered ? '완료' : '미수령'}): {formatRewardBundleLabel(selectedProv.captureReward)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-[#4A3828] pt-2.5 space-y-2">
          {!isAttackable && (
            <div className="text-[11px] text-[#F06A59] text-center font-semibold">
              인접한 주({selectedProv.neighbors
                .map((id) => PROVINCE_DEFS.find((p) => p.id === id)?.name)
                .filter(Boolean)
                .join('·')})를 먼저 점령해야 출정할 수 있습니다.
            </div>
          )}
          <button
            type="button"
            disabled={!isAttackable || save.formationSlots.length === 0}
            onClick={() => onStartBattle(siegeMission)}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-lg font-bold transition-all whitespace-nowrap ${
              compact ? 'py-2 text-xs' : 'py-2.5 text-sm'
            } ${
              isAttackable && save.formationSlots.length > 0
                ? 'bg-gradient-to-r from-[#B83232] via-[#D64242] to-[#B83232] hover:brightness-110 border border-[#E8A559]/75 text-[#FFF7E8] cursor-pointer shadow'
                : 'bg-[#262019] border border-[#3E3328] text-[#7A6B5A] cursor-not-allowed'
            }`}
          >
            <Swords className="w-4 h-4" />
            <span>{isConquered ? `${selectedProv.name} 방어 연무` : `${selectedProv.name} 점령 출정`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
