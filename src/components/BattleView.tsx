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
  ScrollText,
  Bot,
  Undo2,
  Gauge,
  SunMedium,
  HeartPulse,
  ShieldPlus,
  Mountain,
  ChevronDown,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  COMBO_SKILLS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MILITARY_BOOKS,
  SKILLS,
  SPECIAL_TROOPS,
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
  getFormationMatchup,
  getFormationRowBonus,
  getHeroActiveTroopClass,
  getHeroMilitaryBookTotals,
  getHeroTroopVariantLevel,
  getPromotionLabel,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeColor,
  getSkillPowerMultiplier,
  getSquadSynergySummary,
  getSupportingArchers,
  getTroopMultiplier,
  getUnitLiveCritProfile,
  manhattanDist,
  previewAttackDamage,
} from '../utils/combatMath';
import { playSfx } from '../utils/sound';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

interface BattleViewProps {
  mission: MissionDef;
  formationId: FormationId;
  formationLevel?: number;
  formationLevels?: Record<FormationId, number>;
  formationSlots: FormationSlot[];
  deployedIds: string[];
  roster: Record<string, HeroInstance>;
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  bonds: Record<string, BondState>;
  onFinishBattle: (result: BattleResultSummary, advanceDayNow?: boolean) => void;
  onRetreat: () => void;
}

const COLS = 8;
const ROWS = 5;
const LANE_Y = [0, 1, 3, 4];

type ActionMode =
  | { kind: 'MOVE_OR_ATTACK' }
  | { kind: 'SKILL'; skill: SkillDef }
  | { kind: 'COMBO'; combo: ComboSkillDef; partner: BattleUnit };

type SidebarTab = 'COMMAND' | 'TACTICS' | 'LOG';

interface FloatingPopup {
  id: string;
  x: number;
  y: number;
  text: string;
  tone: 'DAMAGE' | 'CRIT' | 'HEAL' | 'INFO';
}

interface UndoMoveSnapshot {
  uid: string;
  x: number;
  y: number;
  movedDistThisTurn: number;
}

const TERRAIN_ICONS: Record<TerrainType, React.ReactNode> = {
  PLAIN: null,
  FOREST: <Trees className="w-3 h-3 text-[#4CA97E]/75" />,
  MOUNTAIN: <Mountain className="w-3 h-3 text-[#C6A278]/85" />,
  RIVER: <Droplets className="w-3 h-3 text-[#4F94D4]/75" />,
  FORTRESS: <Castle className="w-3 h-3 text-[#D4A853]/80" />,
  SCORCHED: <Flame className="w-3 h-3 text-[#E05A47]/85" />,
};

const STATUS_SHORT: Record<string, string> = {
  BURN: '화상',
  CONFUSION: '혼란',
  ROUT: '궤주',
  STUN: '기절',
  SLOW: '둔화',
  ATK_UP: '공↑',
  DEF_UP: '방↑',
  SHIELD: '보호막',
};

const SKILL_TYPE_SHORT: Record<SkillDef['type'], string> = {
  PHYSICAL: '물리',
  STRATAGEM: '책략',
  HEAL: '치유',
  SUPPORT: '지원',
};

const SkillTypeIcon: React.FC<{ type: SkillDef['type']; color: string }> = ({ type, color }) => {
  if (type === 'PHYSICAL') return <Swords className="w-3 h-3 shrink-0" style={{ color }} />;
  if (type === 'STRATAGEM') return <Flame className="w-3 h-3 shrink-0" style={{ color }} />;
  if (type === 'HEAL') return <HeartPulse className="w-3 h-3 shrink-0" style={{ color }} />;
  return <ShieldPlus className="w-3 h-3 shrink-0" style={{ color }} />;
};

export const BattleView: React.FC<BattleViewProps> = ({
  mission,
  formationId,
  formationLevel = 1,
  formationLevels,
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
  const [unitSwitchedTurn, setUnitSwitchedTurn] = useState<Record<string, number>>({});
  const enemyFormationId: FormationId = mission.enemyFormationId ?? 'SQUARE';
  const getDocLv = (fid: FormationId) => formationLevels?.[fid] ?? formationLevel;

  const activeHeroIds = useMemo(() => {
    if (formationSlots.length > 0) return formationSlots.map((s) => s.heroId);
    return deployedIds.slice(0, 8);
  }, [formationSlots, deployedIds]);

  const squadSynergies = useMemo(() => getSquadSynergySummary(activeHeroIds), [activeHeroIds]);
  const squadSynergyTotals = useMemo(
    () => ({
      atkPct: squadSynergies.reduce((acc, s) => acc + s.atkPct, 0),
      magPct: squadSynergies.reduce((acc, s) => acc + s.magPct, 0),
      defPct: squadSynergies.reduce((acc, s) => acc + s.defPct, 0),
      hpPct: squadSynergies.reduce((acc, s) => acc + s.hpPct, 0),
      startSp: squadSynergies.reduce((acc, s) => acc + s.startSp, 0),
      crit: squadSynergies.reduce((acc, s) => acc + s.critBonus, 0),
    }),
    [squadSynergies]
  );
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

    const {
      atkPct: synAtkPct,
      magPct: synMagPct,
      defPct: synDefPct,
      hpPct: synHpPct,
      startSp: synStartSp,
      crit: synCrit,
    } = squadSynergyTotals;

    const hasAuraTeam = slotsToSpawn.some((s) =>
      roster[s.heroId]?.activeTraits.includes('benevolent_aura')
    );

    const allies: BattleUnit[] = slotsToSpawn
      .filter((s) => Boolean(roster[s.heroId]))
      .map((slot) => {
        const hero = roster[slot.heroId];
        const tpl = HERO_TEMPLATES[slot.heroId];
        const activeTroopClass = getHeroActiveTroopClass(hero, inventory);
        const variantLv = getHeroTroopVariantLevel(hero, inventory, activeTroopClass);
        const unitFormId: FormationId = hero.formationId ?? formationId;
        const unitDocLv = getDocLv(unitFormId);

        const { derived } = calculateHeroCoreAndDerived(hero, inventory, buildings, {
          formationId: unitFormId,
          formationLevel: unitDocLv,
          row: slot.row,
          collectionBonuses: colEval.bonuses,
          squadCritBonus: synCrit,
          squadAtkPct: synAtkPct,
          squadMagPct: synMagPct,
          squadDefPct: synDefPct,
          squadHpPct: synHpPct,
          roster,
          bonds,
          deployedIds: activeHeroIds,
        });

        const startSp = Math.min(
          derived.maxSp,
          50 + (hasAuraTeam ? 15 : 0) + synStartSp + colEval.bonuses.startSp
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

        const awakenedSkillId = hero.legendAwakened ? tpl.awakenedSkillId : undefined;
        const heroSkillLevels = { ...hero.skillLevels };
        if (hero.legendAwakened && awakenedSkillId) {
          heroSkillLevels[awakenedSkillId] = 5;
        }

        return {
          uid: `ally_${slot.heroId}`,
          heroId: slot.heroId,
          name: tpl.name,
          title: tpl.title,
          portraitUrl: tpl.portraitUrl,
          team: 'ALLY',
          row: slot.row,
          formationId: hero.formationId ?? formationId,
          level: hero.level,
          promotionTier: hero.promotionTier ?? 0,
          legendAwakened: Boolean(hero.legendAwakened),
          classVariantLevel: variantLv,
          specialTroopId: hero.equippedSpecialTroopId,
          specialTroopLevel: hero.equippedSpecialTroopId
            ? hero.specialTroopLevels?.[hero.equippedSpecialTroopId] ?? 1
            : undefined,
          equippedBookIds: hero.equippedBookIds ?? [],
          bookLevels: hero.bookLevels ?? {},
          hasLubuCollectionAoe: slot.heroId === 'lubu' && colEval.hasLubuMasterAoe,
          equippedItemNames,
          troopClass: activeTroopClass,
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
          awakenedSkillId,
          skillLevels: heroSkillLevels,
        };
      });

    const fallbackEnemy = Object.values(ENEMY_TEMPLATES)[0];
    const enemies: BattleUnit[] = mission.enemies.map((e, idx) => {
      const tpl = ENEMY_TEMPLATES[e.enemyTemplateId] ?? fallbackEnemy;
      const derived = calculateEnemyDerived(tpl.id, e.troopClass, e.level, e.isBoss);
      const eqSkills = e.equippedSkillIds ?? tpl.equippedSkillIds ?? [];
      const skLv = e.skillGradeLevel ?? (e.isBoss ? 3 : 2);
      const allEnemySkills = [tpl.signatureSkillId, ...eqSkills];
      const skillLevels: Record<string, number> = {};
      for (const sid of allEnemySkills) {
        if (sid) skillLevels[sid] = skLv;
      }

      return {
        uid: `enemy_${idx}_${tpl.id}`,
        heroId: tpl.id,
        name: e.name,
        title: e.title ?? tpl.title,
        era: e.era ?? tpl.era,
        portraitUrl: tpl.portraitUrl,
        team: 'ENEMY',
        row: e.x <= 6 ? 'FRONT' : 'BACK',
        formationId: enemyFormationId,
        isBoss: e.isBoss,
        level: e.level,
        specialTroopId: e.specialTroopId,
        specialTroopLevel: e.specialTroopId ? (e.isBoss ? 3 : 2) : undefined,
        troopClass: e.troopClass,
        element: e.element,
        traits: e.isBoss ? [...tpl.innateTraits] : tpl.innateTraits.slice(0, 1),
        stats: derived,
        hp: derived.maxHp,
        sp: e.isBoss ? 65 : 55,
        x: e.x,
        y: e.y,
        movedDistThisTurn: 0,
        hasMoved: false,
        hasActed: false,
        isGuarding: false,
        cooldowns: {},
        statuses: [],
        equippedSkillIds: eqSkills,
        signatureSkillId: tpl.signatureSkillId,
        skillLevels,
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
  const [battleSpeed, setBattleSpeed] = useState<1 | 2>(1);
  const [continuousAuto, setContinuousAuto] = useState(false);
  const [autoRunning, setAutoRunning] = useState(false);
  const [showFormationPopover, setShowFormationPopover] = useState(false);

  const [actionMode, setActionMode] = useState<ActionMode>({ kind: 'MOVE_OR_ATTACK' });
  const [cantoUnitUid, setCantoUnitUid] = useState<string | null>(null);
  const [undoMove, setUndoMove] = useState<UndoMoveSnapshot | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);
  const [hoveredTargetUid, setHoveredTargetUid] = useState<string | null>(null);
  const [battleCry, setBattleCry] = useState<string | null>(null);
  const [floatingPopups, setFloatingPopups] = useState<FloatingPopup[]>([]);
  const [flashingUids, setFlashingUids] = useState<Record<string, boolean>>({});
  const [killTracker, setKillTracker] = useState<Record<string, number>>({});
  const [summary, setSummary] = useState<BattleResultSummary | null>(null);

  const [logs, setLogs] = useState<CombatLogEntry[]>(() => {
    const deployedFormSet = Array.from(
      new Set(activeHeroIds.map((hid) => roster[hid]?.formationId ?? formationId))
    );
    const formSummary =
      deployedFormSet.length === 1
        ? `${FORMATIONS[deployedFormSet[0]].name} Lv.${getDocLv(deployedFormSet[0])}`
        : `개별 진형(${deployedFormSet.length}종)`;
    return [
      {
        id: 'init',
        turn: 1,
        text: `${mission.title} 개전! 아군 진법 ${formSummary} · ${WEATHER_INFO[mission.weather].name}.`,
        tone: 'INFO',
      },
    ];
  });

  const timersRef = useRef<number[]>([]);
  const continuousAutoRef = useRef(continuousAuto);
  continuousAutoRef.current = continuousAuto;
  const battleSpeedRef = useRef(battleSpeed);
  battleSpeedRef.current = battleSpeed;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const addLog = (text: string, tone: CombatLogEntry['tone'] = 'INFO', t = turn) => {
    setLogs((prev) => [{ id: `${Date.now()}_${Math.random()}`, turn: t, text, tone }, ...prev.slice(0, 60)]);
  };

  const spawnPopup = (x: number, y: number, text: string, tone: FloatingPopup['tone']) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setFloatingPopups((prev) => [...prev.slice(-14), { id, x, y, text, tone }]);
    const tId = window.setTimeout(() => {
      setFloatingPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1050);
    timersRef.current.push(tId);
  };

  const triggerHitFlash = (uid: string) => {
    setFlashingUids((prev) => ({ ...prev, [uid]: true }));
    const tId = window.setTimeout(() => {
      setFlashingUids((prev) => {
        const next = { ...prev };
        delete next[uid];
        return next;
      });
    }, 280);
    timersRef.current.push(tId);
  };

  const showCry = (text: string) => {
    setBattleCry(text);
    const id = window.setTimeout(() => setBattleCry(null), 2200);
    timersRef.current.push(id);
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

  // Reachable tiles via BFS
  const reachableTiles = useMemo(() => {
    const set = new Set<string>();
    if (!selectedUnit || selectedUnit.team !== 'ALLY' || phase !== 'ALLY') return set;
    if (selectedUnit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) return set;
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
          !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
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

  // Auto-advance focus to next ready ally after acting
  const advanceFocusToNextReadyAlly = (nextUnits: BattleUnit[], justActedUid: string) => {
    if (continuousAutoRef.current) return;
    const nextReady = nextUnits.find(
      (u) =>
        u.team === 'ALLY' &&
        u.hp > 0 &&
        u.uid !== justActedUid &&
        !u.hasActed &&
        !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
    );
    if (nextReady) {
      const tId = window.setTimeout(() => {
        setSelectedUid(nextReady.uid);
        setInspectUid(nextReady.uid);
      }, 220);
      timersRef.current.push(tId);
    }
  };

  // Check Victory or Defeat
  const checkBattleEnd = (nextUnits: BattleUnit[], nextKills: Record<string, number>, currentTurn: number) => {
    if (phase === 'ENDED') return false;
    const alliesAlive = nextUnits.some((u) => u.team === 'ALLY' && u.hp > 0);
    const enemiesAlive = nextUnits.some((u) => u.team === 'ENEMY' && u.hp > 0);

    if (!enemiesAlive || !alliesAlive) {
      const victory = !enemiesAlive;
      setPhase('ENDED');
      setAutoRunning(false);
      setContinuousAuto(false);
      setCantoUnitUid(null);
      setUndoMove(null);
      playSfx(victory ? 'victory' : 'defeat');

      const baseGold = victory ? mission.rewardsPreview.gold : Math.round(mission.rewardsPreview.gold * 0.25);
      const baseFame = victory ? mission.rewardsPreview.fame : 5;
      const baseStones = victory ? mission.rewardsPreview.stones : 0;
      const baseWood = victory ? mission.rewardsPreview.wood : Math.round(mission.rewardsPreview.wood * 0.25);
      const baseIron = victory ? mission.rewardsPreview.iron : Math.round(mission.rewardsPreview.iron * 0.25);
      const baseStoneMat = victory ? mission.rewardsPreview.stoneMat : Math.round(mission.rewardsPreview.stoneMat * 0.25);
      const baseExp = victory ? mission.rewardsPreview.exp : Math.round(mission.rewardsPreview.exp * 0.35);
      const ticketsEarned = victory ? (mission.difficulty >= 3 ? 2 : 1) : 0;
      const sealsEarned = victory ? mission.difficulty + 1 : 1;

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
        sealsEarned,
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

    const atkForm: FormationId = selectedUnit.formationId ?? formationId;
    const defForm: FormationId =
      target.team === 'ENEMY' ? enemyFormationId : target.formationId ?? formationId;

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
        attackerTerrain: tiles[selectedUnit.y][selectedUnit.x],
        formationId: atkForm,
        attackerFormationId: atkForm,
        defenderFormationId: defForm,
        formationLevel: getDocLv(atkForm),
        formationLevels,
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
        attackerTerrain: tiles[selectedUnit.y][selectedUnit.x],
        skill: actionMode.skill,
        formationId: atkForm,
        attackerFormationId: atkForm,
        defenderFormationId: defForm,
        formationLevel: getDocLv(atkForm),
        formationLevels,
      });
    }
    return null;
  }, [
    selectedUnit,
    hoveredTargetUid,
    units,
    actionMode,
    bonds,
    mission.weather,
    tiles,
    formationId,
    enemyFormationId,
    formationLevel,
    formationLevels,
  ]);

  // Handle Ally Move (normal or Canto)
  const moveSelectedUnitTo = (tx: number, ty: number) => {
    if (!selectedUnit || !reachableTiles.has(`${tx},${ty}`)) return;
    playSfx('move');
    const distMoved = manhattanDist(selectedUnit.x, selectedUnit.y, tx, ty);
    const wasCanto = cantoUnitUid === selectedUnit.uid;

    if (!wasCanto) {
      setUndoMove({
        uid: selectedUnit.uid,
        x: selectedUnit.x,
        y: selectedUnit.y,
        movedDistThisTurn: selectedUnit.movedDistThisTurn,
      });
    } else {
      setUndoMove(null);
    }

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
      addLog(`${selectedUnit.name} 기병 재이동 완료.`, 'INFO');
    }
  };

  const handleUndoMove = () => {
    if (phase !== 'ALLY' || autoRunning || !undoMove) return;
    const unit = units.find((u) => u.uid === undoMove.uid && u.hp > 0);
    if (!unit || unit.hasActed) {
      setUndoMove(null);
      return;
    }
    playSfx('select');
    setUnits((prev) =>
      prev.map((u) =>
        u.uid === undoMove.uid
          ? {
              ...u,
              x: undoMove.x,
              y: undoMove.y,
              hasMoved: false,
              movedDistThisTurn: undoMove.movedDistThisTurn,
            }
          : u
      )
    );
    setSelectedUid(undoMove.uid);
    setInspectUid(undoMove.uid);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setUndoMove(null);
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
    triggerHitFlash(targetRef.uid);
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
        triggerHitFlash(spear.uid);
        spawnPopup(targetRef.x, targetRef.y, `-${net}`, 'DAMAGE');
        spawnPopup(spear.x, spear.y, `엄호 -${absorbed}`, 'INFO');
        addLog(`${logPrefix} ${net} 피해! ([창진 엄호] ${spear.name}이(가) ${absorbed} 대신 부담)`, tone);
        return;
      }
    }
    targetRef.hp = Math.max(0, targetRef.hp - rawDamage);
    spawnPopup(targetRef.x, targetRef.y, `-${rawDamage}`, 'DAMAGE');
    addLog(`${logPrefix} ${rawDamage} 피해.`, tone);
  };

  // Handle Ally Basic Attack
  const executeBasicAttack = (
    attacker: BattleUnit,
    defender: BattleUnit,
    snapshotUnits: BattleUnit[] = units,
    snapshotKills: Record<string, number> = killTracker
  ) => {
    setUndoMove(null);
    const targetTerrain = tiles[defender.y][defender.x];
    const attackerTerrain = tiles[attacker.y][attacker.x];
    const attFormation: FormationId = attacker.team === 'ALLY' ? (attacker.formationId ?? formationId) : enemyFormationId;
    const defFormation: FormationId = defender.team === 'ALLY' ? (defender.formationId ?? formationId) : enemyFormationId;
    const preview = previewAttackDamage({
      attacker,
      defender,
      allUnits: snapshotUnits,
      bonds,
      weather: mission.weather,
      targetTerrain,
      attackerTerrain,
      formationId: attFormation,
      attackerFormationId: attFormation,
      defenderFormationId: defFormation,
      formationLevel: getDocLv(attFormation),
      formationLevels,
    });

    const evadeChance =
      defender.stats.evadeRate +
      TERRAIN_INFO[targetTerrain].evadeBonus +
      (mission.weather === 'FOG' ? 10 : 0) +
      (defender.traits.includes('phantom_step') && targetTerrain === 'FOREST' ? 15 : 0);

    const hitRoll = Math.random() * 100;
    let dmg = preview.estimatedDamage;
    let isCrit = false;

    const liveCrit = getUnitLiveCritProfile(attacker, attacker.team === 'ALLY' ? attFormation : undefined);

    if (hitRoll < Math.max(0, Math.min(45, evadeChance - 12))) {
      dmg = Math.round(dmg * 0.45);
      addLog(`${attacker.name}의 공격을 ${defender.name}이(가) 회피 자세로 흘렸습니다 (${dmg})`, 'WARN');
    } else {
      const critRoll = Math.random() * 100;
      if (critRoll < preview.estimatedCritRate) {
        isCrit = true;
        dmg = Math.round(dmg * 1.55);
      }
    }

    playSfx(isCrit ? 'crit' : 'hit');
    triggerHitFlash(defender.uid);
    spawnPopup(defender.x, defender.y, isCrit ? `치명 -${dmg}!` : `-${dmg}`, isCrit ? 'CRIT' : 'DAMAGE');

    const nextUnits = snapshotUnits.map((u) => ({ ...u }));
    const attRef = nextUnits.find((u) => u.uid === attacker.uid)!;
    const defRef = nextUnits.find((u) => u.uid === defender.uid)!;
    const nextKills = { ...snapshotKills };

    defRef.hp = Math.max(0, defRef.hp - dmg);
    attRef.hasActed = true;
    attRef.hasMoved = true;
    attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 12);

    // Special Troop: 청주병 (15% HP Lifesteal on hit)
    if (attRef.specialTroopId === 'sp_qingzhou' && dmg > 0 && attRef.hp < attRef.stats.maxHp) {
      const drain = Math.max(5, Math.round(dmg * 0.15));
      attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + drain);
      spawnPopup(attRef.x, attRef.y, `청주병 +${drain}`, 'HEAL');
    }

    if (preview.hasRivalryBonus) {
      showCry(`${attRef.name}: "숙적 ${defRef.name}, 여기서 결판을 내자!"`);
    }

    const momLabel = preview.momentumPct > 0 ? ` [돌격 +${preview.momentumPct}%]` : preview.cavalryIntercepted ? ' [창진 저지]' : '';
    const critTag = isCrit
      ? liveCrit.critRate === 80
        ? '치명타[월아천충 80%] '
        : '치명타 '
      : '';
    addLog(`${attRef.name} → ${defRef.name} ${critTag}${dmg} 피해${momLabel}`, isCrit ? 'CRIT' : 'DAMAGE');

    if (attRef.traits.includes('fire_master') && attRef.element === 'FIRE' && defRef.hp > 0) {
      defRef.statuses = [...defRef.statuses.filter((s) => s.type !== 'BURN'), { type: 'BURN', turns: 2 }];
      spawnPopup(defRef.x, defRef.y, '화상!', 'INFO');
    }

    // 1. Guardian Cleave Mechanic
    const atkFamily = TROOP_CLASSES[attRef.troopClass].family;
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
        const splashDmg = Math.max(10, Math.round(dmg * cleaveRatio));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - splashDmg);
        triggerHitFlash(adjEnemy.uid);
        spawnPopup(adjEnemy.x, adjEnemy.y, `-${splashDmg}`, 'DAMAGE');
        addLog(`[연환 참격] ${adjEnemy.name}에게 ${splashDmg} 광역 피해!`, 'DAMAGE');
        if (adjEnemy.hp === 0) {
          nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
    }

    // 1-B. Lu Bu Master Collection AoE
    if (attRef.hasLubuCollectionAoe) {
      const lubuNearbyEnemies = nextUnits.filter(
        (u) =>
          u.team === 'ENEMY' &&
          u.uid !== defRef.uid &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
      );
      lubuNearbyEnemies.forEach((adjEnemy) => {
        const aoeDmg = Math.max(15, Math.round(dmg * 0.35));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - aoeDmg);
        triggerHitFlash(adjEnemy.uid);
        spawnPopup(adjEnemy.x, adjEnemy.y, `무쌍 -${aoeDmg}`, 'CRIT');
        addLog(`[여포 무쌍 광역딜] ${adjEnemy.name}에게 ${aoeDmg} 추가 여파!`, 'CRIT');
        if (adjEnemy.hp === 0) {
          nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
    }

    // 2. Bond Assist Attack
    const assists = getAdjacentBondedAllies(attRef, defRef, nextUnits, bonds);
    if (assists.length > 0 && defRef.hp > 0) {
      const helper = assists[0];
      const guardianMult = TROOP_CLASSES[helper.ally.troopClass].family === 'GUARDIAN' ? 1.15 : 1.0;
      const assistDmg = Math.max(
        12,
        Math.round(Math.max(helper.ally.stats.atk, helper.ally.stats.mag) * 0.45 * guardianMult)
      );
      defRef.hp = Math.max(0, defRef.hp - assistDmg);
      spawnPopup(defRef.x, defRef.y, `협공 -${assistDmg}`, 'CRIT');
      addLog(`[인연 협공] ${helper.ally.name}(${helper.bond.title}) 합세하여 ${assistDmg} 추가 피해!`, 'SYNERGY');
    }

    // 3. Archer Support Crossfire
    if (defRef.hp > 0) {
      const archers = getSupportingArchers(attRef, defRef, nextUnits, tiles);
      if (archers.length > 0) {
        const archer = archers[0];
        const ratio =
          archer.troopClass === 'shin_guno' ? 0.38 : archer.troopClass === 'white_horse' ? 0.35 : 0.3;
        const volleyDmg = Math.max(10, Math.round(archer.stats.atk * ratio));
        defRef.hp = Math.max(0, defRef.hp - volleyDmg);
        spawnPopup(defRef.x, defRef.y, `엄호 -${volleyDmg}`, 'DAMAGE');
        addLog(`[궁병 지원 사격] ${archer.name} → ${defRef.name} ${volleyDmg} 추가 피해!`, 'SYNERGY');
      }
    }

    // 4. Enemy Counterattack
    const defEffRange = getEffectiveAttackRange(defRef, tiles[defRef.y][defRef.x]);
    if (
      defRef.hp > 0 &&
      !attRef.traits.includes('phantom_step') &&
      !defRef.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
      manhattanDist(attRef.x, attRef.y, defRef.x, defRef.y) <= defEffRange
    ) {
      const counterPreview = previewAttackDamage({
        attacker: defRef,
        defender: attRef,
        allUnits: nextUnits,
        bonds,
        weather: mission.weather,
        targetTerrain: tiles[attRef.y][attRef.x],
        attackerTerrain: tiles[defRef.y][defRef.x],
        formationId: defFormation,
        attackerFormationId: defFormation,
        defenderFormationId: attFormation,
        formationLevel: getDocLv(defFormation),
        formationLevels,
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
      spawnPopup(defRef.x, defRef.y, '격파!', 'CRIT');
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

    const ended = checkBattleEnd(nextUnits, nextKills, turn);
    if (!ended && canCanto && !autoRunning && !continuousAutoRef.current) {
      setCantoUnitUid(attRef.uid);
      addLog(`[기병 재이동] ${attRef.name}이(가) 2칸 이내 재배치할 수 있습니다.`, 'SYNERGY');
    } else {
      setCantoUnitUid(null);
      if (!ended) advanceFocusToNextReadyAlly(nextUnits, attRef.uid);
    }

    return { nextUnits, nextKills };
  };

  // Handle Skill Execution (Works cleanly for BOTH Allies and Enemies!)
  const executeSkill = (
    caster: BattleUnit,
    skill: SkillDef,
    tx: number,
    ty: number,
    snapshotUnits: BattleUnit[] = units,
    snapshotKills: Record<string, number> = killTracker
  ) => {
    setUndoMove(null);
    const nextUnits = snapshotUnits.map((u) => ({ ...u }));
    const nextTiles = tiles.map((r) => [...r]);
    const casterRef = nextUnits.find((u) => u.uid === caster.uid)!;
    const skillLv = casterRef.skillLevels[skill.id] ?? 1;
    const skillGrade = getSkillGrade(skillLv);
    const effSpCost = getSkillEffectiveSpCost(skill, skillLv);

    casterRef.sp = Math.max(0, casterRef.sp - effSpCost);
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
      const scaleMult = getSkillPowerMultiplier(skillLv);
      allies.forEach((ally) => {
        const healAmt = Math.round(casterRef.stats.mag * skill.powerRatio * scaleMult * 0.9 + 45);
        ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
        spawnPopup(ally.x, ally.y, `+${healAmt}`, 'HEAL');
        if (skill.statusEffect) {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== skill.statusEffect),
            { type: skill.statusEffect, turns: skill.statusDuration ?? 2 },
          ];
        }
        if (skill.id === 'awk_peach_sanctuary') {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== 'ATK_UP'),
            { type: 'ATK_UP', turns: 2 },
          ];
          ally.sp = Math.min(ally.stats.maxSp, ally.sp + 20);
        }
      });
      addLog(
        `${casterRef.team === 'ENEMY' ? '적 ' : ''}${casterRef.name} [${skill.name} ${skillGrade}] 발동! ${allies.length}부대 회복.`,
        'HEAL'
      );
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      if (casterRef.team === 'ALLY') advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      return { nextUnits, nextKills: snapshotKills };
    }

    if (skill.type === 'SUPPORT') {
      playSfx('skill');
      const allies = affected.filter((u) => u.team === casterRef.team);
      const bonusSp =
        skill.id === 'awk_imperial_expedition'
          ? 25
          : skill.id === 'awk_imperial_purge'
          ? 20
          : skill.id === 'sig_hegemon_command' || skill.id === 'sig_minister_scheme'
          ? (skillLv - 1) * 6
          : skill.id === 'tac_spear_wall'
          ? (skillLv - 1) * 5
          : (skillLv - 1) * 4;

      allies.forEach((ally) => {
        if (skill.statusEffect) {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== skill.statusEffect),
            { type: skill.statusEffect, turns: skill.statusDuration ?? 2 },
          ];
        }
        if (
          skill.id === 'sig_hegemon_command' ||
          skill.id === 'sig_minister_scheme' ||
          skill.id === 'awk_imperial_expedition' ||
          skill.id === 'awk_imperial_purge'
        ) {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== 'SHIELD'),
            { type: 'SHIELD', turns: 2 },
          ];
        }
        if (skill.id === 'awk_imperial_purge') {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== 'DEF_UP'),
            { type: 'DEF_UP', turns: 2 },
          ];
          const healAmt = Math.round(ally.stats.maxHp * 0.15);
          ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
        }
        if (bonusSp > 0 && skill.id !== 'tac_spear_wall') {
          ally.sp = Math.min(ally.stats.maxSp, ally.sp + bonusSp);
        }
        spawnPopup(ally.x, ally.y, skill.statusEffect ? STATUS_SHORT[skill.statusEffect] : '강화!', 'INFO');
      });
      if (skill.id === 'tac_spear_wall' && bonusSp > 0) {
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + bonusSp);
      }
      addLog(
        `${casterRef.team === 'ENEMY' ? '적 ' : ''}${casterRef.name} [${skill.name} ${skillGrade}]! 아군 ${allies.length}부대 전술 강화.`,
        casterRef.team === 'ALLY' ? 'SYNERGY' : 'WARN'
      );
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      if (casterRef.team === 'ALLY') advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      return { nextUnits, nextKills: snapshotKills };
    }

    // Offensive Skill (PHYSICAL or STRATAGEM)
    playSfx('skill');
    const enemies = affected.filter((u) => u.team !== casterRef.team);
    const nextKills = { ...snapshotKills };
    const castFormation: FormationId = casterRef.team === 'ALLY' ? (casterRef.formationId ?? formationId) : enemyFormationId;
    const liveCrit = getUnitLiveCritProfile(casterRef, casterRef.team === 'ALLY' ? castFormation : undefined, skill);
    const casterTerrain = nextTiles[casterRef.y][casterRef.x];

    let maxPrimaryDmg = 0;
    let totalSkillDmg = 0;
    const hitUids = new Set<string>();

    enemies.forEach((enemy) => {
      hitUids.add(enemy.uid);
      const defFormation: FormationId = enemy.team === 'ALLY' ? (enemy.formationId ?? formationId) : enemyFormationId;
      const preview = previewAttackDamage({
        attacker: casterRef,
        defender: enemy,
        allUnits: nextUnits,
        bonds,
        weather: mission.weather,
        targetTerrain: nextTiles[enemy.y][enemy.x],
        attackerTerrain: casterTerrain,
        skill,
        formationId: castFormation,
        attackerFormationId: castFormation,
        defenderFormationId: defFormation,
        formationLevel: getDocLv(castFormation),
        formationLevels,
      });

      let dmg = preview.estimatedDamage;
      let isCrit = false;
      if (preview.estimatedCritRate > 0 && Math.random() * 100 < preview.estimatedCritRate) {
        isCrit = true;
        dmg = Math.round(dmg * 1.55);
        playSfx('crit');
      }
      if (dmg > maxPrimaryDmg) maxPrimaryDmg = dmg;
      totalSkillDmg += dmg;

      enemy.hp = Math.max(0, enemy.hp - dmg);
      triggerHitFlash(enemy.uid);
      spawnPopup(enemy.x, enemy.y, isCrit ? `치명 -${dmg}!` : `-${dmg}`, isCrit ? 'CRIT' : 'DAMAGE');

      if (enemy.hp > 0 && skill.statusEffect) {
        const extraDuration = casterRef.specialTroopId === 'sp_stratagem_corps' ? 1 : 0;
        const duration = (skill.statusDuration ?? 2) + extraDuration;
        enemy.statuses = [
          ...enemy.statuses.filter((s) => s.type !== skill.statusEffect),
          { type: skill.statusEffect, turns: duration },
        ];
        spawnPopup(enemy.x, enemy.y, STATUS_SHORT[skill.statusEffect] ?? '', 'INFO');
      }
      addLog(
        `${casterRef.team === 'ENEMY' ? '적 ' : ''}${casterRef.name} [${skill.name} ${skillGrade}] → ${enemy.name} ${isCrit ? '치명타 ' : ''}${dmg} 피해!`,
        casterRef.team === 'ENEMY' ? 'WARN' : isCrit ? 'CRIT' : 'DAMAGE'
      );
      if (enemy.hp === 0) {
        if (casterRef.team === 'ALLY') {
          nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
        }
        addLog(`${enemy.name} 격파!`, casterRef.team === 'ALLY' ? 'VICTORY' : 'WARN');
      }
    });

    // Special Troop: 청주병 15% Lifesteal on offensive skills
    if (casterRef.specialTroopId === 'sp_qingzhou' && totalSkillDmg > 0 && casterRef.hp < casterRef.stats.maxHp) {
      const drain = Math.max(6, Math.round(totalSkillDmg * 0.15));
      casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + drain);
      spawnPopup(casterRef.x, casterRef.y, `청주병 +${drain}`, 'HEAL');
    }

    // Lu Bu Master Collection AoE on skills
    if (casterRef.hasLubuCollectionAoe && maxPrimaryDmg > 0) {
      const splashTargets = nextUnits.filter(
        (u) =>
          u.team !== casterRef.team &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, tx, ty) <= 1 &&
          (skill.aoeRadius > 0 || !hitUids.has(u.uid))
      );
      splashTargets.forEach((adjEnemy) => {
        const aoeDmg = Math.max(15, Math.round(maxPrimaryDmg * 0.3));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - aoeDmg);
        triggerHitFlash(adjEnemy.uid);
        spawnPopup(adjEnemy.x, adjEnemy.y, `무쌍 -${aoeDmg}`, 'CRIT');
        addLog(`[여포 무쌍 광역딜] ${adjEnemy.name}에게 ${aoeDmg} 추가 여파!`, 'CRIT');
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
    const ended = checkBattleEnd(nextUnits, nextKills, turn);
    if (!ended && casterRef.team === 'ALLY') {
      advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
    }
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
    setUndoMove(null);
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

    const castForm: FormationId = casterRef.formationId ?? formationId;
    const fBonus = getFormationRowBonus(castForm, casterRef.row, getDocLv(castForm));
    const combinedPower =
      (Math.max(casterRef.stats.atk, casterRef.stats.mag) +
        Math.max(partnerRef.stats.atk, partnerRef.stats.mag) * 0.48) *
      fBonus.skillMult;
    const nextKills = { ...killTracker };

    enemies.forEach((enemy) => {
      const elemMult = getElementMultiplier(combo.element, enemy.element, mission.weather, tiles[enemy.y][enemy.x]).mult;
      const dmg = Math.max(40, Math.round((combinedPower * combo.powerRatio * 0.72 - enemy.stats.def * 0.45) * elemMult));
      enemy.hp = Math.max(0, enemy.hp - dmg);
      triggerHitFlash(enemy.uid);
      spawnPopup(enemy.x, enemy.y, `합동 -${dmg}!`, 'CRIT');
      addLog(`[합동기 · ${combo.name}] → ${enemy.name}에게 ${dmg} 폭발 피해!`, 'CRIT');
      if (enemy.hp === 0) {
        nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
        addLog(`${enemy.name} 격파!`, 'VICTORY');
      }
    });

    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    const ended = checkBattleEnd(nextUnits, nextKills, turn);
    if (!ended) advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
  };

  // Guard / Wait
  const executeGuard = (unit: BattleUnit) => {
    setUndoMove(null);
    playSfx('select');
    setCantoUnitUid(null);
    const nextUnits = units.map((u) =>
      u.uid === unit.uid
        ? {
            ...u,
            hasActed: true,
            hasMoved: true,
            isGuarding: true,
            sp: Math.min(u.stats.maxSp, u.sp + 20),
          }
        : u
    );
    setUnits(nextUnits);
    spawnPopup(unit.x, unit.y, '방어 +20SP', 'INFO');
    addLog(`${unit.name} 방어 태세 정비 (기력 +20).`, 'INFO');
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    advanceFocusToNextReadyAlly(nextUnits, unit.uid);
  };

  // Run Enemy AI Phase (with active Enemy Skills!)
  const runEnemyAiPhase = (initialUnits: BattleUnit[], currentKills: Record<string, number>) => {
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setCantoUnitUid(null);
    setUndoMove(null);
    setPhase('ENEMY');
    addLog('적군 행동 개시...', 'WARN');

    let workingUnits = initialUnits.map((u) => ({ ...u }));
    let workingKills = { ...currentKills };
    const activeEnemies = workingUnits.filter((u) => u.team === 'ENEMY' && u.hp > 0);
    const delayMs = Math.round(330 / battleSpeedRef.current);

    const stepEnemy = (index: number) => {
      if (index >= activeEnemies.length) {
        const nextTurn = turn + 1;

        const livingStrategists = workingUnits.filter(
          (u) =>
            u.team === 'ALLY' &&
            u.hp > 0 &&
            !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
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
            const burnMult =
              (mission.weather === 'WIND' ? 1.25 : mission.weather === 'RAIN' ? 0.65 : 1.0) *
              (u.specialTroopId === 'sp_rattan_armor' && mission.weather !== 'RAIN' ? 1.3 : 1.0);
            hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.08 * burnMult));
          }

          if (u.statuses.some((s) => s.type === 'ROUT')) {
            hp = Math.max(0, hp - Math.max(8, Math.round(u.stats.maxHp * 0.08)));
          }

          const nextCd: Record<string, number> = {};
          for (const [k, v] of Object.entries(u.cooldowns)) {
            if (v > 1) nextCd[k] = v - 1;
          }

          const nextStatuses = u.statuses
            .map((s) => ({ ...s, turns: s.turns - 1 }))
            .filter((s) => s.turns > 0);

          const baseRegen = TROOP_CLASSES[u.troopClass].family === 'STRATEGIST' ? 18 : 12;
          const uForm: FormationId = u.formationId ?? formationId;
          const formRegen = u.team === 'ALLY' ? getFormationRowBonus(uForm, u.row, getDocLv(uForm)).spPerTurn : 0;
          const bookSpRegen =
            u.team === 'ALLY'
              ? getHeroMilitaryBookTotals(u.equippedBookIds ?? [], u.bookLevels ?? {}).spPerTurn +
                (u.specialTroopId === 'sp_stratagem_corps' ? 5 : 0)
              : 0;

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
            sp: Math.min(u.stats.maxSp, u.sp + baseRegen + formRegen + bookSpRegen + conduitRegen),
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

        if (!checkBattleEnd(workingUnits, workingKills, nextTurn)) {
          setPhase('ALLY');
          setAutoRunning(false);
          const firstReady = workingUnits.find(
            (u) => u.team === 'ALLY' && u.hp > 0 && !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
          ) ?? workingUnits.find((u) => u.team === 'ALLY' && u.hp > 0);
          if (firstReady) {
            setSelectedUid(firstReady.uid);
            setInspectUid(firstReady.uid);
          }
          addLog(
            `제 ${nextTurn}턴 아군 차례.${conduitHits > 0 ? ` [책사 기력 순환 ${conduitHits}부대]` : ''}`,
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

      if (enemy.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) {
        const isConf = enemy.statuses.some((s) => s.type === 'CONFUSION');
        spawnPopup(enemy.x, enemy.y, isConf ? '혼란!' : '기절!', 'INFO');
        addLog(`적 ${enemy.name}은(는) ${isConf ? '혼란' : '기절'} 상태여 행동 불가.`, 'INFO');
        const tId = window.setTimeout(() => stepEnemy(index + 1), delayMs);
        timersRef.current.push(tId);
        return;
      }

      const readyEnemySkills = [enemy.signatureSkillId, ...enemy.equippedSkillIds]
        .map((sid) => SKILLS[sid])
        .filter((sk): sk is SkillDef => {
          if (!sk) return false;
          const lv = enemy.skillLevels[sk.id] ?? 1;
          const effCost = getSkillEffectiveSpCost(sk, lv);
          return (enemy.cooldowns[sk.id] ?? 0) === 0 && enemy.sp >= effCost;
        });

      // 1. Enemy HEAL skill check if a comrade is hurt
      const healSkill = readyEnemySkills.find((sk) => sk.type === 'HEAL');
      if (healSkill) {
        const injuredComrade = workingUnits
          .filter(
            (u) =>
              u.team === 'ENEMY' &&
              u.hp > 0 &&
              u.hp <= u.stats.maxHp * 0.65 &&
              manhattanDist(enemy.x, enemy.y, u.x, u.y) <= healSkill.range
          )
          .sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp)[0];
        if (injuredComrade) {
          const res = executeSkill(enemy, healSkill, injuredComrade.x, injuredComrade.y, workingUnits, workingKills);
          workingUnits = res.nextUnits;
          workingKills = res.nextKills;
          const tId = window.setTimeout(() => stepEnemy(index + 1), delayMs);
          timersRef.current.push(tId);
          return;
        }
      }

      // 2. Enemy SUPPORT buff check
      const supportSkill = readyEnemySkills.find((sk) => sk.type === 'SUPPORT');
      if (supportSkill && !enemy.statuses.some((s) => s.type === supportSkill.statusEffect)) {
        const res = executeSkill(enemy, supportSkill, enemy.x, enemy.y, workingUnits, workingKills);
        workingUnits = res.nextUnits;
        workingKills = res.nextKills;
        const tId = window.setTimeout(() => stepEnemy(index + 1), delayMs);
        timersRef.current.push(tId);
        return;
      }

      // 3. Pick highest priority Ally target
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
      const offSkills = readyEnemySkills.filter((sk) => sk.type === 'PHYSICAL' || sk.type === 'STRATAGEM');
      const maxSkillRange = offSkills.length > 0 ? Math.max(...offSkills.map((s) => s.range)) : enemyEffRange;
      const desiredRange = Math.max(enemyEffRange, maxSkillRange);

      const curDist = manhattanDist(enemy.x, enemy.y, bestAlly.x, bestAlly.y);
      if (curDist > enemyEffRange && (offSkills.length === 0 || curDist > desiredRange)) {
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

      // 4. Cast offensive skill if in range, otherwise basic attack + Ally counter
      const newDist = manhattanDist(enemy.x, enemy.y, bestAlly.x, bestAlly.y);
      const castableOffSkill = offSkills
        .filter((sk) => newDist <= sk.range)
        .sort((a, b) => b.powerRatio - a.powerRatio)[0];

      if (castableOffSkill) {
        const res = executeSkill(enemy, castableOffSkill, bestAlly.x, bestAlly.y, workingUnits, workingKills);
        workingUnits = res.nextUnits;
        workingKills = res.nextKills;
      } else if (newDist <= getEffectiveAttackRange(enemy, tiles[enemy.y][enemy.x])) {
        const bestAllyForm: FormationId = bestAlly.formationId ?? formationId;
        const forecast = previewAttackDamage({
          attacker: enemy,
          defender: bestAlly,
          allUnits: workingUnits,
          bonds,
          weather: mission.weather,
          targetTerrain: tiles[bestAlly.y][bestAlly.x],
          attackerTerrain: tiles[enemy.y][enemy.x],
          formationId: enemyFormationId,
          attackerFormationId: enemyFormationId,
          defenderFormationId: bestAllyForm,
          formationLevel: getDocLv(bestAllyForm),
          formationLevels,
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
          !bestAlly.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
          manhattanDist(bestAlly.x, bestAlly.y, enemy.x, enemy.y) <= allyEffRange
        ) {
          const counterForecast = previewAttackDamage({
            attacker: bestAlly,
            defender: enemy,
            allUnits: workingUnits,
            bonds,
            weather: mission.weather,
            targetTerrain: tiles[enemy.y][enemy.x],
            attackerTerrain: tiles[bestAlly.y][bestAlly.x],
            formationId: bestAllyForm,
            attackerFormationId: bestAllyForm,
            defenderFormationId: enemyFormationId,
            formationLevel: getDocLv(bestAllyForm),
            formationLevels,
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

          if (bestAlly.troopClass === 'baekui_changbyeong') {
            const critChance = Math.min(bestAlly.stats.critCap, bestAlly.stats.critRate + 15);
            if (Math.random() * 100 < critChance) {
              cDmg = Math.round(cDmg * 1.55);
              counterCrit = true;
            }
            bestAlly.sp = Math.min(bestAlly.stats.maxSp, bestAlly.sp + 8);
          }

          enemy.hp = Math.max(0, enemy.hp - cDmg);
          triggerHitFlash(enemy.uid);
          spawnPopup(enemy.x, enemy.y, counterCrit ? `반격 치명 -${cDmg}!` : `반격 -${cDmg}`, counterCrit ? 'CRIT' : 'DAMAGE');
          addLog(
            `${bestAlly.name}의 ${isSpearVsCav ? '기병 저지 ' : ''}${counterCrit ? '치명 ' : ''}반격! 적 ${enemy.name}에게 ${cDmg} 피해.`,
            counterCrit ? 'CRIT' : 'DAMAGE'
          );
          if (enemy.hp === 0) {
            workingKills[bestAlly.heroId] = (workingKills[bestAlly.heroId] ?? 0) + 1;
            addLog(`적 ${enemy.name} 격파!`, 'VICTORY');
          }
        }
      }

      setKillTracker(workingKills);
      setUnits([...workingUnits]);
      if (checkBattleEnd(workingUnits, workingKills, turn)) return;

      const tId = window.setTimeout(() => stepEnemy(index + 1), delayMs);
      timersRef.current.push(tId);
    };

    const startId = window.setTimeout(() => stepEnemy(0), delayMs);
    timersRef.current.push(startId);
  };

  // End Ally Turn -> Run Enemy AI Phase
  const handleEndAllyPhase = () => {
    if (phase !== 'ALLY' || autoRunning) return;
    runEnemyAiPhase(units, killTracker);
  };

  // Auto-Command Remaining Ready Allies
  const handleAutoAllyTurn = () => {
    if (phase !== 'ALLY' || autoRunning) return;
    setAutoRunning(true);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setCantoUnitUid(null);
    setUndoMove(null);

    let simUnits = units.map((u) => ({ ...u }));
    let simKills = { ...killTracker };
    const delayMs = Math.round(300 / battleSpeedRef.current);

    const readyAllies = simUnits.filter(
      (u) =>
        u.team === 'ALLY' &&
        u.hp > 0 &&
        !u.hasActed &&
        !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
    );

    const stepAlly = (idx: number) => {
      if (idx >= readyAllies.length) {
        setUnits(simUnits);
        setKillTracker(simKills);
        if (!checkBattleEnd(simUnits, simKills, turn)) {
          const endTimer = window.setTimeout(() => runEnemyAiPhase(simUnits, simKills), delayMs);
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

      const allyAllSkillIds = [
        ...(ally.legendAwakened && ally.awakenedSkillId ? [ally.awakenedSkillId] : []),
        ally.signatureSkillId,
        ...ally.equippedSkillIds,
      ];

      // Check heal skill first if hurt ally is nearby
      const healSk = allyAllSkillIds
        .map((sid) => SKILLS[sid])
        .find((sk): sk is SkillDef => {
          if (!sk || sk.type !== 'HEAL') return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          return (ally.cooldowns[sk.id] ?? 0) === 0 && ally.sp >= getSkillEffectiveSpCost(sk, lv);
        });
      if (healSk) {
        const injured = simUnits.find(
          (u) =>
            u.team === 'ALLY' &&
            u.hp > 0 &&
            u.hp <= u.stats.maxHp * 0.55 &&
            manhattanDist(ally.x, ally.y, u.x, u.y) <= healSk.range
        );
        if (injured) {
          const res = executeSkill(ally, healSk, injured.x, injured.y, simUnits, simKills);
          simUnits = res.nextUnits;
          simKills = res.nextKills;
          const tId = window.setTimeout(() => stepAlly(idx + 1), delayMs);
          timersRef.current.push(tId);
          return;
        }
      }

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

      const distAfterMove = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);
      const allySkills = allyAllSkillIds
        .map((sid) => SKILLS[sid])
        .filter((sk): sk is SkillDef => {
          if (!sk || (sk.type !== 'PHYSICAL' && sk.type !== 'STRATAGEM')) return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          return (
            (ally.cooldowns[sk.id] ?? 0) === 0 &&
            ally.sp >= getSkillEffectiveSpCost(sk, lv) &&
            distAfterMove <= sk.range
          );
        });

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

      const tId = window.setTimeout(() => stepAlly(idx + 1), delayMs);
      timersRef.current.push(tId);
    };

    const startTimer = window.setTimeout(() => stepAlly(0), Math.round(180 / battleSpeedRef.current));
    timersRef.current.push(startTimer);
  };

  // Continuous auto-battle driver across turns
  useEffect(() => {
    if (continuousAuto && phase === 'ALLY' && !autoRunning && !summary) {
      const tId = window.setTimeout(() => {
        handleAutoAllyTurn();
      }, 220);
      return () => window.clearTimeout(tId);
    }
  });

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
    const ids = [
      ...(inspectedUnit.legendAwakened && inspectedUnit.awakenedSkillId ? [inspectedUnit.awakenedSkillId] : []),
      inspectedUnit.signatureSkillId,
      ...inspectedUnit.equippedSkillIds,
    ];
    return [...new Set(ids)].map((id) => SKILLS[id]).filter(Boolean);
  }, [inspectedUnit]);

  const selectedUnitSkills: SkillDef[] = useMemo(() => {
    if (!selectedUnit) return [];
    const ids = [
      ...(selectedUnit.legendAwakened && selectedUnit.awakenedSkillId ? [selectedUnit.awakenedSkillId] : []),
      selectedUnit.signatureSkillId,
      ...selectedUnit.equippedSkillIds,
    ];
    return [...new Set(ids)].map((id) => SKILLS[id]).filter(Boolean);
  }, [selectedUnit]);

  const allyUnits = useMemo(() => units.filter((u) => u.team === 'ALLY' && u.hp > 0), [units]);
  const enemyUnits = useMemo(() => units.filter((u) => u.team === 'ENEMY' && u.hp > 0), [units]);

  const hudUnit = useMemo(() => {
    if (selectedUnit?.team === 'ALLY') return selectedUnit;
    if (inspectedUnit?.team === 'ALLY') return inspectedUnit;
    return allyUnits[0] ?? null;
  }, [selectedUnit, inspectedUnit, allyUnits]);

  const hudFormId: FormationId = hudUnit?.formationId ?? formationId;

  const activeFormationMatchup = useMemo(
    () => getFormationMatchup(hudFormId, enemyFormationId),
    [hudFormId, enemyFormationId]
  );

  const handleSwitchBattleFormation = (nextId: FormationId) => {
    if (
      phase !== 'ALLY' ||
      autoRunning ||
      !hudUnit ||
      nextId === hudFormId ||
      unitSwitchedTurn[hudUnit.uid] === turn
    ) {
      return;
    }
    playSfx('select');
    const targetUid = hudUnit.uid;
    const heroData = roster[hudUnit.heroId];
    const nextDocLv = getDocLv(nextId);

    setUnits((prev) =>
      prev.map((u) => {
        if (u.uid !== targetUid) return u;
        if (!heroData) return { ...u, formationId: nextId };
        const { derived: newDerived } = calculateHeroCoreAndDerived(heroData, inventory, buildings, {
          formationId: nextId,
          formationLevel: nextDocLv,
          row: u.row,
          collectionBonuses: colEval.bonuses,
          squadCritBonus: squadSynergyTotals.crit,
          squadAtkPct: squadSynergyTotals.atkPct,
          squadMagPct: squadSynergyTotals.magPct,
          squadDefPct: squadSynergyTotals.defPct,
          squadHpPct: squadSynergyTotals.hpPct,
          roster,
          bonds,
          deployedIds: activeHeroIds,
        });
        const hpRatio = u.hp / Math.max(1, u.stats.maxHp);
        const scaledHp = Math.max(1, Math.min(newDerived.maxHp, Math.round(newDerived.maxHp * hpRatio)));
        return {
          ...u,
          formationId: nextId,
          stats: newDerived,
          hp: scaledHp,
          sp: Math.min(newDerived.maxSp, u.sp),
        };
      })
    );

    setUnitSwitchedTurn((prev) => ({ ...prev, [targetUid]: turn }));
    const matchup = getFormationMatchup(nextId, enemyFormationId);
    addLog(
      `[진형 전환] ${hudUnit.name}: ${FORMATIONS[nextId].name}(${FORMATIONS[nextId].roleTag}) 진법으로 재배열! (${matchup.label})`,
      'SYNERGY'
    );
  };

  const canUndoSelectedMove = Boolean(
    phase === 'ALLY' &&
      !autoRunning &&
      undoMove &&
      selectedUnit &&
      undoMove.uid === selectedUnit.uid &&
      !selectedUnit.hasActed
  );

  // AoE preview helper for hovered cell
  const activeAoeRadius =
    actionMode.kind === 'SKILL'
      ? actionMode.skill.aoeRadius
      : actionMode.kind === 'COMBO'
      ? actionMode.combo.aoeRadius
      : 0;
  const activeCastRange =
    actionMode.kind === 'SKILL'
      ? actionMode.skill.range
      : actionMode.kind === 'COMBO'
      ? actionMode.combo.range
      : 0;
  const isHoverCellValidTarget = Boolean(
    hoveredCell &&
      selectedUnit &&
      activeCastRange > 0 &&
      manhattanDist(selectedUnit.x, selectedUnit.y, hoveredCell.x, hoveredCell.y) <= activeCastRange
  );

  return (
    <div className="lg:h-[calc(100vh-116px)] lg:min-h-[630px] lg:max-h-[900px] flex flex-col gap-2.5 lg:overflow-hidden">
      {/* Compact Top Battle HUD Bar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-[#1C2026] border border-[#2A303B] px-3.5 py-2">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <div className="min-w-0">
            <div className="text-[11px] text-[#9EA4B0] flex flex-wrap items-center gap-x-2">
              <span className="font-bold text-[#F3EFE8] text-sm">{mission.title}</span>
              <span aria-hidden="true">·</span>
              <span>{mission.region}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#D4A853] font-semibold">{WEATHER_INFO[mission.weather].name}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  activeFormationMatchup.relation === 'ADVANTAGE'
                    ? 'text-[#4CA97E]'
                    : activeFormationMatchup.relation === 'DISADVANTAGE'
                    ? 'text-[#E05A47]'
                    : 'text-[#9EA4B0]'
                }`}
              >
                {hudUnit ? `${hudUnit.name} ${FORMATIONS[hudFormId].name} vs ` : ''}적 {FORMATIONS[enemyFormationId].name} ({activeFormationMatchup.label})
              </span>
            </div>
          </div>

          {/* Mid-battle Per-Hero 8-Formation Stance Switcher Popover (1x per turn per unit) */}
          <div className="relative">
            <button
              type="button"
              disabled={phase !== 'ALLY' || autoRunning || !hudUnit}
              onClick={() => setShowFormationPopover((v) => !v)}
              aria-expanded={showFormationPopover}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap ${
                phase !== 'ALLY' || autoRunning || !hudUnit
                  ? 'bg-[#12151B] border-[#252B36] text-[#5A6270] cursor-not-allowed'
                  : 'bg-[#12151B] border-[#384254] hover:border-[#D4A853] text-[#EAE6DF] cursor-pointer'
              }`}
            >
              <span className="text-[#D4A853] font-bold">{hudUnit ? hudUnit.name : '부대'}</span>
              <span>·</span>
              <span>{FORMATIONS[hudFormId].name}</span>
              <span
                className={
                  activeFormationMatchup.relation === 'ADVANTAGE'
                    ? 'text-[#4CA97E]'
                    : activeFormationMatchup.relation === 'DISADVANTAGE'
                    ? 'text-[#E05A47]'
                    : 'text-[#9EA4B0]'
                }
              >
                ({activeFormationMatchup.relation === 'ADVANTAGE' ? '우위' : activeFormationMatchup.relation === 'DISADVANTAGE' ? '불리' : '대등'})
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#9EA4B0]" />
            </button>

            {showFormationPopover && hudUnit && (
              <div className="absolute left-0 top-full mt-1.5 z-40 w-[348px] rounded-xl bg-[#161920] border border-[#D4A853]/70 shadow-2xl p-2.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] border-b border-[#272D38] pb-1.5">
                  <span className="font-bold text-[#F3EFE8]">
                    {hudUnit.name} 진법 전환 (턴당 1회)
                  </span>
                  <span className="text-[#9EA4B0]">vs 적 {FORMATIONS[enemyFormationId].name}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.keys(FORMATIONS) as FormationId[]).map((fid) => {
                    const f = FORMATIONS[fid];
                    const isAct = fid === hudFormId;
                    const m = getFormationMatchup(fid, enemyFormationId);
                    const disabled =
                      phase !== 'ALLY' ||
                      autoRunning ||
                      (!isAct && unitSwitchedTurn[hudUnit.uid] === turn);
                    return (
                      <button
                        key={fid}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          handleSwitchBattleFormation(fid);
                          setShowFormationPopover(false);
                        }}
                        className={`px-2 py-1.5 rounded-lg border text-left transition-colors whitespace-nowrap ${
                          isAct
                            ? 'bg-[#D4A853] border-[#F0C869] text-[#111317] font-bold'
                            : disabled
                            ? 'bg-[#12151A] border-[#222731] text-[#5A6270] cursor-not-allowed'
                            : m.relation === 'ADVANTAGE'
                            ? 'bg-[#15221C] border-[#4CA97E]/60 hover:border-[#4CA97E] text-[#EAE6DF] cursor-pointer'
                            : m.relation === 'DISADVANTAGE'
                            ? 'bg-[#221616] border-[#E05A47]/50 hover:border-[#E05A47] text-[#EAE6DF] cursor-pointer'
                            : 'bg-[#13171E] border-[#2C3340] hover:border-[#5D6A82] text-[#EAE6DF] cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span>{f.name}</span>
                          <span className="text-[10px] opacity-80">{f.roleTag.replace('형', '')}</span>
                        </div>
                        <div
                          className={`text-[10px] font-mono-num ${
                            isAct
                              ? 'text-[#1E232B]'
                              : m.relation === 'ADVANTAGE'
                              ? 'text-[#4CA97E]'
                              : m.relation === 'DISADVANTAGE'
                              ? 'text-[#E05A47]'
                              : 'text-[#8E96A4]'
                          }`}
                        >
                          {m.relation === 'ADVANTAGE'
                            ? '▲우위 +24%·치+8%'
                            : m.relation === 'DISADVANTAGE'
                            ? '▼불리 -20%·치-5%'
                            : '·대등 (중립)'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 font-mono-num text-xs mr-1">
            <span className="text-[#EAE6DF] font-bold">T{turn}</span>
            <span className="text-[#4CA97E]">아군 {allyUnits.length}</span>
            <span className="text-[#6E7685]">/</span>
            <span className="text-[#E05A47]">적군 {enemyUnits.length}</span>
            <span
              className={`ml-1 font-bold ${
                autoRunning
                  ? 'text-[#F5B041]'
                  : phase === 'ALLY'
                  ? 'text-[#4CA97E]'
                  : 'text-[#E05A47]'
              }`}
            >
              {autoRunning ? '자동 진행' : phase === 'ALLY' ? '아군 차례' : phase === 'ENEMY' ? '적군 행동' : '종료'}
            </span>
          </div>

          {battleCry && (
            <div className="hidden xl:block px-2.5 py-1 rounded bg-[#221D15] border border-[#D4A853] text-[11px] font-medium text-[#F5E6C8] truncate max-w-[240px]">
              {battleCry}
            </div>
          )}

          <button
            onClick={() => setBattleSpeed((s) => (s === 1 ? 2 : 1))}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono-num font-bold cursor-pointer ${
              battleSpeed === 2
                ? 'bg-[#282216] border-[#D4A853] text-[#F5B041]'
                : 'bg-[#222730] border-[#2E3542] text-[#C6CBD4]'
            }`}
            title="전투 배속 전환"
          >
            <Gauge className="w-3.5 h-3.5" />
            {battleSpeed}x
          </button>

          <button
            onClick={() => setContinuousAuto((v) => !v)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              continuousAuto
                ? 'bg-[#2E8B6E] border-[#4CA97E] text-white'
                : 'bg-[#232A36] border-[#4CA97E]/50 hover:border-[#4CA97E] text-[#4CA97E]'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            {continuousAuto ? '자동전투 ON' : '자동전투'}
          </button>

          <button
            disabled={phase !== 'ALLY' || autoRunning}
            onClick={handleEndAllyPhase}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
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
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#232832] hover:bg-[#313846] text-xs font-medium text-[#C6CBD4] transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            퇴각
          </button>
        </div>
      </div>

      {/* Main Single-Screen Workspace (Left: 8x5 Grid + Bottom Skill Dock | Right: Inspector & Squad) */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* LEFT 8 COLS: 8x5 Tactical Map + Live Forecast + Bottom Action Dock */}
        <div className="lg:col-span-8 flex flex-col min-h-0 gap-2">
          {/* 8x5 Tactical Grid Board */}
          <div className="flex-1 min-h-[370px] rounded-xl bg-[#181B20] border border-[#2A303B] p-2.5 relative flex flex-col justify-between overflow-hidden">
            <div
              className="absolute inset-0 opacity-25 bg-cover bg-center pointer-events-none"
              style={{ backgroundImage: `url(${BACKDROP_WAR_MAP})` }}
            />

            <div className="relative z-10 grid grid-cols-8 grid-rows-5 gap-1.5 flex-1 min-h-0 overflow-x-auto">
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

                  const isSkillRange =
                    (actionMode.kind === 'SKILL' || actionMode.kind === 'COMBO') &&
                    selectedUnit &&
                    manhattanDist(selectedUnit.x, selectedUnit.y, x, y) <= activeCastRange;

                  const isAoePreview =
                    isHoverCellValidTarget &&
                    hoveredCell &&
                    manhattanDist(hoveredCell.x, hoveredCell.y, x, y) <= activeAoeRadius;

                  const isFlashing = Boolean(unit && flashingUids[unit.uid]);
                  const cellPopups = floatingPopups.filter((p) => p.x === x && p.y === y);

                  let borderClass = 'border-[#2D3440]';
                  if (isSelected) borderClass = 'border-[#D4A853] ring-1 ring-[#D4A853]';
                  else if (isAoePreview) borderClass = 'border-[#F5B041] ring-1 ring-[#F5B041] bg-[#D4A853]/25';
                  else if (isInspected) borderClass = 'border-[#4F94D4] ring-1 ring-[#4F94D4]';
                  else if (isAttackable) borderClass = 'border-[#E05A47] ring-1 ring-[#E05A47]/70';
                  else if (isSkillRange) borderClass = 'border-[#D4A853]/80 bg-[#D4A853]/10';
                  else if (isReachable) borderClass = 'border-[#4CA97E]';

                  return (
                    <button
                      key={`${x}-${y}`}
                      onClick={() => handleCellClick(x, y)}
                      onMouseEnter={() => {
                        setHoveredCell({ x, y });
                        if (unit) setHoveredTargetUid(unit.uid);
                      }}
                      onMouseLeave={() => {
                        setHoveredCell(null);
                        setHoveredTargetUid(null);
                      }}
                      style={{
                        backgroundColor: isAoePreview
                          ? 'rgba(212, 168, 83, 0.24)'
                          : isReachable
                          ? 'rgba(46, 139, 110, 0.24)'
                          : tInfo.tileBg,
                      }}
                      className={`relative rounded-lg border p-1 flex flex-col justify-between text-left transition-all duration-150 cursor-pointer min-h-[64px] ${borderClass} ${
                        isFlashing ? 'brightness-150 scale-[1.03]' : ''
                      }`}
                    >
                      {/* Top tile terrain & coordinates */}
                      <div className="flex items-center justify-between w-full text-[9px] text-[#9EA4B0] leading-none">
                        <span className="truncate">{tInfo.name}</span>
                        {TERRAIN_ICONS[terrain]}
                      </div>

                      {unit ? (
                        <div className="w-full space-y-0.5">
                          <div className="flex items-center gap-1">
                            <HeroPortrait
                              src={unit.portraitUrl}
                              name={unit.name}
                              element={unit.element}
                              promotionTier={unit.promotionTier}
                              awakened={Boolean(unit.legendAwakened)}
                              size="xs"
                              className={`!w-6 !h-6 ${unit.team === 'ENEMY' ? 'border-[#E05A47]/80' : 'border-[#4CA97E]/80'}`}
                            />
                            <div className="min-w-0 flex-1">
                              <div
                                className={`text-[10px] font-bold truncate leading-tight ${
                                  unit.team === 'ALLY'
                                    ? 'text-[#F3EFE8]'
                                    : unit.era === 'ANCIENT_LEGEND'
                                    ? 'text-[#F5B041]'
                                    : 'text-[#F5B7B1]'
                                }`}
                              >
                                {unit.isBoss ? '★' : ''}
                                {unit.name}
                              </div>
                              <div className="text-[8.5px] text-[#9EA4B0] truncate leading-tight">
                                {TROOP_CLASSES[unit.troopClass].name} ·{' '}
                                <span style={{ color: ELEMENT_INFO[unit.element].color }}>
                                  {ELEMENT_INFO[unit.element].hanja}
                                </span>
                                {unit.team === 'ALLY' && (
                                  <span className="text-[#D4A853]">
                                    {' '}
                                    · {FORMATIONS[unit.formationId ?? formationId].name.replace('진', '')}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* HP & SP micro-bars */}
                          <div className="space-y-0.5">
                            <div className="flex justify-between text-[8.5px] font-mono-num text-[#EAE6DF] leading-none">
                              <span>
                                {unit.hp}/{unit.stats.maxHp}
                              </span>
                              {unit.team === 'ALLY' && cantoUnitUid === unit.uid ? (
                                <span className="text-[#4CA97E] font-bold">재이동</span>
                              ) : unit.team === 'ALLY' && unit.hasActed ? (
                                <span className="text-[#6E7685]">완료</span>
                              ) : (
                                <span className="text-[#4F94D4]">SP{unit.sp}</span>
                              )}
                            </div>
                            <div className="h-1 w-full rounded-full bg-[#101318] overflow-hidden">
                              <div
                                className={`h-full transition-all duration-200 ${
                                  unit.team === 'ALLY' ? 'bg-[#2E8B6E]' : 'bg-[#C93B3B]'
                                }`}
                                style={{ width: `${Math.round((unit.hp / unit.stats.maxHp) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[9px] text-[#666F7E] self-end font-mono-num leading-none">
                          {isReachable ? (isSelectedCantoActive ? '재이동' : '이동') : `${x + 1},${y + 1}`}
                        </div>
                      )}

                      {/* Floating Damage / Heal / Crit Popups */}
                      {cellPopups.length > 0 && (
                        <div className="pointer-events-none absolute inset-x-0 -top-2 flex flex-col items-center z-30">
                          {cellPopups.slice(-2).map((p) => (
                            <span
                              key={p.id}
                              className={`text-[11px] font-mono-num font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] animate-bounce whitespace-nowrap ${
                                p.tone === 'CRIT'
                                  ? 'text-[#F5B041]'
                                  : p.tone === 'HEAL'
                                  ? 'text-[#4CA97E]'
                                  : p.tone === 'DAMAGE'
                                  ? 'text-[#FF6B5B]'
                                  : 'text-[#93C5FD]'
                              }`}
                            >
                              {p.text}
                            </span>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Live Tactical Forecast Micro-Strip */}
            <div className="relative z-10 shrink-0 mt-1.5 pt-1.5 border-t border-[#2A303B] min-h-[24px] flex items-center justify-between text-[11px]">
              {tacticalForecast ? (
                <div className="flex flex-wrap items-center gap-x-2 text-[#EAE6DF]">
                  <span className="font-bold text-[#D4A853]">
                    예상 피해 <span className="font-mono-num">{tacticalForecast.estimatedDamage}</span>
                  </span>
                  <span>·</span>
                  <span className="font-mono-num text-[#F5B041]">
                    치명 {tacticalForecast.estimatedCritRate}%
                  </span>
                  <span>·</span>
                  <span
                    className={
                      tacticalForecast.troopRelation === 'ADVANTAGE'
                        ? 'text-[#4CA97E]'
                        : tacticalForecast.troopRelation === 'DISADVANTAGE'
                        ? 'text-[#E05A47]'
                        : 'text-[#9EA4B0]'
                    }
                  >
                    병종 {tacticalForecast.troopRelation === 'ADVANTAGE' ? '유리' : tacticalForecast.troopRelation === 'DISADVANTAGE' ? '불리' : '대등'}
                  </span>
                  <span>·</span>
                  <span
                    className={
                      tacticalForecast.elementRelation === 'ADVANTAGE'
                        ? 'text-[#4CA97E]'
                        : tacticalForecast.elementRelation === 'DISADVANTAGE'
                        ? 'text-[#E05A47]'
                        : 'text-[#9EA4B0]'
                    }
                  >
                    오행 {tacticalForecast.elementRelation === 'ADVANTAGE' ? '우위' : tacticalForecast.elementRelation === 'DISADVANTAGE' ? '열세' : '보통'}
                  </span>
                  {tacticalForecast.formationRelation !== 'NEUTRAL' && (
                    <span
                      className={`font-semibold ${
                        tacticalForecast.formationRelation === 'ADVANTAGE'
                          ? 'text-[#4CA97E]'
                          : 'text-[#E05A47]'
                      }`}
                    >
                      · 진형 {tacticalForecast.formationRelation === 'ADVANTAGE' ? '우위(+14%)' : '불리(-14%)'}
                    </span>
                  )}
                  {tacticalForecast.momentumPct > 0 && (
                    <span className="text-[#D4A853] font-semibold">· 돌격 +{tacticalForecast.momentumPct}%</span>
                  )}
                  {tacticalForecast.cavalryIntercepted && (
                    <span className="text-[#E05A47] font-semibold">· 창진 저지</span>
                  )}
                  {tacticalForecast.assistAllyNames.length > 0 && (
                    <span className="text-[#4CA97E] font-semibold">· 협공 {tacticalForecast.assistAllyNames[0]}</span>
                  )}
                </div>
              ) : (
                <span className="text-[#8E96A4] truncate">
                  아군 선택 후 초록 칸으로 기동하거나 하단 스킬·적 부대를 클릭하세요. (상단 진형 버튼으로 선택 부대마다 턴당 1회 개별 진형 전환 가능)
                </span>
              )}
            </div>
          </div>

          {/* BOTTOM COMMAND & DESCRIPTION-FREE SKILL DOCK */}
          <div className="shrink-0 rounded-xl bg-[#181B20] border border-[#2A303B] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            {selectedUnit && selectedUnit.team === 'ALLY' ? (
              <>
                {/* Selected Unit Mini Badge + Core Commands */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 pr-2 border-r border-[#2A303B]">
                    <HeroPortrait
                      src={selectedUnit.portraitUrl}
                      name={selectedUnit.name}
                      element={selectedUnit.element}
                      promotionTier={selectedUnit.promotionTier}
                      awakened={Boolean(selectedUnit.legendAwakened)}
                      size="xs"
                      className="!w-7 !h-7"
                    />
                    <div className="leading-tight">
                      <div className="text-xs font-bold text-[#F3EFE8] flex items-center gap-1">
                        <span>{selectedUnit.name}</span>
                        <span className="text-[10px] font-mono-num text-[#D4A853]">
                          {getPromotionLabel(selectedUnit.promotionTier ?? 0)}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono-num text-[#9EA4B0]">
                        HP {selectedUnit.hp}/{selectedUnit.stats.maxHp} · SP {selectedUnit.sp}/{selectedUnit.stats.maxSp}
                      </div>
                    </div>
                  </div>

                  <button
                    disabled={(selectedUnit.hasActed && cantoUnitUid !== selectedUnit.uid) || autoRunning || phase !== 'ALLY'}
                    onClick={() => setActionMode({ kind: 'MOVE_OR_ATTACK' })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      actionMode.kind === 'MOVE_OR_ATTACK'
                        ? 'bg-[#C93B3B] text-white'
                        : 'bg-[#252A33] text-[#EAE6DF] hover:bg-[#313845]'
                    } ${
                      (selectedUnit.hasActed && cantoUnitUid !== selectedUnit.uid) || phase !== 'ALLY'
                        ? 'opacity-40 cursor-not-allowed'
                        : 'cursor-pointer'
                    }`}
                  >
                    <Swords className="w-3.5 h-3.5" />
                    {cantoUnitUid === selectedUnit.uid ? '재이동(2칸)' : '이동·공격'}
                  </button>

                  {canUndoSelectedMove && (
                    <button
                      onClick={handleUndoMove}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#232A36] border border-[#4F94D4]/60 hover:border-[#4F94D4] text-xs font-semibold text-[#68A8E8] whitespace-nowrap cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      이동취소
                    </button>
                  )}

                  <button
                    disabled={selectedUnit.hasActed || autoRunning || phase !== 'ALLY'}
                    onClick={() => executeGuard(selectedUnit)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#252A33] hover:bg-[#313845] text-[#EAE6DF] transition-colors whitespace-nowrap ${
                      selectedUnit.hasActed || phase !== 'ALLY' ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    방어(+20SP)
                  </button>
                </div>

                {/* Description-free Skill Buttons (Name + Grade + SP + Range + CD only) */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedUnitSkills.map((sk) => {
                    const lv = selectedUnit.skillLevels[sk.id] ?? 1;
                    const grade = getSkillGrade(lv);
                    const gColor = getSkillGradeColor(grade);
                    const effSp = getSkillEffectiveSpCost(sk, lv);
                    const cd = selectedUnit.cooldowns[sk.id] ?? 0;
                    const canCast =
                      phase === 'ALLY' &&
                      !autoRunning &&
                      !selectedUnit.hasActed &&
                      cd === 0 &&
                      selectedUnit.sp >= effSp;
                    const active = actionMode.kind === 'SKILL' && actionMode.skill.id === sk.id;

                    return (
                      <button
                        key={sk.id}
                        disabled={!canCast}
                        onClick={() =>
                          setActionMode(active ? { kind: 'MOVE_OR_ATTACK' } : { kind: 'SKILL', skill: sk })
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#362916] border-[#D4A853] text-[#F5E6C8]'
                            : canCast
                            ? 'bg-[#16191E] border-[#2E3644] hover:border-[#D4A853] text-[#EAE6DF] cursor-pointer'
                            : 'bg-[#14171C] border-[#222730] text-[#606877] cursor-not-allowed'
                        }`}
                      >
                        <SkillTypeIcon type={sk.type} color={ELEMENT_INFO[sk.element].color} />
                        <span className="font-semibold">{sk.name}</span>
                        <span className="font-mono-num text-[10px] font-bold" style={{ color: gColor }}>
                          {grade}
                        </span>
                        <span className="font-mono-num text-[10px] text-[#9EA4B0]">
                          {cd > 0
                            ? `쿨${cd}`
                            : `SP${effSp}·사${sk.range}${sk.aoeRadius > 0 ? `·범${sk.aoeRadius}` : ''}`}
                        </span>
                      </button>
                    );
                  })}

                  {availableCombosForSelected.map(({ combo, partner }) => {
                    const active = actionMode.kind === 'COMBO' && actionMode.combo.id === combo.id;
                    return (
                      <button
                        key={combo.id}
                        disabled={phase !== 'ALLY' || autoRunning}
                        onClick={() =>
                          setActionMode(
                            active ? { kind: 'MOVE_OR_ATTACK' } : { kind: 'COMBO', combo, partner }
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#3D2C14] border-[#F5B041] text-[#FFF1D6]'
                            : 'bg-[#221D15] border-[#D4A853]/70 hover:border-[#D4A853] text-[#D4A853]'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{combo.name}</span>
                        <span className="font-mono-num text-[10px] text-[#F5E6C8]">SP{combo.spCost}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="text-xs text-[#9EA4B0]">행동 가능한 아군 부대를 선택하세요.</div>
            )}
          </div>
        </div>

        {/* RIGHT 4 COLS: Single-Screen Unit Inspector + Skill Chips (NO Descriptions) + Squad Strip + Log */}
        <div className="lg:col-span-4 flex flex-col min-h-0 rounded-xl bg-[#1C2026] border border-[#2A303B] overflow-hidden">
          {/* 3-Tab Switcher */}
          <div className="shrink-0 grid grid-cols-3 border-b border-[#2A303B] bg-[#14171D]">
            {(
              [
                { id: 'COMMAND', label: '부대·스킬', icon: <Eye className="w-3.5 h-3.5" /> },
                { id: 'TACTICS', label: '진형·상성', icon: <Compass className="w-3.5 h-3.5" /> },
                { id: 'LOG', label: `전장록(${logs.length})`, icon: <ScrollText className="w-3.5 h-3.5" /> },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setSidebarTab(t.id)}
                className={`py-2 px-2 text-xs font-semibold flex items-center justify-center gap-1 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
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

          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5">
            {sidebarTab === 'COMMAND' && inspectedUnit && (
              <>
                {/* Unit Identity Header */}
                <div className="flex items-start gap-2.5 pb-2.5 border-b border-[#2A303B]">
                  <HeroPortrait
                    src={inspectedUnit.portraitUrl}
                    name={inspectedUnit.name}
                    element={inspectedUnit.element}
                    promotionTier={inspectedUnit.promotionTier}
                    awakened={Boolean(inspectedUnit.legendAwakened)}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-sm font-bold truncate ${
                          inspectedUnit.team === 'ALLY' ? 'text-[#F3EFE8]' : 'text-[#F5B7B1]'
                        }`}
                      >
                        {inspectedUnit.name}
                      </span>
                      <span className="text-[11px] font-mono-num text-[#D4A853] shrink-0">
                        Lv.{inspectedUnit.level} ·{' '}
                        {inspectedUnit.team === 'ALLY'
                          ? `${getPromotionLabel(inspectedUnit.promotionTier ?? 0)} ${inspectedUnit.row === 'FRONT' ? '전열' : '후열'}`
                          : inspectedUnit.era === 'ANCIENT_LEGEND'
                          ? '고대전설'
                          : inspectedUnit.isBoss
                          ? '적 주장'
                          : '적 부대'}
                      </span>
                    </div>

                    <div className="text-[11px] text-[#9EA4B0] mt-0.5 flex flex-wrap items-center gap-x-1.5">
                      <span className="text-[#EAE6DF] font-medium">
                        {TROOP_CLASSES[inspectedUnit.troopClass].name}
                        {inspectedUnit.classVariantLevel ? ` Lv.${inspectedUnit.classVariantLevel}` : ''}
                      </span>
                      {inspectedUnit.specialTroopId && SPECIAL_TROOPS[inspectedUnit.specialTroopId] && (
                        <>
                          <span>·</span>
                          <span className="text-[#4F94D4]">
                            {SPECIAL_TROOPS[inspectedUnit.specialTroopId].name}
                            {inspectedUnit.specialTroopLevel ? ` Lv.${inspectedUnit.specialTroopLevel}` : ''}
                          </span>
                        </>
                      )}
                      <span>·</span>
                      <span style={{ color: ELEMENT_INFO[inspectedUnit.element].color }}>
                        {ELEMENT_INFO[inspectedUnit.element].name}({ELEMENT_INFO[inspectedUnit.element].hanja})
                      </span>
                      {inspectedUnit.team === 'ALLY' && (
                        <>
                          <span>·</span>
                          <span className="text-[#D4A853] font-semibold">
                            {FORMATIONS[inspectedUnit.formationId ?? formationId].name}
                          </span>
                        </>
                      )}
                      <span>·</span>
                      <span>{TERRAIN_INFO[tiles[inspectedUnit.y][inspectedUnit.x]].name}</span>
                    </div>
                  </div>
                </div>

                {/* Compact Combat Stats + Crit Rule */}
                <div className="rounded-lg bg-[#15181E] border border-[#252B36] p-2.5 space-y-1.5">
                  <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono-num text-[#C6CBD4]">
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
                      이동/사 <strong>{inspectedUnit.stats.moveRange}/{getEffectiveAttackRange(inspectedUnit, tiles[inspectedUnit.y][inspectedUnit.x])}</strong>
                    </div>
                  </div>

                  {(() => {
                    const liveCrit = getUnitLiveCritProfile(
                      inspectedUnit,
                      inspectedUnit.team === 'ALLY'
                        ? inspectedUnit.formationId ?? formationId
                        : undefined
                    );
                    return (
                      <div className="pt-1.5 border-t border-[#232833] text-[10px] flex items-center justify-between gap-1 font-mono-num">
                        <span className="text-[#9EA4B0] truncate">{liveCrit.critRuleName}</span>
                        <span className="font-bold text-[#D4A853] shrink-0">
                          치명 {liveCrit.critRate}% / {liveCrit.critCap}%
                        </span>
                      </div>
                    );
                  })()}
                </div>

                {/* Compact Traits, Military Books & Statuses */}
                {(inspectedUnit.traits.length > 0 ||
                  (inspectedUnit.equippedBookIds && inspectedUnit.equippedBookIds.length > 0) ||
                  inspectedUnit.statuses.length > 0) && (
                  <div className="text-[10px] text-[#9EA4B0] bg-[#16191E] border border-[#252B36] rounded-lg px-2.5 py-1.5 space-y-0.5">
                    {inspectedUnit.traits.length > 0 && (
                      <div className="truncate">
                        <span className="text-[#EAE6DF] font-semibold">특징: </span>
                        {inspectedUnit.traits.map((t) => TRAITS[t]?.name).filter(Boolean).join(' · ')}
                      </div>
                    )}
                    {inspectedUnit.equippedBookIds && inspectedUnit.equippedBookIds.length > 0 && (
                      <div className="truncate text-[#D4A853]">
                        <span className="font-semibold">병서: </span>
                        {inspectedUnit.equippedBookIds
                          .map((bid) =>
                            MILITARY_BOOKS[bid]
                              ? `${MILITARY_BOOKS[bid].name} Lv.${inspectedUnit.bookLevels?.[bid] ?? 1}`
                              : ''
                          )
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    )}
                    {inspectedUnit.statuses.length > 0 && (
                      <div className="text-[#4F94D4]">
                        상태: {inspectedUnit.statuses.map((s) => `${STATUS_SHORT[s.type] ?? s.type}(${s.turns}T)`).join(' · ')}
                      </div>
                    )}
                  </div>
                )}

                {/* DESCRIPTION-FREE SKILL LIST FOR BOTH ALLY & ENEMY */}
                <div className="space-y-1.5 pt-1 border-t border-[#2A303B]">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#9EA4B0]">
                    <span>
                      {inspectedUnit.team === 'ALLY' ? '아군 보유 스킬' : '적군 보유 스킬'} ({inspectedUnitSkills.length})
                    </span>
                    <span className="text-[10px] text-[#6E7685]">등급 · 기력 · 사거리</span>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5">
                    {inspectedUnitSkills.map((sk) => {
                      const lv = inspectedUnit.skillLevels[sk.id] ?? 1;
                      const grade = getSkillGrade(lv);
                      const gradeColor = getSkillGradeColor(grade);
                      const effSp = getSkillEffectiveSpCost(sk, lv);
                      const cd = inspectedUnit.cooldowns[sk.id] ?? 0;
                      const elem = ELEMENT_INFO[sk.element];
                      const canCast =
                        inspectedUnit.team === 'ALLY' &&
                        phase === 'ALLY' &&
                        !autoRunning &&
                        !inspectedUnit.hasActed &&
                        cd === 0 &&
                        inspectedUnit.sp >= effSp;
                      const active =
                        selectedUid === inspectedUnit.uid &&
                        actionMode.kind === 'SKILL' &&
                        actionMode.skill.id === sk.id;

                      return (
                        <button
                          key={sk.id}
                          type="button"
                          disabled={!canCast}
                          onClick={() => {
                            if (!canCast) return;
                            setSelectedUid(inspectedUnit.uid);
                            setActionMode(active ? { kind: 'MOVE_OR_ATTACK' } : { kind: 'SKILL', skill: sk });
                          }}
                          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
                            active
                              ? 'bg-[#2C2418] border-[#D4A853] text-[#F5E6C8]'
                              : canCast
                              ? 'bg-[#16191E] border-[#2C333F] hover:border-[#D4A853] text-[#EAE6DF] cursor-pointer'
                              : 'bg-[#14171C] border-[#222730] text-[#AEB5C0] cursor-default'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <SkillTypeIcon type={sk.type} color={elem.color} />
                            <span className="font-semibold truncate">{sk.name}</span>
                            <span
                              className="text-[10px] font-mono-num font-bold shrink-0"
                              style={{ color: gradeColor }}
                            >
                              {grade}등급
                            </span>
                          </span>
                          <span className="text-[10px] font-mono-num text-[#9EA4B0] shrink-0">
                            {SKILL_TYPE_SHORT[sk.type]} ·{' '}
                            <span style={{ color: elem.color }}>{elem.hanja}</span> ·{' '}
                            {cd > 0 ? `쿨 ${cd}T` : `SP ${effSp}`} · 사{sk.range}
                            {sk.aoeRadius > 0 ? `·범${sk.aoeRadius}` : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Squad Roster Switcher */}
                <div className="pt-2 border-t border-[#2A303B] space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-bold text-[#4CA97E] mr-1">아군</span>
                    {allyUnits.map((u) => {
                      const isSel = selectedUid === u.uid;
                      const isIns = inspectUid === u.uid;
                      return (
                        <button
                          key={u.uid}
                          onClick={() => {
                            setSelectedUid(u.uid);
                            setInspectUid(u.uid);
                            setActionMode({ kind: 'MOVE_OR_ATTACK' });
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-medium border cursor-pointer whitespace-nowrap ${
                            isSel
                              ? 'bg-[#282216] border-[#D4A853] text-[#F5E6C8]'
                              : isIns
                              ? 'bg-[#1D2532] border-[#4F94D4] text-[#EAE6DF]'
                              : u.hasActed
                              ? 'bg-[#14171C] border-[#232833] text-[#6E7685]'
                              : 'bg-[#16191E] border-[#2A303B] text-[#EAE6DF]'
                          }`}
                        >
                          {u.name} {Math.round((u.hp / u.stats.maxHp) * 100)}%
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-bold text-[#E05A47] mr-1">적군</span>
                    {enemyUnits.map((u) => (
                      <button
                        key={u.uid}
                        onClick={() => setInspectUid(u.uid)}
                        className={`px-2 py-0.5 rounded text-[10px] font-medium border cursor-pointer whitespace-nowrap ${
                          inspectUid === u.uid
                            ? 'bg-[#2C1A1D] border-[#E05A47] text-[#F5B7B1]'
                            : 'bg-[#16191E] border-[#282E39] text-[#C6CBD4]'
                        }`}
                      >
                        {u.isBoss ? '★' : ''}
                        {u.name} {Math.round((u.hp / u.stats.maxHp) * 100)}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mini Chronicle Feed */}
                <div className="pt-2 border-t border-[#262C37] space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-[#9EA4B0]">최근 교전</span>
                    <button
                      onClick={() => setSidebarTab('LOG')}
                      className="text-[#D4A853] hover:underline cursor-pointer"
                    >
                      전체 보기
                    </button>
                  </div>
                  {logs.slice(0, 3).map((log) => (
                    <div key={log.id} className="text-[11px] text-[#AEB5C0] truncate">
                      <span className="font-mono-num text-[#6E7685] mr-1">T{log.turn}</span>
                      {log.text}
                    </div>
                  ))}
                </div>
              </>
            )}

            {sidebarTab === 'TACTICS' && (
              <div className="space-y-3 text-xs">
                {(() => {
                  const tacticUnit =
                    inspectedUnit?.team === 'ALLY' ? inspectedUnit : hudUnit;
                  const tacticFormId: FormationId = tacticUnit?.formationId ?? hudFormId;
                  const tacticForm = FORMATIONS[tacticFormId];
                  const tacticMatchup = getFormationMatchup(tacticFormId, enemyFormationId);
                  return (
                    <div className="rounded-lg bg-[#16191E] border border-[#D4A853]/45 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#F3EFE8]">
                          {tacticUnit ? `${tacticUnit.name} · ` : '아군 '}
                          {tacticForm.name}({tacticForm.roleTag}) Lv.{getDocLv(tacticFormId)}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            tacticMatchup.relation === 'ADVANTAGE'
                              ? 'text-[#4CA97E]'
                              : tacticMatchup.relation === 'DISADVANTAGE'
                              ? 'text-[#E05A47]'
                              : 'text-[#9EA4B0]'
                          }`}
                        >
                          vs 적 {FORMATIONS[enemyFormationId].name} ({tacticMatchup.label})
                        </span>
                      </div>
                      <div className="text-[11px] text-[#4CA97E]">{tacticForm.frontBonusLabel}</div>
                      <div className="text-[11px] text-[#4F94D4]">{tacticForm.backBonusLabel}</div>
                      <div className="text-[10px] text-[#D4A853] pt-0.5 leading-relaxed">
                        8진 상성: 각 진법은 3종에 우위(+24%·치명+8%·관통10%), 3종에 불리(-20%·치명-5%)
                      </div>

                      {allyUnits.length > 0 && (
                        <div className="pt-2 border-t border-[#262C37] space-y-1">
                          <div className="text-[10px] font-semibold text-[#9EA4B0]">부대별 운용 진형 현황</div>
                          <div className="grid grid-cols-2 gap-1">
                            {allyUnits.map((au) => {
                              const uFid = au.formationId ?? formationId;
                              const uMatch = getFormationMatchup(uFid, enemyFormationId);
                              return (
                                <button
                                  key={au.uid}
                                  type="button"
                                  onClick={() => {
                                    setSelectedUid(au.uid);
                                    setInspectUid(au.uid);
                                  }}
                                  className={`flex items-center justify-between gap-1 px-2 py-1 rounded border text-[10px] cursor-pointer ${
                                    tacticUnit?.uid === au.uid
                                      ? 'bg-[#282216] border-[#D4A853] text-[#F5E6C8]'
                                      : 'bg-[#12151B] border-[#252B36] text-[#C6CBD4] hover:border-[#3A4354]'
                                  }`}
                                >
                                  <span className="font-bold truncate">{au.name}</span>
                                  <span
                                    className={`shrink-0 ${
                                      uMatch.relation === 'ADVANTAGE'
                                        ? 'text-[#4CA97E]'
                                        : uMatch.relation === 'DISADVANTAGE'
                                        ? 'text-[#E05A47]'
                                        : 'text-[#9EA4B0]'
                                    }`}
                                  >
                                    {FORMATIONS[uFid].name}({uMatch.relation === 'ADVANTAGE' ? '우위' : uMatch.relation === 'DISADVANTAGE' ? '불리' : '대등'})
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="rounded-lg bg-[#16191E] border border-[#282E39] p-3 space-y-1">
                  <div className="font-bold text-[#EAE6DF]">전술 상태이상</div>
                  <div className="text-[11px] text-[#E05A47]">· 화상: 매 턴 8% 화염 피해 (강풍/등갑군 추가, 비 약화)</div>
                  <div className="text-[11px] text-[#F5B041]">· 혼란: 이동 · 공격 · 반격 불가</div>
                  <div className="text-[11px] text-[#9EA4B0]">· 궤주: 방어 -40%, 피해 +25%, 매 턴 병력 8% 붕괴</div>
                </div>

                <div className="rounded-lg bg-[#16191E] border border-[#282E39] p-3 space-y-1">
                  <div className="font-bold text-[#EAE6DF]">치명타 상한 규칙</div>
                  <div className="text-[11px] text-[#F5B041]">· 천하무쌍(80% 고정): 여포 + 극살극 Lv.8+ + 언월진</div>
                  <div className="text-[11px] text-[#D4A853]">· 극살의 예기(65%): 극살극 Lv.8+</div>
                  <div className="text-[11px] text-[#E05A47]">· 배수진(60%): 불굴의 투지(HP≤50%)</div>
                  <div className="text-[11px] text-[#4CA97E]">· 월영쇄(55%): 언월진 + S★ / 변종 Lv.5+</div>
                </div>

                <div className="rounded-lg bg-[#16191E] border border-[#282E39] p-3 space-y-1">
                  <div className="font-bold text-[#EAE6DF]">오행 상극 (+30% / -20%)</div>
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

                <div className="rounded-lg bg-[#16191E] border border-[#282E39] p-3 space-y-1">
                  <div className="font-bold text-[#EAE6DF]">기상 ({WEATHER_INFO[mission.weather].name}) · 지형 효과</div>
                  <div className="text-[11px] text-[#D4A853] pb-1">{WEATHER_INFO[mission.weather].effectDesc}</div>
                  {Object.entries(TERRAIN_INFO).map(([key, info]) => (
                    <div key={key} className="text-[11px] text-[#AEB5C0]">
                      <strong className="text-[#EAE6DF]">{info.name}:</strong> {info.desc}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sidebarTab === 'LOG' && (
              <div className="space-y-1.5">
                {logs.map((log) => {
                  const toneColor =
                    log.tone === 'CRIT'
                      ? 'text-[#D4A853]'
                      : log.tone === 'SYNERGY' || log.tone === 'HEAL'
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
            )}
          </div>
        </div>
      </div>

      {/* Post-Battle RPG Result Summary Modal (with Advance Day option) */}
      {summary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-[#16191E] border border-[#2F3642] p-6 space-y-5 shadow-2xl">
            <div className="border-b border-[#2A303B] pb-4 flex items-center justify-between gap-4">
              <div>
                <p className={`text-xs font-semibold ${summary.victory ? 'text-[#4CA97E]' : 'text-[#E05A47]'}`}>
                  {summary.victory ? '전투 승리' : '전술 후퇴'} · {summary.turnsTaken}턴 소요
                </p>
                <h2 className="text-2xl font-bold text-[#F3EFE8] mt-0.5">{summary.mission.title} 결과</h2>
              </div>
              <div className="text-right font-mono-num text-xs text-[#C6CBD4] space-y-0.5">
                <div>
                  은화 +{summary.goldEarned} · 위명 +{summary.fameEarned} · 제련석 +{summary.stonesEarned} · 공훈인장{' '}
                  <strong className="text-[#F5B041]">+{summary.sealsEarned}</strong>
                </div>
                <div className="text-[#9EA4B0]">
                  목재 +{summary.woodEarned} · 철광 +{summary.ironEarned} · 석재 +{summary.stoneMatEarned}
                  {summary.ticketsEarned > 0 && ` · 등용패 +${summary.ticketsEarned}`}
                </div>
              </div>
            </div>

            {/* Individual Hero EXP & Level Up */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-[#EAE6DF]">참전 영웅 성장 기록</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {summary.heroExpGains.map((g) => {
                  const tpl = HERO_TEMPLATES[g.heroId];
                  const heroRef = roster[g.heroId];
                  return (
                    <div
                      key={g.heroId}
                      className="flex items-center gap-3 p-3 rounded-lg bg-[#1C2026] border border-[#282E39]"
                    >
                      <HeroPortrait
                        src={tpl.portraitUrl}
                        name={tpl.name}
                        element={tpl.element}
                        promotionTier={heroRef?.promotionTier ?? 0}
                        awakened={Boolean(heroRef?.legendAwakened)}
                        size="xs"
                      />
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => onFinishBattle(summary, true)}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-lg bg-[#2E8B6E] hover:bg-[#38A381] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                <SunMedium className="w-4 h-4" />
                전투 종료 & 하루 보내기 (+1일·보급)
              </button>
              <button
                onClick={() => onFinishBattle(summary, false)}
                className="py-3 px-4 rounded-lg bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] text-sm font-bold transition-colors cursor-pointer"
              >
                보상 수령 후 본영 복귀 (상단에서 하루 가능)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
