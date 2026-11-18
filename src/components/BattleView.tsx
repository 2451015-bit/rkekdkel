import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Droplets,
  Trees,
  Castle,
  Swords,
  Shield,
  Sparkles,
  SkipForward,
  LogOut,
  Zap,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  COMBO_SKILLS,
  ELEMENT_INFO,
  FORMATIONS,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  SKILLS,
  TERRAIN_INFO,
  TRAITS,
  TROOP_CLASSES,
  WEATHER_INFO,
  makePairKey,
} from '../data/gameData';
import {
  BattleResultSummary,
  BattleUnit,
  BondState,
  BuildingId,
  CombatLogEntry,
  ComboSkillDef,
  FormationId,
  FormationSlot,
  HeroInstance,
  InventoryItem,
  MissionDef,
  Rarity,
  SkillDef,
  TerrainType,
} from '../types/game';
import {
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  getAdjacentBondedAllies,
  getCoveringSpearman,
  getEffectiveAttackRange,
  getElementMultiplier,
  getFormationRowBonus,
  getSquadSynergySummary,
  getSupportingArchers,
  getTroopMultiplier,
  manhattanDist,
  previewAttackDamage,
} from '../utils/combatMath';
import { playSfx } from '../utils/sound';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

interface BattleViewProps {
  mission: MissionDef;
  formationId: FormationId;
  formationSlots: FormationSlot[];
  deployedIds: string[];
  roster: Record<string, HeroInstance>;
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  bonds: Record<string, BondState>;
  onFinishBattle: (result: BattleResultSummary) => void;
  onRetreat: () => void;
}

const COLS = 8;
const ROWS = 5;
const LANE_Y = [0, 1, 3, 4];

type ActionMode =
  | { kind: 'MOVE_OR_ATTACK' }
  | { kind: 'SKILL'; skill: SkillDef }
  | { kind: 'COMBO'; combo: ComboSkillDef; partner: BattleUnit };

const TERRAIN_ICONS: Record<TerrainType, React.ReactNode> = {
  PLAIN: null,
  FOREST: <Trees className="w-3.5 h-3.5 text-[#4CA97E]/70" />,
  RIVER: <Droplets className="w-3.5 h-3.5 text-[#4F94D4]/70" />,
  FORTRESS: <Castle className="w-3.5 h-3.5 text-[#D4A853]/75" />,
  SCORCHED: <Flame className="w-3.5 h-3.5 text-[#E05A47]/80" />,
};

export const BattleView: React.FC<BattleViewProps> = ({
  mission,
  formationId,
  formationSlots,
  deployedIds,
  roster,
  inventory,
  buildings,
  bonds,
  onFinishBattle,
  onRetreat,
}) => {
  const [tiles, setTiles] = useState<TerrainType[][]>(() =>
    mission.tiles.map((row) => [...row])
  );

  const activeHeroIds = useMemo(() => {
    if (formationSlots.length > 0) return formationSlots.map((s) => s.heroId);
    return deployedIds.slice(0, 8);
  }, [formationSlots, deployedIds]);

  const squadSynergies = useMemo(() => getSquadSynergySummary(activeHeroIds), [activeHeroIds]);

  // Initialize battle units
  const [units, setUnits] = useState<BattleUnit[]>(() => {
    const slotsToSpawn: FormationSlot[] =
      formationSlots.length > 0
        ? formationSlots.slice(0, 8)
        : deployedIds.slice(0, 8).map((hid, idx) => ({
            heroId: hid,
            row: idx < 4 ? 'FRONT' : 'BACK',
            lane: idx % 4,
          }));

    const synAtkPct = squadSynergies.reduce((acc, s) => acc + s.atkPct, 0);
    const synMagPct = squadSynergies.reduce((acc, s) => acc + s.magPct, 0);
    const synDefPct = squadSynergies.reduce((acc, s) => acc + s.defPct, 0);
    const synHpPct = squadSynergies.reduce((acc, s) => acc + s.hpPct, 0);
    const synStartSp = squadSynergies.reduce((acc, s) => acc + s.startSp, 0);
    const synCrit = squadSynergies.reduce((acc, s) => acc + s.critBonus, 0);

    const hasAuraTeam = slotsToSpawn.some((s) =>
      roster[s.heroId]?.activeTraits.includes('benevolent_aura')
    );

    const allies: BattleUnit[] = slotsToSpawn
      .filter((s) => Boolean(roster[s.heroId]))
      .map((slot) => {
        const hero = roster[slot.heroId];
        const tpl = HERO_TEMPLATES[slot.heroId];
        const { derived } = calculateHeroCoreAndDerived(hero, inventory, buildings);
        const fBonus = getFormationRowBonus(formationId, slot.row);

        const maxHp = Math.round(derived.maxHp * fBonus.hpMult * (1 + synHpPct / 100));
        const adjustedStats = {
          ...derived,
          maxHp,
          atk: Math.round(derived.atk * (1 + synAtkPct / 100)),
          mag: Math.round(derived.mag * (1 + synMagPct / 100)),
          def: Math.round(derived.def * (1 + synDefPct / 100)),
          critRate: Math.min(75, derived.critRate + fBonus.critBonus + synCrit),
          moveRange: derived.moveRange + fBonus.moveBonus,
        };

        const startSp = Math.min(
          adjustedStats.maxSp,
          45 + (hasAuraTeam ? 15 : 0) + synStartSp
        );

        return {
          uid: `ally_${slot.heroId}`,
          heroId: slot.heroId,
          name: tpl.name,
          portraitUrl: tpl.portraitUrl,
          team: 'ALLY',
          row: slot.row,
          level: hero.level,
          troopClass: hero.troopClass,
          element: tpl.element,
          traits: [...hero.activeTraits],
          stats: adjustedStats,
          hp: maxHp,
          sp: startSp,
          x: slot.row === 'FRONT' ? 1 : 0,
          y: LANE_Y[slot.lane % 4],
          movedDistThisTurn: 0,
          hasMoved: false,
          hasActed: false,
          isGuarding: false,
          cooldowns: {},
          statuses: [],
          equippedSkillIds: [...hero.equippedSkillIds],
          signatureSkillId: tpl.signatureSkillId,
          skillLevels: { ...hero.skillLevels },
        };
      });

    const enemies: BattleUnit[] = mission.enemies.map((e, idx) => {
      const tpl = HERO_TEMPLATES[e.templateHeroId];
      const derived = calculateEnemyDerived(e.templateHeroId, e.troopClass, e.level, e.isBoss);
      return {
        uid: `enemy_${idx}_${e.templateHeroId}`,
        heroId: e.templateHeroId,
        name: e.name,
        portraitUrl: tpl.portraitUrl,
        team: 'ENEMY',
        row: e.x <= 6 ? 'FRONT' : 'BACK',
        isBoss: e.isBoss,
        level: e.level,
        troopClass: e.troopClass,
        element: e.element,
        traits: e.isBoss ? [...tpl.innateTraits] : [],
        stats: derived,
        hp: derived.maxHp,
        sp: 50,
        x: e.x,
        y: e.y,
        movedDistThisTurn: 0,
        hasMoved: false,
        hasActed: false,
        isGuarding: false,
        cooldowns: {},
        statuses: [],
        equippedSkillIds: [...tpl.startingSkills],
        signatureSkillId: tpl.signatureSkillId,
        skillLevels: { [tpl.signatureSkillId]: 1 },
      };
    });

    return [...allies, ...enemies];
  });

  const [turn, setTurn] = useState(1);
  const [phase, setPhase] = useState<'ALLY' | 'ENEMY' | 'ENDED'>('ALLY');
  const [selectedUid, setSelectedUid] = useState<string | null>(() =>
    activeHeroIds[0] ? `ally_${activeHeroIds[0]}` : null
  );
  const [actionMode, setActionMode] = useState<ActionMode>({ kind: 'MOVE_OR_ATTACK' });
  const [cantoUnitUid, setCantoUnitUid] = useState<string | null>(null);
  const [hoveredTargetUid, setHoveredTargetUid] = useState<string | null>(null);
  const [battleCry, setBattleCry] = useState<string | null>(null);
  const [killTracker, setKillTracker] = useState<Record<string, number>>({});
  const [summary, setSummary] = useState<BattleResultSummary | null>(null);

  const [logs, setLogs] = useState<CombatLogEntry[]>([
    {
      id: 'init',
      turn: 1,
      text: `${mission.title} 개전! 진법: ${FORMATIONS[formationId].name} · 기상: ${WEATHER_INFO[mission.weather].name}.`,
      tone: 'INFO',
    },
  ]);

  const timersRef = useRef<number[]>([]);
  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const addLog = (text: string, tone: CombatLogEntry['tone'] = 'INFO', t = turn) => {
    setLogs((prev) => [{ id: `${Date.now()}_${Math.random()}`, turn: t, text, tone }, ...prev.slice(0, 40)]);
  };

  const selectedUnit = useMemo(
    () => units.find((u) => u.uid === selectedUid && u.hp > 0) ?? null,
    [units, selectedUid]
  );

  const isSelectedCantoActive = Boolean(
    selectedUnit && cantoUnitUid === selectedUnit.uid && phase === 'ALLY'
  );

  // Reachable tiles via BFS (supports post-attack Cavalry Canto up to 2 steps)
  const reachableTiles = useMemo(() => {
    const set = new Set<string>();
    if (!selectedUnit || selectedUnit.team !== 'ALLY' || phase !== 'ALLY') return set;
    if (selectedUnit.statuses.some((s) => s.type === 'STUN')) return set;
    if (actionMode.kind !== 'MOVE_OR_ATTACK') return set;

    const cantoMode = cantoUnitUid === selectedUnit.uid;
    if (!cantoMode && (selectedUnit.hasMoved || selectedUnit.hasActed)) return set;

    const slowPenalty = selectedUnit.statuses.some((s) => s.type === 'SLOW') ? 1 : 0;
    const budget = cantoMode ? 2 : Math.max(1, selectedUnit.stats.moveRange - slowPenalty);

    const distMap = new Map<string, number>();
    const queue: { x: number; y: number; cost: number }[] = [{ x: selectedUnit.x, y: selectedUnit.y, cost: 0 }];
    distMap.set(`${selectedUnit.x},${selectedUnit.y}`, 0);

    while (queue.length > 0) {
      const cur = queue.shift()!;
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
        const occupant = units.find((u) => u.hp > 0 && u.x === nx && u.y === ny);
        if (occupant && occupant.team !== selectedUnit.team) continue;

        const stepCost = TERRAIN_INFO[tiles[ny][nx]].moveCost;
        const newCost = cur.cost + stepCost;
        if (newCost <= budget) {
          const key = `${nx},${ny}`;
          if (!distMap.has(key) || distMap.get(key)! > newCost) {
            distMap.set(key, newCost);
            queue.push({ x: nx, y: ny, cost: newCost });
            if (!occupant) set.add(key);
          }
        }
      }
    }
    return set;
  }, [selectedUnit, phase, actionMode, units, tiles, cantoUnitUid]);

  // Available Combo Skills for currently selected unit
  const availableCombosForSelected = useMemo(() => {
    if (!selectedUnit || selectedUnit.team !== 'ALLY' || selectedUnit.hasActed) return [];
    const results: { combo: ComboSkillDef; partner: BattleUnit }[] = [];
    for (const combo of COMBO_SKILLS) {
      if (!combo.heroPair.includes(selectedUnit.heroId)) continue;
      const partnerId = combo.heroPair[0] === selectedUnit.heroId ? combo.heroPair[1] : combo.heroPair[0];
      const partner = units.find(
        (u) =>
          u.team === 'ALLY' &&
          u.heroId === partnerId &&
          u.hp > 0 &&
          !u.statuses.some((s) => s.type === 'STUN') &&
          manhattanDist(u.x, u.y, selectedUnit.x, selectedUnit.y) <= 2
      );
      if (!partner) continue;
      const bond = bonds[makePairKey(selectedUnit.heroId, partnerId)];
      if (bond && bond.level >= combo.requiredBondLevel && selectedUnit.sp >= combo.spCost) {
        results.push({ combo, partner });
      }
    }
    return results;
  }, [selectedUnit, units, bonds]);

  // Check Victory or Defeat
  const checkBattleEnd = (nextUnits: BattleUnit[], nextKills: Record<string, number>, currentTurn: number) => {
    if (phase === 'ENDED') return false;
    const alliesAlive = nextUnits.some((u) => u.team === 'ALLY' && u.hp > 0);
    const enemiesAlive = nextUnits.some((u) => u.team === 'ENEMY' && u.hp > 0);

    if (!enemiesAlive || !alliesAlive) {
      const victory = !enemiesAlive;
      setPhase('ENDED');
      setCantoUnitUid(null);
      playSfx(victory ? 'victory' : 'defeat');

      const baseGold = victory ? mission.rewardsPreview.gold : Math.round(mission.rewardsPreview.gold * 0.25);
      const baseFame = victory ? mission.rewardsPreview.fame : 5;
      const baseStones = victory ? mission.rewardsPreview.stones : 0;
      const baseWood = victory ? mission.rewardsPreview.wood : Math.round(mission.rewardsPreview.wood * 0.25);
      const baseIron = victory ? mission.rewardsPreview.iron : Math.round(mission.rewardsPreview.iron * 0.25);
      const baseStoneMat = victory ? mission.rewardsPreview.stoneMat : Math.round(mission.rewardsPreview.stoneMat * 0.25);
      const baseExp = victory ? mission.rewardsPreview.exp : Math.round(mission.rewardsPreview.exp * 0.35);

      const heroExpGains = activeHeroIds
        .filter((hid) => Boolean(roster[hid]))
        .map((hid) => {
          const hero = roster[hid];
          const kills = nextKills[hid] ?? 0;
          const expGained = baseExp + kills * 18;
          let simLv = hero.level;
          let simExp = hero.exp + expGained;
          while (simExp >= 100 + (simLv - 1) * 55) {
            simExp -= 100 + (simLv - 1) * 55;
            simLv++;
          }
          return {
            heroId: hid,
            expGained,
            leveledUp: simLv > hero.level,
            newLevel: simLv,
            kills,
          };
        });

      const bondGains: BattleResultSummary['bondGains'] = [];
      if (victory) {
        for (let i = 0; i < activeHeroIds.length; i++) {
          for (let j = i + 1; j < activeHeroIds.length; j++) {
            const key = makePairKey(activeHeroIds[i], activeHeroIds[j]);
            const b = bonds[key];
            if (b) {
              const delta = 12;
              const newAff = Math.min(300, b.affinity + delta);
              const newLv = newAff >= 220 ? 3 : newAff >= 120 ? 2 : newAff >= 60 ? 1 : 0;
              bondGains.push({
                pairKey: key,
                heroes: b.heroes,
                delta,
                leveledUp: newLv > b.level,
              });
            }
          }
        }
      }

      const droppedItems: InventoryItem[] = [];
      if (victory) {
        const tierOrder: Rarity[] = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'];
        const maxIdx = tierOrder.indexOf(mission.rewardsPreview.lootTier);
        const candidates = Object.values(ITEM_TEMPLATES).filter((it) => {
          const idx = tierOrder.indexOf(it.rarity);
          return idx <= maxIdx && idx >= Math.max(0, maxIdx - 1);
        });
        if (candidates.length > 0) {
          const picked = candidates[Math.floor(Math.random() * candidates.length)];
          droppedItems.push({
            instanceId: `loot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            templateId: picked.id,
            upgradeLevel: mission.difficulty >= 3 ? 1 : 0,
          });
        }
      }

      setSummary({
        victory,
        mission,
        turnsTaken: currentTurn,
        goldEarned: baseGold,
        fameEarned: baseFame,
        stonesEarned: baseStones,
        woodEarned: baseWood,
        ironEarned: baseIron,
        stoneMatEarned: baseStoneMat,
        heroExpGains,
        bondGains,
        droppedItems,
      });
      return true;
    }
    return false;
  };

  // Hover Tactical Forecast
  const tacticalForecast = useMemo(() => {
    if (!selectedUnit || selectedUnit.team !== 'ALLY' || selectedUnit.hasActed || !hoveredTargetUid) return null;
    const target = units.find((u) => u.uid === hoveredTargetUid && u.hp > 0);
    if (!target) return null;

    if (actionMode.kind === 'MOVE_OR_ATTACK' && target.team === 'ENEMY') {
      const effRange = getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y][selectedUnit.x]);
      const dist = manhattanDist(selectedUnit.x, selectedUnit.y, target.x, target.y);
      if (dist > effRange) return null;
      return previewAttackDamage({
        attacker: selectedUnit,
        defender: target,
        allUnits: units,
        bonds,
        weather: mission.weather,
        targetTerrain: tiles[target.y][target.x],
        formationId,
      });
    }

    if (
      actionMode.kind === 'SKILL' &&
      target.team === 'ENEMY' &&
      (actionMode.skill.type === 'PHYSICAL' || actionMode.skill.type === 'STRATAGEM')
    ) {
      const dist = manhattanDist(selectedUnit.x, selectedUnit.y, target.x, target.y);
      if (dist > actionMode.skill.range) return null;
      return previewAttackDamage({
        attacker: selectedUnit,
        defender: target,
        allUnits: units,
        bonds,
        weather: mission.weather,
        targetTerrain: tiles[target.y][target.x],
        skill: actionMode.skill,
        formationId,
      });
    }
    return null;
  }, [selectedUnit, hoveredTargetUid, units, actionMode, bonds, mission.weather, tiles, formationId]);

  const showCry = (text: string) => {
    setBattleCry(text);
    const id = window.setTimeout(() => setBattleCry(null), 2600);
    timersRef.current.push(id);
  };

  // Handle Ally Move (normal or Canto)
  const moveSelectedUnitTo = (tx: number, ty: number) => {
    if (!selectedUnit || !reachableTiles.has(`${tx},${ty}`)) return;
    playSfx('move');
    const distMoved = manhattanDist(selectedUnit.x, selectedUnit.y, tx, ty);
    const wasCanto = cantoUnitUid === selectedUnit.uid;
    setUnits((prev) =>
      prev.map((u) =>
        u.uid === selectedUnit.uid
          ? {
              ...u,
              x: tx,
              y: ty,
              hasMoved: true,
              movedDistThisTurn: wasCanto ? u.movedDistThisTurn : distMoved,
            }
          : u
      )
    );
    if (wasCanto) {
      setCantoUnitUid(null);
      addLog(`${selectedUnit.name} 기병 재이동 완료!`, 'INFO');
    }
  };

  // Helper: Apply damage to a unit with Spearman adjacent cover
  const applyDamageWithSpearCover = (
    targetRef: BattleUnit,
    rawDamage: number,
    allUnits: BattleUnit[],
    isMelee: boolean,
    logPrefix: string,
    tone: CombatLogEntry['tone']
  ) => {
    if (isMelee && targetRef.team === 'ALLY') {
      const spear = getCoveringSpearman(targetRef, allUnits);
      if (spear) {
        const absorbPct = spear.troopClass === 'hamjin' ? 0.3 : 0.25;
        const absorbed = Math.max(4, Math.round(rawDamage * absorbPct));
        const net = Math.max(4, rawDamage - absorbed);
        targetRef.hp = Math.max(0, targetRef.hp - net);
        spear.hp = Math.max(0, spear.hp - absorbed);
        addLog(`${logPrefix} ${net} 피해! ([창진 엄호] ${spear.name}이(가) ${absorbed} 피해 대신 부담)`, tone);
        return;
      }
    }
    targetRef.hp = Math.max(0, targetRef.hp - rawDamage);
    addLog(`${logPrefix} ${rawDamage} 피해.`, tone);
  };

  // Handle Ally Basic Attack
  const executeBasicAttack = (attacker: BattleUnit, defender: BattleUnit) => {
    const targetTerrain = tiles[defender.y][defender.x];
    const preview = previewAttackDamage({
      attacker,
      defender,
      allUnits: units,
      bonds,
      weather: mission.weather,
      targetTerrain,
      formationId,
    });

    const evadeChance =
      defender.stats.evadeRate +
      TERRAIN_INFO[targetTerrain].evadeBonus +
      (mission.weather === 'FOG' ? 10 : 0) +
      (defender.traits.includes('phantom_step') && targetTerrain === 'FOREST' ? 15 : 0);

    const hitRoll = Math.random() * 100;
    let dmg = preview.estimatedDamage;
    let isCrit = false;

    if (hitRoll < Math.max(0, Math.min(45, evadeChance - 12))) {
      dmg = Math.round(dmg * 0.45);
      addLog(`${attacker.name}의 공격을 ${defender.name}이(가) 회피 자세로 흘려 피해가 감소했습니다! (${dmg})`, 'WARN');
    } else {
      const critRoll = Math.random() * 100;
      const bonusCrit = attacker.traits.includes('fighting_spirit') && attacker.hp <= attacker.stats.maxHp * 0.5 ? 25 : 0;
      if (critRoll < attacker.stats.critRate + bonusCrit) {
        isCrit = true;
        dmg = Math.round(dmg * 1.55);
      }
    }

    playSfx(isCrit ? 'crit' : 'hit');

    const nextUnits = units.map((u) => ({ ...u }));
    const attRef = nextUnits.find((u) => u.uid === attacker.uid)!;
    const defRef = nextUnits.find((u) => u.uid === defender.uid)!;
    const nextKills = { ...killTracker };

    defRef.hp = Math.max(0, defRef.hp - dmg);
    attRef.hasActed = true;
    attRef.hasMoved = true;
    attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 12);

    if (preview.hasRivalryBonus) {
      showCry(`${attRef.name}: "숙적 ${defRef.name}, 여기서 결판을 내자!"`);
    }

    const momLabel = preview.momentumPct > 0 ? ` [돌격 +${preview.momentumPct}%]` : preview.cavalryIntercepted ? ' [창진 저지]' : '';
    addLog(
      `${attRef.name} → ${defRef.name} ${isCrit ? '치명타 ' : ''}${dmg} 피해!${momLabel}`,
      isCrit ? 'CRIT' : 'DAMAGE'
    );

    if (attRef.traits.includes('fire_master') && attRef.element === 'FIRE' && defRef.hp > 0) {
      defRef.statuses = [...defRef.statuses.filter((s) => s.type !== 'BURN'), { type: 'BURN', turns: 2 }];
      addLog(`${attRef.name}의 [화공의 대가]로 ${defRef.name}에게 화상 부여!`, 'INFO');
    }

    // 1. Guardian Cleave Mechanic (연환 참격)
    const atkFamily = TROOP_CLASSES[attRef.troopClass].family;
    if (atkFamily === 'GUARDIAN') {
      const cleaveRatio = attRef.troopClass === 'peerless_blade' ? 0.35 : 0.25;
      const adjacentEnemies = nextUnits.filter(
        (u) =>
          u.team === 'ENEMY' &&
          u.uid !== defRef.uid &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
      );
      adjacentEnemies.forEach((adjEnemy) => {
        const splashDmg = Math.max(10, Math.round(dmg * cleaveRatio));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - splashDmg);
        addLog(`[무장 연환 참격] 주변 적 ${adjEnemy.name}에게 ${splashDmg} 광역 피해!`, 'DAMAGE');
        if (adjEnemy.hp === 0) {
          nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
    }

    // 2. Bond Assist Attack (+15% if Guardian)
    const assists = getAdjacentBondedAllies(attRef, defRef, nextUnits, bonds);
    if (assists.length > 0 && defRef.hp > 0) {
      const helper = assists[0];
      const guardianMult = TROOP_CLASSES[helper.ally.troopClass].family === 'GUARDIAN' ? 1.15 : 1.0;
      const assistDmg = Math.max(
        12,
        Math.round(Math.max(helper.ally.stats.atk, helper.ally.stats.mag) * 0.45 * guardianMult)
      );
      defRef.hp = Math.max(0, defRef.hp - assistDmg);
      addLog(
        `[인연 협공] ${helper.ally.name}(${helper.bond.title}) 합세하여 ${assistDmg} 추가 피해!`,
        'SYNERGY'
      );
      showCry(`${helper.ally.name}: "${attRef.name}, 내 창끝이 함께하오!"`);
    }

    // 3. Archer Support Crossfire (궁병 지원 사격)
    if (defRef.hp > 0) {
      const archers = getSupportingArchers(attRef, defRef, nextUnits, tiles);
      if (archers.length > 0) {
        const archer = archers[0];
        const ratio = archer.troopClass === 'white_horse' ? 0.35 : 0.3;
        const volleyDmg = Math.max(10, Math.round(archer.stats.atk * ratio));
        defRef.hp = Math.max(0, defRef.hp - volleyDmg);
        addLog(`[궁병 지원 사격] ${archer.name}의 엄호 화살이 ${defRef.name}에게 ${volleyDmg} 추가 피해!`, 'SYNERGY');
      }
    }

    // 4. Enemy Counterattack (Spearman deals full counter vs Cavalry!)
    const defEffRange = getEffectiveAttackRange(defRef, tiles[defRef.y][defRef.x]);
    if (
      defRef.hp > 0 &&
      !attRef.traits.includes('phantom_step') &&
      !defRef.statuses.some((s) => s.type === 'STUN') &&
      manhattanDist(attRef.x, attRef.y, defRef.x, defRef.y) <= defEffRange
    ) {
      const counterPreview = previewAttackDamage({
        attacker: defRef,
        defender: attRef,
        allUnits: nextUnits,
        bonds,
        weather: mission.weather,
        targetTerrain: tiles[attRef.y][attRef.x],
        formationId,
      });
      const defIsSpearVsCav =
        TROOP_CLASSES[defRef.troopClass].family === 'SPEAR' && atkFamily === 'CAVALRY';
      const counterMult = defIsSpearVsCav
        ? defRef.troopClass === 'hamjin'
          ? 1.15
          : 1.0
        : defRef.traits.includes('unstoppable_might')
        ? 0.65
        : 0.5;
      const counterDmg = Math.max(8, Math.round(counterPreview.estimatedDamage * counterMult));
      applyDamageWithSpearCover(
        attRef,
        counterDmg,
        nextUnits,
        defEffRange === 1,
        `${defRef.name}의 ${defIsSpearVsCav ? '기병 저지 ' : ''}반격! ${attRef.name}에게`,
        'WARN'
      );
    }

    let killedPrimary = false;
    if (defRef.hp === 0) {
      killedPrimary = true;
      nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
      addLog(`${defRef.name} 격파!`, 'VICTORY');
      if (attRef.traits.includes('swift_raid')) {
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 25);
        attRef.statuses.push({ type: 'ATK_UP', turns: 2 });
      }
    }

    // 5. Cavalry Hit & Run (Canto) Mechanic
    const canCanto =
      attRef.hp > 0 &&
      atkFamily === 'CAVALRY' &&
      (killedPrimary || attRef.troopClass === 'tiger_cavalry');

    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });

    if (!checkBattleEnd(nextUnits, nextKills, turn) && canCanto) {
      setCantoUnitUid(attRef.uid);
      addLog(`[기병 재이동] ${attRef.name}이(가) 2칸 이내로 전선을 이탈/재배치할 수 있습니다.`, 'SYNERGY');
    } else {
      setCantoUnitUid(null);
    }
  };

  // Handle Skill Execution
  const executeSkill = (caster: BattleUnit, skill: SkillDef, tx: number, ty: number) => {
    const nextUnits = units.map((u) => ({ ...u }));
    const nextTiles = tiles.map((r) => [...r]);
    const casterRef = nextUnits.find((u) => u.uid === caster.uid)!;

    casterRef.sp = Math.max(0, casterRef.sp - skill.spCost);
    casterRef.cooldowns = { ...casterRef.cooldowns, [skill.id]: skill.cooldown };
    casterRef.hasActed = true;
    casterRef.hasMoved = true;
    setCantoUnitUid(null);

    const affected = nextUnits.filter(
      (u) => u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= skill.aoeRadius
    );

    if (skill.type === 'HEAL') {
      playSfx('heal');
      const allies = affected.filter((u) => u.team === casterRef.team);
      allies.forEach((ally) => {
        const healAmt = Math.round(casterRef.stats.mag * skill.powerRatio * 0.9 + 45);
        ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
        if (skill.statusEffect) {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== skill.statusEffect),
            { type: skill.statusEffect, turns: skill.statusDuration ?? 2 },
          ];
        }
      });
      addLog(`${casterRef.name}의 [${skill.name}] 발동! 아군 ${allies.length}부대 회복 및 사기 진작.`, 'HEAL');
    } else if (skill.type === 'SUPPORT') {
      playSfx('skill');
      const allies = affected.filter((u) => u.team === casterRef.team);
      allies.forEach((ally) => {
        if (skill.statusEffect) {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== skill.statusEffect),
            { type: skill.statusEffect, turns: skill.statusDuration ?? 2 },
          ];
        }
        if (skill.id === 'sig_hegemon_command') {
          ally.statuses.push({ type: 'SHIELD', turns: 2 });
        }
      });
      addLog(`${casterRef.name}의 [${skill.name}]! 아군 ${allies.length}부대 전투력 강화.`, 'SYNERGY');
    } else {
      playSfx('skill');
      const enemies = affected.filter((u) => u.team !== casterRef.team);
      const nextKills = { ...killTracker };

      enemies.forEach((enemy) => {
        const preview = previewAttackDamage({
          attacker: casterRef,
          defender: enemy,
          allUnits: nextUnits,
          bonds,
          weather: mission.weather,
          targetTerrain: nextTiles[enemy.y][enemy.x],
          skill,
          formationId,
        });
        const dmg = preview.estimatedDamage;
        enemy.hp = Math.max(0, enemy.hp - dmg);
        if (enemy.hp > 0 && skill.statusEffect) {
          enemy.statuses = [
            ...enemy.statuses.filter((s) => s.type !== skill.statusEffect),
            { type: skill.statusEffect, turns: skill.statusDuration ?? 2 },
          ];
        }
        addLog(`${casterRef.name} [${skill.name}] → ${enemy.name} ${dmg} 피해!`, 'DAMAGE');
        if (enemy.hp === 0) {
          nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          addLog(`${enemy.name} 격파!`, 'VICTORY');
        }
      });

      if (skill.element === 'FIRE' && skill.aoeRadius > 0) {
        if (nextTiles[ty][tx] === 'FOREST' || nextTiles[ty][tx] === 'PLAIN') {
          nextTiles[ty][tx] = 'SCORCHED';
        }
      }

      setTiles(nextTiles);
      setKillTracker(nextKills);
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      checkBattleEnd(nextUnits, nextKills, turn);
      return;
    }

    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
  };

  // Handle Combo Bond Ultimate
  const executeComboSkill = (
    caster: BattleUnit,
    partner: BattleUnit,
    combo: ComboSkillDef,
    tx: number,
    ty: number
  ) => {
    playSfx('combo');
    showCry(combo.battleCry);
    setCantoUnitUid(null);

    const nextUnits = units.map((u) => ({ ...u }));
    const casterRef = nextUnits.find((u) => u.uid === caster.uid)!;
    const partnerRef = nextUnits.find((u) => u.uid === partner.uid)!;

    casterRef.sp = Math.max(0, casterRef.sp - combo.spCost);
    casterRef.hasActed = true;
    casterRef.hasMoved = true;
    partnerRef.sp = Math.max(0, partnerRef.sp - 15);

    const enemies = nextUnits.filter(
      (u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= combo.aoeRadius
    );

    const fBonus = getFormationRowBonus(formationId, casterRef.row);
    const combinedPower =
      (Math.max(casterRef.stats.atk, casterRef.stats.mag) +
        Math.max(partnerRef.stats.atk, partnerRef.stats.mag) * 0.48) *
      fBonus.skillMult;
    const nextKills = { ...killTracker };

    enemies.forEach((enemy) => {
      const elemMult = getElementMultiplier(combo.element, enemy.element, mission.weather, tiles[enemy.y][enemy.x]).mult;
      const dmg = Math.max(40, Math.round((combinedPower * combo.powerRatio * 0.72 - enemy.stats.def * 0.45) * elemMult));
      enemy.hp = Math.max(0, enemy.hp - dmg);
      addLog(`[합동기 · ${combo.name}] → ${enemy.name}에게 ${dmg} 폭발 피해!`, 'CRIT');
      if (enemy.hp === 0) {
        nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
        addLog(`${enemy.name} 격파!`, 'VICTORY');
      }
    });

    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    checkBattleEnd(nextUnits, nextKills, turn);
  };

  // Guard / Wait
  const executeGuard = (unit: BattleUnit) => {
    playSfx('select');
    setCantoUnitUid(null);
    setUnits((prev) =>
      prev.map((u) =>
        u.uid === unit.uid
          ? {
              ...u,
              hasActed: true,
              hasMoved: true,
              isGuarding: true,
              sp: Math.min(u.stats.maxSp, u.sp + 20),
            }
          : u
      )
    );
    addLog(`${unit.name} 방어 태세 정비 (기력 +20, 방어력 상승).`, 'INFO');
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
  };

  // End Ally Turn -> Run Enemy AI Phase
  const handleEndAllyPhase = () => {
    if (phase !== 'ALLY') return;
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setCantoUnitUid(null);
    setPhase('ENEMY');
    addLog('적군 행동 개시...', 'WARN');

    let workingUnits = units.map((u) => ({ ...u }));
    const activeEnemies = workingUnits.filter((u) => u.team === 'ENEMY' && u.hp > 0);

    const stepEnemy = (index: number) => {
      if (index >= activeEnemies.length) {
        const nextTurn = turn + 1;
        const nextKills = { ...killTracker };

        // Strategist Tactical SP Conduit aura calculation
        const livingStrategists = workingUnits.filter(
          (u) =>
            u.team === 'ALLY' &&
            u.hp > 0 &&
            !u.statuses.some((s) => s.type === 'STUN') &&
            TROOP_CLASSES[u.troopClass].family === 'STRATEGIST'
        );

        let conduitHits = 0;

        workingUnits = workingUnits.map((u) => {
          if (u.hp <= 0) return u;
          let hp = u.hp;
          const tile = tiles[u.y][u.x];

          if (tile === 'FORTRESS') {
            hp = Math.min(u.stats.maxHp, hp + Math.round(u.stats.maxHp * 0.06));
          } else if (tile === 'SCORCHED') {
            hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.07));
          }

          if (u.statuses.some((s) => s.type === 'BURN')) {
            hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.08));
          }

          const nextCd: Record<string, number> = {};
          for (const [k, v] of Object.entries(u.cooldowns)) {
            if (v > 1) nextCd[k] = v - 1;
          }

          const nextStatuses = u.statuses
            .map((s) => ({ ...s, turns: s.turns - 1 }))
            .filter((s) => s.turns > 0);

          const baseRegen = TROOP_CLASSES[u.troopClass].family === 'STRATEGIST' ? 18 : 12;
          const formRegen = u.team === 'ALLY' ? getFormationRowBonus(formationId, u.row).spPerTurn : 0;

          let conduitRegen = 0;
          if (u.team === 'ALLY') {
            const nearbyStrat = livingStrategists.find(
              (st) => st.uid !== u.uid && manhattanDist(st.x, st.y, u.x, u.y) <= 2
            );
            if (nearbyStrat) {
              conduitRegen = nearbyStrat.troopClass === 'crouching_sage' ? 12 : 8;
              conduitHits++;
            }
          }

          return {
            ...u,
            hp,
            sp: Math.min(u.stats.maxSp, u.sp + baseRegen + formRegen + conduitRegen),
            movedDistThisTurn: 0,
            hasMoved: false,
            hasActed: false,
            isGuarding: false,
            cooldowns: nextCd,
            statuses: nextStatuses,
          };
        });

        setUnits(workingUnits);
        setTurn(nextTurn);

        if (!checkBattleEnd(workingUnits, nextKills, nextTurn)) {
          setPhase('ALLY');
          const firstReady = workingUnits.find((u) => u.team === 'ALLY' && u.hp > 0);
          if (firstReady) setSelectedUid(firstReady.uid);
          addLog(
            `제 ${nextTurn}턴 아군 행동 개시.${conduitHits > 0 ? ` [책사 기력 순환] ${conduitHits}부대 기력 보급!` : ''}`,
            'INFO',
            nextTurn
          );
        }
        return;
      }

      const enemyStub = activeEnemies[index];
      const enemy = workingUnits.find((u) => u.uid === enemyStub.uid);
      if (!enemy || enemy.hp <= 0) {
        stepEnemy(index + 1);
        return;
      }

      if (enemy.statuses.some((s) => s.type === 'STUN')) {
        addLog(`${enemy.name}은(는) 기절 상태여서 행동하지 못했습니다.`, 'INFO');
        const tId = window.setTimeout(() => stepEnemy(index + 1), 350);
        timersRef.current.push(tId);
        return;
      }

      const allies = workingUnits.filter((u) => u.team === 'ALLY' && u.hp > 0);
      if (allies.length === 0) {
        stepEnemy(activeEnemies.length);
        return;
      }

      let bestAlly = allies[0];
      let bestScore = -9999;
      for (const a of allies) {
        const d = manhattanDist(enemy.x, enemy.y, a.x, a.y);
        const troopMult = getTroopMultiplier(enemy.troopClass, a.troopClass).mult;
        const score = troopMult * 40 - d * 12 + (1 - a.hp / a.stats.maxHp) * 35;
        if (score > bestScore) {
          bestScore = score;
          bestAlly = a;
        }
      }

      const enemyEffRange = getEffectiveAttackRange(enemy, tiles[enemy.y][enemy.x]);
      const curDist = manhattanDist(enemy.x, enemy.y, bestAlly.x, bestAlly.y);
      if (curDist > enemyEffRange) {
        let bestPos = { x: enemy.x, y: enemy.y };
        let minD = curDist;

        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            const moveDist = manhattanDist(enemy.x, enemy.y, x, y);
            if (moveDist === 0 || moveDist > enemy.stats.moveRange) continue;
            const occupied = workingUnits.some((u) => u.hp > 0 && u.x === x && u.y === y);
            if (occupied) continue;
            const dToTarget = manhattanDist(x, y, bestAlly.x, bestAlly.y);
            if (dToTarget >= enemyEffRange && dToTarget < minD) {
              minD = dToTarget;
              bestPos = { x, y };
            } else if (dToTarget === enemyEffRange && minD > enemyEffRange) {
              minD = dToTarget;
              bestPos = { x, y };
            }
          }
        }
        if (bestPos.x !== enemy.x || bestPos.y !== enemy.y) {
          enemy.movedDistThisTurn = manhattanDist(enemy.x, enemy.y, bestPos.x, bestPos.y);
          enemy.x = bestPos.x;
          enemy.y = bestPos.y;
          playSfx('move');
        }
      }

      const newDist = manhattanDist(enemy.x, enemy.y, bestAlly.x, bestAlly.y);
      if (newDist <= getEffectiveAttackRange(enemy, tiles[enemy.y][enemy.x])) {
        const forecast = previewAttackDamage({
          attacker: enemy,
          defender: bestAlly,
          allUnits: workingUnits,
          bonds,
          weather: mission.weather,
          targetTerrain: tiles[bestAlly.y][bestAlly.x],
          formationId,
        });
        const dmg = forecast.estimatedDamage;
        playSfx('hit');
        const isEnemyMelee = TROOP_CLASSES[enemy.troopClass].attackRange === 1;
        applyDamageWithSpearCover(
          bestAlly,
          dmg,
          workingUnits,
          isEnemyMelee,
          `적 ${enemy.name} → ${bestAlly.name} 공격!`,
          'WARN'
        );

        const allyEffRange = getEffectiveAttackRange(bestAlly, tiles[bestAlly.y][bestAlly.x]);
        if (
          bestAlly.hp > 0 &&
          !enemy.traits.includes('phantom_step') &&
          !bestAlly.statuses.some((s) => s.type === 'STUN') &&
          manhattanDist(bestAlly.x, bestAlly.y, enemy.x, enemy.y) <= allyEffRange
        ) {
          const counterForecast = previewAttackDamage({
            attacker: bestAlly,
            defender: enemy,
            allUnits: workingUnits,
            bonds,
            weather: mission.weather,
            targetTerrain: tiles[enemy.y][enemy.x],
            formationId,
          });
          const isSpearVsCav =
            TROOP_CLASSES[bestAlly.troopClass].family === 'SPEAR' &&
            TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY';
          const cMult = isSpearVsCav ? (bestAlly.troopClass === 'hamjin' ? 1.15 : 1.0) : 0.52;
          const cDmg = Math.max(10, Math.round(counterForecast.estimatedDamage * cMult));
          enemy.hp = Math.max(0, enemy.hp - cDmg);
          addLog(
            `${bestAlly.name}의 ${isSpearVsCav ? '기병 저지 ' : ''}반격! 적 ${enemy.name}에게 ${cDmg} 피해.`,
            'DAMAGE'
          );
        }
      }

      setUnits([...workingUnits]);
      if (checkBattleEnd(workingUnits, killTracker, turn)) return;

      const tId = window.setTimeout(() => stepEnemy(index + 1), 380);
      timersRef.current.push(tId);
    };

    const startId = window.setTimeout(() => stepEnemy(0), 360);
    timersRef.current.push(startId);
  };

  // Click handler on Grid Cell
  const handleCellClick = (x: number, y: number) => {
    if (phase !== 'ALLY') return;

    const unitHere = units.find((u) => u.hp > 0 && u.x === x && u.y === y);

    if (actionMode.kind === 'COMBO' && selectedUnit) {
      const dist = manhattanDist(selectedUnit.x, selectedUnit.y, x, y);
      if (dist <= actionMode.combo.range) {
        executeComboSkill(selectedUnit, actionMode.partner, actionMode.combo, x, y);
      }
      return;
    }

    if (actionMode.kind === 'SKILL' && selectedUnit) {
      const dist = manhattanDist(selectedUnit.x, selectedUnit.y, x, y);
      if (dist <= actionMode.skill.range) {
        executeSkill(selectedUnit, actionMode.skill, x, y);
      }
      return;
    }

    if (unitHere && unitHere.team === 'ALLY') {
      playSfx('select');
      setSelectedUid(unitHere.uid);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      return;
    }

    if (unitHere && unitHere.team === 'ENEMY' && selectedUnit && !selectedUnit.hasActed) {
      const effRange = getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y][selectedUnit.x]);
      const dist = manhattanDist(selectedUnit.x, selectedUnit.y, unitHere.x, unitHere.y);
      if (dist <= effRange) {
        executeBasicAttack(selectedUnit, unitHere);
        return;
      }
    }

    if (!unitHere && selectedUnit && reachableTiles.has(`${x},${y}`)) {
      moveSelectedUnitTo(x, y);
    }
  };

  const selectedUnitSkills: SkillDef[] = useMemo(() => {
    if (!selectedUnit) return [];
    const ids = [selectedUnit.signatureSkillId, ...selectedUnit.equippedSkillIds];
    return ids.map((id) => SKILLS[id]).filter(Boolean);
  }, [selectedUnit]);

  return (
    <div className="space-y-4">
      {/* Top Battle HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#1C2026] border border-[#2A303B] px-5 py-3.5">
        <div className="flex items-center gap-4">
          <div>
            <div className="text-xs text-[#9EA4B0]">
              {mission.region} · 진법: <span className="text-[#4CA97E]">{FORMATIONS[formationId].name}</span> · 기상:{' '}
              <span className="text-[#D4A853]">{WEATHER_INFO[mission.weather].name}</span>
            </div>
            <h2 className="text-lg font-bold text-[#F3EFE8]">{mission.title}</h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right font-mono-num">
            <div className="text-xs text-[#9EA4B0]">제 {turn}턴</div>
            <div className={`text-sm font-bold ${phase === 'ALLY' ? 'text-[#4CA97E]' : 'text-[#E05A47]'}`}>
              {phase === 'ALLY' ? '아군 지휘 차례' : phase === 'ENEMY' ? '적군 행동 중' : '전투 종료'}
            </div>
          </div>

          <button
            disabled={phase !== 'ALLY'}
            onClick={handleEndAllyPhase}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              phase === 'ALLY'
                ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                : 'bg-[#252A33] text-[#666F7E] cursor-not-allowed'
            }`}
          >
            <SkipForward className="w-3.5 h-3.5" />
            턴 종료
          </button>

          <button
            onClick={onRetreat}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#232832] hover:bg-[#313846] text-xs font-medium text-[#C6CBD4] transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            퇴각
          </button>
        </div>
      </div>

      {/* Battle Cry Toast */}
      {battleCry && (
        <div className="rounded-lg bg-[#221D15] border border-[#D4A853] px-4 py-2.5 text-sm font-medium text-[#F5E6C8] text-center">
          {battleCry}
        </div>
      )}

      {/* Main Battlefield Grid + Tactical Command Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* 8x5 Tactical Grid Board */}
        <div className="xl:col-span-8 rounded-xl bg-[#181B20] border border-[#2A303B] p-3.5 relative overflow-x-auto">
          <div
            className="absolute inset-0 opacity-25 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url(${BACKDROP_WAR_MAP})` }}
          />

          <div className="relative z-10 grid grid-cols-8 gap-1.5 min-w-[640px]">
            {Array.from({ length: ROWS }, (_, y) =>
              Array.from({ length: COLS }, (_, x) => {
                const terrain = tiles[y][x];
                const tInfo = TERRAIN_INFO[terrain];
                const unit = units.find((u) => u.hp > 0 && u.x === x && u.y === y);
                const isSelected = unit && unit.uid === selectedUid;
                const isReachable = !unit && reachableTiles.has(`${x},${y}`);

                const selectedEffRange = selectedUnit
                  ? getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y][selectedUnit.x])
                  : 1;

                const isAttackable =
                  actionMode.kind === 'MOVE_OR_ATTACK' &&
                  selectedUnit &&
                  !selectedUnit.hasActed &&
                  unit &&
                  unit.team === 'ENEMY' &&
                  manhattanDist(selectedUnit.x, selectedUnit.y, x, y) <= selectedEffRange;

                const isSkillTarget =
                  (actionMode.kind === 'SKILL' || actionMode.kind === 'COMBO') &&
                  selectedUnit &&
                  manhattanDist(selectedUnit.x, selectedUnit.y, x, y) <=
                    (actionMode.kind === 'SKILL' ? actionMode.skill.range : actionMode.combo.range);

                let borderClass = 'border-[#2D3440]';
                if (isSelected) borderClass = 'border-[#D4A853] ring-1 ring-[#D4A853]';
                else if (isAttackable) borderClass = 'border-[#E05A47] ring-1 ring-[#E05A47]/60';
                else if (isSkillTarget) borderClass = 'border-[#D4A853] bg-[#D4A853]/10';
                else if (isReachable) borderClass = 'border-[#4CA97E]';

                return (
                  <button
                    key={`${x}-${y}`}
                    onClick={() => handleCellClick(x, y)}
                    onMouseEnter={() => unit && setHoveredTargetUid(unit.uid)}
                    onMouseLeave={() => setHoveredTargetUid(null)}
                    style={{
                      backgroundColor: isReachable
                        ? 'rgba(46, 139, 110, 0.25)'
                        : tInfo.tileBg,
                    }}
                    className={`relative min-h-[82px] sm:min-h-[90px] rounded-lg border p-1.5 flex flex-col justify-between text-left transition-transform duration-150 hover:scale-[1.01] cursor-pointer ${borderClass}`}
                  >
                    <div className="flex items-center justify-between w-full text-[9px] text-[#9EA4B0]">
                      <span className="truncate">{tInfo.name}</span>
                      {TERRAIN_ICONS[terrain]}
                    </div>

                    {unit ? (
                      <div className="w-full space-y-1 mt-0.5">
                        <div className="flex items-center gap-1">
                          <HeroPortrait
                            src={unit.portraitUrl}
                            name={unit.name}
                            element={unit.element}
                            size="xs"
                            className={`!w-7 !h-7 ${unit.team === 'ENEMY' ? 'border-[#E05A47]/70' : 'border-[#4CA97E]/70'}`}
                          />
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-[11px] font-bold truncate ${
                                unit.team === 'ALLY' ? 'text-[#F3EFE8]' : 'text-[#F5B7B1]'
                              }`}
                            >
                              {unit.name}
                            </div>
                            <div className="text-[9px] text-[#9EA4B0] truncate">
                              {TROOP_CLASSES[unit.troopClass].name} ·{' '}
                              <span style={{ color: ELEMENT_INFO[unit.element].color }}>
                                {ELEMENT_INFO[unit.element].hanja}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[9px] font-mono-num text-[#EAE6DF]">
                            <span>{unit.team === 'ALLY' ? (unit.row === 'FRONT' ? '전' : '후') : '적'}</span>
                            <span>
                              {unit.hp}/{unit.stats.maxHp}
                            </span>
                          </div>
                          <div className="h-1 w-full rounded-full bg-[#101318] overflow-hidden mt-0.5">
                            <div
                              className={`h-full transition-all duration-200 ${
                                unit.team === 'ALLY' ? 'bg-[#2E8B6E]' : 'bg-[#C93B3B]'
                              }`}
                              style={{ width: `${Math.round((unit.hp / unit.stats.maxHp) * 100)}%` }}
                            />
                          </div>
                        </div>

                        {unit.team === 'ALLY' && cantoUnitUid === unit.uid && (
                          <div className="text-[9px] text-[#4CA97E] font-semibold text-right">재이동 가능</div>
                        )}
                        {unit.team === 'ALLY' && unit.hasActed && cantoUnitUid !== unit.uid && (
                          <div className="text-[9px] text-[#8E96A4] text-right">완료</div>
                        )}
                      </div>
                    ) : (
                      <div className="text-[9px] text-[#666F7E] self-end font-mono-num">
                        {isReachable ? (isSelectedCantoActive ? '재이동' : '이동') : `${x + 1},${y + 1}`}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Real-time Tactical Combat Forecast Strip */}
          <div className="relative z-10 mt-3 pt-3 border-t border-[#2A303B] min-h-[42px] flex items-center justify-between text-xs">
            {tacticalForecast ? (
              <div className="flex flex-wrap items-center gap-3 text-[#EAE6DF]">
                <span className="font-bold text-[#D4A853]">
                  전투 예측 · 예상 피해 <span className="font-mono-num">{tacticalForecast.estimatedDamage}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    tacticalForecast.troopRelation === 'ADVANTAGE'
                      ? 'text-[#4CA97E]'
                      : tacticalForecast.troopRelation === 'DISADVANTAGE'
                      ? 'text-[#E05A47]'
                      : 'text-[#9EA4B0]'
                  }
                >
                  병종{' '}
                  {tacticalForecast.troopRelation === 'ADVANTAGE'
                    ? '유리 (+30%)'
                    : tacticalForecast.troopRelation === 'DISADVANTAGE'
                    ? '불리 (-22%)'
                    : '대등'}
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    tacticalForecast.elementRelation === 'ADVANTAGE'
                      ? 'text-[#4CA97E]'
                      : tacticalForecast.elementRelation === 'DISADVANTAGE'
                      ? 'text-[#E05A47]'
                      : 'text-[#9EA4B0]'
                  }
                >
                  오행{' '}
                  {tacticalForecast.elementRelation === 'ADVANTAGE'
                    ? '상극 우위 (+30%)'
                    : tacticalForecast.elementRelation === 'DISADVANTAGE'
                    ? '상극 열세 (-20%)'
                    : '보통'}
                </span>
                {tacticalForecast.momentumPct > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D4A853] font-semibold">
                      기병 돌격 (+{tacticalForecast.momentumPct}%)
                    </span>
                  </>
                )}
                {tacticalForecast.cavalryIntercepted && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#E05A47] font-semibold">창진 저지 (돌격 무효)</span>
                  </>
                )}
                {tacticalForecast.assistAllyNames.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#4CA97E] font-semibold">
                      인연 협공: {tacticalForecast.assistAllyNames[0]}
                    </span>
                  </>
                )}
                {tacticalForecast.hasRivalryBonus && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#E05A47] font-semibold">숙적 격돌 (+15%)</span>
                  </>
                )}
              </div>
            ) : (
              <span className="text-[#8E96A4]">
                아군 장수를 클릭해 이동·공격하세요. 창병 엄호, 기병 돌격·재이동, 궁병 지원사격, 책사 기력순환, 무장 연환참격이 자동 발동합니다.
              </span>
            )}
          </div>
        </div>

        {/* Right Panel: Selected Unit Commands + Combat Chronicle */}
        <div className="xl:col-span-4 space-y-4">
          {selectedUnit && (
            <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-3.5">
              <div className="flex items-center gap-3 pb-3 border-b border-[#2A303B]">
                <HeroPortrait
                  src={selectedUnit.portraitUrl}
                  name={selectedUnit.name}
                  element={selectedUnit.element}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-[#F3EFE8]">{selectedUnit.name}</span>
                    <span className="text-xs font-mono-num text-[#D4A853]">
                      Lv.{selectedUnit.level} · {selectedUnit.row === 'FRONT' ? '전열' : '후열'}
                    </span>
                  </div>
                  <div className="text-xs text-[#9EA4B0]">
                    {TROOP_CLASSES[selectedUnit.troopClass].name} ·{' '}
                    <span style={{ color: ELEMENT_INFO[selectedUnit.element].color }}>
                      {ELEMENT_INFO[selectedUnit.element].name}({ELEMENT_INFO[selectedUnit.element].hanja})
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-[#4CA97E] bg-[#16191E] border border-[#282E39] rounded-lg px-3 py-2">
                {TROOP_CLASSES[selectedUnit.troopClass].uniqueMechanic}
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs font-mono-num text-[#C6CBD4]">
                <div>
                  병력 <strong className="text-[#4CA97E]">{selectedUnit.hp}/{selectedUnit.stats.maxHp}</strong>
                </div>
                <div>
                  기력 <strong className="text-[#4F94D4]">{selectedUnit.sp}/{selectedUnit.stats.maxSp}</strong>
                </div>
                <div>
                  방어 <strong>{selectedUnit.stats.def}</strong>
                </div>
              </div>

              {selectedUnit.traits.length > 0 && (
                <div className="text-[11px] text-[#9EA4B0]">
                  특징: {selectedUnit.traits.map((t) => TRAITS[t]?.name).join(' · ')}
                </div>
              )}

              {selectedUnit.team === 'ALLY' && phase === 'ALLY' && (
                <div className="space-y-2 pt-2 border-t border-[#2A303B]">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      disabled={selectedUnit.hasActed && !isSelectedCantoActive}
                      onClick={() => setActionMode({ kind: 'MOVE_OR_ATTACK' })}
                      className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                        actionMode.kind === 'MOVE_OR_ATTACK'
                          ? 'bg-[#C93B3B] text-white'
                          : 'bg-[#252A33] text-[#EAE6DF] hover:bg-[#313845]'
                      } ${
                        selectedUnit.hasActed && !isSelectedCantoActive
                          ? 'opacity-45 cursor-not-allowed'
                          : 'cursor-pointer'
                      }`}
                    >
                      <Swords className="w-3.5 h-3.5" />
                      {isSelectedCantoActive ? '기병 재이동 (2칸)' : '이동 · 일반공격'}
                    </button>

                    <button
                      disabled={selectedUnit.hasActed}
                      onClick={() => executeGuard(selectedUnit)}
                      className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold bg-[#252A33] hover:bg-[#313845] text-[#EAE6DF] transition-colors ${
                        selectedUnit.hasActed ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5" />
                      방어 대기 (+SP)
                    </button>
                  </div>

                  {/* Tactical & Signature Skills */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-semibold text-[#9EA4B0]">전술 · 필살 스킬</div>
                    {selectedUnitSkills.map((sk) => {
                      const cd = selectedUnit.cooldowns[sk.id] ?? 0;
                      const ready = !selectedUnit.hasActed && cd === 0 && selectedUnit.sp >= sk.spCost;
                      const active = actionMode.kind === 'SKILL' && actionMode.skill.id === sk.id;
                      return (
                        <button
                          key={sk.id}
                          disabled={!ready}
                          onClick={() =>
                            setActionMode(active ? { kind: 'MOVE_OR_ATTACK' } : { kind: 'SKILL', skill: sk })
                          }
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors ${
                            active
                              ? 'bg-[#2C2418] border-[#D4A853] text-[#F5E6C8]'
                              : ready
                              ? 'bg-[#16191E] border-[#2C333F] hover:border-[#D4A853]/70 text-[#EAE6DF] cursor-pointer'
                              : 'bg-[#15181D] border-[#222730] text-[#5C6473] cursor-not-allowed'
                          }`}
                        >
                          <span className="font-semibold flex items-center gap-1.5">
                            <Zap className="w-3.5 h-3.5" style={{ color: ELEMENT_INFO[sk.element].color }} />
                            {sk.name}
                          </span>
                          <span className="font-mono-num text-[11px]">
                            {cd > 0 ? `쿨 ${cd}턴` : `SP ${sk.spCost} · 사거리 ${sk.range}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Combo Bond Skills */}
                  {availableCombosForSelected.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] font-semibold text-[#D4A853] flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> 인연 합동기 발동 가능
                      </div>
                      {availableCombosForSelected.map(({ combo, partner }) => {
                        const active = actionMode.kind === 'COMBO' && actionMode.combo.id === combo.id;
                        return (
                          <button
                            key={combo.id}
                            onClick={() =>
                              setActionMode(
                                active
                                  ? { kind: 'MOVE_OR_ATTACK' }
                                  : { kind: 'COMBO', combo, partner }
                              )
                            }
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#362816] border-[#D4A853] text-[#F5E6C8]'
                                : 'bg-[#1D1B16] border-[#D4A853]/50 hover:border-[#D4A853] text-[#F3EFE8]'
                            }`}
                          >
                            <span className="font-bold text-[#D4A853]">
                              {combo.name} ({partner.name})
                            </span>
                            <span className="font-mono-num text-[11px]">SP {combo.spCost}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Combat Log */}
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4">
            <h3 className="text-xs font-bold text-[#EAE6DF] mb-2.5">전장 보고서</h3>
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {logs.map((log) => {
                const toneColor =
                  log.tone === 'CRIT'
                    ? 'text-[#D4A853]'
                    : log.tone === 'SYNERGY'
                    ? 'text-[#4CA97E]'
                    : log.tone === 'HEAL'
                    ? 'text-[#4CA97E]'
                    : log.tone === 'WARN'
                    ? 'text-[#E05A47]'
                    : log.tone === 'VICTORY'
                    ? 'text-[#D4A853] font-semibold'
                    : 'text-[#AEB5C0]';
                return (
                  <div key={log.id} className={`text-xs leading-relaxed ${toneColor}`}>
                    <span className="font-mono-num text-[#6E7685] mr-1.5">T{log.turn}</span>
                    {log.text}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Post-Battle RPG Result Summary Modal */}
      {summary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-[#16191E] border border-[#2F3642] p-6 space-y-5 shadow-2xl">
            <div className="border-b border-[#2A303B] pb-4 flex items-center justify-between">
              <div>
                <p className={`text-xs font-semibold ${summary.victory ? 'text-[#4CA97E]' : 'text-[#E05A47]'}`}>
                  {summary.victory ? '전투 승리' : '전술 후퇴'} · {summary.turnsTaken}턴 소요
                </p>
                <h2 className="text-2xl font-bold text-[#F3EFE8] mt-0.5">{summary.mission.title} 결과</h2>
              </div>
              <div className="text-right font-mono-num text-xs text-[#C6CBD4] space-y-0.5">
                <div>은화 +{summary.goldEarned} · 위명 +{summary.fameEarned} · 제련석 +{summary.stonesEarned}</div>
                <div className="text-[#9EA4B0]">
                  목재 +{summary.woodEarned} · 철광 +{summary.ironEarned} · 석재 +{summary.stoneMatEarned}
                </div>
              </div>
            </div>

            {/* Individual Hero EXP & Level Up */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-[#EAE6DF]">참전 영웅 성장 기록</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {summary.heroExpGains.map((g) => {
                  const tpl = HERO_TEMPLATES[g.heroId];
                  return (
                    <div
                      key={g.heroId}
                      className="flex items-center gap-3 p-3 rounded-lg bg-[#1C2026] border border-[#282E39]"
                    >
                      <HeroPortrait src={tpl.portraitUrl} name={tpl.name} element={tpl.element} size="xs" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#F3EFE8]">{tpl.name}</span>
                          {g.leveledUp ? (
                            <span className="font-bold text-[#D4A853]">레벨 업! Lv.{g.newLevel}</span>
                          ) : (
                            <span className="font-mono-num text-[#9EA4B0]">Lv.{g.newLevel}</span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono-num text-[#4CA97E] mt-0.5">
                          EXP +{g.expGained} · 격파 {g.kills}부대
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bond Gains & Loot */}
            {(summary.bondGains.length > 0 || summary.droppedItems.length > 0) && (
              <div className="border-t border-[#2A303B] pt-4 space-y-2.5 text-xs">
                {summary.bondGains.slice(0, 6).map((bg) => (
                  <div key={bg.pairKey} className="text-[#4CA97E]">
                    인연 상승: {HERO_TEMPLATES[bg.heroes[0]].name} · {HERO_TEMPLATES[bg.heroes[1]].name} (+{bg.delta})
                    {bg.leveledUp && <strong className="text-[#D4A853] ml-1.5">인연 등급 상승!</strong>}
                  </div>
                ))}
                {summary.droppedItems.map((it) => {
                  const itTpl = ITEM_TEMPLATES[it.templateId];
                  return (
                    <div
                      key={it.instanceId}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-[#1C2026] border border-[#D4A853]/40"
                    >
                      <ItemArt src={itTpl.imageUrl} name={itTpl.name} rarity={itTpl.rarity} size="xs" />
                      <div>
                        <div className="text-[#D4A853] font-semibold">
                          전리품 획득: {itTpl.name}
                          {it.upgradeLevel > 0 ? ` +${it.upgradeLevel}` : ''}
                        </div>
                        <div className="text-[11px] text-[#9EA4B0]">{itTpl.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              onClick={() => onFinishBattle(summary)}
              className="w-full py-3 rounded-lg bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] text-sm font-bold transition-colors cursor-pointer"
            >
              본영으로 복귀 및 보상 수령
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
