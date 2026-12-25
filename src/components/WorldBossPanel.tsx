import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Gift, ShieldAlert, Skull, Swords } from 'lucide-react';
import {
  BACKDROP_WORLD_BOSS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  SUPPLY_ART,
  TROOP_CLASSES,
} from '../data/gameData';
import { formatRewardBundleLabel } from '../data/progressionData';
import {
  MAX_WORLD_BOSS_ATTEMPTS_PER_DAY,
  WORLD_BOSS_DEFS,
  WORLD_BOSS_MILESTONES,
  buildWorldBossMission,
  type WorldBossTier,
} from '../data/strategyExpansionData';
import { resolveBossMechanicForMission } from '../data/bossMechanicsData';
import { GameSaveState, MissionDef } from '../types/game';
import {
  evaluateExpeditionMatchup,
  getTodayWorldBoss,
} from '../utils/progressionLogic';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait } from './HeroPortrait';
import { SmartImg } from './SmartImg';

interface WorldBossPanelProps {
  save: GameSaveState;
  compact?: boolean;
  onStartBattle: (mission: MissionDef) => void;
  onClaimMilestone: (milestoneId: string) => string;
}

export const WorldBossPanel: React.FC<WorldBossPanelProps> = React.memo(({
  save,
  compact = false,
  onStartBattle,
  onClaimMilestone,
}) => {
  const { inspectEnemy, inspectGeneric } = useDetailInspect();
  const todayBoss = useMemo(() => getTodayWorldBoss(save.day), [save.day]);
  const [selectedBossId, setSelectedBossId] = useState<string>(todayBoss.id);
  const [selectedTier, setSelectedTier] = useState<WorldBossTier>(1);
  const [notice, setNotice] = useState<string | null>(null);

  const activeBoss = useMemo(
    () => WORLD_BOSS_DEFS.find((b) => b.id === selectedBossId) ?? todayBoss,
    [selectedBossId, todayBoss]
  );
  const isSelectedToday = activeBoss.id === todayBoss.id;

  const mission = useMemo(
    () => buildWorldBossMission(activeBoss.id, selectedTier),
    [activeBoss.id, selectedTier]
  );
  const matchup = useMemo(
    () => evaluateExpeditionMatchup(save, mission),
    [save, mission]
  );

  const attemptsUsed = save.worldBossAttemptsToday ?? 0;
  const attemptsLeft = Math.max(0, MAX_WORLD_BOSS_ATTEMPTS_PER_DAY - attemptsUsed);
  const points = save.worldBossPoints ?? 0;
  const claimedSet = useMemo(
    () => new Set(save.claimedWorldBossMilestones ?? []),
    [save.claimedWorldBossMilestones]
  );

  const bossTpl = ENEMY_TEMPLATES[activeBoss.bossTemplateId];
  const bossClass = bossTpl ? TROOP_CLASSES[bossTpl.defaultClass] : null;
  const bossElem = bossTpl ? ELEMENT_INFO[bossTpl.element] : null;
  const enemyFormName = FORMATIONS[activeBoss.enemyFormationId].name.split(' ')[0];

  return (
    <div
      data-testid="world-boss-panel"
      className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain @xl:grid @xl:grid-cols-12 @xl:h-[78vh] @xl:min-h-[600px] @xl:max-h-[840px] @xl:overflow-hidden rounded-xl border-2 border-[#7E5D36] bg-[#16110D] shadow-xl"
    >
      {/* Left 7 Cols: Rotating Boss Spotlight & 5 Cumulative Milestones */}
      <div className="@xl:col-span-7 flex flex-col @xl:min-h-0 border-b @xl:border-b-0 @xl:border-r border-[#57422B] bg-gradient-to-b from-[#1A1010] via-[#17110E] to-[#110D0A]">
        <div
          className={`relative overflow-hidden shrink-0 flex items-center justify-between gap-2 border-b border-[#6E362E] bg-[#211312] ${
            compact ? 'px-2.5 py-1.5' : 'px-4 py-3'
          }`}
        >
          <SmartImg
            src={BACKDROP_WORLD_BOSS}
            alt="패왕 토벌전 제단"
            className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#170B0A]/88 via-[#1E0F0E]/65 to-[#170B0A]/90"
          />
          <div className="relative z-10 flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg border border-[#E05A47] bg-[#3B1715] flex items-center justify-center shrink-0 shadow">
              <Skull className="w-4 h-4 text-[#FF8C7A]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs @xl:text-sm font-extrabold text-[#FBE8DF] truncate">
                일일 패왕 토벌전 · 제 {save.day}일차 현상 수배
              </div>
              {!compact && (
                <div className="text-[11px] text-[#DCAFA6] truncate">
                  하루 최대 {MAX_WORLD_BOSS_ATTEMPTS_PER_DAY}회 출격 · 누적 토벌 전공 점수 획득
                </div>
              )}
            </div>
          </div>
          <div className="relative z-10 text-xs font-mono-num text-[#DFCAA2] rounded-lg bg-[#140B0A]/85 border border-[#72382F] px-2.5 py-1 shrink-0">
            잔여 도전 <strong className="text-[#F2C15A]">{attemptsLeft}</strong>/{MAX_WORLD_BOSS_ATTEMPTS_PER_DAY}
          </div>
        </div>

        <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${compact ? 'p-2.5 space-y-2.5' : 'p-4 space-y-4'}`}>
          {/* Selected Boss Wanted-Poster Showcase */}
          {bossTpl && bossClass && bossElem && (
            <div className="relative overflow-hidden rounded-xl border-2 border-[#A64236] bg-[#1F1411] p-4 flex flex-col @sm:flex-row items-start @sm:items-center gap-3.5 shadow-xl">
              <SmartImg
                src={BACKDROP_WORLD_BOSS}
                alt={activeBoss.name}
                className="absolute inset-0 w-full h-full object-cover opacity-60 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(24,11,10,0.88) 0%, rgba(36,16,14,0.72) 55%, rgba(16,10,9,0.92) 100%)',
                }}
              />
              <HeroPortrait
                src={bossTpl.portraitUrl}
                name={bossTpl.name}
                element={bossTpl.element}
                size={compact ? 'sm' : 'md'}
                isEnemy
                onClick={() =>
                  inspectEnemy({
                    enemyId: activeBoss.bossTemplateId,
                    customName: activeBoss.name,
                    customTitle: activeBoss.title,
                    level: mission.recommendedLevel,
                    isBoss: true,
                    bossMechanicId: resolveBossMechanicForMission(mission)?.id,
                  })
                }
                title={`${activeBoss.name} 상세정보`}
                className="relative z-10 border-[#F2C15A] shrink-0 shadow-2xl"
              />
              <div className="relative z-10 min-w-0 flex-1 space-y-1">
                <div className="text-[11px] font-extrabold text-[#FF9B8C]">
                  {isSelectedToday ? '금일 수배 · 전공 +25% 보너스' : '상시 토벌 시나리오'} · {activeBoss.title}
                </div>
                <div className="text-base sm:text-lg font-black text-[#FFF2E4] truncate">
                  {activeBoss.name}
                </div>
                <p className="text-xs text-[#E2CFBA]">{activeBoss.description}</p>
                <p className="text-[11px] text-[#F5C469] italic">“{activeBoss.loreQuote}”</p>
              </div>
            </div>
          )}

          {/* 8 Boss Scenarios Selector Grid */}
          <div className="grid grid-cols-2 @sm:grid-cols-4 gap-2">
            {WORLD_BOSS_DEFS.map((b) => {
              const isToday = b.id === todayBoss.id;
              const isSelected = b.id === activeBoss.id;
              const rotTpl = ENEMY_TEMPLATES[b.bossTemplateId];
              return (
                <button
                  key={b.id}
                  type="button"
                  data-testid={`wb-select-${b.id}`}
                  onClick={() => setSelectedBossId(b.id)}
                  title={`${b.name} 토벌 시나리오 선택`}
                  className={`rounded-xl border-2 p-2 flex flex-col items-center text-center gap-1 cursor-pointer transition-all hover:brightness-110 ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#3A1E18] to-[#21110E] border-[#F2C15A] text-[#FFF4DC] shadow-md'
                      : isToday
                      ? 'bg-gradient-to-b from-[#2F1815] to-[#1D110F] border-[#E05A47]/80 text-[#FFE8E0]'
                      : 'bg-[#14100D] border-[#382B1F] text-[#9E8E78] opacity-85 hover:opacity-100 hover:border-[#8D6C3E]'
                  }`}
                >
                  {rotTpl && (
                    <HeroPortrait
                      src={rotTpl.portraitUrl}
                      name={rotTpl.name}
                      element={rotTpl.element}
                      size="xs"
                      isEnemy
                      className={isSelected ? 'border-[#F2C15A]' : isToday ? 'border-[#E05A47]' : 'border-[#4A3828]'}
                    />
                  )}
                  <div className="text-[10.5px] font-extrabold truncate w-full">{b.name}</div>
                  <div className={`text-[9.5px] font-bold ${isToday ? 'text-[#FF9E8E]' : isSelected ? 'text-[#F2C15A]' : 'text-[#8F806C]'}`}>
                    {isToday ? '금일 수배 +25%' : isSelected ? '선택됨' : '도전 가능'}
                  </div>
                </button>
              );
            })}
          </div>

          {notice && (
            <div className="rounded-lg border border-[#4CA97E]/70 bg-[#14251D] px-3 py-2 text-xs font-semibold text-[#89E8BA]">
              {notice}
            </div>
          )}

          {/* Cumulative Milestones */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#F5E6C8]">
                누적 토벌 전공 보상 (현재{' '}
                <strong className="font-mono-num text-[#F2C15A]">{points.toLocaleString()}</strong> pt · 승리 {save.worldBossWins ?? 0}회)
              </span>
            </div>
            <div className="space-y-2">
              {WORLD_BOSS_MILESTONES.map((ms) => {
                const claimed = claimedSet.has(ms.id);
                const ready = !claimed && points >= ms.pointsRequired;
                const pct = Math.min(100, Math.round((points / ms.pointsRequired) * 100));

                return (
                  <div
                    key={ms.id}
                    className={`rounded-xl border-2 p-3 flex items-center justify-between gap-3 shadow ${
                      claimed
                        ? 'bg-[#12100D] border-[#2B241C] opacity-75'
                        : ready
                        ? 'bg-gradient-to-r from-[#2B1F12] to-[#1D150D] border-[#D4A853]'
                        : 'bg-[#16120E] border-[#4A3828]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        inspectGeneric({
                          title: ms.label,
                          subtitle: `필요 토벌 전공 ${ms.pointsRequired.toLocaleString()} pt`,
                          badge: claimed ? '수령 완료' : ready ? '수령 가능' : `${pct}% 달성`,
                          accentColor: '#F2C15A',
                          imageUrl: SUPPLY_ART.jadeSeal,
                          summary: formatRewardBundleLabel(ms.reward),
                          details: [
                            `누적 토벌 전공 점수: ${points.toLocaleString()} / ${ms.pointsRequired.toLocaleString()} pt`,
                            `마일스톤 보상: ${formatRewardBundleLabel(ms.reward)}`,
                            '패왕 토벌전에서 승패와 무관하게 처치한 적 부대에 비례해 전공 점수가 누적됩니다.',
                          ],
                        })
                      }
                      title={`${ms.label} 보상 상세보기`}
                      className="w-10 h-10 rounded-lg overflow-hidden border border-[#C89B4F]/75 hover:border-[#FFE49A] bg-[#0F0B08] shrink-0 shadow cursor-pointer transition-transform hover:scale-105"
                    >
                      <SmartImg src={SUPPLY_ART.jadeSeal} alt={ms.label} className="w-full h-full object-cover" />
                    </button>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#FAF0DC]">{ms.label}</span>
                        <span className="font-mono-num text-[#DFCAA2]">
                          {Math.min(points, ms.pointsRequired)} / {ms.pointsRequired} pt
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#0D0B09] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: claimed ? '#4CA97E' : ready ? '#F2C15A' : '#E05A47',
                          }}
                        />
                      </div>
                      <div className="text-[11px] font-medium text-[#E5BC66] truncate">
                        {formatRewardBundleLabel(ms.reward)}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {claimed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5ED098]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          수령 완료
                        </span>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => setNotice(onClaimMilestone(ms.id))}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-xs font-bold text-[#17110A] cursor-pointer whitespace-nowrap"
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>수령</span>
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono-num text-[#8F806C]">
                          {pct}%
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right 5 Cols: Difficulty Selector & Launch */}
      <div
        className={`@xl:col-span-5 flex flex-col justify-between @xl:min-h-0 @xl:overflow-y-auto overscroll-contain bg-gradient-to-b from-[#231B14] via-[#1C1610] to-[#15110C] ${
          compact ? 'p-2.5 gap-2' : 'p-4 @2xl:p-5 gap-3.5'
        }`}
      >
        <div className={compact ? 'space-y-2' : 'space-y-3.5'}>
          <div className="border-b border-[#4A3828] pb-2.5 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-[#F06A59]">패왕 토벌 작전실</span>
              <span className="font-mono-num text-[#E5BC66]">
                적 진형 {enemyFormName}
              </span>
            </div>
            <h2 className={`${compact ? 'text-sm' : 'text-lg'} font-bold text-[#F8EBD2] truncate`}>
              {mission.title}
            </h2>
          </div>

          {/* 5 Challenge Intensities */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#DFCAA2]">
              <span>토벌 난이도 선택 (5단계)</span>
              {isSelectedToday && (
                <span className="text-[10px] text-[#5ED098]">금일 수배 전공 +25%</span>
              )}
            </div>
            <div className="grid grid-cols-3 @sm:grid-cols-5 gap-1.5">
              {([
                { tier: 1 as const, label: '정예', lv: 11, basePt: 130 },
                { tier: 2 as const, label: '패왕', lv: 21, basePt: 240 },
                { tier: 3 as const, label: '무신', lv: 33, basePt: 400 },
                { tier: 4 as const, label: '수라', lv: 42, basePt: 560 },
                { tier: 5 as const, label: '신화', lv: 52, basePt: 760 },
              ]).map((item) => {
                const active = selectedTier === item.tier;
                const finalPt = isSelectedToday ? Math.round(item.basePt * 1.25) : item.basePt;
                return (
                  <button
                    key={item.tier}
                    type="button"
                    data-testid={`wb-tier-${item.tier}`}
                    onClick={() => setSelectedTier(item.tier)}
                    className={`rounded-lg border p-1.5 text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#361A16] border-[#F2C15A] text-[#FFF4DC]'
                        : 'bg-[#15110D] border-[#3A2E22] text-[#A89780] hover:border-[#7A5E3B]'
                    }`}
                  >
                    <div className="text-[11px] font-bold truncate">{item.label}</div>
                    <div className="text-[9.5px] font-mono-num mt-0.5 text-[#E5BC66]">
                      Lv.{item.lv}
                    </div>
                    <div className="text-[9px] font-mono-num text-[#DFCAA2]">
                      +{finalPt}pt
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Matchup Report */}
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
                토벌군 <strong className="text-[#F06A59]">{matchup.enemyPower.toLocaleString()}</strong>
              </span>
            </div>
            <div className="text-[10.5px] text-[#C8B89A] space-y-0.5">
              <div>{matchup.formationTip}</div>
              <div>{matchup.troopTip}</div>
            </div>
          </div>

          {(() => {
            const bossMech = resolveBossMechanicForMission(mission);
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
                    패왕 특수기 · {bossMech.name} ({bossMech.hanja})
                  </span>
                  <span className="text-[10px] text-[#CBB89A]">{bossMech.triggerLabel}</span>
                </div>
                <p className="text-[#E5D5BC] leading-snug">{bossMech.effectSummary}</p>
                <p className="text-[10px] text-[#5ED098]">{bossMech.counterTip}</p>
              </div>
            );
          })()}

          <div className="rounded-lg border border-[#56412B] bg-[#16110C] p-3 space-y-1 text-xs">
            <div className="font-bold text-[#F5DFAD] flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-[#F2C15A]" />
              <span>토벌전 규칙 및 기본 전리품</span>
            </div>
            <p className="text-[11px] text-[#B7A68F]">
              패배하더라도 격파한 적 수에 비례해 토벌 점수가 누적되며, 승리 시 은화 +{mission.rewardsPreview.gold}·제련석 +{mission.rewardsPreview.stones}이 지급됩니다.
            </p>
          </div>
        </div>

        <div className="shrink-0 border-t border-[#4A3828] pt-2.5 space-y-2">
          {attemptsLeft <= 0 && (
            <div className="text-[11px] text-[#F06A59] text-center font-semibold">
              금일 패왕 토벌 횟수를 모두 소진했습니다. 하루를 보내면 초기화됩니다.
            </div>
          )}
          <button
            type="button"
            disabled={attemptsLeft <= 0 || save.formationSlots.length === 0}
            onClick={() => onStartBattle(mission)}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-lg font-bold transition-all whitespace-nowrap ${
              compact ? 'py-2 text-xs' : 'py-2.5 text-sm'
            } ${
              attemptsLeft > 0 && save.formationSlots.length > 0
                ? 'bg-gradient-to-r from-[#B83232] via-[#D64242] to-[#B83232] hover:brightness-110 border border-[#E8A559]/75 text-[#FFF7E8] cursor-pointer shadow'
                : 'bg-[#262019] border border-[#3E3328] text-[#7A6B5A] cursor-not-allowed'
            }`}
          >
            <Flame className="w-4 h-4" />
            <Swords className="w-4 h-4" />
            <span>토벌 출격 ({attemptsLeft}/{MAX_WORLD_BOSS_ATTEMPTS_PER_DAY})</span>
          </button>
        </div>
      </div>
    </div>
  );
});
