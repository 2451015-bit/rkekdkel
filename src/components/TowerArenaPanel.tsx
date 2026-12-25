import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  MapPin,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  BACKDROP_TOWER_ARENA,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  SKILLS,
  SUPPLY_ART,
  TROOP_CLASSES,
} from '../data/gameData';
import {
  MAX_TOWER_FLOORS,
  TOWER_DIFFICULTIES,
  TOWER_FLOOR_MODIFIERS,
  TOWER_FLOOR_SPECS,
  buildTowerFloorMission,
  formatRewardBundleLabel,
  getTowerDifficultyDef,
} from '../data/progressionData';
import { resolveBossMechanicForMission } from '../data/bossMechanicsData';
import { FormationId, GameSaveState, MissionDef, SkillDef, TowerDifficultyId } from '../types/game';
import { calculateEnemyDerived } from '../utils/combatMath';
import {
  canSweepMission,
  evaluateExpeditionMatchup,
} from '../utils/progressionLogic';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait } from './HeroPortrait';
import { SmartImg } from './SmartImg';

interface TowerArenaPanelProps {
  save: GameSaveState;
  compact?: boolean;
  compactLandscape?: boolean;
  onStartBattle: (mission: MissionDef) => void;
  onSweepMission: (mission: MissionDef) => string;
}

const TOWER_FORMATION_POOL_BY_TIER: Record<'LOW' | 'MID' | 'HIGH', FormationId[]> = {
  LOW: ['SQUARE', 'FISH', 'CRANE', 'ARROW'],
  MID: ['CRESCENT', 'ANHANG', 'SNAKE', 'PURSUIT', 'SQUARE'],
  HIGH: ['BAGUA', 'HEXAGRAM', 'IRON_BUCKET', 'BAISHUI', 'CRESCENT', 'ARROW'],
};

const FLOOR_BANDS = [
  { id: 'ALL', label: '전체', min: 1, max: 50 },
  { id: '1-10', label: '1~10', min: 1, max: 10 },
  { id: '11-20', label: '11~20', min: 11, max: 20 },
  { id: '21-30', label: '21~30', min: 21, max: 30 },
  { id: '31-40', label: '31~40', min: 31, max: 40 },
  { id: '41-50', label: '41~50', min: 41, max: 50 },
] as const;

type FloorBandId = (typeof FLOOR_BANDS)[number]['id'];

export const TowerArenaPanel: React.FC<TowerArenaPanelProps> = React.memo(({
  save,
  compact = false,
  compactLandscape = false,
  onStartBattle,
  onSweepMission,
}) => {
  const isCompactView = compact || compactLandscape;
  const { inspectEnemy, inspectSkill, inspectGeneric } = useDetailInspect();
  const highestCleared = save.highestTowerFloor ?? 0;
  const nextChallengeFloor = Math.min(MAX_TOWER_FLOORS, highestCleared + 1);
  const [selectedFloor, setSelectedFloor] = useState<number>(nextChallengeFloor);
  const [selectedDifficulty, setSelectedDifficulty] = useState<TowerDifficultyId>('NORMAL');
  const [floorBand, setFloorBand] = useState<FloorBandId>('ALL');
  const [formationMode, setFormationMode] = useState<'FIXED' | 'RANDOM'>('FIXED');
  const [randomSeed, setRandomSeed] = useState<number>(1);
  const [sweepNotice, setSweepNotice] = useState<string | null>(null);

  const claimedFloors = useMemo(
    () => new Set(save.towerClaimedFloors ?? []),
    [save.towerClaimedFloors]
  );

  const visibleFloorSpecs = useMemo(() => {
    const band = FLOOR_BANDS.find((b) => b.id === floorBand) ?? FLOOR_BANDS[0];
    return TOWER_FLOOR_SPECS.filter((s) => s.floor >= band.min && s.floor <= band.max);
  }, [floorBand]);

  const activeDiffDef = useMemo(
    () => getTowerDifficultyDef(selectedDifficulty),
    [selectedDifficulty]
  );

  const selectedSpec = TOWER_FLOOR_SPECS[selectedFloor - 1] ?? TOWER_FLOOR_SPECS[0];
  const baseMission = useMemo(
    () => buildTowerFloorMission(selectedFloor, { difficultyId: selectedDifficulty }),
    [selectedFloor, selectedDifficulty]
  );

  const selectedMission = useMemo<MissionDef>(() => {
    if (formationMode === 'FIXED') return baseMission;
    const tierKey: 'LOW' | 'MID' | 'HIGH' =
      selectedFloor >= 21 ? 'HIGH' : selectedFloor >= 11 ? 'MID' : 'LOW';
    const pool = TOWER_FORMATION_POOL_BY_TIER[tierKey];
    const hash = Math.abs(selectedFloor * 31 + randomSeed * 17);
    const chosenForm = pool[hash % pool.length] ?? baseMission.enemyFormationId ?? 'SQUARE';
    const rows = Math.max(5, baseMission.tiles.length || 6);
    const cols = Math.max(8, baseMission.tiles[0]?.length ?? 10);
    const minEnemyX = Math.max(4, Math.floor(cols / 2));
    const maxEnemyX = cols - 1;
    const usedCoords = new Set<string>();
    const boss = baseMission.enemies[0];
    if (boss) {
      usedCoords.add(`${boss.x},${boss.y}`);
    }

    const shiftedEnemies = baseMission.enemies.map((e, idx) => {
      if (idx === 0) return e;
      const colShift = ((hash + idx) % 2 === 0 ? 1 : -1) * (idx % 2);
      const prefX = Math.max(minEnemyX, Math.min(maxEnemyX, e.x + colShift));
      const prefY = (e.y + ((hash + idx) % Math.max(1, rows - 1))) % rows;
      if (!usedCoords.has(`${prefX},${prefY}`)) {
        usedCoords.add(`${prefX},${prefY}`);
        return { ...e, x: prefX, y: prefY };
      }
      // Find nearest unoccupied coordinate on the enemy side
      let bestCoord: { x: number; y: number } | null = null;
      let bestDist = Infinity;
      for (let y = 0; y < rows; y++) {
        for (let x = minEnemyX; x <= maxEnemyX; x++) {
          if (usedCoords.has(`${x},${y}`)) continue;
          const dist = Math.abs(x - prefX) + Math.abs(y - prefY);
          if (dist < bestDist) {
            bestDist = dist;
            bestCoord = { x, y };
          }
        }
      }
      const resolved = bestCoord ?? { x: e.x, y: e.y };
      usedCoords.add(`${resolved.x},${resolved.y}`);
      return { ...e, x: resolved.x, y: resolved.y };
    });
    return {
      ...baseMission,
      enemyFormationId: chosenForm,
      enemies: shiftedEnemies,
    };
  }, [baseMission, formationMode, randomSeed, selectedFloor]);

  const matchup = useMemo(
    () => evaluateExpeditionMatchup(save, selectedMission),
    [save, selectedMission]
  );
  const sweepCheck = useMemo(
    () => canSweepMission(save, selectedMission),
    [save, selectedMission]
  );

  const isUnlocked = selectedFloor <= highestCleared + 1;
  const isCleared = selectedFloor <= highestCleared;
  const isFirstClearClaimed = claimedFloors.has(selectedFloor);

  const activeModifier = useMemo(
    () =>
      selectedMission.towerModifierId
        ? TOWER_FLOOR_MODIFIERS[selectedMission.towerModifierId]
        : null,
    [selectedMission.towerModifierId]
  );

  const bossTpl = ENEMY_TEMPLATES[selectedSpec.bossId];
  const resolvedBossClassId = selectedSpec.bossCustomClass ?? bossTpl?.defaultClass;
  const resolvedBossElemId = selectedSpec.bossCustomElement ?? bossTpl?.element;
  const bossClass = resolvedBossClassId ? TROOP_CLASSES[resolvedBossClassId] : null;
  const bossElem = resolvedBossElemId ? ELEMENT_INFO[resolvedBossElemId] : null;
  const bossDerived = useMemo(() => {
    if (!bossTpl || !resolvedBossClassId) return null;
    return calculateEnemyDerived(
      selectedSpec.bossId,
      resolvedBossClassId,
      selectedMission.recommendedLevel,
      selectedSpec.floor % 5 === 0,
      selectedMission.difficulty
    );
  }, [
    bossTpl,
    resolvedBossClassId,
    selectedSpec.bossId,
    selectedSpec.floor,
    selectedMission.recommendedLevel,
    selectedMission.difficulty,
  ]);

  const bossSkills: SkillDef[] = useMemo(() => {
    if (!bossTpl) return [];
    return [...new Set([bossTpl.signatureSkillId, ...bossTpl.equippedSkillIds])]
      .map((id) => SKILLS[id])
      .filter((sk): sk is SkillDef => Boolean(sk));
  }, [bossTpl]);

  const activeEnemyFormId: FormationId =
    selectedMission.enemyFormationId ?? selectedSpec.enemyFormationId;
  const enemyFormDef = FORMATIONS[activeEnemyFormId];

  const handleSweep = () => {
    const msg = onSweepMission(selectedMission);
    setSweepNotice(msg);
  };

  return (
    <div
      data-testid="tower-arena-panel"
      className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain @xl:grid @xl:grid-cols-12 @xl:overflow-hidden"
    >
      {/* Left 7 Cols: 30-Floor Conquest Ladder + Selected General Detailed Info */}
      <div className="shrink-0 @xl:h-full @xl:col-span-7 flex flex-col min-h-0 border-b @xl:border-b-0 @xl:border-r border-[#57422B] bg-gradient-to-b from-[#130E0B] via-[#17120E] to-[#110D0A]">
        <div
          className={`relative overflow-hidden shrink-0 flex items-center justify-between gap-2 border-b border-[#5D4329] bg-[#19130D] ${
            compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2'
          }`}
        >
          <SmartImg
            src={BACKDROP_TOWER_ARENA}
            alt="천하비무탑 전경"
            className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#130E0A]/88 via-[#1B140E]/60 to-[#130E0A]/90"
          />
          <div className="relative z-10 flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg border border-[#D4A853]/85 bg-gradient-to-b from-[#493218] to-[#24170A] flex items-center justify-center shrink-0 shadow">
              <Crown className="w-3.5 h-3.5 text-[#F2C15A]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs @xl:text-sm font-extrabold text-[#FFF0CE] truncate">
                천하비무탑 · {MAX_TOWER_FLOORS}층 단계별 시련
              </div>
              {!compact && (
                <div className="text-[10.5px] text-[#CEB896] truncate">
                  독립 등반 콘텐츠(패왕토벌 별개) · 매 5층 수호보스 · 층별 전장 규칙
                </div>
              )}
            </div>
          </div>
          <div className="relative z-10 text-[11px] font-mono-num text-[#DFCAA2] rounded-lg bg-[#120D09]/85 border border-[#6E5333] px-2 py-0.5 shrink-0">
            돌파 <strong className="text-[#5ED098]">{highestCleared}</strong>/{MAX_TOWER_FLOORS}층
          </div>
        </div>

        {/* Floor Band Filter Strip + Quick Jump */}
        <div className="shrink-0 flex items-center justify-between gap-1.5 px-2 py-1.5 border-b border-[#3D2F21] bg-[#140F0B] overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1">
            {FLOOR_BANDS.map((band) => {
              const active = floorBand === band.id;
              return (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => setFloorBand(band.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap cursor-pointer border ${
                    active
                      ? 'bg-[#352616] border-[#F2C15A] text-[#FFF0CE]'
                      : 'bg-[#19130D] border-[#3A2D20] text-[#B7A68F] hover:border-[#7B5D38]'
                  }`}
                >
                  {band.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setFloorBand('ALL');
              setSelectedFloor(nextChallengeFloor);
              setSweepNotice(null);
            }}
            className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#261B10] border border-[#D4A853]/70 text-[#F2C15A] hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
          >
            목표 {nextChallengeFloor}F
          </button>
        </div>

        {/* Scrollable Floor Ladder */}
        <div className={`flex-1 min-h-[140px] @xl:min-h-0 overflow-y-auto overscroll-contain ${isCompactView ? 'p-1.5 space-y-1' : 'p-2.5 space-y-1.5'}`}>
          {visibleFloorSpecs.map((spec) => {
            const floorUnlocked = spec.floor <= highestCleared + 1;
            const floorCleared = spec.floor <= highestCleared;
            const isCurrentTarget = spec.floor === nextChallengeFloor && highestCleared < MAX_TOWER_FLOORS;
            const isSel = spec.floor === selectedFloor;
            const isBossFloor = spec.floor % 5 === 0;
            const tpl = ENEMY_TEMPLATES[spec.bossId];
            const modDef = spec.modifierId ? TOWER_FLOOR_MODIFIERS[spec.modifierId] : null;

            return (
              <button
                key={spec.floor}
                type="button"
                onClick={() => {
                  setSelectedFloor(spec.floor);
                  setSweepNotice(null);
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-lg border text-left transition-all cursor-pointer ${
                  isCompactView ? 'px-2 py-1' : 'px-2.5 py-1.5'
                } ${
                  isSel
                    ? 'bg-[#2C1F13] border-[#F2C15A] shadow-md'
                    : isCurrentTarget
                    ? 'bg-[#231B12] border-[#BA8B36]/80 hover:border-[#F2C15A]'
                    : floorCleared
                    ? 'bg-[#151A16] border-[#2E4D3C] hover:border-[#5ED098]'
                    : floorUnlocked
                    ? 'bg-[#19140F] border-[#4A3828] hover:border-[#8D6C3E]'
                    : 'bg-[#110E0B] border-[#292118] opacity-65 hover:opacity-85'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`shrink-0 w-8 h-8 rounded border flex flex-col items-center justify-center font-mono-num ${
                      floorCleared
                        ? 'bg-[#173023] border-[#4CA97E] text-[#7BE3B0]'
                        : isBossFloor
                        ? 'bg-[#361616] border-[#E05A47] text-[#FFAD9F]'
                        : floorUnlocked
                        ? 'bg-[#281E14] border-[#C99E4C] text-[#F5D68E]'
                        : 'bg-[#16120E] border-[#382D22] text-[#7C6E5D]'
                    }`}
                  >
                    <span className="text-[11px] font-black leading-none">{spec.floor}F</span>
                    {isBossFloor && (
                      <span className="text-[8.5px] font-bold leading-none mt-0.5">보스</span>
                    )}
                  </div>

                  {tpl && (
                    <HeroPortrait
                      src={spec.bossCustomPortraitUrl ?? tpl.portraitUrl}
                      name={spec.bossCustomName ?? tpl.name}
                      element={spec.bossCustomElement ?? tpl.element}
                      size="xs"
                      isEnemy
                      onClick={(e) => {
                        e.stopPropagation();
                        inspectEnemy({
                          enemyId: spec.bossId,
                          customName: spec.bossCustomName,
                          customTitle: spec.bossCustomTitle,
                          overridePortraitUrl: spec.bossCustomPortraitUrl ?? tpl.portraitUrl,
                          troopClass: spec.bossCustomClass ?? tpl.defaultClass,
                          element: spec.bossCustomElement ?? tpl.element,
                          level: spec.recommendedLevel + activeDiffDef.levelBonus,
                          difficulty: Math.min(15, Math.max(1, Math.ceil(spec.floor / 3.5))),
                          isBoss: isBossFloor,
                          bossMechanicId: spec.bossSkillMechanicId,
                        });
                      }}
                      title={`${spec.bossCustomName ?? tpl.name} 상세정보`}
                      className={isBossFloor ? 'border-[#F2C15A]' : 'border-[#6E4F32]'}
                    />
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="text-xs font-bold text-[#FAF0DC] truncate">
                        {spec.title}
                      </span>
                      {modDef && (
                        <span
                          className="text-[9.5px] font-bold shrink-0"
                          style={{ color: modDef.accentHex }}
                        >
                          · {modDef.shortTag}
                        </span>
                      )}
                      {isCurrentTarget && (
                        <span className="text-[9.5px] font-bold text-[#F2C15A] shrink-0">
                          · 도전
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-[#A89780] truncate">
                      {spec.bossCustomName ?? tpl?.name ?? spec.bossId} · Lv.{spec.recommendedLevel + activeDiffDef.levelBonus} ·{' '}
                      <span className="text-[#E5BC66]">
                        {formatRewardBundleLabel(spec.firstClearReward)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {floorCleared ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#5ED098]" />
                  ) : floorUnlocked ? (
                    <Swords className="w-3.5 h-3.5 text-[#F2C15A]" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#6E604F]" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected General Detailed Information Card on Left Bottom */}
        {bossTpl && bossClass && bossElem && bossDerived && (
          <div
            data-testid="tower-left-general-detail"
            className={`shrink-0 border-t-2 border-[#6B4F31] bg-gradient-to-b from-[#1D150E] to-[#130E09] ${
              isCompactView ? 'p-1.5 space-y-1' : 'p-3 space-y-2'
            }`}
          >
            <div className="flex items-start gap-2">
              <HeroPortrait
                src={selectedSpec.bossCustomPortraitUrl ?? bossTpl.portraitUrl}
                name={selectedSpec.bossCustomName ?? bossTpl.name}
                element={selectedSpec.bossCustomElement ?? bossTpl.element}
                size={isCompactView ? 'xs' : 'md'}
                isEnemy
                onClick={() =>
                  inspectEnemy({
                    enemyId: selectedSpec.bossId,
                    customName: selectedSpec.bossCustomName,
                    customTitle: selectedSpec.bossCustomTitle,
                    overridePortraitUrl: selectedSpec.bossCustomPortraitUrl ?? bossTpl.portraitUrl,
                    troopClass: selectedSpec.bossCustomClass ?? bossTpl.defaultClass,
                    element: selectedSpec.bossCustomElement ?? bossTpl.element,
                    level: selectedMission.recommendedLevel,
                    difficulty: selectedMission.difficulty,
                    isBoss: selectedSpec.floor % 5 === 0,
                    bossMechanicId: selectedSpec.bossSkillMechanicId,
                  })
                }
                title={`${selectedSpec.bossCustomName ?? bossTpl.name} 전체 상세정보`}
                className="border-[#F2C15A] shrink-0 shadow-lg"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-1.5">
                    <span className="text-xs @xl:text-sm font-black text-[#FFF4DC] truncate">
                      {selectedSpec.floor % 5 === 0 ? '★ ' : ''}
                      {selectedSpec.bossCustomName ?? bossTpl.name}
                    </span>
                    <span className="text-[10.5px] font-bold text-[#F2C15A] truncate">
                      {selectedSpec.bossCustomTitle ?? bossTpl.title}
                    </span>
                  </div>
                  <span className="text-[10.5px] font-mono-num text-[#DFCAA2] shrink-0">
                    Lv.{selectedMission.recommendedLevel} · {bossClass.name} ·{' '}
                    <span style={{ color: bossElem.color }}>{bossElem.name}</span>
                  </span>
                </div>

                {/* Derived Combat Stats */}
                <div className="grid grid-cols-5 gap-1 rounded bg-[#100C09] border border-[#3E2E20] px-1.5 py-1 font-mono-num text-[10px] text-center">
                  <div>
                    <span className="text-[#9E8E78] mr-0.5">병</span>
                    <strong className="text-[#FAF0DC]">{bossDerived.maxHp}</strong>
                  </div>
                  <div>
                    <span className="text-[#9E8E78] mr-0.5">
                      {bossClass.family === 'STRATEGIST' ? '책' : '공'}
                    </span>
                    <strong className="text-[#FF8C7A]">
                      {bossClass.family === 'STRATEGIST' ? bossDerived.mag : bossDerived.atk}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#9E8E78] mr-0.5">방</span>
                    <strong className="text-[#DFCAA2]">{bossDerived.def}</strong>
                  </div>
                  <div>
                    <span className="text-[#9E8E78] mr-0.5">속</span>
                    <strong className="text-[#5ED098]">{bossDerived.spd}</strong>
                  </div>
                  <div>
                    <span className="text-[#9E8E78] mr-0.5">사</span>
                    <strong className="text-[#6BB5F5]">
                      {bossDerived.moveRange}/{bossDerived.attackRange}
                    </strong>
                  </div>
                </div>

                {/* Clickable Boss Skills */}
                <div className="flex flex-wrap items-center gap-1">
                  {bossSkills.slice(0, 4).map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => inspectSkill(sk.id, 3)}
                      className="px-1.5 py-0.5 rounded bg-[#271C13] hover:bg-[#38271B] border border-[#5A422B] text-[9.5px] font-bold text-[#F5D689] cursor-pointer"
                    >
                      {sk.name} (사{sk.range})
                    </button>
                  ))}
                  {!compact && (
                    <span className="text-[10px] italic text-[#A8967B] truncate ml-auto">
                      “{selectedSpec.bossCustomQuote ?? bossTpl.quote}”
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right 5 Cols: Formation Selector + Rewards + Launch on ONE Screen */}
      <div
        className={`@xl:col-span-5 flex flex-col justify-between @xl:min-h-0 @xl:overflow-y-auto overscroll-contain bg-gradient-to-b from-[#231B14] via-[#1C1610] to-[#15110C] ${
          isCompactView ? 'p-2 gap-1' : 'p-3.5 gap-2.5'
        }`}
      >
        <div className={isCompactView ? 'space-y-1' : 'space-y-2.5'}>
          {/* Header (No pre-battle weather display) */}
          <div className={`border-b border-[#4A3828] ${isCompactView ? 'pb-1' : 'pb-1.5 space-y-0.5'}`}>
            <div className="flex items-center justify-between gap-2 text-[10.5px]">
              <span className="font-bold text-[#F2C15A] truncate">
                {selectedSpec.floor}층 · {selectedSpec.title}
              </span>
              <span className="font-mono-num font-bold text-[#E5BC66] shrink-0">
                권장 Lv.{selectedMission.recommendedLevel} · 난이도 {selectedMission.difficulty}
              </span>
            </div>
            {!isCompactView && (
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base @2xl:text-lg font-bold text-[#F8EBD2] truncate">
                  {selectedMission.title}
                </h2>
                <span className="inline-flex items-center gap-1 text-[10.5px] text-[#C4B49C] shrink-0">
                  <MapPin className="w-3 h-3 text-[#D4A853]" />
                  {selectedSpec.region}
                </span>
              </div>
            )}
          </div>

          {/* 4-Tier Difficulty Selector */}
          <div className={`rounded-lg border border-[#5D4329] bg-[#16110C] ${isCompactView ? 'p-1.5 space-y-1' : 'p-2 space-y-1.5'}`}>
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-bold text-[#F2C15A]">시련 난이도 상태</span>
              <span className="font-mono-num" style={{ color: activeDiffDef.accentHex }}>
                {activeDiffDef.label} · 전리품 ×{activeDiffDef.rewardMult.toFixed(2)}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {TOWER_DIFFICULTIES.map((diff) => {
                const active = selectedDifficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    data-testid={`tower-diff-${diff.id.toLowerCase()}`}
                    onClick={() => setSelectedDifficulty(diff.id)}
                    className={`rounded border px-1.5 py-1 text-center cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#2E2013] border-[#F2C15A] text-[#FFF4DC]'
                        : 'bg-[#120E0B] border-[#382B20] text-[#9E8E78] hover:border-[#7B5D38]'
                    }`}
                  >
                    <div className="text-[10.5px] font-extrabold leading-tight" style={active ? { color: diff.accentHex } : undefined}>
                      {diff.shortLabel}
                    </div>
                    <div className="text-[9px] font-mono-num text-[#B7A68F]">
                      ×{diff.rewardMult}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="text-[9.5px] text-[#C8B89A] truncate">
              {activeDiffDef.desc}
            </div>
          </div>

          {/* Floor Modifier Gimmick Banner */}
          {activeModifier && (
            <div
              className={`rounded-lg border ${isCompactView ? 'px-2 py-1 text-[9.5px]' : 'p-2 space-y-0.5 text-[10.5px]'}`}
              style={{
                borderColor: `${activeModifier.accentHex}70`,
                backgroundColor: 'rgba(20, 15, 12, 0.94)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold truncate" style={{ color: activeModifier.accentHex }}>
                  전장 변조 · {activeModifier.name}
                </span>
                <span className="text-[9.5px] font-bold text-[#DFCAA2] shrink-0">
                  {activeModifier.shortTag}
                </span>
              </div>
              {!isCompactView && (
                <>
                  <p className="text-[#E5D5BC] leading-snug">{activeModifier.desc}</p>
                  <p className="text-[9.5px] text-[#5ED098]">{activeModifier.tip}</p>
                </>
              )}
            </div>
          )}

          {/* Enemy Formation Mode Selector (고정 vs 난이도별 랜덤 변동) */}
          <div className={`rounded-lg border border-[#5D4329] bg-[#16110C] ${isCompactView ? 'p-1.5 space-y-1' : 'p-2 space-y-1.5'}`}>
            <div className="flex items-center justify-between gap-1.5 text-[10px]">
              <span className="font-bold text-[#F2C15A] flex items-center gap-1 truncate">
                <Shield className="w-3 h-3 shrink-0" />
                적 진형: <strong className="text-[#FFF3D1]">{enemyFormDef.name}</strong>
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  data-testid="tower-formation-fixed"
                  onClick={() => setFormationMode('FIXED')}
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold border cursor-pointer ${
                    formationMode === 'FIXED'
                      ? 'bg-[#2E2314] border-[#F2C15A] text-[#FFF3D1]'
                      : 'bg-[#120E0B] border-[#3B2E22] text-[#9E8E78]'
                  }`}
                >
                  고정 진형
                </button>
                <button
                  type="button"
                  data-testid="tower-formation-random"
                  onClick={() => {
                    setFormationMode('RANDOM');
                    setRandomSeed((s) => s + 1);
                  }}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-bold border cursor-pointer ${
                    formationMode === 'RANDOM'
                      ? 'bg-[#212D1C] border-[#5ED098] text-[#D7FFE9]'
                      : 'bg-[#120E0B] border-[#3B2E22] text-[#9E8E78]'
                  }`}
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>랜덤 진형</span>
                </button>
              </div>
            </div>
            <div className="text-[9.5px] text-[#C8B89A] flex items-center justify-between gap-1">
              <span>적 {selectedMission.enemies.length}부대 편성</span>
              <span className="text-[#5ED098] truncate">
                유리: {enemyFormDef.weakToList.slice(0, 2).map((f) => FORMATIONS[f].name.replace('진', '')).join('·')}
              </span>
            </div>
          </div>

          {(() => {
            const bossMech = resolveBossMechanicForMission(selectedMission);
            if (!bossMech) return null;
            return (
              <div
                className={`rounded-lg border ${isCompactView ? 'px-2 py-1 text-[9.5px]' : 'p-2 space-y-0.5 text-[10.5px]'}`}
                style={{
                  borderColor: `${bossMech.accentColor}77`,
                  backgroundColor: 'rgba(26, 16, 14, 0.92)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold truncate" style={{ color: bossMech.accentColor }}>
                    ★ 특수기: {bossMech.name}
                  </span>
                  <span className="text-[9px] text-[#CBB89A] shrink-0">{bossMech.triggerLabel}</span>
                </div>
                {!isCompactView && <p className="text-[#E5D5BC] leading-snug">{bossMech.effectSummary}</p>}
              </div>
            );
          })()}

          {/* Matchup Report */}
          <div className={`rounded-lg border border-[#4D3B29] bg-[#14100C] ${isCompactView ? 'px-2 py-1 space-y-0.5' : 'p-2 space-y-1'} text-xs`}>
            <div className="flex items-center justify-between text-[10px] font-mono-num">
              <span className="text-[#B7A68F]">
                아군 <strong className="text-[#5ED098]">{matchup.allyPower.toLocaleString()}</strong> vs 적군{' '}
                <strong className="text-[#F06A59]">{matchup.enemyPower.toLocaleString()}</strong>
              </span>
              <span className="font-bold" style={{ color: matchup.verdictColor }}>
                {matchup.verdictLabel}
              </span>
            </div>
            <div className="text-[9.5px] text-[#C8B89A] truncate">
              {matchup.formationTip} · {matchup.troopTip}
            </div>
          </div>

          {/* First-Clear & Repeat Rewards */}
          <div className="rounded-xl border border-[#7E5D36] bg-[#16110C] overflow-hidden shadow">
            <div
              className={`${isCompactView ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'} flex items-center justify-between border-b border-black/40`}
              style={{ background: 'linear-gradient(135deg, #684A23 0%, #3C2A13 100%)' }}
            >
              <span className="font-extrabold text-[#FFF5DD] flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#F2C15A]" />
                <span>최초 제패 특별 보상</span>
              </span>
              <span className={`font-bold ${isFirstClearClaimed ? 'text-[#7BE3B0]' : 'text-[#FFE29A]'}`}>
                {isFirstClearClaimed ? '수령 완료' : '미수령 · 1회'}
              </span>
            </div>
            <div className={`${isCompactView ? 'p-1.5 gap-1.5' : 'p-2 gap-2'} flex items-center`}>
              <button
                type="button"
                onClick={() =>
                  inspectGeneric({
                    title: `천하비무탑 제 ${selectedSpec.floor}층 보상`,
                    subtitle: `${selectedSpec.title} · 권장 Lv.${selectedSpec.recommendedLevel}`,
                    badge: isFirstClearClaimed ? '수령 완료' : '최초 돌파 1회 보상',
                    accentColor: '#F2C15A',
                    imageUrl: SUPPLY_ART.jadeSeal,
                    summary: `${formatRewardBundleLabel(selectedSpec.firstClearReward)}`,
                    details: [
                      `최초 돌파 보상: ${formatRewardBundleLabel(selectedSpec.firstClearReward)}`,
                      `반복/소탕 기본 전리품: 은화 +${selectedMission.rewardsPreview.gold} · 위명 +${selectedMission.rewardsPreview.fame} · 제련석 +${selectedMission.rewardsPreview.stones}`,
                    ],
                  })
                }
                title="비무탑 보상 상세보기"
                className={`${isCompactView ? 'w-7 h-7' : 'w-9 h-9'} rounded overflow-hidden border border-[#D4A853]/80 bg-[#0F0B08] shrink-0 shadow cursor-pointer`}
              >
                <SmartImg src={SUPPLY_ART.jadeSeal} alt="비무탑 보상" className="w-full h-full object-cover" />
              </button>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className={`${isCompactView ? 'text-[10.5px]' : 'text-[11.5px]'} font-extrabold text-[#FFEBC4] truncate`}>
                  {formatRewardBundleLabel(selectedSpec.firstClearReward)}
                </div>
                <div className={`${isCompactView ? 'text-[9.5px]' : 'text-[10px]'} text-[#B7A68F] truncate font-mono-num`}>
                  반복/소탕: 은 +{selectedMission.rewardsPreview.gold} · 위명 +
                  {selectedMission.rewardsPreview.fame} · 석 +{selectedMission.rewardsPreview.stones}
                </div>
              </div>
            </div>
          </div>

          {sweepNotice && (
            <div className={`rounded-lg border border-[#4CA97E]/70 bg-[#14251D] ${isCompactView ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]'} font-semibold text-[#89E8BA]`}>
              {sweepNotice}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className={`shrink-0 border-t border-[#4A3828] ${isCompactView ? 'pt-1.5 space-y-1' : 'pt-2 space-y-1.5'}`}>
          {!isUnlocked && (
            <div className={`${isCompactView ? 'text-[9.5px]' : 'text-[10.5px]'} text-[#F06A59] text-center font-semibold`}>
              {selectedFloor - 1}층을 먼저 돌파해야 {selectedFloor}층에 도전할 수 있습니다.
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!isUnlocked || save.formationSlots.length === 0}
              onClick={() => onStartBattle(selectedMission)}
              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg font-bold transition-all ${
                isCompactView ? 'py-1.5 text-xs' : 'py-2 text-sm'
              } ${
                isUnlocked && save.formationSlots.length > 0
                  ? 'bg-gradient-to-r from-[#B83232] via-[#D64242] to-[#B83232] hover:brightness-110 border border-[#E8A559]/75 text-[#FFF7E8] cursor-pointer shadow'
                  : 'bg-[#262019] border border-[#3E3328] text-[#7A6B5A] cursor-not-allowed'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>{isCleared ? '재도전' : '도전 개시'}</span>
            </button>

            <button
              type="button"
              disabled={!sweepCheck.ok}
              onClick={handleSweep}
              title={sweepCheck.reason ?? '승전 소탕'}
              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg font-bold transition-all ${
                isCompactView ? 'py-1.5 text-xs' : 'py-2 text-sm'
              } ${
                sweepCheck.ok
                  ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-[#17110A] cursor-pointer shadow'
                  : 'bg-[#1D1813] border border-[#382D22] text-[#7A6B5A] cursor-not-allowed'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>
                소탕 ({sweepCheck.remaining}/{sweepCheck.maxSweeps})
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});
