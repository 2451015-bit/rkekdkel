import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  DUEL_STAGES,
  DUEL_STANCE_META,
  MAX_DAILY_DUEL_WINS,
  buildDuelEnemyCombatant,
  buildDuelPlayerCombatant,
  getDuelPrestigeRank,
  pickAutoDuelStance,
  resolveDuelTurnExchange,
} from '../data/duelArenaData';
import { BACKDROP_DUEL_ARENA, ELEMENT_INFO, TROOP_CLASSES } from '../data/gameData';
import { formatRewardBundleLabel } from '../data/progressionData';
import { DuelRewardPayload, DuelStanceId, GameSaveState } from '../types/game';
import { getElementMultiplier, resolveHeroPortraitUrl } from '../utils/combatMath';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait } from './HeroPortrait';
import { SmartImg } from './SmartImg';
import { playSfx } from '../utils/sound';

interface DuelArenaPanelProps {
  save: GameSaveState;
  compact?: boolean;
  onRecordDuelResult: (payload: DuelRewardPayload) => void;
}

interface ActiveDuelState {
  stageId: string;
  heroId: string;
  turn: number;
  playerHp: number;
  playerMaxHp: number;
  playerSp: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemySp: number;
  logs: string[];
  finished: boolean;
  victory: boolean;
  autoPlaying: boolean;
  rewardSummaryLabel: string;
}

const DUEL_ENEMY_PROFILES_BY_ID = new Map(
  DUEL_STAGES.map((stage) => [stage.id, buildDuelEnemyCombatant(stage)])
);

export const DuelArenaPanel: React.FC<DuelArenaPanelProps> = React.memo(({
  save,
  compact = false,
  onRecordDuelResult,
}) => {
  const { inspectHero, inspectEnemy } = useDetailInspect();
  const clearedSet = useMemo(
    () => new Set(save.duelClearedStages ?? []),
    [save.duelClearedStages]
  );
  const clearedCount = clearedSet.size;
  const dailyWins = save.duelDailyWinsToday ?? 0;
  const dailyRemaining = Math.max(0, MAX_DAILY_DUEL_WINS - dailyWins);
  const prestige = useMemo(() => getDuelPrestigeRank(clearedCount), [clearedCount]);

  // Default stage = next uncleared stage or final stage
  const nextStageOrder = Math.min(DUEL_STAGES.length, clearedCount + 1);
  const [selectedStageId, setSelectedStageId] = useState<string>(
    DUEL_STAGES[nextStageOrder - 1]?.id ?? DUEL_STAGES[0].id
  );

  // Sort roster heroes by duel power descending (only recompute when combat-relevant state changes)
  const sortedCandidates = useMemo(() => {
    return Object.values(save.roster)
      .map((hero) => ({
        hero,
        profile: buildDuelPlayerCombatant(hero, save),
      }))
      .sort((a, b) => b.profile.power - a.profile.power);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    save.roster,
    save.inventory,
    save.buildings,
    save.formationId,
    save.formationLevels,
    save.bonds,
    save.deployedIds,
    save.activeCitadelEdicts,
    save.specialRegiments,
    save.strategicFlags,
    save.warArts,
    save.commandSeals,
    save.horses,
    save.masterTreasures,
    save.equippedMasterTreasures,
    save.rpgTraitLevels,
    save.heroStatShopLevels,
    save.masterEmblems,
    save.specialTalismans,
    save.sacredRelics,
    save.duelClearedStages,
  ]);

  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    sortedCandidates[0]?.hero.id ?? ''
  );

  const activeCandidate =
    sortedCandidates.find((c) => c.hero.id === selectedHeroId) ?? sortedCandidates[0];
  const selectedStage =
    DUEL_STAGES.find((s) => s.id === selectedStageId) ?? DUEL_STAGES[0];

  const enemyProfile = useMemo(
    () => DUEL_ENEMY_PROFILES_BY_ID.get(selectedStage.id) ?? buildDuelEnemyCombatant(selectedStage),
    [selectedStage]
  );

  const stageCleared = clearedSet.has(selectedStage.id);
  const stageUnlocked = selectedStage.order <= clearedCount + 1;

  const [duelState, setDuelState] = useState<ActiveDuelState | null>(null);
  const autoTimerRef = useRef<number | null>(null);

  // Stop auto timer cleanly on unmount or stage/hero switch
  useEffect(() => {
    return () => {
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, []);

  const clearAutoTimer = () => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  };

  const handleSelectStage = (stageId: string) => {
    clearAutoTimer();
    playSfx('select');
    setSelectedStageId(stageId);
    setDuelState(null);
  };

  const handleSelectHero = (heroId: string) => {
    clearAutoTimer();
    playSfx('select');
    setSelectedHeroId(heroId);
    setDuelState(null);
  };

  const startDuel = (autoPlay: boolean) => {
    if (!activeCandidate || !stageUnlocked) return;
    clearAutoTimer();
    playSfx('war_drum');
    const p = activeCandidate.profile;
    const e = enemyProfile;
    setDuelState({
      stageId: selectedStage.id,
      heroId: p.id,
      turn: 1,
      playerHp: p.maxHp,
      playerMaxHp: p.maxHp,
      playerSp: 30,
      enemyHp: e.maxHp,
      enemyMaxHp: e.maxHp,
      enemySp: 20,
      logs: [
        `${p.name}(Lv.${p.level})와 ${e.name}(Lv.${e.level})이 결투장에 마주 섰습니다.`,
        `${e.name}: "${e.quote}"`,
      ],
      finished: false,
      victory: false,
      autoPlaying: autoPlay,
      rewardSummaryLabel: '',
    });
  };

  const executeTurn = (stance: DuelStanceId) => {
    if (!duelState || duelState.finished || !activeCandidate) return;
    const p = activeCandidate.profile;
    const e = enemyProfile;

    const res = resolveDuelTurnExchange({
      turn: duelState.turn,
      player: p,
      enemy: e,
      playerHp: duelState.playerHp,
      enemyHp: duelState.enemyHp,
      playerSp: duelState.playerSp,
      enemySp: duelState.enemySp,
      playerStance: stance,
    });
    if (!res.finished) {
      playSfx(stance === 'ULTIMATE' ? 'crit' : 'clash');
    }

    let rewardSummaryLabel = '';
    if (res.finished) {
      clearAutoTimer();
      playSfx(res.victory ? 'victory' : 'defeat');
      const isFirstClear = res.victory && !clearedSet.has(selectedStage.id);
      const canClaimDaily = res.victory && dailyRemaining > 0;
      const earnedBundle = !res.victory
        ? { gold: Math.round((selectedStage.dailyRepeatReward.gold ?? 300) * 0.35), fame: 20, trainingTokens: 3 }
        : isFirstClear
        ? selectedStage.firstClearReward
        : canClaimDaily
        ? selectedStage.dailyRepeatReward
        : { fame: 25, trainingTokens: 4 };

      const heroExpGain = res.victory ? 65 + selectedStage.order * 18 : 25;
      const bookExpGain = res.victory ? 40 + selectedStage.order * 10 : 12;

      rewardSummaryLabel = `${formatRewardBundleLabel(earnedBundle)} · 장수EXP +${heroExpGain} · 병서EXP +${bookExpGain}`;
      if (res.victory && !isFirstClear && !canClaimDaily) {
        rewardSummaryLabel = `일일 상금 소진 · 위명 +25 · 연무 증표 +4 · 장수EXP +${heroExpGain} · 병서EXP +${bookExpGain}`;
      }

      onRecordDuelResult({
        stageId: selectedStage.id,
        stageTitle: selectedStage.title,
        heroId: p.id,
        victory: res.victory,
        isFirstClear,
        turnsTaken: duelState.turn,
        reward: earnedBundle,
        heroExp: heroExpGain,
        bookExp: bookExpGain,
      });
    }

    setDuelState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        turn: prev.turn + 1,
        playerHp: res.nextPlayerHp,
        playerSp: res.nextPlayerSp,
        enemyHp: res.nextEnemyHp,
        enemySp: res.nextEnemySp,
        logs: [...prev.logs, ...res.logLines].slice(-18),
        finished: res.finished,
        victory: res.victory,
        autoPlaying: res.finished ? false : prev.autoPlaying,
        rewardSummaryLabel,
      };
    });
  };

  // Drive automated turn progression when autoPlaying === true
  useEffect(() => {
    if (!duelState || !duelState.autoPlaying || duelState.finished || !activeCandidate) {
      return;
    }
    autoTimerRef.current = window.setTimeout(() => {
      const autoStance = pickAutoDuelStance(
        duelState.playerSp,
        activeCandidate.profile,
        duelState.turn,
        Math.random()
      );
      executeTurn(autoStance);
    }, 360);
    return () => {
      clearAutoTimer();
    };
  }, [duelState, activeCandidate]);

  const elementMatch = useMemo(() => {
    if (!activeCandidate) return null;
    return getElementMultiplier(
      activeCandidate.profile.element,
      enemyProfile.element,
      'CLEAR',
      'PLAIN'
    );
  }, [activeCandidate, enemyProfile]);

  const playerElem = activeCandidate ? ELEMENT_INFO[activeCandidate.profile.element] : null;
  const enemyElem = ELEMENT_INFO[enemyProfile.element];

  return (
    <div
      data-testid="duel-arena-panel"
      className="flex-1 min-h-0 flex flex-col @xl:grid @xl:grid-cols-12 @xl:h-[78vh] @xl:min-h-[600px] @xl:max-h-[840px] @xl:overflow-hidden rounded-xl border-2 border-[#7E5D36] bg-[#16110D] shadow-xl"
    >
      {/* Left 7 Cols: Prestige Header + 10-Stage Duel Ladder */}
      <div className="shrink-0 max-h-[300px] sm:max-h-[340px] @xl:max-h-none @xl:col-span-7 flex flex-col min-h-0 border-b @xl:border-b-0 @xl:border-r border-[#57422B] bg-gradient-to-b from-[#130E0B] via-[#17120E] to-[#110D0A]">
        <div
          className={`relative overflow-hidden shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-[#5D4329] bg-[#19130D] ${
            compact ? 'px-2.5 py-1.5' : 'px-4 py-3'
          }`}
        >
          <SmartImg
            src={BACKDROP_DUEL_ARENA}
            alt="천하 일기토 결투장"
            className="absolute inset-0 w-full h-full object-cover opacity-50 saturate-[1.08] pointer-events-none"
          />
          <div className="relative z-10 flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg border border-[#C882F5] bg-[#281838] flex items-center justify-center shrink-0 shadow">
              <Swords className="w-4 h-4 text-[#E4B8FF]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs @xl:text-sm font-extrabold text-[#FFF0CE] truncate">
                천하 일기토 결투장 · {prestige.title} ({prestige.hanja})
              </div>
              {!compact && (
                <div className="text-[11px] text-[#CEB896] truncate">
                  {prestige.bonusDesc} · 일일 반복 상금 {dailyRemaining}/{MAX_DAILY_DUEL_WINS}회 남음
                </div>
              )}
            </div>
          </div>
          <div className="relative z-10 text-xs font-mono-num text-[#DFCAA2] rounded-lg bg-[#120D09]/85 border border-[#6E5333] px-2.5 py-1 shrink-0">
            제패 <strong className="text-[#5ED098]">{clearedCount}</strong>/{DUEL_STAGES.length}관문
          </div>
        </div>

        <div
          className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${
            compact ? 'p-2 space-y-1.5' : 'p-3.5 space-y-2'
          }`}
        >
          {DUEL_STAGES.map((stage) => {
            const unlocked = stage.order <= clearedCount + 1;
            const cleared = clearedSet.has(stage.id);
            const isNext = stage.order === nextStageOrder && clearedCount < DUEL_STAGES.length;
            const isSel = stage.id === selectedStage.id;
            const eProfile =
              DUEL_ENEMY_PROFILES_BY_ID.get(stage.id) ?? buildDuelEnemyCombatant(stage);

            return (
              <button
                key={stage.id}
                type="button"
                data-testid={`duel-stage-btn-${stage.order}`}
                onClick={() => handleSelectStage(stage.id)}
                className={`w-full flex items-center justify-between gap-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  compact ? 'px-2.5 py-1.5' : 'px-3 py-2.5'
                } ${
                  isSel
                    ? 'bg-[#2C1F13] border-[#F2C15A] shadow-md'
                    : isNext
                    ? 'bg-[#231B12] border-[#BA8B36]/80 hover:border-[#F2C15A]'
                    : cleared
                    ? 'bg-[#151A16] border-[#2E4D3C] hover:border-[#5ED098]'
                    : unlocked
                    ? 'bg-[#19140F] border-[#4A3828] hover:border-[#8D6C3E]'
                    : 'bg-[#110E0B] border-[#292118] opacity-60 hover:opacity-85'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`shrink-0 w-9 h-9 rounded-lg border flex flex-col items-center justify-center font-mono-num ${
                      cleared
                        ? 'bg-[#173023] border-[#4CA97E] text-[#7BE3B0]'
                        : stage.order >= 9
                        ? 'bg-[#361616] border-[#E05A47] text-[#FFAD9F]'
                        : unlocked
                        ? 'bg-[#281E14] border-[#C99E4C] text-[#F5D68E]'
                        : 'bg-[#16120E] border-[#382D22] text-[#7C6E5D]'
                    }`}
                  >
                    <span className="text-xs font-black leading-none">{stage.order}</span>
                    <span className="text-[9px] font-bold leading-none mt-0.5">관문</span>
                  </div>

                  <HeroPortrait
                    src={eProfile.portraitUrl}
                    name={eProfile.name}
                    element={eProfile.element}
                    size="xs"
                    isEnemy
                    onClick={(e) => {
                      e.stopPropagation();
                      inspectEnemy({
                        enemyId: stage.enemyTemplateId,
                        customName: eProfile.name,
                        level: stage.enemyLevel,
                        isBoss: stage.isBoss,
                      });
                    }}
                    title={`${eProfile.name} 상세정보`}
                    className={stage.isBoss ? 'border-[#F2C15A]' : 'border-[#6E4F32]'}
                  />

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs @xl:text-sm font-bold text-[#FAF0DC] truncate">
                        {stage.title} · {eProfile.name}
                      </span>
                      {isNext && (
                        <span className="text-[10px] font-bold text-[#F2C15A] shrink-0">
                          · 도전 가능
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#A89780] truncate font-mono-num">
                      Lv.{stage.enemyLevel} · 전력 {eProfile.power.toLocaleString()} ·{' '}
                      <span className="text-[#E5BC66]">
                        {cleared
                          ? `반복 ${formatRewardBundleLabel(stage.dailyRepeatReward)}`
                          : `최초 ${formatRewardBundleLabel(stage.firstClearReward)}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {cleared ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5ED098]">
                      <CheckCircle2 className="w-4 h-4" />
                      {!compact && <span>승리</span>}
                    </span>
                  ) : unlocked ? (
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

      {/* Right 5 Cols: Hero Selection & Live 1:1 Duel Ring */}
      <div
        className={`@xl:col-span-5 flex flex-col min-h-0 overflow-hidden bg-gradient-to-b from-[#231B14] via-[#1C1610] to-[#15110C] ${
          compact ? 'p-2.5 gap-2' : 'p-4 @2xl:p-5 gap-2.5'
        }`}
      >
        {/* Stage Header */}
        <div className="shrink-0 border-b border-[#4A3828] pb-2 space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-[#F2C15A]">
              제 {selectedStage.order}관문 · {selectedStage.subtitle}
            </span>
            <span className="font-mono-num font-bold text-[#E5BC66]">
              상대 전력 {enemyProfile.power.toLocaleString()}
            </span>
          </div>
          <h2 className={`${compact ? 'text-sm' : 'text-lg'} font-bold text-[#F8EBD2] truncate`}>
            {selectedStage.title} ({enemyProfile.name} Lv.{enemyProfile.level})
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#C4B49C]">
            <span>{TROOP_CLASSES[enemyProfile.troopClass]?.name ?? '보병'}</span>
            <span aria-hidden="true">·</span>
            <span style={{ color: enemyElem.color }}>{enemyElem.name} 속성</span>
            {elementMatch && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    elementMatch.relation === 'ADVANTAGE'
                      ? 'text-[#5ED098] font-bold'
                      : elementMatch.relation === 'DISADVANTAGE'
                      ? 'text-[#F06A59] font-bold'
                      : 'text-[#CBB897]'
                  }
                >
                  {elementMatch.relation === 'ADVANTAGE'
                    ? '아군 오행 우위 (+30%)'
                    : elementMatch.relation === 'DISADVANTAGE'
                    ? '아군 오행 열세 (-20%)'
                    : '오행 대등'}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Hero Selector (when duel not running) */}
        {!duelState && activeCandidate && (
          <div className="space-y-2.5 flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5">
            <div className="rounded-lg border border-[#54402D] bg-[#16110C] p-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#F3D792]">출전 장수 선택</span>
                <span className="font-mono-num text-[#B7A68E]">
                  보유 장수 {sortedCandidates.length}명
                </span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {sortedCandidates.slice(0, 12).map(({ hero, profile }) => {
                  const isHeroSel = hero.id === activeCandidate.hero.id;
                  return (
                    <button
                      key={hero.id}
                      type="button"
                      onClick={() => handleSelectHero(hero.id)}
                      className={`shrink-0 flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        isHeroSel
                          ? 'bg-[#332415] border-[#F2C15A] text-[#FFF3D1]'
                          : 'bg-[#1D1610] border-[#3F3123] text-[#C8B9A3] hover:border-[#8B6B41]'
                      }`}
                    >
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(hero, {
                          inventory: save.inventory,
                          specialRegiments: save.specialRegiments,
                          fallbackUrl: profile.portraitUrl,
                        })}
                        name={profile.name}
                        element={profile.element}
                        promotionTier={hero.promotionTier ?? 0}
                        gongsunMasterRank={hero.gongsunMasterRank}
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectHero(hero.id);
                          inspectHero(hero.id);
                        }}
                        title={`${profile.name} 상세정보`}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold truncate">{profile.name}</div>
                        <div className="text-[10px] font-mono-num text-[#E5BC66]">
                          {profile.power.toLocaleString()}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Face-off Comparison inside Painted Duel Ring */}
            <div className="relative overflow-hidden rounded-xl border-2 border-[#7E5D36] bg-[#130E0A] p-3 shadow-xl">
              <SmartImg
                src={BACKDROP_DUEL_ARENA}
                alt="일기토 격전장"
                className="absolute inset-0 w-full h-full object-cover opacity-55 saturate-[1.08] pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(20,14,10,0.45) 0%, rgba(12,9,7,0.88) 100%)',
                }}
              />
              <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div className="rounded-xl border border-[#3E7E58] bg-[#101C15]/90 p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <HeroPortrait
                      src={resolveHeroPortraitUrl(activeCandidate.hero, {
                        inventory: save.inventory,
                        specialRegiments: save.specialRegiments,
                        fallbackUrl: activeCandidate.profile.portraitUrl,
                      })}
                      name={activeCandidate.profile.name}
                      element={activeCandidate.profile.element}
                      promotionTier={activeCandidate.hero.promotionTier ?? 0}
                      gongsunMasterRank={activeCandidate.hero.gongsunMasterRank}
                      size={compact ? 'xs' : 'sm'}
                      onClick={() => inspectHero(activeCandidate.hero.id)}
                      title={`${activeCandidate.profile.name} 상세정보`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#E6FFF2] truncate">
                        {activeCandidate.profile.name}
                      </div>
                      <div className="text-[10px] font-mono-num text-[#8CDCB2]">
                        Lv.{activeCandidate.profile.level} · {playerElem?.name}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono-num text-[#CFEAD9] space-y-0.5">
                    <div>체력 {activeCandidate.profile.maxHp.toLocaleString()}</div>
                    <div>
                      공 {activeCandidate.profile.atk} · 책 {activeCandidate.profile.mag}
                    </div>
                    <div>
                      방 {activeCandidate.profile.def} · 속 {activeCandidate.profile.spd}
                    </div>
                    <div className="text-[#F5D689] font-bold">
                      전력 {activeCandidate.profile.power.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full border-2 border-[#F2C15A] bg-gradient-to-b from-[#78221A] to-[#3B0F0B] flex items-center justify-center text-[10px] font-black text-[#FFE9B3] shadow-lg shrink-0">
                  VS
                </div>

                <div className="rounded-xl border border-[#8A3B31] bg-[#1E100E]/90 p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <HeroPortrait
                      src={enemyProfile.portraitUrl}
                      name={enemyProfile.name}
                      element={enemyProfile.element}
                      size={compact ? 'xs' : 'sm'}
                      isEnemy
                      onClick={() =>
                        inspectEnemy({
                          enemyId: selectedStage.enemyTemplateId,
                          customName: enemyProfile.name,
                          level: selectedStage.enemyLevel,
                          isBoss: selectedStage.isBoss,
                        })
                      }
                      title={`${enemyProfile.name} 상세정보`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#FFE8E3] truncate">
                        {enemyProfile.name}
                      </div>
                      <div className="text-[10px] font-mono-num text-[#F2A699]">
                        Lv.{enemyProfile.level} · {enemyElem.name}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono-num text-[#F4D0C9] space-y-0.5">
                    <div>체력 {enemyProfile.maxHp.toLocaleString()}</div>
                    <div>
                      공 {enemyProfile.atk} · 책 {enemyProfile.mag}
                    </div>
                    <div>
                      방 {enemyProfile.def} · 속 {enemyProfile.spd}
                    </div>
                    <div className="text-[#FF9E8E] font-bold">
                      전력 {enemyProfile.power.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Reward Preview & Rules */}
            <div className="rounded-lg border border-[#493826] bg-[#16110C] p-2.5 space-y-1 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#F3CA67] flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  {stageCleared ? '일일 반복 결투 상금' : '최초 관문 돌파 보상'}
                </span>
                <span className="font-mono-num text-[#A89780]">
                  오늘 남은 상금 {dailyRemaining}/{MAX_DAILY_DUEL_WINS}
                </span>
              </div>
              <div className="text-[#E6D7BA] font-mono-num">
                {stageCleared
                  ? formatRewardBundleLabel(selectedStage.dailyRepeatReward)
                  : formatRewardBundleLabel(selectedStage.firstClearReward)}
                {' · '}장수EXP +{65 + selectedStage.order * 18} · 병서EXP +{40 + selectedStage.order * 10}
              </div>
              <div className="text-[10.5px] text-[#9F8F78]">
                상성: 맹공 강타 ▶ 책략 파쇄 ▶ 철벽 반격 ▶ 맹공 강타 · 기력 100 도달 시 필살기 발동
              </div>
            </div>
          </div>
        )}

        {/* Active / Finished Duel Ring */}
        {duelState && activeCandidate && (
          <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
            {/* Combatant HP & SP Bars inside Painted Arena Ring */}
            <div className="relative overflow-hidden rounded-xl border-2 border-[#7E5D36] bg-[#120D0A] p-2.5 shadow-lg">
              <SmartImg
                src={BACKDROP_DUEL_ARENA}
                alt="일기토 실전"
                className="absolute inset-0 w-full h-full object-cover opacity-50 saturate-[1.08] pointer-events-none"
              />
              <div className="relative z-10 grid grid-cols-2 gap-2.5">
                {/* Player Bar */}
                <div className="rounded-lg bg-[#101C15]/92 border border-[#3E7E58] p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <HeroPortrait
                      src={resolveHeroPortraitUrl(activeCandidate.hero, {
                        inventory: save.inventory,
                        specialRegiments: save.specialRegiments,
                        fallbackUrl: activeCandidate.profile.portraitUrl,
                      })}
                      name={activeCandidate.profile.name}
                      element={activeCandidate.profile.element}
                      promotionTier={activeCandidate.hero.promotionTier ?? 0}
                      gongsunMasterRank={activeCandidate.hero.gongsunMasterRank}
                      size="xs"
                      onClick={() => inspectHero(activeCandidate.hero.id)}
                      title={`${activeCandidate.profile.name} 상세정보`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#E6FFF2] truncate">
                        {activeCandidate.profile.name}
                      </div>
                      <div className="text-[10px] font-mono-num text-[#9ADCB9]">
                        제 {duelState.turn}합 진행
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-mono-num text-[#D2F5E1]">
                      <span>HP</span>
                      <span>
                        {duelState.playerHp} / {duelState.playerMaxHp}
                      </span>
                    </div>
                    <div className="h-2 rounded bg-[#0C140F] border border-[#284D38] overflow-hidden">
                      <div
                        className="h-full bg-[#4CD98B] transition-all"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.round((duelState.playerHp / duelState.playerMaxHp) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-mono-num text-[#F6D78A]">
                      <span>기력 SP</span>
                      <span>{duelState.playerSp} / 100</span>
                    </div>
                    <div className="h-1.5 rounded bg-[#18140C] border border-[#5B4523] overflow-hidden">
                      <div
                        className="h-full bg-[#F2C15A] transition-all"
                        style={{ width: `${Math.min(100, duelState.playerSp)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Enemy Bar */}
                <div className="rounded-lg bg-[#20110F]/92 border border-[#8A3B31] p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <HeroPortrait
                      src={enemyProfile.portraitUrl}
                      name={enemyProfile.name}
                      element={enemyProfile.element}
                      size="xs"
                      isEnemy
                      onClick={() =>
                        inspectEnemy({
                          enemyId: selectedStage.enemyTemplateId,
                          customName: enemyProfile.name,
                          level: selectedStage.enemyLevel,
                          isBoss: selectedStage.isBoss,
                        })
                      }
                      title={`${enemyProfile.name} 상세정보`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#FFE8E3] truncate">
                        {enemyProfile.name}
                      </div>
                      <div className="text-[10px] font-mono-num text-[#F2ADA1]">
                        Lv.{enemyProfile.level}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-mono-num text-[#FFDCD6]">
                      <span>HP</span>
                      <span>
                        {duelState.enemyHp} / {duelState.enemyMaxHp}
                      </span>
                    </div>
                    <div className="h-2 rounded bg-[#150B0A] border border-[#5C2922] overflow-hidden">
                      <div
                        className="h-full bg-[#E05A47] transition-all"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.round((duelState.enemyHp / duelState.enemyMaxHp) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-mono-num text-[#F7B99E]">
                      <span>기력 SP</span>
                      <span>{duelState.enemySp} / 100</span>
                    </div>
                    <div className="h-1.5 rounded bg-[#18100C] border border-[#5C3122] overflow-hidden">
                      <div
                        className="h-full bg-[#F06A59] transition-all"
                        style={{ width: `${Math.min(100, duelState.enemySp)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Turn-by-turn Combat Log */}
            <div className="flex-1 min-h-[96px] rounded-lg bg-[#110D09] border border-[#3B2D1F] p-2.5 overflow-y-auto overscroll-contain space-y-1 text-[11px] text-[#E6D7BA]">
              {duelState.logs.map((line, idx) => (
                <div
                  key={idx}
                  className={
                    line.includes('치명타')
                      ? 'text-[#F5D689] font-semibold'
                      : line.includes('필살기')
                      ? 'text-[#7BE3B0] font-bold'
                      : line.includes('쓰러졌습니다')
                      ? 'text-[#5ED098] font-bold'
                      : undefined
                  }
                >
                  {line}
                </div>
              ))}
            </div>

            {/* Stance Controls or Outcome Banner */}
            {!duelState.finished ? (
              <div className="shrink-0 space-y-1.5">
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    data-testid="duel-arena-power-btn"
                    onClick={() => executeTurn('POWER')}
                    disabled={duelState.autoPlaying}
                    className="py-2 px-2 rounded-lg bg-[#5A2018] hover:bg-[#732A20] disabled:opacity-50 border border-[#E05A47] text-center cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#FFF2DE] flex items-center justify-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-[#FF8C7A]" />
                      <span>맹공 강타</span>
                    </div>
                    <div className="text-[10px] text-[#FFCAC0]">책략 파쇄 제압</div>
                  </button>
                  <button
                    type="button"
                    data-testid="duel-arena-stratagem-btn"
                    onClick={() => executeTurn('STRATAGEM')}
                    disabled={duelState.autoPlaying}
                    className="py-2 px-2 rounded-lg bg-[#34224A] hover:bg-[#462E63] disabled:opacity-50 border border-[#A882F5] text-center cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#F5EEFF] flex items-center justify-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#C8A8FF]" />
                      <span>책략 파쇄</span>
                    </div>
                    <div className="text-[10px] text-[#DEC8FF]">철벽 반격 제압</div>
                  </button>
                  <button
                    type="button"
                    data-testid="duel-arena-counter-btn"
                    onClick={() => executeTurn('COUNTER')}
                    disabled={duelState.autoPlaying}
                    className="py-2 px-2 rounded-lg bg-[#19334D] hover:bg-[#224568] disabled:opacity-50 border border-[#5EA8F0] text-center cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#E6F4FF] flex items-center justify-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-[#85C4FF]" />
                      <span>철벽 반격</span>
                    </div>
                    <div className="text-[10px] text-[#B7DCFF]">맹공 강타 제압</div>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="duel-arena-ultimate-btn"
                    disabled={duelState.playerSp < 100 || duelState.autoPlaying}
                    onClick={() => executeTurn('ULTIMATE')}
                    className={`py-2 px-2.5 rounded-lg border font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      duelState.playerSp >= 100
                        ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] border-[#FFE49A] text-[#17110A]'
                        : 'bg-[#1D1711] border-[#3E3122] text-[#7A6B57] cursor-not-allowed'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>
                      {DUEL_STANCE_META.ULTIMATE.name} ({duelState.playerSp}/100)
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDuelState((prev) =>
                        prev ? { ...prev, autoPlaying: !prev.autoPlaying } : prev
                      )
                    }
                    className="py-2 px-2.5 rounded-lg border border-[#6E5434] bg-[#241B12] hover:bg-[#322619] text-xs font-bold text-[#F5D689] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{duelState.autoPlaying ? '자동 진행 정지' : '자동 일기토 진행'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                data-testid="duel-arena-result-banner"
                className={`rounded-lg border p-3 space-y-2 ${
                  duelState.victory
                    ? 'bg-[#13261C] border-[#5ED098]'
                    : 'bg-[#2A1412] border-[#E05A47]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-sm font-black ${
                      duelState.victory ? 'text-[#7BE3B0]' : 'text-[#FF9E8E]'
                    }`}
                  >
                    {duelState.victory
                      ? `일기토 승리! (${duelState.turn - 1}합 결판)`
                      : `일기토 패배 (${duelState.turn - 1}합)`}
                  </span>
                  <span className="text-[11px] font-mono-num text-[#DFD1BC]">
                    장수·병서 수련 경험치 획득
                  </span>
                </div>
                <div className="text-xs font-mono-num text-[#F5E6C8]">
                  획득 보상: {duelState.rewardSummaryLabel}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDuelState(null)}
                    className="flex-1 py-2 rounded-lg border border-[#7E6340] bg-[#221A12] hover:bg-[#31251A] text-xs font-bold text-[#F3DFB1] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>장수/관문 변경</span>
                  </button>
                  {duelState.victory && selectedStage.order < DUEL_STAGES.length && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextStage = DUEL_STAGES[selectedStage.order];
                        if (nextStage) handleSelectStage(nextStage.id);
                      }}
                      className="flex-1 py-2 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Crown className="w-3.5 h-3.5" />
                      <span>다음 관문으로</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Pre-duel Start Buttons */}
        {!duelState && (
          <div className="shrink-0 pt-2 border-t border-[#423222] bg-[#16110D]/80">
            {stageUnlocked ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="duel-arena-start-btn"
                  disabled={!activeCandidate}
                  onClick={() => startDuel(false)}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-[#17110A] font-black text-xs @xl:text-sm flex items-center justify-center gap-1.5 shadow-lg cursor-pointer whitespace-nowrap"
                >
                  <Swords className="w-4 h-4 shrink-0" />
                  <span>수동 일기토 개시</span>
                </button>
                <button
                  type="button"
                  data-testid="duel-arena-auto-btn"
                  disabled={!activeCandidate}
                  onClick={() => startDuel(true)}
                  className="py-2.5 px-3 rounded-xl border border-[#8D6C3E] bg-[#261D14] hover:bg-[#35281C] text-[#F5DFB0] font-bold text-xs @xl:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 text-[#F2C15A] shrink-0" />
                  <span>자동 일기토</span>
                </button>
              </div>
            ) : (
              <div className="rounded-lg border border-[#423222] bg-[#16120D] py-2.5 px-3 text-center text-xs text-[#A89780]">
                이전 관문(제 {selectedStage.order - 1}관문)을 먼저 제패해야 도전할 수 있습니다.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
