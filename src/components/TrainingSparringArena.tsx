import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Compass,
  Crosshair,
  Flame,
  HeartPulse,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  BACKDROP_TRAINING_COURTYARD,
  ELEMENT_INFO,
  FORMATIONS,
  HERO_TEMPLATES,
  SKILLS,
  TROOP_CLASSES,
  createInitialBonds,
} from '../data/gameData';
import {
  TRAINING_BATTLEFIELDS,
  TRAINING_BATTLEFIELD_BUFFS,
  TRAINING_DUMMY_ORDER,
  TRAINING_DUMMY_TIERS,
  TRAINING_SUPPLIES,
  buildTrainingBattlefieldMission,
  evaluateBattlefieldReadiness,
} from '../data/trainingOverhaulData';
import {
  BattleUnit,
  FormationId,
  GameSaveState,
  HeroInstance,
  MissionDifficulty,
  SkillDef,
  TrainingBattlefieldId,
  TrainingDummyRecordState,
  TrainingDummyTierId,
  TrainingSupplyId,
} from '../types/game';
import {
  calculateHeroCoreAndDerived,
  computeEffectiveStatusChance,
  getFormationMatchup,
  getHeroActiveTroopClass,
  getPromotionLabel,
  getSkillEffectDetails,
  previewAttackDamage,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { SimResult, simulateBattle } from '../utils/battleSim';
import { buildSparringPartyFromSave } from '../utils/progressionLogic';
import { playSfx } from '../utils/sound';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait } from './HeroPortrait';
import { SmartImg } from './SmartImg';

interface TrainingSparringArenaProps {
  roster: Record<string, HeroInstance>;
  activeHero: HeroInstance | null;
  onSelectHero: (heroId: string) => void;
  saveSnapshot: GameSaveState;
  activeTrainingSupplyId: TrainingSupplyId | null;
  dummyRecords?: TrainingDummyRecordState;
  initialBattlefieldId?: string;
  initialDifficulty?: MissionDifficulty;
  onRecordDummyStrike: (damageDealt: number, knockedDown: boolean) => void;
  onRecordSimRun: () => void;
  onLaunchTrainingBattle: (
    battlefieldId: TrainingBattlefieldId,
    overrideDifficulty?: MissionDifficulty
  ) => void;
}

interface FloatingPopup {
  id: number;
  text: string;
  tone: 'NORMAL' | 'CRIT' | 'EVADE' | 'HEAL' | 'STUN';
}

interface CombatLogLine {
  id: number;
  text: string;
  tone: 'NORMAL' | 'CRIT' | 'EVADE' | 'HEAL' | 'KO';
}

interface SimBatchSummary {
  battlefieldId: string;
  difficulty: MissionDifficulty;
  runs: SimResult[];
  winRatePct: number;
  wins: number;
  avgTurns: number;
  avgAlive: number;
  totalAllies: number;
  avgHpPct: number;
  allyAvgAtk: number;
  allyAvgHp: number;
  bossLv: number;
  bossHp: number;
  bossAtk: number;
  warnings: string[];
  matchupLabel: string;
}

export const TrainingSparringArena: React.FC<TrainingSparringArenaProps> = ({
  roster,
  activeHero,
  onSelectHero,
  saveSnapshot,
  activeTrainingSupplyId,
  dummyRecords,
  initialBattlefieldId,
  initialDifficulty,
  onRecordDummyStrike,
  onRecordSimRun,
  onLaunchTrainingBattle,
}) => {
  const { inspectHero, inspectSkill } = useDetailInspect();
  const ownedHeroes = useMemo(() => Object.values(roster), [roster]);

  // --- Wooden Dummy Interactive State ---
  const [dummyTier, setDummyTier] = useState<TrainingDummyTierId>('WOOD');
  const dummyDef = TRAINING_DUMMY_TIERS[dummyTier];
  const [dummyHp, setDummyHp] = useState<number>(dummyDef.maxHp);
  const [dummyStunTurns, setDummyStunTurns] = useState<number>(0);
  const [heroSp, setHeroSp] = useState<number>(100);
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({});
  const [comboCount, setComboCount] = useState<number>(0);
  const [sessionStats, setSessionStats] = useState({
    hits: 0,
    crits: 0,
    evades: 0,
    stuns: 0,
    totalDmg: 0,
    maxHit: 0,
    totalHeal: 0,
    knockdowns: 0,
  });
  const [heroAnim, setHeroAnim] = useState<'IDLE' | 'LUNGE' | 'CAST'>('IDLE');
  const [dummyAnim, setDummyAnim] = useState<'IDLE' | 'HIT' | 'CRIT'>('IDLE');
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [combatLog, setCombatLog] = useState<CombatLogLine[]>([]);
  const nextPopupIdRef = useRef(1);
  const animTimerRef = useRef<number | null>(null);

  // --- Squad Simulator State ---
  const [simBfId, setSimBfId] = useState<string>(
    () => initialBattlefieldId ?? TRAINING_BATTLEFIELDS[0]?.id ?? 'tb_baekma_blitz'
  );
  const selectedSimBf = useMemo(
    () => TRAINING_BATTLEFIELDS.find((b) => b.id === simBfId) ?? TRAINING_BATTLEFIELDS[0],
    [simBfId]
  );
  const [simDiff, setSimDiff] = useState<MissionDifficulty>(
    () => initialDifficulty ?? selectedSimBf.difficulty
  );
  const [simSummary, setSimSummary] = useState<SimBatchSummary | null>(null);

  useEffect(() => {
    if (initialBattlefieldId) {
      setSimBfId(initialBattlefieldId);
      const found = TRAINING_BATTLEFIELDS.find((b) => b.id === initialBattlefieldId);
      if (found) {
        setSimDiff(initialDifficulty ?? found.difficulty);
      }
    }
  }, [initialBattlefieldId, initialDifficulty]);

  const heroDerived = useMemo(() => {
    if (!activeHero) return null;
    const fId = activeHero.formationId ?? saveSnapshot.formationId;
    return calculateHeroCoreAndDerived(activeHero, saveSnapshot.inventory, saveSnapshot.buildings, {
      formationId: fId,
      formationLevel: saveSnapshot.formationLevels?.[fId] ?? 1,
      roster,
      bonds: saveSnapshot.bonds,
      deployedIds: saveSnapshot.deployedIds,
      activeCitadelEdicts: saveSnapshot.activeCitadelEdicts,
      specialRegiments: saveSnapshot.specialRegiments,
      strategicFlags: saveSnapshot.strategicFlags,
      warArts: saveSnapshot.warArts,
      commandSeals: saveSnapshot.commandSeals,
      masterTreasures: saveSnapshot.masterTreasures,
      equippedMasterTreasures: saveSnapshot.equippedMasterTreasures,
      horses: saveSnapshot.horses,
      rpgTraitLevels: saveSnapshot.rpgTraitLevels,
      heroStatShopLevels: saveSnapshot.heroStatShopLevels,
      formationGrades: saveSnapshot.formationGrades,
      formationWeaponLevels: saveSnapshot.formationWeaponLevels,
      formationWeaponGeuksal: saveSnapshot.formationWeaponGeuksal,
      activeTrainingSupplyId: activeTrainingSupplyId ?? undefined,
    });
  }, [activeHero, saveSnapshot, roster, activeTrainingSupplyId]);

  // Reset dummy HP/SP cleanly when changing dummy tier or hero
  useEffect(() => {
    setDummyHp(TRAINING_DUMMY_TIERS[dummyTier].maxHp);
    setDummyStunTurns(0);
    setComboCount(0);
  }, [dummyTier]);

  useEffect(() => {
    if (heroDerived) {
      setHeroSp(heroDerived.derived.maxSp);
      setCooldowns({});
      setComboCount(0);
    }
  }, [activeHero?.id]);

  const popupTimersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    const popupTimers = popupTimersRef.current;
    return () => {
      if (animTimerRef.current) {
        window.clearTimeout(animTimerRef.current);
        animTimerRef.current = null;
      }
      popupTimers.forEach((t) => window.clearTimeout(t));
      popupTimers.clear();
    };
  }, []);

  const heroSkillsList = useMemo(() => {
    if (!activeHero) return [];
    const tpl = HERO_TEMPLATES[activeHero.id];
    if (!tpl) return [];
    const rawIds = [
      tpl.signatureSkillId,
      ...(activeHero.awakenedTraitUnlocked || (activeHero.promotionTier ?? 0) >= 3
        ? [tpl.awakenedSkillId]
        : []),
      ...(activeHero.equippedSkillIds ?? []),
      ...(activeHero.equippedTrainingSkillIds ?? []),
    ];
    const seen = new Set<string>();
    const list: SkillDef[] = [];
    for (const sid of rawIds) {
      if (!sid || seen.has(sid)) continue;
      const sk = SKILLS[sid];
      if (!sk || sk.isPassive) continue;
      seen.add(sid);
      list.push(sk);
    }
    return list;
  }, [activeHero]);

  const pushPopup = (text: string, tone: FloatingPopup['tone']) => {
    const id = nextPopupIdRef.current++;
    setPopups((prev) => [...prev.slice(-4), { id, text, tone }]);
    const tId = window.setTimeout(() => {
      popupTimersRef.current.delete(tId);
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 950);
    popupTimersRef.current.add(tId);
  };

  const pushLog = (text: string, tone: CombatLogLine['tone']) => {
    const id = nextPopupIdRef.current++;
    setCombatLog((prev) => [{ id, text, tone }, ...prev].slice(0, 8));
  };

  const triggerAnimations = (isSkill: boolean, isCrit: boolean, isEvade: boolean) => {
    if (animTimerRef.current) {
      window.clearTimeout(animTimerRef.current);
    }
    setHeroAnim(isSkill ? 'CAST' : 'LUNGE');
    setDummyAnim(isEvade ? 'IDLE' : isCrit ? 'CRIT' : 'HIT');
    animTimerRef.current = window.setTimeout(() => {
      setHeroAnim('IDLE');
      setDummyAnim('IDLE');
    }, 340);
  };

  const executeHeroAction = (skill?: SkillDef) => {
    if (!activeHero || !heroDerived) return;
    const tpl = HERO_TEMPLATES[activeHero.id];
    if (!tpl) return;
    const heroName = tpl.name;
    const fId: FormationId = activeHero.formationId ?? saveSnapshot.formationId ?? 'CRANE';
    const troopClass = getHeroActiveTroopClass(activeHero, saveSnapshot.inventory);

    if (skill) {
      if ((cooldowns[skill.id] ?? 0) > 0) return;
      if (heroSp < skill.spCost) return;
    }

    // Tick existing cooldowns down by 1 and set new skill cooldown
    const nextCooldowns: Record<string, number> = {};
    for (const [k, v] of Object.entries(cooldowns)) {
      if (v > 1) nextCooldowns[k] = v - 1;
    }
    if (skill && skill.cooldown > 0) {
      nextCooldowns[skill.id] = skill.cooldown;
    }
    setCooldowns(nextCooldowns);

    // Handle Heal / Support skills gracefully
    if (skill && (skill.type === 'HEAL' || skill.type === 'SUPPORT')) {
      const healAmt = Math.max(
        120,
        Math.round((heroDerived.derived.mag * 0.95 + heroDerived.derived.maxHp * 0.12) * Math.max(0.7, skill.powerRatio))
      );
      setHeroSp((sp) => Math.max(0, sp - skill.spCost));
      triggerAnimations(true, false, false);
      playSfx('heal');
      pushPopup(`+${healAmt.toLocaleString()} 회복·강화`, 'HEAL');
      pushLog(`${heroName}의 [${skill.name}] 발동! 아군 병력 +${healAmt.toLocaleString()} 회복 및 전의 고양`, 'HEAL');
      setSessionStats((prev) => ({
        ...prev,
        totalHeal: prev.totalHeal + healAmt,
      }));
      return;
    }

    // Build BattleUnit snapshots for real previewAttackDamage calculation
    const attackerUnit: BattleUnit = {
      uid: `sparring_${activeHero.id}`,
      heroId: activeHero.id,
      name: heroName,
      title: tpl.title,
      portraitUrl: tpl.portraitUrl,
      team: 'ALLY',
      row: TROOP_CLASSES[troopClass]?.recommendedRow ?? 'FRONT',
      formationId: fId,
      level: activeHero.level,
      troopClass,
      element: tpl.element,
      traits: activeHero.activeTraits,
      stats: heroDerived.derived,
      hp: heroDerived.derived.maxHp,
      sp: heroSp,
      x: 2,
      y: 2,
      movedDistThisTurn: 0,
      hasMoved: false,
      hasActed: false,
      isGuarding: false,
      cooldowns: {},
      statuses: [],
      equippedSkillIds: activeHero.equippedSkillIds ?? [],
      signatureSkillId: tpl.signatureSkillId,
      skillLevels: activeHero.skillLevels ?? {},
    };

    const dummyUnit: BattleUnit = {
      uid: `dummy_${dummyTier}`,
      heroId: 'caoren',
      name: dummyDef.name,
      title: dummyDef.hanja,
      portraitUrl: '',
      team: 'ENEMY',
      row: 'FRONT',
      formationId: 'SQUARE',
      level: dummyDef.level,
      troopClass: dummyDef.troopClass,
      element: dummyDef.element,
      traits: [],
      stats: {
        maxHp: dummyDef.maxHp,
        maxSp: 100,
        atk: 120,
        mag: 100,
        def: dummyDef.def,
        magDef: dummyDef.magDef,
        spd: 12,
        moveRange: 0,
        attackRange: 1,
        critRate: 5,
        rawCritRate: 5,
        critCap: 85,
        critRuleName: '목인장',
        critDmgPct: 150,
        evadeRate: dummyDef.evadeRate,
        dmgReductionPct: dummyDef.dmgReductionPct,
        stunResistPct: dummyDef.stunResistPct,
      },
      hp: dummyHp,
      sp: 0,
      x: 3,
      y: 2,
      movedDistThisTurn: 0,
      hasMoved: false,
      hasActed: false,
      isGuarding: false,
      cooldowns: {},
      statuses: dummyStunTurns > 0 ? [{ type: 'STUN', turns: dummyStunTurns }] : [],
      equippedSkillIds: [],
      signatureSkillId: '',
      skillLevels: {},
    };

    const preview = previewAttackDamage({
      attacker: attackerUnit,
      defender: dummyUnit,
      allUnits: [attackerUnit, dummyUnit],
      bonds: createInitialBonds(),
      weather: 'CLEAR',
      targetTerrain: 'PLAIN',
      attackerTerrain: 'PLAIN',
      skill,
      formationId: fId,
      formationLevel: saveSnapshot.formationLevels?.[fId] ?? 1,
      formationLevels: saveSnapshot.formationLevels,
      formationGrades: saveSnapshot.formationGrades,
    });

    // Roll evade (unless stunned)
    const isEvaded = dummyStunTurns <= 0 && Math.random() * 100 < dummyDef.evadeRate;
    if (isEvaded) {
      setHeroSp((sp) => (skill ? Math.max(0, sp - skill.spCost) : Math.min(heroDerived.derived.maxSp, sp + 15)));
      setComboCount(0);
      triggerAnimations(Boolean(skill), false, true);
      playSfx('select');
      pushPopup('빗나감!', 'EVADE');
      pushLog(`${heroName}의 ${skill ? `[${skill.name}]` : '기본 공격'} — ${dummyDef.name}이(가) 회피했습니다!`, 'EVADE');
      setSessionStats((prev) => ({
        ...prev,
        hits: prev.hits + 1,
        evades: prev.evades + 1,
      }));
      onRecordDummyStrike(0, false);
      return;
    }

    const critPct = preview.estimatedCritRate;
    const isCrit = Math.random() * 100 < critPct;
    const variance = 0.95 + Math.random() * 0.1;
    const critMult = isCrit ? (heroDerived.derived.critDmgPct ?? 155) / 100 : 1;
    const stunVulnMult = dummyStunTurns > 0 ? 1.15 : 1;
    const finalDmg = Math.max(1, Math.round(preview.estimatedDamage * variance * critMult * stunVulnMult));

    // Lifesteal check
    const lifeStealPct = saveSnapshot.rpgTraitLevels?.LIFE_STEAL
      ? saveSnapshot.rpgTraitLevels.LIFE_STEAL * 1
      : 0;
    const healedFromSteal = lifeStealPct > 0 ? Math.round((finalDmg * lifeStealPct) / 100) : 0;

    // Stun check if skill applies STUN or CONFUSION
    let stunApplied = false;
    if (skill && (skill.statusEffect === 'STUN' || skill.statusEffect === 'CONFUSION')) {
      const detailSt = getSkillEffectDetails(skill).statuses.find(
        (s) => s.key === skill.statusEffect
      );
      const baseChance = detailSt?.chancePct ? detailSt.chancePct / 100 : 0.35;
      const chance = computeEffectiveStatusChance(
        baseChance,
        attackerUnit,
        dummyUnit,
        skill.statusEffect
      );
      if (Math.random() < chance) {
        stunApplied = true;
      }
    }

    const nextHp = dummyHp - finalDmg;
    const knockedDown = nextHp <= 0;

    if (skill) {
      setHeroSp((sp) => Math.max(0, sp - skill.spCost));
    } else {
      setHeroSp((sp) => Math.min(heroDerived.derived.maxSp, sp + 15));
    }

    if (stunApplied) {
      setDummyStunTurns(2);
    } else {
      setDummyStunTurns((t) => Math.max(0, t - 1));
    }

    setComboCount((c) => c + 1);
    triggerAnimations(Boolean(skill), isCrit, false);
    playSfx(knockedDown ? 'victory' : isCrit ? 'crit' : skill ? 'skill' : 'hit');

    pushPopup(
      isCrit ? `-${finalDmg.toLocaleString()} 치명!` : `-${finalDmg.toLocaleString()}`,
      isCrit ? 'CRIT' : 'NORMAL'
    );
    if (stunApplied) {
      pushPopup('기절 적중!', 'STUN');
    } else if (healedFromSteal > 0) {
      pushPopup(`+${healedFromSteal} 흡혈`, 'HEAL');
    }

    if (knockedDown) {
      setDummyHp(dummyDef.maxHp);
      setDummyStunTurns(0);
      pushLog(
        `${heroName}의 ${skill ? `[${skill.name}]` : '일격'}으로 ${dummyDef.name}을(를) 완파했습니다! (${finalDmg.toLocaleString()} 피해 · 목인장 즉시 교체)`,
        'KO'
      );
    } else {
      setDummyHp(nextHp);
      pushLog(
        `${heroName} · ${skill ? `[${skill.name}]` : '기본 공격'} → ${finalDmg.toLocaleString()} 피해${
          isCrit ? ' [치명타]' : ''
        }${stunApplied ? ' [기절]' : ''}${healedFromSteal > 0 ? ` [흡혈 +${healedFromSteal}]` : ''}`,
        isCrit ? 'CRIT' : 'NORMAL'
      );
    }

    setSessionStats((prev) => ({
      hits: prev.hits + 1,
      crits: prev.crits + (isCrit ? 1 : 0),
      evades: prev.evades,
      stuns: prev.stuns + (stunApplied ? 1 : 0),
      totalDmg: prev.totalDmg + finalDmg,
      maxHit: Math.max(prev.maxHit, finalDmg),
      totalHeal: prev.totalHeal + healedFromSteal,
      knockdowns: prev.knockdowns + (knockedDown ? 1 : 0),
    }));

    onRecordDummyStrike(finalDmg, knockedDown);
  };

  const handleGatherSpTurn = () => {
    if (!heroDerived) return;
    const nextCooldowns: Record<string, number> = {};
    for (const [k, v] of Object.entries(cooldowns)) {
      if (v > 1) nextCooldowns[k] = v - 1;
    }
    setCooldowns(nextCooldowns);
    setDummyStunTurns((t) => Math.max(0, t - 1));
    setHeroSp((sp) => Math.min(heroDerived.derived.maxSp, sp + 35));
    playSfx('select');
    pushPopup('+35 기력 충전', 'HEAL');
    pushLog('기력 집중 (턴 경과) — SP +35 회복 및 스킬 재사용 대기시간 감소', 'NORMAL');
  };

  const handleResetDummySession = () => {
    setDummyHp(dummyDef.maxHp);
    setDummyStunTurns(0);
    setComboCount(0);
    setCooldowns({});
    if (heroDerived) setHeroSp(heroDerived.derived.maxSp);
    setSessionStats({
      hits: 0,
      crits: 0,
      evades: 0,
      stuns: 0,
      totalDmg: 0,
      maxHit: 0,
      totalHeal: 0,
      knockdowns: 0,
    });
    setCombatLog([]);
    playSfx('select');
  };

  // --- Squad Simulator Handler ---
  const handleRunSquadSimulation = () => {
    const preset = buildSparringPartyFromSave(saveSnapshot);
    const partyLevels = preset.slots.map((s) => saveSnapshot.roster[s.heroId]?.level ?? 5);
    const avgLv =
      partyLevels.length > 0
        ? partyLevels.reduce((acc, v) => acc + v, 0) / partyLevels.length
        : 5;
    const mission = buildTrainingBattlefieldMission(selectedSimBf.id, avgLv, simDiff);

    const runs: SimResult[] = [101, 202, 303, 404, 505].map((seed) =>
      simulateBattle(preset, mission, seed)
    );
    const wins = runs.filter((r) => r.winner === 'ALLY').length;
    const winRatePct = Math.round((wins / runs.length) * 100);
    const avgTurns =
      Math.round((runs.reduce((s, r) => s + r.turns, 0) / runs.length) * 10) / 10;
    const avgAlive =
      Math.round((runs.reduce((s, r) => s + r.aliveCount, 0) / runs.length) * 10) / 10;
    const avgHpPct = Math.round(runs.reduce((s, r) => s + r.allyHpPct, 0) / runs.length);

    // Tactical diagnostics
    const deployedHeroes = preset.slots
      .map((s) => saveSnapshot.roster[s.heroId])
      .filter(Boolean);
    const frontCount = preset.slots.filter((s) => s.row === 'FRONT').length;
    const hasHealer = deployedHeroes.some((h) =>
      [
        HERO_TEMPLATES[h.id]?.signatureSkillId ?? '',
        ...(h.equippedSkillIds ?? []),
        ...(h.equippedTrainingSkillIds ?? []),
      ].some(
        (sid) =>
          sid === 'tac_calm' ||
          sid === 'tac_first_aid' ||
          sid === 'bk_qingnang_heal' ||
          sid.includes('heal') ||
          sid.includes('surgery') ||
          sid.includes('medic')
      )
    );
    const warnings: string[] = [];
    if (deployedHeroes.length < 4) {
      warnings.push(`현재 출정 편성이 ${deployedHeroes.length}인입니다. 최소 4인 이상 편제를 권장합니다.`);
    }
    if (frontCount === 0 && deployedHeroes.length > 0) {
      warnings.push('전열(FRONT) 방어 장수가 없어 적 선봉 돌격에 후열이 바로 노출됩니다.');
    }
    if (!hasHealer) {
      warnings.push('회복·치료 계열 스킬이 없어 장기 소모전에서 병력 유지가 어렵습니다.');
    }
    const matchup = getFormationMatchup(
      preset.formationId,
      mission.enemyFormationId ?? 'SQUARE'
    );
    if (matchup.relation === 'DISADVANTAGE') {
      warnings.push(
        `진형 상성 열세: ${FORMATIONS[preset.formationId]?.name ?? preset.formationId} vs ${
          FORMATIONS[mission.enemyFormationId ?? 'SQUARE']?.name ?? ''
        }`
      );
    }

    playSfx(winRatePct >= 60 ? 'victory' : 'clash');
    setSimSummary({
      battlefieldId: selectedSimBf.id,
      difficulty: simDiff,
      runs,
      winRatePct,
      wins,
      avgTurns,
      avgAlive,
      totalAllies: runs[0]?.totalAllies ?? deployedHeroes.length,
      avgHpPct,
      allyAvgAtk: runs[0]?.allyAvgAtk ?? 0,
      allyAvgHp: runs[0]?.allyAvgHp ?? 0,
      bossLv: runs[0]?.bossLv ?? selectedSimBf.recommendedLv,
      bossHp: runs[0]?.bossHp ?? 0,
      bossAtk: runs[0]?.bossAtk ?? 0,
      warnings,
      matchupLabel: matchup.label,
    });
    onRecordSimRun();
  };

  const simDiffOptions = useMemo(
    () =>
      Array.from(
        new Set<MissionDifficulty>(
          [selectedSimBf.difficulty, 11, 12, 13, 14, 15].filter(
            (d) => d >= selectedSimBf.difficulty
          ) as MissionDifficulty[]
        )
      ),
    [selectedSimBf]
  );

  const partyAvgLv = useMemo(() => {
    const deployed = saveSnapshot.formationSlots
      .map((s) => saveSnapshot.roster[s.heroId]?.level)
      .filter((v): v is number => typeof v === 'number');
    if (deployed.length === 0) return 5;
    return Math.round((deployed.reduce((a, b) => a + b, 0) / deployed.length) * 10) / 10;
  }, [saveSnapshot]);

  const simReadiness = useMemo(
    () => evaluateBattlefieldReadiness(selectedSimBf, simDiff, partyAvgLv),
    [selectedSimBf, simDiff, partyAvgLv]
  );

  const dummyHpPct = Math.max(0, Math.min(100, Math.round((dummyHp / dummyDef.maxHp) * 100)));
  const spPct = heroDerived
    ? Math.max(0, Math.min(100, Math.round((heroSp / Math.max(1, heroDerived.derived.maxSp)) * 100)))
    : 0;
  const hitAccuracyPct =
    sessionStats.hits > 0
      ? Math.round(((sessionStats.hits - sessionStats.evades) / sessionStats.hits) * 100)
      : 100;
  const avgDmgPerHit =
    sessionStats.hits - sessionStats.evades > 0
      ? Math.round(sessionStats.totalDmg / (sessionStats.hits - sessionStats.evades))
      : 0;

  return (
    <div data-testid="training-sparring-arena" className="space-y-4">
      {/* PART 1: Interactive Live Wooden Dummy Arena */}
      <div className="rounded-xl border-2 border-[#8D683A] bg-gradient-to-b from-[#1F150E] to-[#130D09] overflow-hidden shadow-xl">
        <div className="p-3.5 sm:p-4 border-b border-[#4D3A27] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#2A1D12] border border-[#D4A853]/80 flex items-center justify-center shrink-0">
              <Crosshair className="w-4 h-4 text-[#F5B041]" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[#FFEBC4]">
                연무 목인장 무예 시연장 (실전 화력 · 스킬 · 상성 테스트)
              </h2>
              <p className="text-[11px] text-[#CBB89A]">
                보유 장수의 실제 특성·보주·진형·보급품 스탯으로 목인장을 타격하며 단타·치명·스턴·흡혈을 검증합니다
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              data-testid="dummy-hero-select"
              value={activeHero?.id ?? ''}
              onChange={(e) => onSelectHero(e.target.value)}
              className="rounded-lg bg-[#120D0A] border border-[#7E5D36] px-2.5 py-1.5 text-xs font-bold text-[#FAF0DC]"
            >
              {ownedHeroes.map((h) => (
                <option key={h.id} value={h.id}>
                  {HERO_TEMPLATES[h.id]?.name ?? h.id} (Lv.{h.level} · {getPromotionLabel(h.promotionTier ?? 0)})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleResetDummySession}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#241A12] hover:bg-[#35261A] border border-[#7C5E37] text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>기록 초기화</span>
            </button>
          </div>
        </div>

        <div className="p-3.5 sm:p-4 space-y-3.5">
          {/* Dummy Tier Selector */}
          <div className="grid grid-cols-2 @lg:grid-cols-4 gap-2">
            {TRAINING_DUMMY_ORDER.map((tid) => {
              const td = TRAINING_DUMMY_TIERS[tid];
              const isSelected = dummyTier === tid;
              return (
                <button
                  key={tid}
                  type="button"
                  data-testid={`dummy-tier-${tid}`}
                  onClick={() => {
                    playSfx('select');
                    setDummyTier(tid);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#2C1F14] border-[#E5B85C] shadow-md'
                      : 'bg-[#140E0A] border-[#4A3826] hover:border-[#8C6A3D]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-extrabold text-[#FFF1D6] truncate">
                      {td.name}
                    </span>
                    <span
                      className="text-[10.5px] font-mono-num font-black shrink-0"
                      style={{ color: td.accentColor }}
                    >
                      Lv.{td.level}
                    </span>
                  </div>
                  <div className="text-[10.5px] font-mono-num text-[#B7A180] mt-0.5 tabular-nums truncate">
                    방 {td.def} · 마방 {td.magDef} · 회피 {td.evadeRate}%
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Combat Stage */}
          {activeHero && heroDerived && HERO_TEMPLATES[activeHero.id] && (
            <div className="relative overflow-hidden rounded-xl border border-[#745633] bg-[#120D09] p-3.5 sm:p-4">
              <SmartImg
                src={BACKDROP_TRAINING_COURTYARD}
                alt="연무 대련장"
                className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none bg-gradient-to-r from-black/75 via-black/45 to-black/75"
              />

              <div className="relative z-10 grid grid-cols-1 @lg:grid-cols-12 gap-4 items-center">
                {/* Left: Hero Combatant */}
                <div className="@lg:col-span-5 flex items-center gap-3">
                  <div
                    className={`shrink-0 transition-transform ${
                      heroAnim === 'LUNGE'
                        ? 'anim-battle-lunge-r'
                        : heroAnim === 'CAST'
                        ? 'anim-battle-cast'
                        : ''
                    }`}
                  >
                    <HeroPortrait
                      src={resolveHeroPortraitUrl(activeHero, {
                        inventory: saveSnapshot.inventory,
                        specialRegiments: saveSnapshot.specialRegiments,
                        fallbackUrl: HERO_TEMPLATES[activeHero.id].portraitUrl,
                      })}
                      name={HERO_TEMPLATES[activeHero.id].name}
                      promotionTier={activeHero.promotionTier}
                      size="md"
                      onClick={() => inspectHero(activeHero.id)}
                      title={`${HERO_TEMPLATES[activeHero.id].name} 상세정보`}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#FFF3D8] truncate">
                        {HERO_TEMPLATES[activeHero.id].name}
                      </span>
                      <span className="text-[11px] font-mono-num text-[#E5B85C] shrink-0">
                        {ELEMENT_INFO[HERO_TEMPLATES[activeHero.id].element].name} ·{' '}
                        {TROOP_CLASSES[getHeroActiveTroopClass(activeHero, saveSnapshot.inventory)]?.name}
                      </span>
                    </div>

                    {/* SP Gauge */}
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between text-[10.5px] font-mono-num tabular-nums">
                        <span className="text-[#93C5FD] font-bold">기력 (SP)</span>
                        <span className="text-[#E0F2FE] font-black">
                          {heroSp} / {heroDerived.derived.maxSp}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#1C2330] overflow-hidden border border-[#3B5278]">
                        <div
                          className="h-full bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] transition-[width] duration-150"
                          style={{ width: `${spPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-[10.5px] font-mono-num tabular-nums text-[#D8C5A6]">
                      <div>공 {heroDerived.derived.atk}</div>
                      <div>책 {heroDerived.derived.mag}</div>
                      <div>치명 {heroDerived.derived.critRate}%</div>
                    </div>
                  </div>
                </div>

                {/* Center VS & Combo Counter */}
                <div className="@lg:col-span-2 flex flex-col items-center justify-center text-center py-1">
                  {comboCount > 0 ? (
                    <div className="space-y-0.5">
                      <div className="text-[10px] font-bold text-[#F5C469]">연격 콤보</div>
                      <div className="text-2xl font-mono-num font-black text-[#FFE08A] tabular-nums">
                        {comboCount} HIT
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs font-extrabold text-[#B89F7B]">실전 시연</div>
                  )}
                  {activeTrainingSupplyId && (
                    <div className="text-[10px] font-bold text-[#7BE3B0] mt-1 truncate max-w-full">
                      {TRAINING_SUPPLIES[activeTrainingSupplyId].name} 적용
                    </div>
                  )}
                </div>

                {/* Right: Wooden Dummy Target + Floating Popups */}
                <div className="@lg:col-span-5 relative flex items-center gap-3 justify-end">
                  {/* Floating Damage Popups */}
                  <div className="pointer-events-none absolute -top-2 right-14 z-20 flex flex-col items-end gap-0.5">
                    {popups.map((p) => (
                      <span
                        key={p.id}
                        className={`anim-battle-float font-mono-num font-black text-sm drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] ${
                          p.tone === 'CRIT'
                            ? 'text-[#FDE047] text-base'
                            : p.tone === 'EVADE'
                            ? 'text-[#93C5FD]'
                            : p.tone === 'HEAL'
                            ? 'text-[#6EE7B7]'
                            : p.tone === 'STUN'
                            ? 'text-[#F472B6]'
                            : 'text-[#FFF4E0]'
                        }`}
                      >
                        {p.text}
                      </span>
                    ))}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-[10.5px] font-mono-num text-[#DFCAA2]">
                        {dummyStunTurns > 0 ? `기절 (${dummyStunTurns}턴)` : '안정'}
                      </span>
                      <span className="text-sm font-extrabold text-[#FFE5A8] truncate">
                        {dummyDef.name}
                      </span>
                    </div>

                    {/* Explicit Numeric Dummy HP Bar */}
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between text-[10.5px] font-mono-num tabular-nums">
                        <span className="text-[#E6DAC5]">HP</span>
                        <span className="font-black text-[#FCA5A5]">
                          {dummyHp.toLocaleString()} / {dummyDef.maxHp.toLocaleString()} ({dummyHpPct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#241414] overflow-hidden border border-[#6E342D]">
                        <div
                          className="h-full bg-gradient-to-r from-[#DC2626] to-[#F97316] transition-[width] duration-150"
                          style={{ width: `${dummyHpPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 text-[10.5px] font-mono-num tabular-nums text-[#C9B69A]">
                      <span>방 {dummyDef.def}</span>
                      <span>마방 {dummyDef.magDef}</span>
                      <span>경감 {dummyDef.dmgReductionPct}%</span>
                    </div>
                  </div>

                  {/* Custom SVG Wooden/Armored Dummy Figure */}
                  <div
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 flex flex-col items-center justify-center shrink-0 bg-[#1B130D] shadow-lg ${
                      dummyAnim === 'CRIT'
                        ? 'anim-battle-crit-hit border-[#FDE047]'
                        : dummyAnim === 'HIT'
                        ? 'anim-battle-hit border-[#F87171]'
                        : dummyStunTurns > 0
                        ? 'border-[#C084FC]'
                        : 'border-[#7E5D36]'
                    }`}
                  >
                    <svg
                      viewBox="0 0 64 64"
                      className="w-12 h-12 sm:w-14 sm:h-14"
                      aria-hidden="true"
                    >
                      <rect x="29" y="42" width="6" height="16" rx="2" fill="#78532E" />
                      <rect x="18" y="55" width="28" height="5" rx="2" fill="#5A3D21" />
                      <rect
                        x="20"
                        y="22"
                        width="24"
                        height="22"
                        rx="5"
                        fill={dummyTier === 'IRON' ? '#475569' : dummyTier === 'STRATEGIST' ? '#4C1D95' : dummyTier === 'HEGEMON' ? '#7C2D12' : '#926234'}
                        stroke={dummyDef.accentColor}
                        strokeWidth="2"
                      />
                      <rect x="10" y="25" width="10" height="5" rx="2" fill="#A67241" />
                      <rect x="44" y="25" width="10" height="5" rx="2" fill="#A67241" />
                      <circle
                        cx="32"
                        cy="14"
                        r="8"
                        fill={dummyTier === 'IRON' ? '#64748B' : '#B6814C'}
                        stroke={dummyDef.accentColor}
                        strokeWidth="2"
                      />
                      <circle cx="32" cy="33" r="4" fill="#DC2626" opacity="0.85" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Command Action Bar (Basic Attack + Hero Skills + Gather SP) */}
          {activeHero && heroDerived && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="dummy-basic-attack"
                  onClick={() => executeHeroAction(undefined)}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#B5852E] hover:brightness-110 active:scale-[0.99] text-[#17110A] text-xs font-extrabold whitespace-nowrap cursor-pointer shadow"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>기본 공격 (+15 SP)</span>
                </button>

                {heroSkillsList.map((sk) => {
                  const cd = cooldowns[sk.id] ?? 0;
                  const enoughSp = heroSp >= sk.spCost;
                  const disabled = cd > 0 || !enoughSp;
                  const details = getSkillEffectDetails(sk);
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      data-testid={`dummy-skill-${sk.id}`}
                      disabled={disabled}
                      onClick={() => executeHeroAction(sk)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        inspectSkill(sk.id, activeHero.skillLevels[sk.id] ?? 1, activeHero.id);
                      }}
                      title={`${sk.name} (${details.damageTypeLabel} · SP ${sk.spCost}) — 우클릭 시 상세`}
                      className={`inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg border text-xs font-bold whitespace-nowrap transition-colors ${
                        disabled
                          ? 'bg-[#19130E] border-[#382B1E] text-[#726353] cursor-not-allowed'
                          : sk.type === 'HEAL' || sk.type === 'SUPPORT'
                          ? 'bg-[#193A2A] hover:bg-[#22503A] border-[#5ED098]/75 text-[#D7FFE9] cursor-pointer'
                          : sk.type === 'STRATAGEM'
                          ? 'bg-[#2C1F48] hover:bg-[#3A2960] border-[#A78BFA]/75 text-[#EDE9FE] cursor-pointer'
                          : 'bg-[#3D2018] hover:bg-[#522B20] border-[#F87171]/70 text-[#FFE4DF] cursor-pointer'
                      }`}
                    >
                      {sk.type === 'HEAL' || sk.type === 'SUPPORT' ? (
                        <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                      ) : sk.type === 'STRATAGEM' ? (
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Flame className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{sk.name}</span>
                      <span className="text-[10.5px] font-mono-num opacity-90">
                        {cd > 0 ? `쿨 ${cd}` : `SP ${sk.spCost}`}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  data-testid="dummy-gather-sp"
                  onClick={handleGatherSpTurn}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-[#1B2B3D] hover:bg-[#243952] border border-[#60A5FA]/60 text-xs font-bold text-[#DBEAFE] whitespace-nowrap cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-[#93C5FD]" />
                  <span>기력 집중 (+35 SP)</span>
                </button>
              </div>
            </div>
          )}

          {/* Telemetry & Combat Log Grid */}
          <div className="grid grid-cols-1 @lg:grid-cols-12 gap-3">
            <div className="@lg:col-span-7 grid grid-cols-2 @sm:grid-cols-4 gap-2 text-xs font-mono-num tabular-nums">
              <div className="p-2.5 rounded-lg bg-[#140E0A] border border-[#493725]">
                <div className="text-[10.5px] text-[#A89477]">누적 피해량</div>
                <div className="font-black text-sm text-[#FFE5A8]">
                  {sessionStats.totalDmg.toLocaleString()}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#140E0A] border border-[#493725]">
                <div className="text-[10.5px] text-[#A89477]">최고 단타 (역대)</div>
                <div className="font-black text-sm text-[#F5B041]">
                  {sessionStats.maxHit.toLocaleString()}{' '}
                  <span className="text-[10px] text-[#9E8B70]">
                    ({Math.max(sessionStats.maxHit, dummyRecords?.bestSingleHit ?? 0).toLocaleString()})
                  </span>
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#140E0A] border border-[#493725]">
                <div className="text-[10.5px] text-[#A89477]">평균 타격 · 명중</div>
                <div className="font-black text-sm text-[#7DD3FC]">
                  {avgDmgPerHit.toLocaleString()} · {hitAccuracyPct}%
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#140E0A] border border-[#493725]">
                <div className="text-[10.5px] text-[#A89477]">목인 격파 · 스턴</div>
                <div className="font-black text-sm text-[#7BE3B0]">
                  {sessionStats.knockdowns}회 · {sessionStats.stuns}회
                </div>
              </div>
            </div>

            <div className="@lg:col-span-5 rounded-lg bg-[#120D0A] border border-[#493725] p-2.5 space-y-1 max-h-28 overflow-y-auto">
              <div className="text-[10.5px] font-bold text-[#B9A486]">실시간 시연 기록</div>
              {combatLog.length === 0 ? (
                <div className="text-[11px] text-[#7D6C58]">
                  위 공격 또는 스킬 버튼을 눌러 목인장 타격 테스트를 시작하세요.
                </div>
              ) : (
                combatLog.map((line) => (
                  <div
                    key={line.id}
                    className={`text-[11px] leading-snug ${
                      line.tone === 'KO'
                        ? 'text-[#FDE047] font-bold'
                        : line.tone === 'CRIT'
                        ? 'text-[#FDBA74] font-semibold'
                        : line.tone === 'HEAL'
                        ? 'text-[#6EE7B7]'
                        : line.tone === 'EVADE'
                        ? 'text-[#93C5FD]'
                        : 'text-[#DFCAA2]'
                    }`}
                  >
                    {line.text}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* PART 2: Instant Squad Tactical Battle Simulator (Real simulateBattle Engine) */}
      <div className="rounded-xl border-2 border-[#5D7496] bg-gradient-to-b from-[#131924] to-[#0E131B] p-3.5 sm:p-4 space-y-3.5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#2D3C54] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1D283A] border border-[#60A5FA]/70 flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4 text-[#7DD3FC]" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[#E2EFFF]">
                편제 모의 전장 시뮬레이터 (실전 전투 엔진 5회 예측)
              </h2>
              <p className="text-[11px] text-[#9FB4D1]">
                군량·은화 소모 없이 현재 출정 편제로 연무 전장 5회 모의 대전을 수행해 예상 승률과 약점을 진단합니다
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              data-testid="sim-battlefield-select"
              value={selectedSimBf.id}
              onChange={(e) => {
                const nextBf =
                  TRAINING_BATTLEFIELDS.find((b) => b.id === e.target.value) ??
                  TRAINING_BATTLEFIELDS[0];
                setSimBfId(nextBf.id);
                setSimDiff(nextBf.difficulty);
              }}
              className="rounded-lg bg-[#0D121A] border border-[#475F85] px-2.5 py-1.5 text-xs font-bold text-[#E6F0FF]"
            >
              {TRAINING_BATTLEFIELDS.map((bf) => (
                <option key={bf.id} value={bf.id}>
                  [{bf.eraLabel}] {bf.name} (권장 Lv.{bf.recommendedLv})
                </option>
              ))}
            </select>

            <button
              type="button"
              data-testid="run-squad-sim-btn"
              onClick={handleRunSquadSimulation}
              className="inline-flex items-center gap-1.5 px-4 min-h-[38px] py-1.5 rounded-lg bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:brightness-110 text-white text-xs font-extrabold whitespace-nowrap cursor-pointer shadow"
            >
              <Target className="w-3.5 h-3.5" />
              <span>5회 모의 전투 실행</span>
            </button>
          </div>
        </div>

        {/* Difficulty Selector + Readiness Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-semibold text-[#9DB3D1] whitespace-nowrap shrink-0">
              모의 난이도:
            </span>
            {simDiffOptions.map((d) => {
              const activeD = simDiff === d;
              const label =
                d === selectedSimBf.difficulty
                  ? `기본 ${d}`
                  : d === 15
                  ? '절대극한Ⅴ'
                  : d === 14
                  ? '초월Ⅳ'
                  : `신화${['Ⅰ', 'Ⅱ', 'Ⅲ'][d - 11]}`;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSimDiff(d)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    activeD
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#101722] border border-[#334663] text-[#B7C9E2] hover:border-[#60A5FA]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 font-mono-num text-[11px] tabular-nums">
            <span className="text-[#9FB4D1]">
              아군 평균 Lv.{partyAvgLv} / 권장 Lv.{simReadiness.recommendedLv}
            </span>
            <span
              className={`font-extrabold ${
                simReadiness.verdictTone === 'DOMINANT'
                  ? 'text-[#6EE7B7]'
                  : simReadiness.verdictTone === 'EVEN'
                  ? 'text-[#93C5FD]'
                  : simReadiness.verdictTone === 'TOUGH'
                  ? 'text-[#FCD34D]'
                  : 'text-[#FCA5A5]'
              }`}
            >
              {simReadiness.verdictLabel}
            </span>
          </div>
        </div>

        {simSummary ? (
          <div data-testid="squad-sim-results" className="space-y-3">
            <div className="grid grid-cols-2 @lg:grid-cols-4 gap-2.5 text-xs font-mono-num tabular-nums">
              <div className="p-3 rounded-xl bg-[#0D121A] border border-[#2D3C54]">
                <div className="text-[11px] text-[#94A9C7]">예상 승률 (5회)</div>
                <div
                  className={`text-lg font-black ${
                    simSummary.winRatePct >= 80
                      ? 'text-[#6EE7B7]'
                      : simSummary.winRatePct >= 40
                      ? 'text-[#FCD34D]'
                      : 'text-[#FCA5A5]'
                  }`}
                >
                  {simSummary.winRatePct}% ({simSummary.wins}/5승)
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#0D121A] border border-[#2D3C54]">
                <div className="text-[11px] text-[#94A9C7]">평균 소모 턴 · 생존</div>
                <div className="text-lg font-black text-[#E2EFFF]">
                  {simSummary.avgTurns}턴 · {simSummary.avgAlive}/{simSummary.totalAllies}명
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#0D121A] border border-[#2D3C54]">
                <div className="text-[11px] text-[#94A9C7]">아군 평균 공격 · 병력</div>
                <div className="text-sm font-black text-[#93C5FD] mt-0.5">
                  공 {simSummary.allyAvgAtk.toLocaleString()} · HP {simSummary.allyAvgHp.toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#0D121A] border border-[#2D3C54]">
                <div className="text-[11px] text-[#94A9C7]">적 보스 (Lv.{simSummary.bossLv})</div>
                <div className="text-sm font-black text-[#FCA5A5] mt-0.5">
                  공 {simSummary.bossAtk.toLocaleString()} · HP {simSummary.bossHp.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0C1118] border border-[#2B3B52] p-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="text-xs font-bold text-[#CBE0FF] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#60A5FA]" />
                  <span>진형 상성 판정: {simSummary.matchupLabel} · 평균 잔여 병력 {simSummary.avgHpPct}%</span>
                </div>
                {simSummary.warnings.length > 0 ? (
                  <div className="text-[11px] text-[#FCD34D] space-y-0.5">
                    {simSummary.warnings.map((w, idx) => (
                      <div key={idx}>• {w}</div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] text-[#6EE7B7]">
                    • 전열·후열·회복·진형 편성이 균형 잡혀 있습니다!
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onLaunchTrainingBattle(selectedSimBf.id, simDiff)}
                className="inline-flex items-center gap-1.5 px-4 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 text-[#1A1108] text-xs font-extrabold whitespace-nowrap cursor-pointer shadow shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>이 전장으로 실전 출정</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#0C1118] border border-[#283549] p-3 text-xs text-[#9BB0CE] flex items-center justify-between gap-2">
            <span>
              선택한 전장({selectedSimBf.name})과 전장 버프({TRAINING_BATTLEFIELD_BUFFS[selectedSimBf.buffId]?.name}) 조건으로 실제 5회 전투를 시뮬레이션합니다.
            </span>
            <Shield className="w-4 h-4 text-[#60A5FA] shrink-0" />
          </div>
        )}
      </div>
    </div>
  );
};
