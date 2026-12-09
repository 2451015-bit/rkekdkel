import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  MapPin,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  TROOP_CLASSES,
  WEATHER_INFO,
} from '../data/gameData';
import {
  MAX_TOWER_FLOORS,
  TOWER_FLOOR_SPECS,
  buildTowerFloorMission,
  formatRewardBundleLabel,
} from '../data/progressionData';
import { resolveBossMechanicForMission } from '../data/bossMechanicsData';
import { GameSaveState, MissionDef } from '../types/game';
import {
  canSweepMission,
  evaluateExpeditionMatchup,
} from '../utils/progressionLogic';
import { HeroPortrait } from './HeroPortrait';

interface TowerArenaPanelProps {
  save: GameSaveState;
  compact?: boolean;
  onStartBattle: (mission: MissionDef) => void;
  onSweepMission: (mission: MissionDef) => string;
}

export const TowerArenaPanel: React.FC<TowerArenaPanelProps> = ({
  save,
  compact = false,
  onStartBattle,
  onSweepMission,
}) => {
  const highestCleared = save.highestTowerFloor ?? 0;
  const nextChallengeFloor = Math.min(MAX_TOWER_FLOORS, highestCleared + 1);
  const [selectedFloor, setSelectedFloor] = useState<number>(nextChallengeFloor);
  const [sweepNotice, setSweepNotice] = useState<string | null>(null);

  const claimedFloors = useMemo(
    () => new Set(save.towerClaimedFloors ?? []),
    [save.towerClaimedFloors]
  );

  const selectedSpec = TOWER_FLOOR_SPECS[selectedFloor - 1] ?? TOWER_FLOOR_SPECS[0];
  const selectedMission = useMemo(
    () => buildTowerFloorMission(selectedFloor),
    [selectedFloor]
  );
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

  const bossTpl = ENEMY_TEMPLATES[selectedSpec.bossId];
  const bossClass = bossTpl ? TROOP_CLASSES[bossTpl.defaultClass] : null;
  const bossElem = bossTpl ? ELEMENT_INFO[bossTpl.element] : null;
  const enemyFormDef = FORMATIONS[selectedSpec.enemyFormationId];

  const handleSweep = () => {
    const msg = onSweepMission(selectedMission);
    setSweepNotice(msg);
  };

  return (
    <div
      data-testid="tower-arena-panel"
      className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain @xl:grid @xl:grid-cols-12 @xl:overflow-hidden"
    >
      {/* Left 7 Cols: 30-Floor Conquest Ladder */}
      <div className="shrink-0 max-h-[320px] sm:max-h-[360px] @xl:max-h-none @xl:col-span-7 flex flex-col min-h-0 border-b @xl:border-b-0 @xl:border-r border-[#57422B] bg-gradient-to-b from-[#130E0B] via-[#17120E] to-[#110D0A]">
        <div
          className={`shrink-0 flex items-center justify-between gap-2 border-b border-[#433222] bg-[#19130D] ${
            compact ? 'px-2.5 py-1.5' : 'px-4 py-2.5'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Crown className="w-4 h-4 text-[#F2C15A] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs @xl:text-sm font-bold text-[#F6E8CC] truncate">
                천하비무탑 · 30층 단계별 시련
              </div>
              {!compact && (
                <div className="text-[11px] text-[#A89780] truncate">
                  매 5층마다 수호 보스 출현 · 최초 돌파 시 등용패·명장비결·전설 병서 지급
                </div>
              )}
            </div>
          </div>
          <div className="text-xs font-mono-num text-[#DFCAA2] shrink-0">
            돌파 <strong className="text-[#5ED098]">{highestCleared}</strong>/{MAX_TOWER_FLOORS}층
          </div>
        </div>

        <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${compact ? 'p-2 space-y-1.5' : 'p-3.5 space-y-2'}`}>
          {TOWER_FLOOR_SPECS.map((spec) => {
            const floorUnlocked = spec.floor <= highestCleared + 1;
            const floorCleared = spec.floor <= highestCleared;
            const isCurrentTarget = spec.floor === nextChallengeFloor && highestCleared < MAX_TOWER_FLOORS;
            const isSel = spec.floor === selectedFloor;
            const isBossFloor = spec.floor % 5 === 0;
            const tpl = ENEMY_TEMPLATES[spec.bossId];

            return (
              <button
                key={spec.floor}
                type="button"
                onClick={() => {
                  setSelectedFloor(spec.floor);
                  setSweepNotice(null);
                }}
                className={`w-full flex items-center justify-between gap-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  compact ? 'px-2.5 py-1.5' : 'px-3 py-2.5'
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
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`shrink-0 w-9 h-9 rounded-lg border flex flex-col items-center justify-center font-mono-num ${
                      floorCleared
                        ? 'bg-[#173023] border-[#4CA97E] text-[#7BE3B0]'
                        : isBossFloor
                        ? 'bg-[#361616] border-[#E05A47] text-[#FFAD9F]'
                        : floorUnlocked
                        ? 'bg-[#281E14] border-[#C99E4C] text-[#F5D68E]'
                        : 'bg-[#16120E] border-[#382D22] text-[#7C6E5D]'
                    }`}
                  >
                    <span className="text-xs font-black leading-none">{spec.floor}F</span>
                    {isBossFloor && (
                      <span className="text-[9px] font-bold leading-none mt-0.5">보스</span>
                    )}
                  </div>

                  {tpl && (
                    <HeroPortrait
                      src={tpl.portraitUrl}
                      name={tpl.name}
                      element={tpl.element}
                      size="xs"
                      className={isBossFloor ? 'border-[#F2C15A]' : 'border-[#6E4F32]'}
                    />
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs @xl:text-sm font-bold text-[#FAF0DC] truncate">
                        {spec.title}
                      </span>
                      {isCurrentTarget && (
                        <span className="text-[10px] font-bold text-[#F2C15A] shrink-0">
                          · 도전 가능
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#A89780] truncate">
                      {spec.subtitle} · 권장 Lv.{spec.recommendedLevel} ·{' '}
                      <span className="text-[#E5BC66]">
                        {formatRewardBundleLabel(spec.firstClearReward)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {floorCleared ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5ED098]">
                      <CheckCircle2 className="w-4 h-4" />
                      {!compact && <span>제패</span>}
                    </span>
                  ) : floorUnlocked ? (
                    <Swords className="w-4 h-4 text-[#F2C15A]" />
                  ) : (
                    <Lock className="w-4 h-4 text-[#6E604F]" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 5 Cols: Selected Floor Dossier */}
      <div
        className={`@xl:col-span-5 flex flex-col justify-between @xl:min-h-0 @xl:overflow-y-auto overscroll-contain bg-gradient-to-b from-[#231B14] via-[#1C1610] to-[#15110C] ${
          compact ? 'p-2.5 gap-2' : 'p-4 @2xl:p-5 gap-3.5'
        }`}
      >
        <div className={compact ? 'space-y-2' : 'space-y-3.5'}>
          <div className="border-b border-[#4A3828] pb-2.5 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[#F2C15A]">
                천하비무탑 · 제 {selectedSpec.floor}층 {selectedSpec.floor % 5 === 0 ? '(수호 보스)' : ''}
              </span>
              <span className="font-mono-num font-bold text-[#E5BC66]">
                권장 Lv.{selectedSpec.recommendedLevel}
              </span>
            </div>
            <h2 className={`${compact ? 'text-sm' : 'text-lg @2xl:text-xl'} font-bold text-[#F8EBD2] truncate`}>
              {selectedSpec.title}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#C4B49C]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#D4A853]" />
                {selectedSpec.region}
              </span>
              <span aria-hidden="true">·</span>
              <span>기상 {WEATHER_INFO[selectedSpec.weather].name}</span>
              <span aria-hidden="true">·</span>
              <span>적 진형 {enemyFormDef.name.split(' ')[0]}</span>
            </div>
          </div>

          {/* Boss & Squad Preview */}
          {bossTpl && bossClass && bossElem && (
            <div className="rounded-lg border border-[#5C432B] bg-[#18120D] p-3 space-y-2">
              <div className="flex items-center gap-2.5">
                <HeroPortrait
                  src={bossTpl.portraitUrl}
                  name={bossTpl.name}
                  element={bossTpl.element}
                  size="sm"
                  className="border-[#F2C15A] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#FFF2D6] truncate">
                    ★ 수호 총수 · {bossTpl.name} ({bossTpl.title})
                  </div>
                  <div className="text-[11px] text-[#B7A68F] truncate mt-0.5">
                    {bossClass.name} ·{' '}
                    <span style={{ color: bossElem.color }}>
                      {bossElem.name}({bossElem.hanja})
                    </span>{' '}
                    · 적 총 {selectedMission.enemies.length}부대
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#C8B89A] italic">“{bossTpl.quote}”</p>
            </div>
          )}

          {(() => {
            const bossMech = resolveBossMechanicForMission(selectedMission);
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
                    수호 보스 특수기 · {bossMech.name} ({bossMech.hanja})
                  </span>
                  <span className="text-[10px] text-[#CBB89A]">{bossMech.triggerLabel}</span>
                </div>
                <p className="text-[#E5D5BC] leading-snug">{bossMech.effectSummary}</p>
                <p className="text-[10px] text-[#5ED098]">{bossMech.counterTip}</p>
              </div>
            );
          })()}

          {/* Allied vs Enemy Power Matchup */}
          <div className="rounded-lg border border-[#4D3B29] bg-[#14100C] p-2.5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#DFCAA2]">전력 비교 평가</span>
              <span className="font-bold" style={{ color: matchup.verdictColor }}>
                {matchup.verdictLabel}
              </span>
            </div>
            <div className="flex items-center justify-between font-mono-num text-[11px] text-[#B7A68F]">
              <span>
                아군 <strong className="text-[#5ED098]">{matchup.allyPower.toLocaleString()}</strong>
              </span>
              <span>
                적군 <strong className="text-[#F06A59]">{matchup.enemyPower.toLocaleString()}</strong>
              </span>
            </div>
            <div className="text-[10.5px] text-[#C8B89A] space-y-0.5">
              <div>{matchup.formationTip}</div>
              <div>{matchup.troopTip}</div>
            </div>
          </div>

          {/* First-Clear & Repeat Rewards */}
          <div className="rounded-lg border border-[#56412B] bg-[#16110C] p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#F5DFAD] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#F2C15A]" />
                <span>최초 제패 특별 보상</span>
              </span>
              {isFirstClearClaimed ? (
                <span className="text-[11px] font-bold text-[#5ED098]">수령 완료</span>
              ) : (
                <span className="text-[11px] font-bold text-[#F2C15A]">미수령 · 1회 한정</span>
              )}
            </div>
            <div className="text-xs font-semibold text-[#F6E8CC]">
              {formatRewardBundleLabel(selectedSpec.firstClearReward)}
            </div>
            <div className="text-[11px] text-[#9E8E78] pt-1 border-t border-[#2E2419]">
              반복/소탕 기본 보상: 은화 +{selectedMission.rewardsPreview.gold} · 위명 +
              {selectedMission.rewardsPreview.fame} · 제련석 +{selectedMission.rewardsPreview.stones}
            </div>
          </div>

          {sweepNotice && (
            <div className="rounded-lg border border-[#4CA97E]/70 bg-[#14251D] px-3 py-2 text-xs font-semibold text-[#89E8BA]">
              {sweepNotice}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="shrink-0 border-t border-[#4A3828] pt-2.5 space-y-2">
          {!isUnlocked && (
            <div className="text-[11px] text-[#F06A59] text-center font-semibold">
              {selectedFloor - 1}층을 먼저 돌파해야 {selectedFloor}층에 도전할 수 있습니다.
            </div>
          )}
          <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!isUnlocked || save.formationSlots.length === 0}
              onClick={() => onStartBattle(selectedMission)}
              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg font-bold transition-all ${
                compact ? 'py-2 text-xs' : 'py-2.5 text-sm'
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
                compact ? 'py-2 text-xs' : 'py-2.5 text-sm'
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
};
