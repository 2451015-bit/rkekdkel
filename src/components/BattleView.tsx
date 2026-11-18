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
  Eye,
  Compass,
  BookOpen,
  ScrollText,
  Bot,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  COMBO_SKILLS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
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
  ElementType,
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
  evaluateCollections,
  getAdjacentBondedAllies,
  getCoveringSpearman,
  getEffectiveAttackRange,
  getElementMultiplier,
  getFormationRowBonus,
  getSkillScalingTable,
  getSquadSynergySummary,
  getSupportingArchers,
  getTroopMultiplier,
  getUnitLiveCritProfile,
  gradeToTier,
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

type SidebarTab = 'COMMAND' | 'FORMATION' | 'GUIDE' | 'LOG';

const TERRAIN_ICONS: Record<TerrainType, React.ReactNode> = {
  PLAIN: null,
  FOREST: <Trees className="w-3.5 h-3.5 text-[#4CA97E]/70" />,
  RIVER: <Droplets className="w-3.5 h-3.5 text-[#4F94D4]/70" />,
  FORTRESS: <Castle className="w-3.5 h-3.5 text-[#D4A853]/75" />,
  SCORCHED: <Flame className="w-3.5 h-3.5 text-[#E05A47]/80" />,
};

const STATUS_LABELS: Record<string, string> = {
  BURN: '화상',
  STUN: '기절',
  SLOW: '둔화',
  ATK_UP: '공격 강화',
  DEF_UP: '방어 강화',
  SHIELD: '보호막',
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
  const [tiles, setTiles] = useState<TerrainType[][]>(() => mission.tiles.map((row) => [...row]));

  const activeHeroIds = useMemo(() => {
    if (formationSlots.length > 0) return formationSlots.map((s) => s.heroId);
    return deployedIds.slice(0, 8);
  }, [formationSlots, deployedIds]);

  const squadSynergies = useMemo(() => getSquadSynergySummary(activeHeroIds), [activeHeroIds]);
  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);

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
        const { derived } = calculateHeroCoreAndDerived(hero, inventory, buildings, {
          formationId,
          row: slot.row,
          collectionBonuses: colEval.bonuses,
          squadCritBonus: synCrit,
          squadAtkPct: synAtkPct,
          squadMagPct: synMagPct,
          squadDefPct: synDefPct,
          squadHpPct: synHpPct,
        });

        const startSp = Math.min(
          derived.maxSp,
          45 + (hasAuraTeam ? 15 : 0) + synStartSp + colEval.bonuses.startSp
        );

        const equippedItemNames = Object.values(hero.equippedItems)
          .map((instId) => {
            if (!instId) return null;
            const inv = inventory.find((i) => i.instanceId === instId);
            if (!inv) return null;
            const it = ITEM_TEMPLATES[inv.templateId];
            if (!it) return null;
            return inv.upgradeLevel > 0 ? `${it.name} +${inv.upgradeLevel}` : it.name;
          })
          .filter((v): v is string => Boolean(v));

        return {
          uid: `ally_${slot.heroId}`,
          heroId: slot.heroId,
          name: tpl.name,
          title: tpl.title,
          portraitUrl: tpl.portraitUrl,
          team: 'ALLY',
          row: slot.row,
          level: hero.level,
          promotionTier: hero.promotionTier ?? gradeToTier(tpl.baseGrade),
          classVariantLevel: hero.classVariantLevels?.[hero.troopClass] ?? 1,
          hasLubuCollectionAoe: slot.heroId === 'lubu' && colEval.hasLubuMasterAoe,
          equippedItemNames,
          troopClass: hero.troopClass,
          element: tpl.element,
          traits: [...hero.activeTraits],
          stats: derived,
          hp: derived.maxHp,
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

    const fallbackEnemy = Object.values(ENEMY_TEMPLATES)[0];
    const enemies: BattleUnit[] = mission.enemies.map((e, idx) => {
      const tpl = ENEMY_TEMPLATES[e.enemyTemplateId] ?? fallbackEnemy;
      const derived = calculateEnemyDerived(tpl.id, e.troopClass, e.level, e.isBoss);
      return {
        uid: `enemy_${idx}_${tpl.id}`,
        heroId: tpl.id,
        name: e.name,
        title: e.title ?? tpl.title,
        era: e.era ?? tpl.era,
        portraitUrl: tpl.portraitUrl,
        team: 'ENEMY',
        row: e.x <= 6 ? 'FRONT' : 'BACK',
        isBoss: e.isBoss,
        level: e.level,
        troopClass: e.troopClass,
        element: e.element,
        traits: e.isBoss ? [...tpl.innateTraits] : tpl.innateTraits.slice(0, 1),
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
        equippedSkillIds: [],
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
  const [inspectUid, setInspectUid] = useState<string | null>(() =>
    activeHeroIds[0] ? `ally_${activeHeroIds[0]}` : null
  );
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('COMMAND');
  const [expandedSkillId, setExpandedSkillId] = useState<string | null>(null);
  const [autoRunning, setAutoRunning] = useState(false);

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
    setLogs((prev) => [{ id: `${Date.now()}_${Math.random()}`, turn: t, text, tone }, ...prev.slice(0, 60)]);
  };

  const selectedUnit = useMemo(
    () => units.find((u) => u.uid === selectedUid && u.hp > 0) ?? null,
    [units, selectedUid]
  );

  const inspectedUnit = useMemo(
    () => units.find((u) => u.uid === inspectUid && u.hp > 0) ?? selectedUnit ?? units.find((u) => u.hp > 0) ?? null,
    [units, inspectUid, selectedUnit]
  );

  const isSelectedCantoActive = Boolean(
    selectedUnit && cantoUnitUid === selectedUnit.uid && phase === 'ALLY'
  );

  // Reachable tiles via BFS (supports seondeung_sa rough-terrain ignore & Cavalry Canto 2 steps)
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

        const stepCost =
          selectedUnit.troopClass === 'seondeung_sa' ? 1 : TERRAIN_INFO[tiles[ny][nx]].moveCost;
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
      setAutoRunning(false);
      setCantoUnitUid(null);
      playSfx(victory ? 'victory' : 'defeat');

      const baseGold = victory ? mission.rewardsPreview.gold : Math.round(mission.rewardsPreview.gold * 0.25);
      const baseFame = victory ? mission.rewardsPreview.fame : 5;
      const baseStones = victory ? mission.rewardsPreview.stones : 0;
      const baseWood = victory ? mission.rewardsPreview.wood : Math.round(mission.rewardsPreview.wood * 0.25);
      const baseIron = victory ? mission.rewardsPreview.iron : Math.round(mission.rewardsPreview.iron * 0.25);
      const baseStoneMat = victory ? mission.rewardsPreview.stoneMat : Math.round(mission.rewardsPreview.stoneMat * 0.25);
      const baseExp = victory ? mission.rewardsPreview.exp : Math.round(mission.rewardsPreview.exp * 0.35);
      const ticketsEarned = victory ? (mission.difficulty >= 3 ? 2 : 1) : 0;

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
        ticketsEarned,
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
        const absorbPct =
          spear.troopClass === 'baekui_changbyeong'
            ? 0.35
            : spear.troopClass === 'hamjin'
            ? 0.3
            : 0.25;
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
  const executeBasicAttack = (
    attacker: BattleUnit,
    defender: BattleUnit,
    snapshotUnits: BattleUnit[] = units,
    snapshotKills: Record<string, number> = killTracker
  ) => {
    const targetTerrain = tiles[defender.y][defender.x];
    const preview = previewAttackDamage({
      attacker,
      defender,
      allUnits: snapshotUnits,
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

    const liveCrit = getUnitLiveCritProfile(attacker, formationId);

    if (hitRoll < Math.max(0, Math.min(45, evadeChance - 12))) {
      dmg = Math.round(dmg * 0.45);
      addLog(`${attacker.name}의 공격을 ${defender.name}이(가) 회피 자세로 흘려 피해가 감소했습니다! (${dmg})`, 'WARN');
    } else {
      const critRoll = Math.random() * 100;
      if (critRoll < liveCrit.critRate) {
        isCrit = true;
        dmg = Math.round(dmg * 1.55);
      }
    }

    playSfx(isCrit ? 'crit' : 'hit');

    const nextUnits = snapshotUnits.map((u) => ({ ...u }));
    const attRef = nextUnits.find((u) => u.uid === attacker.uid)!;
    const defRef = nextUnits.find((u) => u.uid === defender.uid)!;
    const nextKills = { ...snapshotKills };

    defRef.hp = Math.max(0, defRef.hp - dmg);
    attRef.hasActed = true;
    attRef.hasMoved = true;
    attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 12);

    if (preview.hasRivalryBonus) {
      showCry(`${attRef.name}: "숙적 ${defRef.name}, 여기서 결판을 내자!"`);
    }

    const momLabel = preview.momentumPct > 0 ? ` [돌격 +${preview.momentumPct}%]` : preview.cavalryIntercepted ? ' [창진 저지]' : '';
    const critTag = isCrit
      ? liveCrit.critRate === 80
        ? '치명타[월아천충 80%] '
        : '치명타 '
      : '';
    addLog(
      `${attRef.name} → ${defRef.name} ${critTag}${dmg} 피해!${momLabel}`,
      isCrit ? 'CRIT' : 'DAMAGE'
    );

    if (attRef.traits.includes('fire_master') && attRef.element === 'FIRE' && defRef.hp > 0) {
      defRef.statuses = [...defRef.statuses.filter((s) => s.type !== 'BURN'), { type: 'BURN', turns: 2 }];
      addLog(`${attRef.name}의 [화공의 대가]로 ${defRef.name}에게 화상 부여!`, 'INFO');
    }

    // 1. Guardian Cleave Mechanic (연환 참격 / 극살 파쇄)
    const atkFamily = TROOP_CLASSES[attRef.troopClass].family;
    const splashHitUids = new Set<string>([defRef.uid]);
    if (atkFamily === 'GUARDIAN') {
      const cleaveRatio =
        attRef.troopClass === 'geuksalgeuk' ? 0.42 : attRef.troopClass === 'peerless_blade' ? 0.35 : 0.25;
      const adjacentEnemies = nextUnits.filter(
        (u) =>
          u.team === 'ENEMY' &&
          u.uid !== defRef.uid &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
      );
      adjacentEnemies.forEach((adjEnemy) => {
        splashHitUids.add(adjEnemy.uid);
        const splashDmg = Math.max(10, Math.round(dmg * cleaveRatio));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - splashDmg);
        addLog(
          `[${attRef.troopClass === 'geuksalgeuk' ? '극살 파쇄' : '무장 연환 참격'}] 주변 적 ${adjEnemy.name}에게 ${splashDmg} 광역 피해!`,
          'DAMAGE'
        );
        if (adjEnemy.hp === 0) {
          nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
    }

    // 1-B. 여포 모든 컬렉션 완성 시 [주변 광역 여파] 추가 발동!
    if (attRef.hasLubuCollectionAoe) {
      const lubuNearbyEnemies = nextUnits.filter(
        (u) =>
          u.team === 'ENEMY' &&
          u.uid !== defRef.uid &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
      );
      if (lubuNearbyEnemies.length > 0) {
        lubuNearbyEnemies.forEach((adjEnemy) => {
          const aoeDmg = Math.max(15, Math.round(dmg * 0.35));
          adjEnemy.hp = Math.max(0, adjEnemy.hp - aoeDmg);
          addLog(`[여포 무쌍 컬렉션 · 주변 광역딜] ${adjEnemy.name}에게 ${aoeDmg} 추가 여파 피해!`, 'CRIT');
          if (adjEnemy.hp === 0) {
            nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
            addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
          }
        });
      }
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
        const ratio =
          archer.troopClass === 'shin_guno' ? 0.38 : archer.troopClass === 'white_horse' ? 0.35 : 0.3;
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
        ? defRef.troopClass === 'hamjin' || defRef.troopClass === 'baekui_changbyeong'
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
      (killedPrimary ||
        attRef.troopClass === 'tiger_cavalry' ||
        attRef.troopClass === 'cheongnyong_gisa');

    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });

    if (!checkBattleEnd(nextUnits, nextKills, turn) && canCanto && !autoRunning) {
      setCantoUnitUid(attRef.uid);
      addLog(`[기병 재이동] ${attRef.name}이(가) 2칸 이내로 전선을 이탈/재배치할 수 있습니다.`, 'SYNERGY');
    } else {
      setCantoUnitUid(null);
    }

    return { nextUnits, nextKills };
  };

  // Handle Skill Execution
  const executeSkill = (
    caster: BattleUnit,
    skill: SkillDef,
    tx: number,
    ty: number,
    snapshotUnits: BattleUnit[] = units,
    snapshotKills: Record<string, number> = killTracker
  ) => {
    const nextUnits = snapshotUnits.map((u) => ({ ...u }));
    const nextTiles = tiles.map((r) => [...r]);
    const casterRef = nextUnits.find((u) => u.uid === caster.uid)!;
    const skillLv = casterRef.skillLevels[skill.id] ?? 1;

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
      const scaleMult = 1 + (skillLv - 1) * 0.12;
      allies.forEach((ally) => {
        const healAmt = Math.round(casterRef.stats.mag * skill.powerRatio * scaleMult * 0.9 + 45);
        ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
        if (skill.statusEffect) {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== skill.statusEffect),
            { type: skill.statusEffect, turns: skill.statusDuration ?? 2 },
          ];
        }
      });
      addLog(`${casterRef.name}의 [${skill.name} Lv.${skillLv}] 발동! 아군 ${allies.length}부대 회복 및 사기 진작.`, 'HEAL');
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      return { nextUnits, nextKills: snapshotKills };
    }

    if (skill.type === 'SUPPORT') {
      playSfx('skill');
      const allies = affected.filter((u) => u.team === casterRef.team);
      const bonusSp =
        skill.id === 'sig_hegemon_command'
          ? (skillLv - 1) * 5
          : skill.id === 'sig_minister_scheme'
          ? (skillLv - 1) * 6
          : skill.id === 'tac_spear_wall'
          ? (skillLv - 1) * 4
          : (skillLv - 1) * 3;

      allies.forEach((ally) => {
        if (skill.statusEffect) {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== skill.statusEffect),
            { type: skill.statusEffect, turns: skill.statusDuration ?? 2 },
          ];
        }
        if (skill.id === 'sig_hegemon_command' || skill.id === 'sig_minister_scheme') {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== 'SHIELD'),
            { type: 'SHIELD', turns: 2 },
          ];
        }
        if (bonusSp > 0 && skill.id !== 'tac_spear_wall') {
          ally.sp = Math.min(ally.stats.maxSp, ally.sp + bonusSp);
        }
      });
      if (skill.id === 'tac_spear_wall' && bonusSp > 0) {
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + bonusSp);
      }
      addLog(
        `${casterRef.name}의 [${skill.name} Lv.${skillLv}]! 아군 ${allies.length}부대 전투력 강화${
          bonusSp > 0 ? ` · 기력 +${bonusSp}` : ''
        }.`,
        'SYNERGY'
      );
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      return { nextUnits, nextKills: snapshotKills };
    }

    // Offensive Skill (PHYSICAL or STRATAGEM)
    playSfx('skill');
    const enemies = affected.filter((u) => u.team !== casterRef.team);
    const nextKills = { ...snapshotKills };
    const liveCrit = getUnitLiveCritProfile(casterRef, formationId, skill);

    let maxPrimaryDmg = 0;
    const hitUids = new Set<string>();

    enemies.forEach((enemy) => {
      hitUids.add(enemy.uid);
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

      let dmg = preview.estimatedDamage;
      let isCrit = false;
      if (liveCrit.critRate > 0 && Math.random() * 100 < liveCrit.critRate) {
        isCrit = true;
        dmg = Math.round(dmg * 1.55);
        playSfx('crit');
      }
      if (dmg > maxPrimaryDmg) maxPrimaryDmg = dmg;

      enemy.hp = Math.max(0, enemy.hp - dmg);
      if (enemy.hp > 0 && skill.statusEffect) {
        enemy.statuses = [
          ...enemy.statuses.filter((s) => s.type !== skill.statusEffect),
          { type: skill.statusEffect, turns: skill.statusDuration ?? 2 },
        ];
      }
      addLog(
        `${casterRef.name} [${skill.name} Lv.${skillLv}] → ${enemy.name} ${isCrit ? '치명타 ' : ''}${dmg} 피해!`,
        isCrit ? 'CRIT' : 'DAMAGE'
      );
      if (enemy.hp === 0) {
        nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
        addLog(`${enemy.name} 격파!`, 'VICTORY');
      }
    });

    // 여포 모든 컬렉션 완성 시 스킬에서도 주변 1칸 광역 여파 추가!
    if (casterRef.hasLubuCollectionAoe && maxPrimaryDmg > 0) {
      const splashTargets = nextUnits.filter(
        (u) =>
          u.team === 'ENEMY' &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, tx, ty) <= 1 &&
          (skill.aoeRadius > 0 || !hitUids.has(u.uid))
      );
      splashTargets.forEach((adjEnemy) => {
        const aoeDmg = Math.max(15, Math.round(maxPrimaryDmg * 0.3));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - aoeDmg);
        addLog(`[여포 무쌍 컬렉션 · 주변 광역딜] ${adjEnemy.name}에게 ${aoeDmg} 추가 여파!`, 'CRIT');
        if (adjEnemy.hp === 0) {
          nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
    }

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
    return { nextUnits, nextKills };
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

  // Run Enemy AI Phase from supplied state
  const runEnemyAiPhase = (initialUnits: BattleUnit[], currentKills: Record<string, number>) => {
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setCantoUnitUid(null);
    setPhase('ENEMY');
    addLog('적군 행동 개시...', 'WARN');

    let workingUnits = initialUnits.map((u) => ({ ...u }));
    const activeEnemies = workingUnits.filter((u) => u.team === 'ENEMY' && u.hp > 0);

    const stepEnemy = (index: number) => {
      if (index >= activeEnemies.length) {
        const nextTurn = turn + 1;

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
              conduitRegen =
                nearbyStrat.troopClass === 'cheonsa_bokryong'
                  ? 14
                  : nearbyStrat.troopClass === 'crouching_sage'
                  ? 12
                  : 8;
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

        if (!checkBattleEnd(workingUnits, currentKills, nextTurn)) {
          setPhase('ALLY');
          setAutoRunning(false);
          const firstReady = workingUnits.find((u) => u.team === 'ALLY' && u.hp > 0);
          if (firstReady) {
            setSelectedUid(firstReady.uid);
            setInspectUid(firstReady.uid);
          }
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
        const tId = window.setTimeout(() => stepEnemy(index + 1), 320);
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
          const cMult = isSpearVsCav
            ? bestAlly.troopClass === 'hamjin' || bestAlly.troopClass === 'baekui_changbyeong'
              ? 1.15
              : 1.0
            : 0.52;
          let cDmg = Math.max(10, Math.round(counterForecast.estimatedDamage * cMult));
          let counterCrit = false;

          // 백이 결사창 반격 시 치명타 +15% & SP +8
          if (bestAlly.troopClass === 'baekui_changbyeong') {
            const critChance = Math.min(bestAlly.stats.critCap, bestAlly.stats.critRate + 15);
            if (Math.random() * 100 < critChance) {
              cDmg = Math.round(cDmg * 1.55);
              counterCrit = true;
            }
            bestAlly.sp = Math.min(bestAlly.stats.maxSp, bestAlly.sp + 8);
          }

          enemy.hp = Math.max(0, enemy.hp - cDmg);
          addLog(
            `${bestAlly.name}의 ${isSpearVsCav ? '기병 저지 ' : ''}${counterCrit ? '치명 ' : ''}반격! 적 ${enemy.name}에게 ${cDmg} 피해.`,
            counterCrit ? 'CRIT' : 'DAMAGE'
          );
        }
      }

      setUnits([...workingUnits]);
      if (checkBattleEnd(workingUnits, currentKills, turn)) return;

      const tId = window.setTimeout(() => stepEnemy(index + 1), 350);
      timersRef.current.push(tId);
    };

    const startId = window.setTimeout(() => stepEnemy(0), 340);
    timersRef.current.push(startId);
  };

  // End Ally Turn -> Run Enemy AI Phase
  const handleEndAllyPhase = () => {
    if (phase !== 'ALLY') return;
    runEnemyAiPhase(units, killTracker);
  };

  // Auto-Command Remaining Ready Allies cleanly
  const handleAutoAllyTurn = () => {
    if (phase !== 'ALLY' || autoRunning) return;
    setAutoRunning(true);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setCantoUnitUid(null);
    addLog('자동 지휘 실행: 남은 아군 부대가 최적 표적을 향해 기동·공격합니다.', 'SYNERGY');

    let simUnits = units.map((u) => ({ ...u }));
    let simKills = { ...killTracker };

    const readyAllies = simUnits.filter(
      (u) => u.team === 'ALLY' && u.hp > 0 && !u.hasActed && !u.statuses.some((s) => s.type === 'STUN')
    );

    const stepAlly = (idx: number) => {
      if (idx >= readyAllies.length) {
        setUnits(simUnits);
        setKillTracker(simKills);
        if (!checkBattleEnd(simUnits, simKills, turn)) {
          const endTimer = window.setTimeout(() => runEnemyAiPhase(simUnits, simKills), 350);
          timersRef.current.push(endTimer);
        }
        return;
      }

      const allyStub = readyAllies[idx];
      const ally = simUnits.find((u) => u.uid === allyStub.uid);
      if (!ally || ally.hp <= 0 || ally.hasActed) {
        stepAlly(idx + 1);
        return;
      }

      const enemies = simUnits.filter((u) => u.team === 'ENEMY' && u.hp > 0);
      if (enemies.length === 0) {
        stepAlly(readyAllies.length);
        return;
      }

      setSelectedUid(ally.uid);
      setInspectUid(ally.uid);

      // Pick highest priority enemy
      let bestTarget = enemies[0];
      let bestScore = -9999;
      for (const e of enemies) {
        const d = manhattanDist(ally.x, ally.y, e.x, e.y);
        const tm = getTroopMultiplier(ally.troopClass, e.troopClass).mult;
        const sc = tm * 45 - d * 10 + (1 - e.hp / e.stats.maxHp) * 30;
        if (sc > bestScore) {
          bestScore = sc;
          bestTarget = e;
        }
      }

      // Move closer if needed
      const curEffRange = getEffectiveAttackRange(ally, tiles[ally.y][ally.x]);
      const curDist = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);
      if (curDist > curEffRange && !ally.hasMoved) {
        let bestPos = { x: ally.x, y: ally.y };
        let bestD = curDist;
        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            const md = manhattanDist(ally.x, ally.y, x, y);
            if (md === 0 || md > ally.stats.moveRange) continue;
            if (simUnits.some((u) => u.hp > 0 && u.x === x && u.y === y)) continue;
            const dToEnemy = manhattanDist(x, y, bestTarget.x, bestTarget.y);
            if (dToEnemy >= curEffRange && dToEnemy < bestD) {
              bestD = dToEnemy;
              bestPos = { x, y };
            } else if (dToEnemy === curEffRange && bestD > curEffRange) {
              bestD = dToEnemy;
              bestPos = { x, y };
            }
          }
        }
        if (bestPos.x !== ally.x || bestPos.y !== ally.y) {
          ally.movedDistThisTurn = manhattanDist(ally.x, ally.y, bestPos.x, bestPos.y);
          ally.x = bestPos.x;
          ally.y = bestPos.y;
          ally.hasMoved = true;
          playSfx('move');
        }
      }

      // Check ready offensive skill or basic attack
      const distAfterMove = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);
      const allySkills = [ally.signatureSkillId, ...ally.equippedSkillIds]
        .map((sid) => SKILLS[sid])
        .filter(
          (sk): sk is SkillDef =>
            Boolean(sk) &&
            (sk.type === 'PHYSICAL' || sk.type === 'STRATAGEM') &&
            (ally.cooldowns[sk.id] ?? 0) === 0 &&
            ally.sp >= sk.spCost &&
            distAfterMove <= sk.range
        );

      const newEffRange = getEffectiveAttackRange(ally, tiles[ally.y][ally.x]);

      if (allySkills.length > 0) {
        const chosenSkill = allySkills[0];
        const res = executeSkill(ally, chosenSkill, bestTarget.x, bestTarget.y, simUnits, simKills);
        simUnits = res.nextUnits;
        simKills = res.nextKills;
      } else if (distAfterMove <= newEffRange) {
        const res = executeBasicAttack(ally, bestTarget, simUnits, simKills);
        simUnits = res.nextUnits;
        simKills = res.nextKills;
      } else {
        ally.hasActed = true;
        ally.hasMoved = true;
        ally.isGuarding = true;
        ally.sp = Math.min(ally.stats.maxSp, ally.sp + 20);
        addLog(`${ally.name} 전진 후 방어 대기 (기력 +20).`, 'INFO');
        setUnits([...simUnits]);
      }

      if (checkBattleEnd(simUnits, simKills, turn)) return;

      const tId = window.setTimeout(() => stepAlly(idx + 1), 320);
      timersRef.current.push(tId);
    };

    const startTimer = window.setTimeout(() => stepAlly(0), 220);
    timersRef.current.push(startTimer);
  };

  // Click handler on Grid Cell
  const handleCellClick = (x: number, y: number) => {
    if (phase !== 'ALLY' || autoRunning) return;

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
      setInspectUid(unitHere.uid);
      setSidebarTab('COMMAND');
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      return;
    }

    if (unitHere && unitHere.team === 'ENEMY') {
      if (selectedUnit && !selectedUnit.hasActed) {
        const effRange = getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y][selectedUnit.x]);
        const dist = manhattanDist(selectedUnit.x, selectedUnit.y, unitHere.x, unitHere.y);
        if (dist <= effRange) {
          executeBasicAttack(selectedUnit, unitHere);
          return;
        }
      }
      // Out of range or selectedUnit finished -> inspect enemy details directly!
      playSfx('select');
      setInspectUid(unitHere.uid);
      setSidebarTab('COMMAND');
      return;
    }

    if (!unitHere && selectedUnit && reachableTiles.has(`${x},${y}`)) {
      moveSelectedUnitTo(x, y);
    }
  };

  const inspectedUnitSkills: SkillDef[] = useMemo(() => {
    if (!inspectedUnit) return [];
    const ids = [inspectedUnit.signatureSkillId, ...inspectedUnit.equippedSkillIds];
    return ids.map((id) => SKILLS[id]).filter(Boolean);
  }, [inspectedUnit]);

  const allyUnits = useMemo(() => units.filter((u) => u.team === 'ALLY' && u.hp > 0), [units]);
  const enemyUnits = useMemo(() => units.filter((u) => u.team === 'ENEMY' && u.hp > 0), [units]);

  return (
    <div className="space-y-4">
      {/* Top Battle HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#1C2026] border border-[#2A303B] px-5 py-3.5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="min-w-0">
            <div className="text-xs text-[#9EA4B0] flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{mission.region}</span>
              <span aria-hidden="true">·</span>
              <span>
                진법: <strong className="text-[#4CA97E]">{FORMATIONS[formationId].name}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                기상: <strong className="text-[#D4A853]">{WEATHER_INFO[mission.weather].name}</strong> ({WEATHER_INFO[mission.weather].effectDesc})
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#F3EFE8] truncate">{mission.title}</h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="text-right font-mono-num mr-2">
            <div className="text-xs text-[#9EA4B0]">
              제 {turn}턴 · 아군 {allyUnits.length} / 적 {enemyUnits.length}
            </div>
            <div className={`text-sm font-bold ${phase === 'ALLY' ? 'text-[#4CA97E]' : 'text-[#E05A47]'}`}>
              {autoRunning
                ? '자동 지휘 진행 중...'
                : phase === 'ALLY'
                ? '아군 지휘 차례'
                : phase === 'ENEMY'
                ? '적군 행동 중'
                : '전투 종료'}
            </div>
          </div>

          <button
            disabled={phase !== 'ALLY' || autoRunning}
            onClick={handleAutoAllyTurn}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              phase === 'ALLY' && !autoRunning
                ? 'bg-[#232A36] border border-[#4CA97E]/50 hover:border-[#4CA97E] text-[#4CA97E] cursor-pointer'
                : 'bg-[#252A33] text-[#666F7E] cursor-not-allowed'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            자동 지휘
          </button>

          <button
            disabled={phase !== 'ALLY' || autoRunning}
            onClick={handleEndAllyPhase}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              phase === 'ALLY' && !autoRunning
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

      {/* Main Battlefield Grid + All-in-One Tactical Command Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* 8x5 Tactical Grid Board + Quick Unit Strip */}
        <div className="xl:col-span-7 space-y-3">
          <div className="rounded-xl bg-[#181B20] border border-[#2A303B] p-3.5 relative overflow-x-auto">
            <div
              className="absolute inset-0 opacity-25 bg-cover bg-center pointer-events-none"
              style={{ backgroundImage: `url(${BACKDROP_WAR_MAP})` }}
            />

            <div className="relative z-10 grid grid-cols-8 gap-1.5 min-w-[600px]">
              {Array.from({ length: ROWS }, (_, y) =>
                Array.from({ length: COLS }, (_, x) => {
                  const terrain = tiles[y][x];
                  const tInfo = TERRAIN_INFO[terrain];
                  const unit = units.find((u) => u.hp > 0 && u.x === x && u.y === y);
                  const isSelected = unit && unit.uid === selectedUid;
                  const isInspected = unit && unit.uid === inspectUid && unit.uid !== selectedUid;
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
                  else if (isInspected) borderClass = 'border-[#4F94D4] ring-1 ring-[#4F94D4]';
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
                        backgroundColor: isReachable ? 'rgba(46, 139, 110, 0.25)' : tInfo.tileBg,
                      }}
                      className={`relative min-h-[82px] sm:min-h-[88px] rounded-lg border p-1.5 flex flex-col justify-between text-left transition-transform duration-150 hover:scale-[1.01] cursor-pointer ${borderClass}`}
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
                              promotionTier={unit.promotionTier}
                              size="xs"
                              className={`!w-7 !h-7 ${unit.team === 'ENEMY' ? 'border-[#E05A47]/70' : 'border-[#4CA97E]/70'}`}
                            />
                            <div className="min-w-0 flex-1">
                              <div
                                className={`text-[11px] font-bold truncate ${
                                  unit.team === 'ALLY'
                                    ? 'text-[#F3EFE8]'
                                    : unit.era === 'ANCIENT_LEGEND'
                                    ? 'text-[#F5B041]'
                                    : 'text-[#F5B7B1]'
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
                              <span>
                                {unit.team === 'ALLY'
                                  ? unit.row === 'FRONT'
                                    ? '전'
                                    : '후'
                                  : unit.era === 'ANCIENT_LEGEND'
                                  ? '전설'
                                  : '적'}
                              </span>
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
                            <div className="text-[9px] text-[#4CA97E] font-semibold text-right">재이동</div>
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
            <div className="relative z-10 mt-3 pt-3 border-t border-[#2A303B] min-h-[44px] flex items-center justify-between text-xs">
              {tacticalForecast ? (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#EAE6DF]">
                  <span className="font-bold text-[#D4A853]">
                    전투 예측 · 예상 피해 <span className="font-mono-num">{tacticalForecast.estimatedDamage}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-[#F5B041]">
                    치명타 <strong>{tacticalForecast.estimatedCritRate}%</strong> ({tacticalForecast.critRuleName})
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
                      ? '유리 (+30%↑)'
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
                      ? '상극 우위'
                      : tacticalForecast.elementRelation === 'DISADVANTAGE'
                      ? '상극 열세'
                      : '보통'}
                  </span>
                  {tacticalForecast.momentumPct > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#D4A853] font-semibold">
                        돌격 +{tacticalForecast.momentumPct}%
                      </span>
                    </>
                  )}
                  {tacticalForecast.cavalryIntercepted && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#E05A47] font-semibold">창진 저지</span>
                    </>
                  )}
                  {tacticalForecast.assistAllyNames.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#4CA97E] font-semibold">
                        협공: {tacticalForecast.assistAllyNames[0]}
                      </span>
                    </>
                  )}
                  {tacticalForecast.hasRivalryBonus && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#E05A47] font-semibold">숙적 +15%</span>
                    </>
                  )}
                </div>
              ) : (
                <span className="text-[#8E96A4]">
                  아군 장수를 클릭해 기동·공격하고, 적 장수나 아래 명부를 누르면 상세 능력치와 스킬 설명을 확인할 수 있습니다.
                </span>
              )}
            </div>
          </div>

          {/* Quick Unit Inspector Roster Strip (Allies & Enemies) */}
          <div className="rounded-xl bg-[#181B20] border border-[#2A303B] p-3 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#4CA97E] mr-1">아군({allyUnits.length})</span>
              {allyUnits.map((u) => {
                const isSel = selectedUid === u.uid;
                const isIns = inspectUid === u.uid;
                return (
                  <button
                    key={u.uid}
                    onClick={() => {
                      setSelectedUid(u.uid);
                      setInspectUid(u.uid);
                      setSidebarTab('COMMAND');
                      setActionMode({ kind: 'MOVE_OR_ATTACK' });
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      isSel
                        ? 'bg-[#282216] border-[#D4A853] text-[#F5E6C8]'
                        : isIns
                        ? 'bg-[#1D2532] border-[#4F94D4] text-[#EAE6DF]'
                        : u.hasActed
                        ? 'bg-[#14171C] border-[#232833] text-[#6E7685]'
                        : 'bg-[#1C2026] border-[#2A303B] text-[#EAE6DF] hover:border-[#4CA97E]'
                    }`}
                  >
                    {u.name} ({Math.round((u.hp / u.stats.maxHp) * 100)}%)
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[#232833] pt-2">
              <span className="text-[11px] font-semibold text-[#E05A47] mr-1">적군({enemyUnits.length})</span>
              {enemyUnits.map((u) => {
                const isIns = inspectUid === u.uid;
                return (
                  <button
                    key={u.uid}
                    onClick={() => {
                      setInspectUid(u.uid);
                      setSidebarTab('COMMAND');
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      isIns
                        ? 'bg-[#2C1A1D] border-[#E05A47] text-[#F5B7B1]'
                        : 'bg-[#171A20] border-[#282E39] text-[#C6CBD4] hover:border-[#E05A47]/60'
                    }`}
                  >
                    {u.isBoss ? '★ ' : ''}
                    {u.name}
                    {u.era === 'ANCIENT_LEGEND' ? '(고대)' : ''} ({Math.round((u.hp / u.stats.maxHp) * 100)}%)
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel: All-in-One 4-Tab Tactical Command & Codex Sidebar */}
        <div className="xl:col-span-5 rounded-xl bg-[#1C2026] border border-[#2A303B] overflow-hidden flex flex-col">
          {/* Sidebar Mode Switcher */}
          <div className="grid grid-cols-4 border-b border-[#2A303B] bg-[#14171D]">
            {(
              [
                { id: 'COMMAND', label: '지휘·상세', icon: <Eye className="w-3.5 h-3.5" /> },
                { id: 'FORMATION', label: '진형·시너지', icon: <Compass className="w-3.5 h-3.5" /> },
                { id: 'GUIDE', label: '상성·지형', icon: <BookOpen className="w-3.5 h-3.5" /> },
                { id: 'LOG', label: `전장록(${logs.length})`, icon: <ScrollText className="w-3.5 h-3.5" /> },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setSidebarTab(t.id)}
                className={`py-2.5 px-2 text-xs font-semibold flex items-center justify-center gap-1 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  sidebarTab === t.id
                    ? 'border-[#D4A853] text-[#F5E6C8] bg-[#1C2026]'
                    : 'border-transparent text-[#8E96A4] hover:text-[#EAE6DF]'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 space-y-4 max-h-[760px] overflow-y-auto">
            {/* TAB 1: UNIT INSPECTOR + INLINE DETAILED SKILL & COMMAND CONSOLE */}
            {sidebarTab === 'COMMAND' && inspectedUnit && (
              <div className="space-y-3.5">
                {/* Unit Identity Header */}
                <div className="flex items-start gap-3 pb-3 border-b border-[#2A303B]">
                  <HeroPortrait
                    src={inspectedUnit.portraitUrl}
                    name={inspectedUnit.name}
                    element={inspectedUnit.element}
                    promotionTier={inspectedUnit.promotionTier}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`text-base font-bold truncate ${
                            inspectedUnit.team === 'ALLY' ? 'text-[#F3EFE8]' : 'text-[#F5B7B1]'
                          }`}
                        >
                          {inspectedUnit.name}
                        </span>
                        {inspectedUnit.team === 'ENEMY' && (
                          <span className="text-[11px] font-semibold text-[#E05A47] whitespace-nowrap">
                            · {inspectedUnit.era === 'ANCIENT_LEGEND' ? '고대 전설 적장' : inspectedUnit.isBoss ? '적 주장' : '적 부대'}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono-num text-[#D4A853] shrink-0">
                        Lv.{inspectedUnit.level} · {inspectedUnit.team === 'ALLY' ? (inspectedUnit.row === 'FRONT' ? '전열' : '후열') : '적진'}
                      </span>
                    </div>

                    {inspectedUnit.title && (
                      <div className="text-[11px] text-[#8E96A4]">{inspectedUnit.title}</div>
                    )}

                    <div className="text-xs text-[#9EA4B0] mt-0.5 flex flex-wrap items-center gap-x-1.5">
                      <span className="text-[#EAE6DF] font-medium">
                        {TROOP_CLASSES[inspectedUnit.troopClass].name}
                      </span>
                      {TROOP_CLASSES[inspectedUnit.troopClass].isVariant && inspectedUnit.classVariantLevel && (
                        <span className="text-[#D4A853] font-mono-num">
                          (변종 Lv.{inspectedUnit.classVariantLevel}/10)
                        </span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span style={{ color: ELEMENT_INFO[inspectedUnit.element].color }}>
                        {ELEMENT_INFO[inspectedUnit.element].name}({ELEMENT_INFO[inspectedUnit.element].hanja})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#9EA4B0]">
                        지형: {TERRAIN_INFO[tiles[inspectedUnit.y][inspectedUnit.x]].name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Class Unique Mechanic */}
                <div className="text-[11px] text-[#4CA97E] bg-[#16191E] border border-[#282E39] rounded-lg px-3 py-2 leading-relaxed">
                  <strong className="text-[#EAE6DF]">{TROOP_CLASSES[inspectedUnit.troopClass].name}:</strong>{' '}
                  {TROOP_CLASSES[inspectedUnit.troopClass].uniqueMechanic}
                </div>

                {/* Combat Stats Grid + Crit Rule */}
                <div className="rounded-lg bg-[#15181E] border border-[#252B36] p-3 space-y-2">
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono-num text-[#C6CBD4]">
                    <div>
                      병력 <strong className="text-[#4CA97E]">{inspectedUnit.hp}/{inspectedUnit.stats.maxHp}</strong>
                    </div>
                    <div>
                      기력 <strong className="text-[#4F94D4]">{inspectedUnit.sp}/{inspectedUnit.stats.maxSp}</strong>
                    </div>
                    <div>
                      방어 <strong>{inspectedUnit.stats.def}</strong>
                    </div>
                    <div>
                      공격 <strong className="text-[#EAE6DF]">{inspectedUnit.stats.atk}</strong>
                    </div>
                    <div>
                      책략 <strong className="text-[#8DA2FB]">{inspectedUnit.stats.mag}</strong>
                    </div>
                    <div>
                      속도/이동 <strong>{inspectedUnit.stats.spd}/{inspectedUnit.stats.moveRange}</strong>
                    </div>
                  </div>

                  {(() => {
                    const liveCrit = getUnitLiveCritProfile(inspectedUnit, formationId);
                    const isLubu80 = liveCrit.critRate === 80;
                    return (
                      <div className="pt-2 border-t border-[#232833] text-[11px] flex flex-wrap items-center justify-between gap-1">
                        <span className="text-[#9EA4B0]">실전 치명타 확률</span>
                        <span className={`font-mono-num font-bold ${isLubu80 ? 'text-[#F5B041]' : 'text-[#D4A853]'}`}>
                          {liveCrit.critRate}% / 상한 {liveCrit.critCap}% · {liveCrit.critRuleName}
                        </span>
                      </div>
                    );
                  })()}

                  {inspectedUnit.hasLubuCollectionAoe && (
                    <div className="pt-1.5 border-t border-[#232833] text-[11px] text-[#E05A47] font-semibold">
                      여포 컬렉션 완성 효과 활성: 공격 및 스킬 명중 시 대상 주변 적에게 30~35% 광역 여파 피해!
                    </div>
                  )}
                </div>

                {/* Traits, Equipped Items & Statuses */}
                {(inspectedUnit.traits.length > 0 ||
                  (inspectedUnit.equippedItemNames && inspectedUnit.equippedItemNames.length > 0) ||
                  inspectedUnit.statuses.length > 0) && (
                  <div className="space-y-1.5 text-[11px] text-[#9EA4B0] bg-[#16191E] border border-[#252B36] rounded-lg p-2.5">
                    {inspectedUnit.traits.length > 0 && (
                      <div>
                        <span className="text-[#EAE6DF] font-semibold">특징: </span>
                        {inspectedUnit.traits.map((t) => `${TRAITS[t]?.name}(${TRAITS[t]?.combatEffectLabel})`).join(' · ')}
                      </div>
                    )}
                    {inspectedUnit.equippedItemNames && inspectedUnit.equippedItemNames.length > 0 && (
                      <div>
                        <span className="text-[#D4A853] font-semibold">장비: </span>
                        {inspectedUnit.equippedItemNames.join(' · ')}
                      </div>
                    )}
                    {inspectedUnit.statuses.length > 0 && (
                      <div>
                        <span className="text-[#4F94D4] font-semibold">상태 효과: </span>
                        {inspectedUnit.statuses.map((s) => `${STATUS_LABELS[s.type] ?? s.type}(${s.turns}턴)`).join(' · ')}
                      </div>
                    )}
                  </div>
                )}

                {/* If inspecting an Enemy, show quick return button to active Ally */}
                {inspectedUnit.team === 'ENEMY' && selectedUnit && (
                  <button
                    onClick={() => setInspectUid(selectedUnit.uid)}
                    className="w-full py-2 px-3 rounded-lg bg-[#232833] hover:bg-[#2F3645] text-xs font-semibold text-[#D4A853] transition-colors cursor-pointer"
                  >
                    지휘 중인 아군({selectedUnit.name})으로 돌아가기
                  </button>
                )}

                {/* Action Commands (Ally Only) */}
                {inspectedUnit.team === 'ALLY' && phase === 'ALLY' && (
                  <div className="space-y-2.5 pt-2 border-t border-[#2A303B]">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        disabled={(inspectedUnit.hasActed && cantoUnitUid !== inspectedUnit.uid) || autoRunning}
                        onClick={() => {
                          setSelectedUid(inspectedUnit.uid);
                          setActionMode({ kind: 'MOVE_OR_ATTACK' });
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                          selectedUid === inspectedUnit.uid && actionMode.kind === 'MOVE_OR_ATTACK'
                            ? 'bg-[#C93B3B] text-white'
                            : 'bg-[#252A33] text-[#EAE6DF] hover:bg-[#313845]'
                        } ${
                          inspectedUnit.hasActed && cantoUnitUid !== inspectedUnit.uid
                            ? 'opacity-45 cursor-not-allowed'
                            : 'cursor-pointer'
                        }`}
                      >
                        <Swords className="w-3.5 h-3.5" />
                        {cantoUnitUid === inspectedUnit.uid ? '기병 재이동 (2칸)' : '이동 · 일반공격'}
                      </button>

                      <button
                        disabled={inspectedUnit.hasActed || autoRunning}
                        onClick={() => executeGuard(inspectedUnit)}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold bg-[#252A33] hover:bg-[#313845] text-[#EAE6DF] transition-colors ${
                          inspectedUnit.hasActed ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
                        }`}
                      >
                        <Shield className="w-3.5 h-3.5" />
                        방어 대기 (+SP)
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Full Skill Descriptions & Lv.1~5 Scaling (Always visible for both Ally & Enemy!) */}
                <div className="space-y-2 pt-2 border-t border-[#2A303B]">
                  <div className="text-[11px] font-semibold text-[#9EA4B0]">
                    전술 · 필살 스킬 (클릭해 시전 / 상세 확장)
                  </div>
                  {inspectedUnitSkills.map((sk) => {
                    const cd = inspectedUnit.cooldowns[sk.id] ?? 0;
                    const lv = inspectedUnit.skillLevels[sk.id] ?? 1;
                    const canCast =
                      inspectedUnit.team === 'ALLY' &&
                      phase === 'ALLY' &&
                      !autoRunning &&
                      !inspectedUnit.hasActed &&
                      cd === 0 &&
                      inspectedUnit.sp >= sk.spCost;
                    const active =
                      selectedUid === inspectedUnit.uid &&
                      actionMode.kind === 'SKILL' &&
                      actionMode.skill.id === sk.id;
                    const isExpanded = expandedSkillId === sk.id;
                    const scalingRows = getSkillScalingTable(sk);

                    return (
                      <div
                        key={sk.id}
                        className={`rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#2C2418] border-[#D4A853]'
                            : canCast
                            ? 'bg-[#16191E] border-[#2C333F]'
                            : 'bg-[#14171C] border-[#222730]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 px-3 py-2">
                          <button
                            disabled={!canCast}
                            onClick={() => {
                              setSelectedUid(inspectedUnit.uid);
                              setActionMode(active ? { kind: 'MOVE_OR_ATTACK' } : { kind: 'SKILL', skill: sk });
                            }}
                            className={`flex-1 flex items-center justify-between text-left text-xs ${
                              canCast ? 'cursor-pointer text-[#EAE6DF]' : 'cursor-not-allowed text-[#7D8594]'
                            }`}
                          >
                            <span className="font-semibold flex items-center gap-1.5">
                              <Zap className="w-3.5 h-3.5 shrink-0" style={{ color: ELEMENT_INFO[sk.element].color }} />
                              <span>{sk.name}</span>
                              <span className="text-[10px] font-mono-num text-[#D4A853]">Lv.{lv}</span>
                            </span>
                            <span className="font-mono-num text-[11px]">
                              {cd > 0 ? `쿨 ${cd}턴` : `SP ${sk.spCost} · 사거리 ${sk.range}${sk.aoeRadius > 0 ? ' · 광역' : ''}`}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setExpandedSkillId(isExpanded ? null : sk.id)}
                            className="p-1 rounded text-[#9EA4B0] hover:text-[#D4A853] cursor-pointer"
                            title="스킬 상세·성장표 펼치기"
                          >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        <div className="px-3 pb-2 text-[11px] text-[#9EA4B0] leading-relaxed">
                          {sk.description}
                          <div className="text-[10px] text-[#4CA97E] mt-0.5">{sk.scalingDetail}</div>
                        </div>

                        {isExpanded && (
                          <div className="px-3 pb-2.5 pt-1.5 border-t border-[#232833] space-y-1">
                            <div className="text-[10px] font-semibold text-[#D4A853]">레벨별 성장 수치</div>
                            {scalingRows.map((r) => (
                              <div
                                key={r.level}
                                className={`flex items-center justify-between text-[10px] font-mono-num ${
                                  r.level === lv ? 'text-[#F5E6C8] font-bold' : 'text-[#8E96A4]'
                                }`}
                              >
                                <span>Lv.{r.level}</span>
                                <span>{r.summary}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Combo Bond Skills */}
                {inspectedUnit.team === 'ALLY' &&
                  selectedUid === inspectedUnit.uid &&
                  availableCombosForSelected.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-[#2A303B]">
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
                            className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer space-y-0.5 ${
                              active
                                ? 'bg-[#362816] border-[#D4A853] text-[#F5E6C8]'
                                : 'bg-[#1D1B16] border-[#D4A853]/50 hover:border-[#D4A853] text-[#F3EFE8]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[#D4A853]">
                                {combo.name} ({partner.name})
                              </span>
                              <span className="font-mono-num text-[11px]">SP {combo.spCost}</span>
                            </div>
                            <div className="text-[11px] text-[#AEB5C0]">{combo.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  )}
              </div>
            )}

            {/* TAB 2: FORMATION DETAILS & SQUAD/COLLECTION SYNERGY */}
            {sidebarTab === 'FORMATION' && (
              <div className="space-y-4">
                <div className="rounded-lg bg-[#16191E] border border-[#D4A853]/45 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F3EFE8]">
                      적용 진형: {FORMATIONS[formationId].name}
                    </h3>
                    <span className="text-[11px] text-[#4CA97E]">{FORMATIONS[formationId].subtitle}</span>
                  </div>
                  <p className="text-xs text-[#C6CBD4] leading-relaxed">
                    {FORMATIONS[formationId].detailedDescription}
                  </p>
                  <div className="text-[11px] font-mono-num text-[#D4A853] space-y-0.5 pt-1 border-t border-[#232833]">
                    <div>{FORMATIONS[formationId].frontBonusLabel}</div>
                    <div>{FORMATIONS[formationId].backBonusLabel}</div>
                    <div className="text-[#4CA97E] pt-0.5">{FORMATIONS[formationId].critRuleNote}</div>
                  </div>
                </div>

                {/* Squad Synergies */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-[#EAE6DF]">출정 부대 시너지 ({squadSynergies.length}개 활성)</h4>
                  {squadSynergies.length > 0 ? (
                    squadSynergies.map((syn) => (
                      <div key={syn.id} className="rounded-lg bg-[#16191E] border border-[#2B333F] p-2.5">
                        <div className="text-xs font-bold text-[#4CA97E]">{syn.name}</div>
                        <div className="text-[11px] text-[#AEB5C0] mt-0.5">{syn.desc}</div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-[#8E96A4]">현재 편성된 장수 간 특수 부대 시너지가 없습니다.</div>
                  )}
                </div>

                {/* Active Collection Buffs */}
                <div className="rounded-lg bg-[#16191E] border border-[#282E39] p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#EAE6DF]">달성 컬렉션 전집 효과</span>
                    <span className="font-mono-num text-[#D4A853]">
                      {colEval.completedCount} / {colEval.totalCount}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono-num text-[#4CA97E]">
                    공 +{colEval.bonuses.atkPct}% · 책 +{colEval.bonuses.magPct}% · 방 +{colEval.bonuses.defPct}% · 병력 +{colEval.bonuses.hpPct}% · 치명 +{colEval.bonuses.critBonus}% · 개전 SP +{colEval.bonuses.startSp}
                  </div>
                  <div className="text-[11px] text-[#9EA4B0]">
                    여포 모든 컬렉션 광역딜: {colEval.hasLubuMasterAoe ? '해금 완료 (전장 적용 중)' : '미해금 (도감 컬렉션 탭 참조)'}
                  </div>
                </div>

                {/* All 4 Formations Quick Reference */}
                <div className="space-y-2 pt-2 border-t border-[#252B36]">
                  <h4 className="text-xs font-bold text-[#9EA4B0]">전체 진형 4종 개요</h4>
                  {Object.values(FORMATIONS).map((f) => (
                    <div
                      key={f.id}
                      className={`rounded-lg border p-2.5 text-[11px] ${
                        f.id === formationId ? 'bg-[#1D221E] border-[#4CA97E]/50' : 'bg-[#15181D] border-[#252B36]'
                      }`}
                    >
                      <div className="font-bold text-[#F3EFE8]">{f.name} — {f.subtitle}</div>
                      <div className="text-[#9EA4B0] mt-0.5">{f.frontBonusLabel} / {f.backBonusLabel}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: INLINE TACTICAL GUIDE (CRIT CAPS, TROOPS, ELEMENTS, TERRAIN) */}
            {sidebarTab === 'GUIDE' && (
              <div className="space-y-4 text-xs">
                <div className="rounded-lg bg-[#16191E] border border-[#D4A853]/40 p-3 space-y-1.5">
                  <div className="font-bold text-[#D4A853]">치명타 상한 40% & 특수 돌파 규칙</div>
                  <p className="text-[11px] text-[#AEB5C0] leading-relaxed">
                    모든 장수의 기본 치명타 상한은 40%이며 아이템·병종·언월진으로 확률을 높일 수 있습니다. 특정 조건 달성 시 아래 예외 규칙이 발동합니다:
                  </p>
                  <ul className="text-[11px] text-[#C6CBD4] space-y-1 list-disc pl-4">
                    <li><strong className="text-[#F5B041]">천하무쌍·월아천충 (80% 고정)</strong>: 여포 + 극살극(변종 Lv.8 이상) + 언월진</li>
                    <li><strong className="text-[#D4A853]">극살의 예기 (상한 65%)</strong>: 극살극 변종 Lv.8 이상 보유</li>
                    <li><strong className="text-[#E05A47]">사생결단·배수진 (상한 60%)</strong>: 불굴의 투지(HP 50% 이하)</li>
                    <li><strong className="text-[#4CA97E]">파죽지세·월영쇄 (상한 55%)</strong>: 언월진 + S★ 이상 또는 변종 Lv.5 이상</li>
                  </ul>
                </div>

                <div className="rounded-lg bg-[#16191E] border border-[#282E39] p-3 space-y-1.5">
                  <div className="font-bold text-[#EAE6DF]">병종 상성 및 병과 기믹</div>
                  <div className="text-[11px] text-[#AEB5C0] space-y-1">
                    <div>· 창병계 → 기병계 제압 (+30%~+38%), 인접 아군 피해 25~35% 엄호</div>
                    <div>· 기병계 → 궁병·책사 유린 (+30%~+38%), 이동 돌격 가속 & 격파 후 재이동</div>
                    <div>· 궁병계 → 창병·무장 제압 (+28%~+38%), 숲·성루 사거리 +1 & 지원 사격</div>
                    <div>· 책사계 → 무장계 제압, 매 턴 주변 2칸 아군 SP +8~+14 공급</div>
                    <div>· 무장계 → 근접 타격 시 인접 적군에게 25~42% 연환 광역 참격</div>
                  </div>
                </div>

                <div className="rounded-lg bg-[#16191E] border border-[#282E39] p-3 space-y-1.5">
                  <div className="font-bold text-[#EAE6DF]">오행 상극 순환 (+30% / -20%)</div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {(['FIRE', 'METAL', 'WOOD', 'EARTH', 'WATER'] as ElementType[]).map((el, i) => (
                      <React.Fragment key={el}>
                        <span className="font-bold" style={{ color: ELEMENT_INFO[el].color }}>
                          {ELEMENT_INFO[el].name}({ELEMENT_INFO[el].hanja})
                        </span>
                        {i < 4 && <span className="text-[#6E7685]">→</span>}
                      </React.Fragment>
                    ))}
                    <span className="text-[#6E7685]">→ 화(火)</span>
                  </div>
                </div>

                <div className="rounded-lg bg-[#16191E] border border-[#282E39] p-3 space-y-1.5">
                  <div className="font-bold text-[#EAE6DF]">전장 지형 5종 효과</div>
                  {Object.entries(TERRAIN_INFO).map(([key, info]) => (
                    <div key={key} className="text-[11px] text-[#AEB5C0]">
                      <strong className="text-[#EAE6DF]">{info.name}:</strong> {info.desc}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: COMBAT CHRONICLE LOG */}
            {sidebarTab === 'LOG' && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#EAE6DF]">전장 교전 상세 기록</h3>
                <div className="space-y-1.5">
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
            )}

            {/* Compact live chronicle strip under COMMAND tab so recent 4 actions stay visible */}
            {sidebarTab === 'COMMAND' && (
              <div className="border-t border-[#262C37] pt-3 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#9EA4B0]">최근 교전 요약</span>
                  <button
                    onClick={() => setSidebarTab('LOG')}
                    className="text-[#D4A853] hover:underline cursor-pointer"
                  >
                    전체 보기
                  </button>
                </div>
                {logs.slice(0, 4).map((log) => (
                  <div key={log.id} className="text-[11px] text-[#AEB5C0] truncate">
                    <span className="font-mono-num text-[#6E7685] mr-1">T{log.turn}</span>
                    {log.text}
                  </div>
                ))}
              </div>
            )}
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
                <div>
                  은화 +{summary.goldEarned} · 위명 +{summary.fameEarned} · 제련석 +{summary.stonesEarned}
                  {summary.ticketsEarned > 0 && ` · 등용패 +${summary.ticketsEarned}`}
                </div>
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
