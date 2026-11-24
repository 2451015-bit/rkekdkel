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
  Bot,
  Undo2,
  Gauge,
  SunMedium,
  Mountain,
  Info,
  X,
  BookOpen,
  Star,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  COMBO_SKILLS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MASTER_FEATURES,
  MILITARY_BOOK_DROPS,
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
  ComboSkillDef,
  Faction,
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
  MILITARY_BOOK_GRADE_BY_DIFFICULTY,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  computeBarrageProfile,
  computeMindAbsorbOutcome,
  computeWhiteHorseChainThrustCount,
  computeWhiteHorseEnemyScale,
  evaluateCollections,
  getAdjacentBondedAllies,
  getCoopSurroundingAllies,
  getCoveringSpearman,
  getEffectiveAttackRange,
  getElementMultiplier,
  getFormationRowBonus,
  getHeroActiveTroopClass,
  getHeroAffectionCap,
  getHeroMasterFeatureCap,
  getHeroMasterFeatureTotals,
  getHeroMasterGrade,
  getHeroMasterTierDef,
  getHeroMilitaryBookTotals,
  getHeroTroopVariantLevel,
  getPromotionLabel,
  getReachableTiles,
  getRequiredExpForNextLevel,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeColor,
  getSkillPowerMultiplier,
  getSquadSynergySummary,
  getSupportingArchers,
  getTroopMultiplier,
  getUnitLiveCritProfile,
  getYeonjuArrowCount,
  getZhaoyunMasterTierDef,
  isWhiteHorseSealUnit,
  isZhaoyunAwakened,
  manhattanDist,
  previewAttackDamage,
} from '../utils/combatMath';
import { playSfx } from '../utils/sound';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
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
  compact?: boolean;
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

type InfoModalTab = 'ABILITY' | 'TREASURE' | 'MASTER' | 'BOOK';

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

type ActingAnimKind = 'LUNGE_R' | 'LUNGE_L' | 'LUNGE_U' | 'LUNGE_D' | 'CAST';
type HitAnimKind = 'HIT' | 'CRIT';
type CellVfxKind =
  | 'BURST'
  | 'ARROW'
  | 'HEAL'
  | 'CRIT_SLASH'
  | 'COOP_SLASH'
  | 'FIRE'
  | 'WATER'
  | 'WOOD'
  | 'METAL'
  | 'EARTH'
  | 'DRAIN';

interface CellVfx {
  id: string;
  x: number;
  y: number;
  kind: CellVfxKind;
  color: string;
}

interface BarrageOverlayState {
  id: string;
  casterName: string;
  isEnhanced: boolean;
  volleyCount: number;
}

interface ImpactBannerState {
  id: string;
  title: string;
  subtitle: string;
  color: string;
}

function getDirectionalLunge(fromX: number, fromY: number, toX: number, toY: number): ActingAnimKind {
  const dx = toX - fromX;
  const dy = toY - fromY;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'LUNGE_R' : 'LUNGE_L';
  }
  return dy >= 0 ? 'LUNGE_D' : 'LUNGE_U';
}

function getSkillVfxKind(skill: SkillDef): CellVfxKind {
  if (skill.id === 'tac_mind_absorb') return 'DRAIN';
  if (skill.type === 'HEAL') return 'HEAL';
  switch (skill.element) {
    case 'FIRE':
      return 'FIRE';
    case 'WATER':
      return 'WATER';
    case 'WOOD':
      return 'WOOD';
    case 'METAL':
      return 'METAL';
    case 'EARTH':
      return 'EARTH';
    default:
      return 'BURST';
  }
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

const FACTION_BADGE: Record<Faction | 'ENEMY', { label: string; bg: string; border: string; text: string }> = {
  SHU: { label: '촉', bg: '#1F4F37', border: '#55B985', text: '#DFFFEA' },
  WEI: { label: '위', bg: '#1D3E69', border: '#5D9CEC', text: '#E4F1FF' },
  WU: { label: '오', bg: '#6E2222', border: '#E06B6B', text: '#FFE8E8' },
  WARLORD: { label: '군', bg: '#5C451C', border: '#E4B85B', text: '#FFF4D6' },
  ENEMY: { label: '적', bg: '#5C1B1B', border: '#E05A47', text: '#FFE4E0' },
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
  compact = false,
  onFinishBattle,
  onRetreat,
}) => {
  const [tiles, setTiles] = useState<TerrainType[][]>(() => mission.tiles.map((row) => [...row]));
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

        const { core, derived } = calculateHeroCoreAndDerived(hero, inventory, buildings, {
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

        const featureTotals = getHeroMasterFeatureTotals(hero.unlockedMasterFeatureIds ?? []);
        const startSp = Math.min(
          derived.maxSp,
          50 + (hasAuraTeam ? 15 : 0) + synStartSp + colEval.bonuses.startSp + featureTotals.startSp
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

        const weaponInstId = hero.equippedItems?.WEAPON;
        const weaponInv = weaponInstId ? inventory.find((i) => i.instanceId === weaponInstId) : undefined;
        const equippedWeaponTemplateId = weaponInv?.templateId;

        const troopInstId = hero.equippedItems?.TROOP;
        const troopInv = troopInstId ? inventory.find((i) => i.instanceId === troopInstId) : undefined;
        const equippedTroopTemplateId = troopInv?.templateId;

        const isZhaoyun = slot.heroId === 'zhaoyun';
        const masterGrade = getHeroMasterGrade(hero);
        const zhaoyunGrade = isZhaoyun ? masterGrade : undefined;
        const isZyAwakened = isZhaoyunAwakened(hero);
        const awakenedSkillId = isZyAwakened ? tpl.awakenedSkillId : undefined;
        const heroSkillLevels = { ...hero.skillLevels };
        if (isZyAwakened && awakenedSkillId) {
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
          masterGrade,
          zhaoyunMasterGrade: zhaoyunGrade,
          unlockedMasterFeatureIds: [...(hero.unlockedMasterFeatureIds ?? [])],
          legendAwakened: isZyAwakened,
          classVariantLevel: variantLv,
          specialTroopId: hero.equippedSpecialTroopId,
          specialTroopLevel: hero.equippedSpecialTroopId
            ? hero.specialTroopLevels?.[hero.equippedSpecialTroopId] ?? 1
            : undefined,
          equippedBookIds: hero.equippedBookIds ?? [],
          bookLevels: hero.bookLevels ?? {},
          hasLubuCollectionAoe: slot.heroId === 'lubu' && colEval.hasLubuMasterAoe,
          equippedItemNames,
          equippedWeaponTemplateId,
          equippedTroopTemplateId,
          affection: hero.affection ?? 0,
          str: core.str,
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
  const [ringUnitUid, setRingUnitUid] = useState<string | null>(null);
  const [showRingSkills, setShowRingSkills] = useState(false);
  const [infoModalUid, setInfoModalUid] = useState<string | null>(null);
  const [infoModalTab, setInfoModalTab] = useState<InfoModalTab>('ABILITY');
  const [selectedInfoSkillId, setSelectedInfoSkillId] = useState<string | null>(null);
  const [showInfoBio, setShowInfoBio] = useState(false);

  const [battleSpeed, setBattleSpeed] = useState<1 | 2>(1);
  const [continuousAuto, setContinuousAuto] = useState(false);
  const [autoRunning, setAutoRunning] = useState(false);

  const [actionMode, setActionMode] = useState<ActionMode>({ kind: 'MOVE_OR_ATTACK' });
  const [cantoUnitUid, setCantoUnitUid] = useState<string | null>(null);
  const [undoMove, setUndoMove] = useState<UndoMoveSnapshot | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);
  const [battleCry, setBattleCry] = useState<string | null>(null);
  const [floatingPopups, setFloatingPopups] = useState<FloatingPopup[]>([]);
  const [flashingUids, setFlashingUids] = useState<Record<string, boolean>>({});
  const [actingAnims, setActingAnims] = useState<Record<string, ActingAnimKind>>({});
  const [hitAnims, setHitAnims] = useState<Record<string, HitAnimKind>>({});
  const [cellVfx, setCellVfx] = useState<CellVfx[]>([]);
  const [boardShake, setBoardShake] = useState(false);
  const [barrageOverlay, setBarrageOverlay] = useState<BarrageOverlayState | null>(null);
  const [impactBanner, setImpactBanner] = useState<ImpactBannerState | null>(null);
  const [killTracker, setKillTracker] = useState<Record<string, number>>({});
  const [summary, setSummary] = useState<BattleResultSummary | null>(null);

  const timersRef = useRef<number[]>([]);
  const endedRef = useRef(false);
  const continuousAutoRef = useRef(continuousAuto);
  continuousAutoRef.current = continuousAuto;
  const battleSpeedRef = useRef(battleSpeed);
  battleSpeedRef.current = battleSpeed;
  const yeonjuAssistCountRef = useRef(0);
  const assistSkillUsedUidsRef = useRef<Set<string>>(new Set());
  const latestAutoTurnRef = useRef<() => void>(() => {});
  const [failedInfoSrc, setFailedInfoSrc] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const addLog = (_text: string, _tone?: string, _t?: number) => {
    // Minimal battlefield HUD mode (Screenshot 4) suppresses verbose log drawer
  };

  const spawnPopup = (x: number, y: number, text: string, tone: FloatingPopup['tone']) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setFloatingPopups((prev) => [...prev.slice(-14), { id, x, y, text, tone }]);
    const tId = window.setTimeout(() => {
      setFloatingPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1050);
    timersRef.current.push(tId);
  };

  const triggerActingAnim = (uid: string, kind: ActingAnimKind) => {
    setActingAnims((prev) => ({ ...prev, [uid]: kind }));
    const tId = window.setTimeout(() => {
      setActingAnims((prev) => {
        const next = { ...prev };
        delete next[uid];
        return next;
      });
    }, 420);
    timersRef.current.push(tId);
  };

  const triggerHitAnim = (uid: string, kind: HitAnimKind) => {
    setHitAnims((prev) => ({ ...prev, [uid]: kind }));
    const tId = window.setTimeout(() => {
      setHitAnims((prev) => {
        const next = { ...prev };
        delete next[uid];
        return next;
      });
    }, 430);
    timersRef.current.push(tId);
  };

  const triggerCellVfx = (x: number, y: number, kind: CellVfxKind, color: string) => {
    const id = `vfx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setCellVfx((prev) => [...prev.slice(-22), { id, x, y, kind, color }]);
    const tId = window.setTimeout(() => {
      setCellVfx((prev) => prev.filter((v) => v.id !== id));
    }, 560);
    timersRef.current.push(tId);
  };

  const triggerBoardShake = () => {
    setBoardShake(true);
    const tId = window.setTimeout(() => setBoardShake(false), 380);
    timersRef.current.push(tId);
  };

  const triggerBarrageOverlay = (casterName: string, isEnhanced: boolean, volleyCount: number) => {
    const id = `barrage_${Date.now()}`;
    setBarrageOverlay({ id, casterName, isEnhanced, volleyCount });
    const tId = window.setTimeout(() => {
      setBarrageOverlay((cur) => (cur?.id === id ? null : cur));
    }, 920);
    timersRef.current.push(tId);
  };

  const triggerImpactBanner = (title: string, subtitle: string, color: string) => {
    const id = `banner_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setImpactBanner({ id, title, subtitle, color });
    const tId = window.setTimeout(() => {
      setImpactBanner((cur) => (cur?.id === id ? null : cur));
    }, 1250);
    timersRef.current.push(tId);
  };

  const triggerHitFlash = (uid: string, isCrit = false) => {
    triggerHitAnim(uid, isCrit ? 'CRIT' : 'HIT');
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

  const ringUnit = useMemo(
    () => units.find((u) => u.uid === ringUnitUid && u.hp > 0) ?? null,
    [units, ringUnitUid]
  );

  const infoUnit = useMemo(
    () => units.find((u) => u.uid === infoModalUid && u.hp > 0) ?? null,
    [units, infoModalUid]
  );

  const isSelectedCantoActive = Boolean(
    selectedUnit && cantoUnitUid === selectedUnit.uid && phase === 'ALLY'
  );

  // Reachable tiles via shared BFS
  const reachableTiles = useMemo(() => {
    if (!selectedUnit || selectedUnit.team !== 'ALLY' || phase !== 'ALLY') return new Set<string>();
    if (actionMode.kind !== 'MOVE_OR_ATTACK') return new Set<string>();

    const cantoMode = cantoUnitUid === selectedUnit.uid;
    if (!cantoMode && (selectedUnit.hasMoved || selectedUnit.hasActed)) return new Set<string>();

    return getReachableTiles({
      unit: selectedUnit,
      units,
      tiles,
      cols: COLS,
      rows: ROWS,
      budgetOverride: cantoMode ? 2 : undefined,
    });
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
      }, 220);
      timersRef.current.push(tId);
    }
  };

  // Check Victory or Defeat
  const checkBattleEnd = (nextUnits: BattleUnit[], nextKills: Record<string, number>, currentTurn: number) => {
    if (endedRef.current || phase === 'ENDED') return false;
    const alliesAlive = nextUnits.some((u) => u.team === 'ALLY' && u.hp > 0);
    const enemiesAlive = nextUnits.some((u) => u.team === 'ENEMY' && u.hp > 0);

    if (!enemiesAlive || !alliesAlive) {
      endedRef.current = true;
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
      const ticketsEarned = victory ? (mission.difficulty >= 5 ? 3 : mission.difficulty >= 3 ? 2 : 1) : 0;
      const sealsEarned = victory ? (mission.difficulty >= 5 ? 7 : mission.difficulty + 1) : 1;

      const heroExpGains = activeHeroIds
        .filter((hid) => Boolean(roster[hid]))
        .map((hid) => {
          const hero = roster[hid];
          const kills = nextKills[hid] ?? 0;
          const expGained = baseExp + kills * 18;
          let simLv = hero.level;
          let simExp = hero.exp + expGained;
          while (simExp >= getRequiredExpForNextLevel(simLv) && simLv < 50) {
            simExp -= getRequiredExpForNextLevel(simLv);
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

      const droppedBookGrade = victory ? MILITARY_BOOK_GRADE_BY_DIFFICULTY[mission.difficulty] : undefined;
      const droppedBookCount = victory ? (mission.difficulty >= 5 ? 3 : mission.difficulty >= 3 ? 2 : 1) : 0;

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
        droppedBookGrade,
        droppedBookCount,
      });
      return true;
    }
    return false;
  };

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
      setRingUnitUid(null);
    } else {
      setRingUnitUid(selectedUnit.uid);
      setShowRingSkills(false);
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
    setRingUnitUid(undoMove.uid);
    setShowRingSkills(false);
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
    tone: string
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

  // Shared Ally Arrow Assists:
  // 1) Hidden Sun Shangxiang + 연주 (wpn_yeonju): reacts to every ally attack (max 3x/turn) with guaranteed CRIT
  // 2) Hero-grade skill 도움 (tac_assist): reacts 1x/turn per ally having it with NO-CRIT normal arrow attack
  const triggerAllyAssists = (
    actorRef: BattleUnit,
    candidateTargets: BattleUnit[],
    nextUnits: BattleUnit[],
    nextKills: Record<string, number>
  ) => {
    if (actorRef.team !== 'ALLY') return;

    const pickTarget = (): BattleUnit | undefined => {
      const aliveCandidate = candidateTargets.find((c) => c.hp > 0);
      if (aliveCandidate) return aliveCandidate;
      return nextUnits
        .filter((u) => u.team === 'ENEMY' && u.hp > 0)
        .sort(
          (a, b) =>
            manhattanDist(actorRef.x, actorRef.y, a.x, a.y) -
            manhattanDist(actorRef.x, actorRef.y, b.x, b.y)
        )[0];
    };

    // A. Sun Shangxiang + 연주 hidden guaranteed-crit assist (up to 3 times per ally turn)
    if (yeonjuAssistCountRef.current < 3) {
      const ssx = nextUnits.find(
        (u) =>
          u.team === 'ALLY' &&
          u.hp > 0 &&
          u.uid !== actorRef.uid &&
          u.heroId === 'sunshangxiang' &&
          u.equippedWeaponTemplateId === 'wpn_yeonju' &&
          !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
      );
      if (ssx) {
        const target = pickTarget();
        if (target) {
          const ssxForm: FormationId = ssx.formationId ?? formationId;
          const targetForm: FormationId = target.formationId ?? enemyFormationId;
          const forecast = previewAttackDamage({
            attacker: ssx,
            defender: target,
            allUnits: nextUnits,
            bonds,
            weather: mission.weather,
            targetTerrain: tiles[target.y][target.x],
            attackerTerrain: tiles[ssx.y][ssx.x],
            formationId: ssxForm,
            attackerFormationId: ssxForm,
            defenderFormationId: targetForm,
            formationLevel: getDocLv(ssxForm),
            formationLevels,
          });
          const assistDmg = Math.max(18, Math.round(forecast.estimatedDamage * 0.85 * 1.55));
          yeonjuAssistCountRef.current += 1;
          target.hp = Math.max(0, target.hp - assistDmg);
          triggerActingAnim(ssx.uid, 'LUNGE_R');
          triggerCellVfx(target.x, target.y, 'ARROW', '#F5B041');
          triggerHitFlash(target.uid, true);
          playSfx('crit');
          spawnPopup(
            target.x,
            target.y,
            `연주 지원 치명 -${assistDmg} (${yeonjuAssistCountRef.current}/3)`,
            'CRIT'
          );
          if (target.hp === 0) {
            nextKills[ssx.heroId] = (nextKills[ssx.heroId] ?? 0) + 1;
          }
        }
      }
    }

    // B. Hero-grade skill '도움' (tac_assist): 1x per ally turn per unit, strictly NO crit normal attack
    const assistHelpers = nextUnits.filter(
      (u) =>
        u.team === 'ALLY' &&
        u.hp > 0 &&
        u.uid !== actorRef.uid &&
        !assistSkillUsedUidsRef.current.has(u.uid) &&
        !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
        (u.equippedSkillIds.includes('tac_assist') || u.signatureSkillId === 'tac_assist')
    );

    for (const helper of assistHelpers) {
      const target = pickTarget();
      if (!target) break;
      const helperForm: FormationId = helper.formationId ?? formationId;
      const targetForm: FormationId = target.formationId ?? enemyFormationId;
      const forecast = previewAttackDamage({
        attacker: helper,
        defender: target,
        allUnits: nextUnits,
        bonds,
        weather: mission.weather,
        targetTerrain: tiles[target.y][target.x],
        attackerTerrain: tiles[helper.y][helper.x],
        formationId: helperForm,
        attackerFormationId: helperForm,
        defenderFormationId: targetForm,
        formationLevel: getDocLv(helperForm),
        formationLevels,
      });
      // Strictly non-crit normal arrow assist (powerRatio 0.72)
      const assistDmg = Math.max(12, Math.round(forecast.estimatedDamage * 0.72));
      assistSkillUsedUidsRef.current.add(helper.uid);
      target.hp = Math.max(0, target.hp - assistDmg);
      triggerActingAnim(helper.uid, 'LUNGE_R');
      triggerCellVfx(target.x, target.y, 'ARROW', '#BA85E8');
      triggerHitFlash(target.uid, false);
      playSfx('hit');
      spawnPopup(target.x, target.y, `도움 지원 -${assistDmg}`, 'DAMAGE');
      if (target.hp === 0) {
        nextKills[helper.heroId] = (nextKills[helper.heroId] ?? 0) + 1;
      }
    }
  };

  // 백마 철현인장: 상대를 처치할 때마다 공격 횟수가 증가하며 창으로 찌르듯 연쇄 격파
  const triggerWhiteHorseChainThrusts = (
    attackerRef: BattleUnit,
    nextUnits: BattleUnit[],
    nextKills: Record<string, number>,
    initialKills: number,
    attFormation: FormationId
  ) => {
    if (!isWhiteHorseSealUnit(attackerRef) || initialKills <= 0 || attackerRef.hp <= 0) return;
    const variantLv = attackerRef.classVariantLevel ?? 1;
    let remainingThrusts = Math.min(6, computeWhiteHorseChainThrustCount(initialKills, variantLv));
    let executed = 0;

    while (remainingThrusts > 0 && executed < 6) {
      remainingThrusts--;
      executed++;
      const reachRange = Math.max(3, getEffectiveAttackRange(attackerRef, tiles[attackerRef.y][attackerRef.x]));
      const nextTarget = nextUnits
        .filter(
          (u) =>
            u.team !== attackerRef.team &&
            u.hp > 0 &&
            manhattanDist(attackerRef.x, attackerRef.y, u.x, u.y) <= reachRange
        )
        .sort(
          (a, b) =>
            manhattanDist(attackerRef.x, attackerRef.y, a.x, a.y) -
              manhattanDist(attackerRef.x, attackerRef.y, b.x, b.y) || a.hp - b.hp
        )[0];

      if (!nextTarget) break;

      const defFormation: FormationId =
        nextTarget.team === 'ALLY' ? (nextTarget.formationId ?? formationId) : enemyFormationId;
      const preview = previewAttackDamage({
        attacker: attackerRef,
        defender: nextTarget,
        allUnits: nextUnits,
        bonds,
        weather: mission.weather,
        targetTerrain: tiles[nextTarget.y][nextTarget.x],
        attackerTerrain: tiles[attackerRef.y][attackerRef.x],
        formationId: attFormation,
        attackerFormationId: attFormation,
        defenderFormationId: defFormation,
        formationLevel: getDocLv(attFormation),
        formationLevels,
      });

      const nearbyCount = nextUnits.filter(
        (u) => u.team !== attackerRef.team && u.hp > 0 && manhattanDist(u.x, u.y, nextTarget.x, nextTarget.y) <= 2
      ).length;
      const whScale = computeWhiteHorseEnemyScale(Math.max(1, nearbyCount), variantLv);
      const thrustDmg = Math.max(12, Math.round(preview.estimatedDamage * 0.92 * whScale.damageMult));

      nextTarget.hp = Math.max(0, nextTarget.hp - thrustDmg);
      triggerActingAnim(attackerRef.uid, attackerRef.team === 'ALLY' ? 'LUNGE_R' : 'LUNGE_L');
      triggerCellVfx(nextTarget.x, nextTarget.y, 'BURST', '#E5BC66');
      triggerHitFlash(nextTarget.uid, true);
      spawnPopup(nextTarget.x, nextTarget.y, `철현 창격 -${thrustDmg}`, 'CRIT');
      addLog(
        `[백마 철현인장 · 연쇄 창격 ${executed}회] ${attackerRef.name} → ${nextTarget.name} ${thrustDmg} 관통 피해!`,
        'CRIT'
      );

      if (nextTarget.hp === 0) {
        if (attackerRef.team === 'ALLY') {
          nextKills[attackerRef.heroId] = (nextKills[attackerRef.heroId] ?? 0) + 1;
        }
        spawnPopup(nextTarget.x, nextTarget.y, '연쇄 격파!', 'CRIT');
        addLog(`${nextTarget.name} 연쇄 창격으로 격파!`, 'VICTORY');
        remainingThrusts = Math.min(6 - executed, remainingThrusts + 1);
      }
    }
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

    const liveCrit = getUnitLiveCritProfile(attacker, attacker.team === 'ALLY' ? attFormation : undefined);
    const isYeonju = attacker.equippedWeaponTemplateId === 'wpn_yeonju';
    const arrowCount = isYeonju
      ? getYeonjuArrowCount(attacker.str ?? Math.round(attacker.stats.atk * 0.75))
      : 1;

    let dmg = 0;
    let isCrit = false;
    let critCount = 0;

    if (isYeonju) {
      const perArrowBase = Math.max(8, Math.round(preview.estimatedDamage * 0.32));
      for (let i = 0; i < arrowCount; i++) {
        const hitRoll = Math.random() * 100;
        let arrowDmg = perArrowBase;
        if (hitRoll < Math.max(0, Math.min(45, evadeChance - 12))) {
          arrowDmg = Math.round(arrowDmg * 0.45);
        } else if (Math.random() * 100 < preview.estimatedCritRate) {
          critCount += 1;
          arrowDmg = Math.round(arrowDmg * 1.55);
        }
        dmg += arrowDmg;
      }
      isCrit = critCount > 0;
    } else {
      const hitRoll = Math.random() * 100;
      dmg = preview.estimatedDamage;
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
    }

    const isRangedShot = isYeonju || TROOP_CLASSES[attacker.troopClass].family === 'ARCHER';
    triggerActingAnim(attacker.uid, getDirectionalLunge(attacker.x, attacker.y, defender.x, defender.y));
    if (isYeonju) {
      const burstVisuals = Math.min(3, arrowCount);
      for (let i = 0; i < burstVisuals; i++) {
        const tId = window.setTimeout(() => {
          triggerCellVfx(defender.x, defender.y, 'ARROW', isCrit ? '#F5B041' : '#E8D5B3');
        }, i * 85);
        timersRef.current.push(tId);
      }
    } else {
      triggerCellVfx(defender.x, defender.y, isRangedShot ? 'ARROW' : 'BURST', isCrit ? '#F5B041' : '#E05A47');
    }

    if (isCrit) {
      triggerBoardShake();
      triggerCellVfx(defender.x, defender.y, 'CRIT_SLASH', '#F5B041');
      triggerImpactBanner('치명 일격!', `${attacker.name} → ${defender.name} (${dmg} 피해)`, '#F5B041');
    }

    playSfx(isCrit ? 'crit' : 'hit');
    triggerHitFlash(defender.uid, isCrit);
    spawnPopup(
      defender.x,
      defender.y,
      isYeonju
        ? `연주 ${arrowCount}연사 -${dmg}${critCount > 0 ? ` (치명${critCount})` : ''}`
        : isCrit
        ? `치명 일격 -${dmg}!`
        : `-${dmg}`,
      isCrit ? 'CRIT' : 'DAMAGE'
    );

    const nextUnits = snapshotUnits.map((u) => ({ ...u }));
    const attRef = nextUnits.find((u) => u.uid === attacker.uid)!;
    const defRef = nextUnits.find((u) => u.uid === defender.uid)!;
    const nextKills = { ...snapshotKills };

    const isWhiteHorse = isWhiteHorseSealUnit(attRef);
    let spReward = 12;
    if (isWhiteHorse) {
      const nearbyEnemies = Math.max(
        1,
        nextUnits.filter(
          (u) => u.team !== attRef.team && u.hp > 0 && manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 2
        ).length
      );
      const whScale = computeWhiteHorseEnemyScale(nearbyEnemies, attRef.classVariantLevel ?? 1);
      dmg = Math.max(8, Math.round(dmg * whScale.damageMult));
      spReward = whScale.spGain;
      if (whScale.isSingleTargetPenalty) {
        addLog(`[백마 철현인장] 단일 개체 전투로 피해·기력 효율 감소 (기력 +${spReward})`, 'INFO');
      } else {
        addLog(
          `[백마 철현인장 · 다수전] 적 ${nearbyEnemies}부대 포착! 위력 ×${whScale.damageMult} · 기력 +${spReward}`,
          'SYNERGY'
        );
      }
    }

    defRef.hp = Math.max(0, defRef.hp - dmg);
    attRef.hasActed = true;
    attRef.hasMoved = true;
    attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + spReward);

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

    // 3-B. 연주(손상향 3회 치명 지원) + 영웅등급 스킬 [도움] 반응
    triggerAllyAssists(attRef, [defRef], nextUnits, nextKills);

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
      triggerActingAnim(defRef.uid, 'LUNGE_L');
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
    let basicKillsThisAction = 0;
    if (defRef.hp === 0) {
      killedPrimary = true;
      basicKillsThisAction += 1;
      nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
      spawnPopup(defRef.x, defRef.y, '격파!', 'CRIT');
      addLog(`${defRef.name} 격파!`, 'VICTORY');
      if (attRef.traits.includes('swift_raid')) {
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 25);
        attRef.statuses.push({ type: 'ATK_UP', turns: 2 });
      }
    }

    if (isWhiteHorse && basicKillsThisAction > 0) {
      triggerWhiteHorseChainThrusts(attRef, nextUnits, nextKills, basicKillsThisAction, attFormation);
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
    const skillVfxKind = getSkillVfxKind(skill);
    triggerActingAnim(casterRef.uid, 'CAST');
    triggerCellVfx(tx, ty, skillVfxKind, ELEMENT_INFO[skill.element].color);
    triggerImpactBanner(
      `${skill.name} [${skillGrade}]`,
      `${casterRef.name} 전술 발동!`,
      ELEMENT_INFO[skill.element].color
    );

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
        triggerCellVfx(ally.x, ally.y, 'HEAL', '#4CA97E');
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
        triggerCellVfx(ally.x, ally.y, skillVfxKind, ELEMENT_INFO[skill.element].color);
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
    const nextKills = { ...snapshotKills };
    const castFormation: FormationId = casterRef.team === 'ALLY' ? (casterRef.formationId ?? formationId) : enemyFormationId;
    const casterTerrain = nextTiles[casterRef.y][casterRef.x];

    // Special Case 1: [난사] (tac_barrage)
    if (skill.id === 'tac_barrage') {
      const preCastSp = casterRef.sp + effSpCost; // total SP prior to standard deduction
      const profile = computeBarrageProfile({
        caster: { ...casterRef, sp: preCastSp },
        variantLevel: casterRef.classVariantLevel ?? 1,
      });
      // Consumes ALL mana/SP!
      casterRef.sp = 0;

      // Full-battlefield falling arrow storm + micro-shake!
      triggerBoardShake();
      triggerBarrageOverlay(casterRef.name, profile.appliesWhiteHorseCharge, profile.volleyCount);
      triggerImpactBanner(
        profile.appliesWhiteHorseCharge
          ? `백마 철현 난사 (${profile.volleyCount}연사)!`
          : '사방 무차별 난사!',
        `${casterRef.name} · 기력 ${profile.consumedSp} 전량 방출`,
        profile.appliesWhiteHorseCharge ? '#60A5FA' : '#F5B041'
      );

      // 8-direction 사방 targets around caster (chebyshev dist === 1)
      const ringAll = nextUnits.filter(
        (u) =>
          u.hp > 0 &&
          u.uid !== casterRef.uid &&
          Math.max(Math.abs(u.x - casterRef.x), Math.abs(u.y - casterRef.y)) <= 1
      );
      const barrageTargets = profile.hitsAllies
        ? ringAll
        : ringAll.filter((u) => u.team !== casterRef.team);

      const enemyHitList = barrageTargets.filter((u) => u.team !== casterRef.team);
      const whScale = profile.appliesWhiteHorseCharge
        ? computeWhiteHorseEnemyScale(Math.max(1, enemyHitList.length), casterRef.classVariantLevel ?? 1)
        : { damageMult: 1, spGain: 0, isSingleTargetPenalty: false };

      let barrageKills = 0;
      const survivingEnemyTargets: BattleUnit[] = [];

      addLog(
        `${casterRef.name} [난사 ${skillGrade}] 발동! 기력 ${profile.consumedSp} 전량 소모${
          profile.appliesWhiteHorseCharge
            ? ` · 백마 철현 ${profile.volleyCount}연사 (아군 무피해)`
            : ' · 사방 무차별 사격!'
        }`,
        'SYNERGY'
      );

      barrageTargets.forEach((target) => {
        const defFormation: FormationId =
          target.team === 'ALLY' ? (target.formationId ?? formationId) : enemyFormationId;
        const preview = previewAttackDamage({
          attacker: casterRef,
          defender: target,
          allUnits: nextUnits,
          bonds,
          weather: mission.weather,
          targetTerrain: nextTiles[target.y][target.x],
          attackerTerrain: casterTerrain,
          skill,
          formationId: castFormation,
          attackerFormationId: castFormation,
          defenderFormationId: defFormation,
          formationLevel: getDocLv(castFormation),
          formationLevels,
        });

        let totalTargetDmg = 0;
        let hadCrit = false;
        for (let v = 0; v < profile.volleyCount; v++) {
          let hitDmg = Math.max(
            8,
            Math.round(preview.estimatedDamage * profile.spScaleMult * profile.perVolleyRatio * whScale.damageMult)
          );
          if (preview.estimatedCritRate > 0 && Math.random() * 100 < preview.estimatedCritRate) {
            hadCrit = true;
            hitDmg = Math.round(hitDmg * 1.55);
          }
          totalTargetDmg += hitDmg;
        }

        if (target.team === casterRef.team) {
          // Friendly fire hits for reduced-but-real damage so it's genuinely risky
          totalTargetDmg = Math.max(10, Math.round(totalTargetDmg * 0.72));
        }

        target.hp = Math.max(0, target.hp - totalTargetDmg);
        triggerCellVfx(target.x, target.y, 'ARROW', target.team === casterRef.team ? '#E05A47' : '#F5B041');
        triggerHitFlash(target.uid, hadCrit);
        spawnPopup(
          target.x,
          target.y,
          target.team === casterRef.team
            ? `오사 -${totalTargetDmg}`
            : profile.volleyCount > 1
            ? `난사×${profile.volleyCount} -${totalTargetDmg}`
            : `난사 -${totalTargetDmg}`,
          hadCrit ? 'CRIT' : 'DAMAGE'
        );

        if (target.hp === 0) {
          if (target.team !== casterRef.team) {
            barrageKills += 1;
            if (casterRef.team === 'ALLY') {
              nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
            }
            addLog(`${target.name} 난사 일격에 격파!`, 'VICTORY');
          } else {
            addLog(`아군 ${target.name}이(가) 난사 화살에 쓰러졌습니다!`, 'WARN');
          }
        } else if (target.team !== casterRef.team) {
          survivingEnemyTargets.push(target);
        }
      });

      // Gongsunzan + 백마 철현인장: SP recovery vs groups + kill-chain spear thrust
      if (profile.appliesWhiteHorseCharge && enemyHitList.length > 0) {
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + whScale.spGain);
        spawnPopup(casterRef.x, casterRef.y, `철현 SP+${whScale.spGain}`, 'INFO');
        if (barrageKills > 0) {
          triggerWhiteHorseChainThrusts(casterRef, nextUnits, nextKills, barrageKills, castFormation);
        }
      }

      // Max level (Lv.10) White Horse Seal: No counterattack & recover lost soldiers!
      if (profile.blocksCounter && profile.deadSoldierHeal > 0 && casterRef.hp > 0) {
        const healed = Math.min(profile.deadSoldierHeal, casterRef.stats.maxHp - casterRef.hp);
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + profile.deadSoldierHeal);
        spawnPopup(casterRef.x, casterRef.y, `만랩 회생 +${healed}`, 'HEAL');
        addLog(`[백마 철현인장 만랩] 반격 면역 발동 · 손실 병력 +${healed} 회복!`, 'HEAL');
      } else if (!profile.blocksCounter && survivingEnemyTargets.length > 0 && casterRef.hp > 0) {
        // Surviving enemies hit by 난사 counterattack the caster
        survivingEnemyTargets.forEach((enemy) => {
          if (casterRef.hp <= 0) return;
          if (enemy.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) return;
          const enemyEffRange = getEffectiveAttackRange(enemy, nextTiles[enemy.y][enemy.x]);
          if (manhattanDist(enemy.x, enemy.y, casterRef.x, casterRef.y) > enemyEffRange) return;
          const defFormation: FormationId =
            enemy.team === 'ALLY' ? (enemy.formationId ?? formationId) : enemyFormationId;
          const cPreview = previewAttackDamage({
            attacker: enemy,
            defender: casterRef,
            allUnits: nextUnits,
            bonds,
            weather: mission.weather,
            targetTerrain: casterTerrain,
            attackerTerrain: nextTiles[enemy.y][enemy.x],
            formationId: defFormation,
            attackerFormationId: defFormation,
            defenderFormationId: castFormation,
            formationLevel: getDocLv(defFormation),
            formationLevels,
          });
          const cDmg = Math.max(8, Math.round(cPreview.estimatedDamage * 0.45));
          applyDamageWithSpearCover(
            casterRef,
            cDmg,
            nextUnits,
            enemyEffRange === 1,
            `[난사 반격] ${enemy.name} → ${casterRef.name}`,
            'WARN'
          );
        });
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
    }

    // Special Case 2: [협동] (tac_coop_strike)
    if (skill.id === 'tac_coop_strike') {
      const targetEnemy = nextUnits.find((u) => u.hp > 0 && u.team !== casterRef.team && u.x === tx && u.y === ty);
      const surroundingAllies = targetEnemy
        ? getCoopSurroundingAllies(targetEnemy, nextUnits, casterRef.team)
        : [];
      if (!targetEnemy || surroundingAllies.length < 2) {
        // Refund & cancel cleanly if condition isn't met
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + effSpCost);
        casterRef.hasActed = false;
        casterRef.hasMoved = false;
        const nextCd = { ...casterRef.cooldowns };
        delete nextCd[skill.id];
        casterRef.cooldowns = nextCd;
        addLog(`[협동] 아군 2명 이상이 근접 포위한 적에게만 사용할 수 있습니다.`, 'WARN');
        setActionMode({ kind: 'MOVE_OR_ATTACK' });
        return { nextUnits: snapshotUnits, nextKills: snapshotKills };
      }

      const scaleMult = getSkillPowerMultiplier(skillLv);
      let combinedDmg = 0;
      triggerBoardShake();
      triggerImpactBanner(
        `협동 포위 일제공격 (${surroundingAllies.length}부대)!`,
        `${surroundingAllies.map((a) => a.name).join(' · ')} → ${targetEnemy.name}`,
        '#F5B041'
      );

      surroundingAllies.forEach((ally, idx) => {
        if (targetEnemy.hp <= 0) return;
        const allyForm: FormationId =
          ally.team === 'ALLY' ? (ally.formationId ?? formationId) : enemyFormationId;
        const defForm: FormationId =
          targetEnemy.team === 'ALLY' ? (targetEnemy.formationId ?? formationId) : enemyFormationId;
        const p = previewAttackDamage({
          attacker: ally,
          defender: targetEnemy,
          allUnits: nextUnits,
          bonds,
          weather: mission.weather,
          targetTerrain: nextTiles[targetEnemy.y][targetEnemy.x],
          attackerTerrain: nextTiles[ally.y][ally.x],
          formationId: allyForm,
          attackerFormationId: allyForm,
          defenderFormationId: defForm,
          formationLevel: getDocLv(allyForm),
          formationLevels,
        });
        const hitDmg = Math.max(14, Math.round(p.estimatedDamage * 0.85 * scaleMult));
        combinedDmg += hitDmg;
        targetEnemy.hp = Math.max(0, targetEnemy.hp - hitDmg);
        ally.sp = Math.min(ally.stats.maxSp, ally.sp + 8);
        const lungeKind = getDirectionalLunge(ally.x, ally.y, targetEnemy.x, targetEnemy.y);
        const delayMs = idx * 110;
        const tId = window.setTimeout(() => {
          triggerActingAnim(ally.uid, lungeKind);
          triggerCellVfx(targetEnemy.x, targetEnemy.y, 'COOP_SLASH', '#F5B041');
          playSfx('hit');
        }, delayMs);
        timersRef.current.push(tId);

        const popTId = window.setTimeout(() => {
          spawnPopup(
            targetEnemy.x,
            targetEnemy.y,
            idx === 0 ? `협동 포위 -${hitDmg}` : `${ally.name} 합세 -${hitDmg}`,
            'CRIT'
          );
        }, delayMs);
        timersRef.current.push(popTId);
      });

      // If caster commanded from 2 tiles away (not already in surroundingAllies), add command strike
      if (!surroundingAllies.some((a) => a.uid === casterRef.uid) && targetEnemy.hp > 0) {
        const cmdDmg = Math.max(12, Math.round(casterRef.stats.atk * 0.7 * scaleMult));
        combinedDmg += cmdDmg;
        targetEnemy.hp = Math.max(0, targetEnemy.hp - cmdDmg);
      }

      triggerHitFlash(targetEnemy.uid, true);
      addLog(
        `[협동 포위 일제공격] ${surroundingAllies.map((a) => a.name).join('·')} 합공 → ${targetEnemy.name} 총 ${combinedDmg} 피해!`,
        'SYNERGY'
      );
      if (targetEnemy.hp === 0) {
        if (casterRef.team === 'ALLY') {
          nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
        }
        spawnPopup(targetEnemy.x, targetEnemy.y, '포위 격파!', 'CRIT');
        addLog(`${targetEnemy.name} 협동 포위 격파!`, 'VICTORY');
      }

      triggerAllyAssists(casterRef, [targetEnemy], nextUnits, nextKills);
      setTiles(nextTiles);
      setKillTracker(nextKills);
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      const ended = checkBattleEnd(nextUnits, nextKills, turn);
      if (!ended && casterRef.team === 'ALLY') {
        advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      }
      return { nextUnits, nextKills };
    }

    // Special Case 3: [심공] (tac_mind_absorb)
    if (skill.id === 'tac_mind_absorb') {
      const targetEnemy = nextUnits.find((u) => u.hp > 0 && u.team !== casterRef.team && u.x === tx && u.y === ty);
      if (targetEnemy) {
        const outcome = computeMindAbsorbOutcome({
          casterMag: casterRef.stats.mag,
          skillLv,
          targetHp: targetEnemy.hp,
          casterMaxHp: casterRef.stats.maxHp,
          casterHp: casterRef.hp,
          affection: casterRef.affection ?? 0,
        });
        targetEnemy.hp = Math.max(0, targetEnemy.hp - outcome.drainDamage);
        const beforeHp = casterRef.hp;
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + outcome.totalHeal);
        const gainedHp = casterRef.hp - beforeHp;
        casterRef.statuses = [
          ...casterRef.statuses.filter((s) => s.type !== 'DEF_UP'),
          { type: 'DEF_UP', turns: 2 },
        ];
        triggerHitFlash(targetEnemy.uid);
        triggerCellVfx(targetEnemy.x, targetEnemy.y, 'DRAIN', '#60A5FA');
        triggerCellVfx(casterRef.x, casterRef.y, 'HEAL', '#4CA97E');
        spawnPopup(targetEnemy.x, targetEnemy.y, `심공 -${outcome.drainDamage}`, 'DAMAGE');
        spawnPopup(casterRef.x, casterRef.y, `회복 +${outcome.totalHeal}`, 'HEAL');
        addLog(
          `[심공 ${skillGrade}] ${casterRef.name} → ${targetEnemy.name} ${outcome.drainDamage} 흡수 (고정보장 ${outcome.fixedMinHeal} · 친화력 ${casterRef.affection ?? 0} 반영 총 +${gainedHp} 회복·방어↑)`,
          'HEAL'
        );
        if (targetEnemy.hp === 0) {
          if (casterRef.team === 'ALLY') {
            nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          }
          addLog(`${targetEnemy.name} 격파!`, 'VICTORY');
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
    }

    const enemies = affected.filter((u) => u.team !== casterRef.team);
    const liveCrit = getUnitLiveCritProfile(casterRef, casterRef.team === 'ALLY' ? castFormation : undefined, skill);

    let maxPrimaryDmg = 0;
    let totalSkillDmg = 0;
    let hadSkillCrit = false;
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
        hadSkillCrit = true;
        dmg = Math.round(dmg * 1.55);
        playSfx('crit');
      }
      if (dmg > maxPrimaryDmg) maxPrimaryDmg = dmg;
      totalSkillDmg += dmg;

      enemy.hp = Math.max(0, enemy.hp - dmg);
      triggerCellVfx(enemy.x, enemy.y, skillVfxKind, ELEMENT_INFO[skill.element].color);
      if (isCrit) {
        triggerCellVfx(enemy.x, enemy.y, 'CRIT_SLASH', '#F5B041');
      }
      triggerHitFlash(enemy.uid, isCrit);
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
    if (hadSkillCrit || skill.aoeRadius > 0 || skill.isAwakenedUltimate) {
      triggerBoardShake();
    }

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

    // Trigger ally arrow assists on offensive ally skill cast
    triggerAllyAssists(casterRef, enemies, nextUnits, nextKills);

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
    triggerActingAnim(casterRef.uid, 'CAST');
    triggerActingAnim(partnerRef.uid, 'CAST');
    triggerBoardShake();
    triggerImpactBanner(
      `인연 합동기 · ${combo.name}`,
      `${casterRef.name} · ${partnerRef.name} 동시 일격`,
      ELEMENT_INFO[combo.element].color
    );
    triggerCellVfx(tx, ty, 'CRIT_SLASH', '#F5B041');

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
      triggerCellVfx(enemy.x, enemy.y, 'CRIT_SLASH', ELEMENT_INFO[combo.element].color);
      triggerHitFlash(enemy.uid, true);
      spawnPopup(enemy.x, enemy.y, `합동 -${dmg}!`, 'CRIT');
      addLog(`[합동기 · ${combo.name}] → ${enemy.name}에게 ${dmg} 폭발 피해!`, 'CRIT');
      if (enemy.hp === 0) {
        nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
        addLog(`${enemy.name} 격파!`, 'VICTORY');
      }
    });

    // Trigger ally arrow assists on combo cast
    triggerAllyAssists(casterRef, enemies, nextUnits, nextKills);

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
          const masterRegen =
            u.team === 'ALLY'
              ? getHeroMasterTierDef(u.heroId, getHeroMasterGrade(u)).spPerTurn +
                getHeroMasterFeatureTotals(u.unlockedMasterFeatureIds ?? []).spPerTurn
              : 0;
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
            sp: Math.min(u.stats.maxSp, u.sp + baseRegen + formRegen + masterRegen + bookSpRegen + conduitRegen),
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
          yeonjuAssistCountRef.current = 0;
          assistSkillUsedUidsRef.current.clear();
          setPhase('ALLY');
          setAutoRunning(false);
          const firstReady = workingUnits.find(
            (u) => u.team === 'ALLY' && u.hp > 0 && !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
          ) ?? workingUnits.find((u) => u.team === 'ALLY' && u.hp > 0);
          if (firstReady) {
            setSelectedUid(firstReady.uid);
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
          if (!sk || sk.isPassive) return false;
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

        const enemyReach = getReachableTiles({
          unit: enemy,
          units: workingUnits,
          tiles,
          cols: COLS,
          rows: ROWS,
        });
        for (const key of enemyReach) {
          const [x, y] = key.split(',').map(Number);
          const dToTarget = manhattanDist(x, y, bestAlly.x, bestAlly.y);
          if (dToTarget >= enemyEffRange && dToTarget < minD) {
            minD = dToTarget;
            bestPos = { x, y };
          } else if (dToTarget === enemyEffRange && minD > enemyEffRange) {
            minD = dToTarget;
            bestPos = { x, y };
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
        .filter((sk) => {
          if (newDist > sk.range) return false;
          if (sk.id === 'tac_coop_strike') {
            return getCoopSurroundingAllies(bestAlly, workingUnits, 'ENEMY').length >= 2;
          }
          if (sk.id === 'tac_barrage') {
            const p = computeBarrageProfile({ caster: enemy });
            if (p.hitsAllies) {
              const adjFriends = workingUnits.some(
                (u) =>
                  u.team === 'ENEMY' &&
                  u.uid !== enemy.uid &&
                  u.hp > 0 &&
                  Math.max(Math.abs(u.x - enemy.x), Math.abs(u.y - enemy.y)) <= 1
              );
              if (adjFriends) return false;
            }
          }
          return true;
        })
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
        triggerActingAnim(enemy.uid, 'LUNGE_L');
        triggerCellVfx(
          bestAlly.x,
          bestAlly.y,
          TROOP_CLASSES[enemy.troopClass].family === 'ARCHER' ? 'ARROW' : 'BURST',
          '#E05A47'
        );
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
          triggerHitFlash(enemy.uid, counterCrit);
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

      const allyAllSkillIds = [
        ...(ally.legendAwakened && ally.awakenedSkillId ? [ally.awakenedSkillId] : []),
        ally.signatureSkillId,
        ...ally.equippedSkillIds,
      ];

      // Check heal skill first if hurt ally is nearby
      const healSk = allyAllSkillIds
        .map((sid) => SKILLS[sid])
        .find((sk): sk is SkillDef => {
          if (!sk || sk.isPassive || sk.type !== 'HEAL') return false;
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

      // Move closer if needed using real terrain & blocking BFS
      const curEffRange = getEffectiveAttackRange(ally, tiles[ally.y][ally.x]);
      const curDist = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);
      if (curDist > curEffRange && !ally.hasMoved) {
        let bestPos = { x: ally.x, y: ally.y };
        let bestD = curDist;
        const allyReach = getReachableTiles({
          unit: ally,
          units: simUnits,
          tiles,
          cols: COLS,
          rows: ROWS,
        });
        for (const key of allyReach) {
          const [x, y] = key.split(',').map(Number);
          const dToEnemy = manhattanDist(x, y, bestTarget.x, bestTarget.y);
          if (dToEnemy >= curEffRange && dToEnemy < bestD) {
            bestD = dToEnemy;
            bestPos = { x, y };
          } else if (dToEnemy === curEffRange && bestD > curEffRange) {
            bestD = dToEnemy;
            bestPos = { x, y };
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
          if (!sk || sk.isPassive || (sk.type !== 'PHYSICAL' && sk.type !== 'STRATAGEM')) return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          if ((ally.cooldowns[sk.id] ?? 0) !== 0 || ally.sp < getSkillEffectiveSpCost(sk, lv)) return false;
          if (distAfterMove > sk.range) return false;
          if (sk.id === 'tac_coop_strike') {
            return getCoopSurroundingAllies(bestTarget, simUnits, 'ALLY').length >= 2;
          }
          if (sk.id === 'tac_barrage') {
            const p = computeBarrageProfile({ caster: ally, variantLevel: ally.classVariantLevel ?? 1 });
            if (p.hitsAllies) {
              const hasAdjAlly = simUnits.some(
                (u) =>
                  u.team === 'ALLY' &&
                  u.uid !== ally.uid &&
                  u.hp > 0 &&
                  Math.max(Math.abs(u.x - ally.x), Math.abs(u.y - ally.y)) <= 1
              );
              if (hasAdjAlly) return false;
            }
          }
          return true;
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

  latestAutoTurnRef.current = handleAutoAllyTurn;

  // Continuous auto-battle driver across turns
  useEffect(() => {
    if (continuousAuto && phase === 'ALLY' && !autoRunning && !summary) {
      const tId = window.setTimeout(() => {
        latestAutoTurnRef.current();
      }, 220);
      return () => window.clearTimeout(tId);
    }
  }, [continuousAuto, phase, autoRunning, summary]);

  // Click handler on Grid Cell
  const handleCellClick = (x: number, y: number) => {
    if (phase !== 'ALLY' || autoRunning) return;

    const unitHere = units.find((u) => u.hp > 0 && u.x === x && u.y === y);

    if (actionMode.kind === 'COMBO' && selectedUnit) {
      const dist = manhattanDist(selectedUnit.x, selectedUnit.y, x, y);
      if (dist <= actionMode.combo.range) {
        setRingUnitUid(null);
        setShowRingSkills(false);
        executeComboSkill(selectedUnit, actionMode.partner, actionMode.combo, x, y);
        return;
      }
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      return;
    }

    if (actionMode.kind === 'SKILL' && selectedUnit) {
      const dist = manhattanDist(selectedUnit.x, selectedUnit.y, x, y);
      const isBarrageTile =
        actionMode.skill.id === 'tac_barrage' &&
        Math.max(Math.abs(x - selectedUnit.x), Math.abs(y - selectedUnit.y)) <= 1;
      if (isBarrageTile || dist <= actionMode.skill.range) {
        if (actionMode.skill.id === 'tac_coop_strike') {
          if (
            !unitHere ||
            unitHere.team !== 'ENEMY' ||
            getCoopSurroundingAllies(unitHere, units, 'ALLY').length < 2
          ) {
            addLog('[협동] 아군 2명 이상이 근접 포위한 적을 선택하세요.', 'WARN');
            return;
          }
        }
        setRingUnitUid(null);
        setShowRingSkills(false);
        executeSkill(selectedUnit, actionMode.skill, x, y);
        return;
      }
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      return;
    }

    if (unitHere && unitHere.team === 'ALLY') {
      playSfx('select');
      setSelectedUid(unitHere.uid);
      setRingUnitUid((prev) => (prev === unitHere.uid ? null : unitHere.uid));
      setShowRingSkills(false);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      return;
    }

    if (unitHere && unitHere.team === 'ENEMY') {
      if (selectedUnit && !selectedUnit.hasActed) {
        const effRange = getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y][selectedUnit.x]);
        const dist = manhattanDist(selectedUnit.x, selectedUnit.y, unitHere.x, unitHere.y);
        if (dist <= effRange) {
          setRingUnitUid(null);
          setShowRingSkills(false);
          executeBasicAttack(selectedUnit, unitHere);
          return;
        }
      }
      playSfx('select');
      setRingUnitUid((prev) => (prev === unitHere.uid ? null : unitHere.uid));
      setShowRingSkills(false);
      return;
    }

    if (!unitHere && selectedUnit && reachableTiles.has(`${x},${y}`)) {
      moveSelectedUnitTo(x, y);
      return;
    }

    setRingUnitUid(null);
    setShowRingSkills(false);
  };

  const ringUnitSkills: SkillDef[] = useMemo(() => {
    if (!ringUnit) return [];
    const ids = [
      ...(isZhaoyunAwakened(ringUnit) && ringUnit.awakenedSkillId
        ? [ringUnit.awakenedSkillId]
        : []),
      ringUnit.signatureSkillId,
      ...ringUnit.equippedSkillIds,
    ];
    return [...new Set(ids)]
      .map((id) => SKILLS[id])
      .filter((sk): sk is SkillDef => Boolean(sk) && !sk.isPassive);
  }, [ringUnit]);

  const infoUnitSkills: SkillDef[] = useMemo(() => {
    if (!infoUnit) return [];
    const ids = [
      ...(isZhaoyunAwakened(infoUnit) && infoUnit.awakenedSkillId
        ? [infoUnit.awakenedSkillId]
        : []),
      infoUnit.signatureSkillId,
      ...infoUnit.equippedSkillIds,
    ];
    return [...new Set(ids)].map((id) => SKILLS[id]).filter(Boolean);
  }, [infoUnit]);

  const allyUnits = useMemo(() => units.filter((u) => u.team === 'ALLY' && u.hp > 0), [units]);
  const enemyUnits = useMemo(() => units.filter((u) => u.team === 'ENEMY' && u.hp > 0), [units]);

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

  // Derived metadata for Screenshot 6 Modal (무장 정보)
  const infoUnitCore = useMemo(() => {
    if (!infoUnit) return null;
    if (infoUnit.team === 'ALLY' && roster[infoUnit.heroId]) {
      const hero = roster[infoUnit.heroId];
      const slotRow = formationSlots.find((s) => s.heroId === hero.id)?.row ?? infoUnit.row;
      const uForm: FormationId = hero.formationId ?? formationId;
      return {
        hero,
        tpl: HERO_TEMPLATES[hero.id],
        calc: calculateHeroCoreAndDerived(hero, inventory, buildings, {
          formationId: uForm,
          formationLevel: getDocLv(uForm),
          row: slotRow,
          collectionBonuses: colEval.bonuses,
          roster,
          bonds,
          deployedIds: activeHeroIds,
        }),
      };
    }
    return null;
  }, [infoUnit, roster, formationSlots, formationId, inventory, buildings, colEval.bonuses, bonds, activeHeroIds]);

  const infoUnitAvgAffinity = useMemo(() => {
    if (!infoUnit) return 0;
    if (infoUnit.team !== 'ALLY') return 0;
    const related = Object.values(bonds).filter((b) => b.heroes.includes(infoUnit.heroId));
    if (related.length === 0) return roster[infoUnit.heroId]?.affection ?? 0;
    const maxAff = Math.max(...related.map((b) => Math.round((b.affinity / 300) * 100)));
    return Math.max(maxAff, roster[infoUnit.heroId]?.affection ?? 0);
  }, [infoUnit, bonds, roster]);

  // Radial ring percentage coordinates clamped within grid
  const ringPos = ringUnit
    ? {
        leftPct: Math.min(82, Math.max(18, ((ringUnit.x + 0.5) / COLS) * 100)),
        topPct: Math.min(76, Math.max(24, ((ringUnit.y + 0.5) / ROWS) * 100)),
        openLeft: ringUnit.x >= 5,
      }
    : null;

  return (
    <div className="flex-1 min-h-0 h-full flex flex-col relative overflow-hidden">
      {/* FULL-SCREEN 8x5 TACTICAL BATTLEFIELD */}
      <div
        className={`flex-1 min-h-0 rounded-xl bg-[#181B20] border border-[#2A303B] ${
          compact ? 'p-1' : 'p-1.5 @2xl:p-2'
        } relative flex flex-col overflow-hidden`}
      >
        <div
          className="absolute inset-0 opacity-25 bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${BACKDROP_WAR_MAP})` }}
        />

        {/* Dedicated Slim Battle HUD Strip (non-overlapping above the 8x5 grid) */}
        <div
          className={`relative z-30 shrink-0 flex items-center justify-between gap-2 ${
            compact ? 'pb-1 min-h-[24px]' : 'pb-1.5 min-h-[28px]'
          }`}
        >
          {/* Left: Mission Title / Skill Aim Banner / Battle Cry */}
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            {(actionMode.kind === 'SKILL' || actionMode.kind === 'COMBO') ? (
              <div className="flex items-center gap-1.5 rounded-md bg-[#231911]/95 border border-[#D4A853] px-2 py-0.5 shadow">
                <Sparkles className="w-3 h-3 text-[#F5B041] shrink-0" />
                <span className="text-[10.5px] font-bold text-[#F5E6C8] truncate">
                  {actionMode.kind === 'SKILL' ? actionMode.skill.name : actionMode.combo.name} · 대상 선택
                </span>
                <button
                  onClick={() => {
                    setActionMode({ kind: 'MOVE_OR_ATTACK' });
                    setShowRingSkills(false);
                  }}
                  className="px-1.5 py-0.5 rounded bg-[#9E2B22] hover:bg-[#B8352B] border border-[#E7C673] text-[10px] font-bold text-[#FFF4D6] cursor-pointer shrink-0"
                >
                  스킬 종료
                </button>
              </div>
            ) : battleCry ? (
              <div className="px-2 py-0.5 rounded-md bg-[#221D15]/95 border border-[#D4A853] text-[10.5px] font-bold text-[#F5E6C8] truncate shadow">
                {battleCry}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-[10.5px] text-[#9EA4B0] truncate">
                <span className="font-bold text-[#EAE6DF] truncate">{mission.title}</span>
                <span className="hidden @lg:inline text-[#6E7685]">·</span>
                <span className="hidden @lg:inline text-[#D4A853] shrink-0">
                  {WEATHER_INFO[mission.weather].name}
                </span>
              </div>
            )}
          </div>

          {/* Right: Turn Counter, Speed, Auto, End Turn, Retreat */}
          <div
            className={`shrink-0 flex items-center ${
              compact ? 'gap-1 px-1.5 py-0.5' : 'gap-1.5 px-2 py-0.5'
            } rounded-md bg-[#12151B]/90 border border-[#2E3644] shadow`}
          >
            <div className={`flex items-center gap-1 font-mono-num ${compact ? 'text-[10px] pr-1' : 'text-[11px] pr-1.5'} border-r border-[#2A303B]`}>
              <span className="text-[#D4A853] font-bold">T{turn}</span>
              <span className="text-[#4CA97E]">{allyUnits.length}</span>
              <span className="text-[#6E7685]">/</span>
              <span className="text-[#E05A47]">{enemyUnits.length}</span>
            </div>

            <button
              onClick={() => setBattleSpeed((s) => (s === 1 ? 2 : 1))}
              className={`inline-flex items-center gap-0.5 ${
                compact ? 'px-1 py-0.5 text-[10px]' : 'px-1.5 py-0.5 text-[11px]'
              } rounded font-mono-num font-bold cursor-pointer ${
                battleSpeed === 2 ? 'bg-[#362916] text-[#F5B041]' : 'bg-[#20252E] text-[#C6CBD4]'
              }`}
              title="전투 배속"
            >
              <Gauge className="w-3 h-3" />
              {battleSpeed}x
            </button>

            <button
              onClick={() => setContinuousAuto((v) => !v)}
              className={`inline-flex items-center gap-1 ${
                compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
              } rounded font-semibold cursor-pointer ${
                continuousAuto ? 'bg-[#2E8B6E] text-white' : 'bg-[#20252E] text-[#4CA97E] hover:bg-[#27303D]'
              }`}
            >
              <Bot className="w-3 h-3" />
              {continuousAuto ? '자동ON' : '자동'}
            </button>

            <button
              disabled={phase !== 'ALLY' || autoRunning}
              onClick={() => {
                setRingUnitUid(null);
                setShowRingSkills(false);
                handleEndAllyPhase();
              }}
              className={`inline-flex items-center gap-1 ${
                compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
              } rounded font-bold ${
                phase === 'ALLY' && !autoRunning
                  ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                  : 'bg-[#252A33] text-[#666F7E] cursor-not-allowed'
              }`}
            >
              <SkipForward className="w-3 h-3" />
              턴 종료
            </button>

            <button
              onClick={onRetreat}
              className={`inline-flex items-center gap-1 ${
                compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
              } rounded bg-[#232832] hover:bg-[#313846] font-medium text-[#C6CBD4] cursor-pointer`}
            >
              <LogOut className="w-3 h-3" />
              퇴각
            </button>
          </div>
        </div>

        {/* 8x5 Tactical Grid */}
        <div
          className={`relative z-10 grid grid-cols-8 grid-rows-5 ${
            compact ? 'gap-0.5' : 'gap-1 @2xl:gap-1.5'
          } flex-1 min-h-0 ${boardShake ? 'anim-battle-board-shake' : ''}`}
        >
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

              const isSkillRange =
                (actionMode.kind === 'SKILL' || actionMode.kind === 'COMBO') &&
                selectedUnit &&
                (actionMode.kind === 'SKILL' && actionMode.skill.id === 'tac_barrage'
                  ? Math.max(Math.abs(x - selectedUnit.x), Math.abs(y - selectedUnit.y)) <= 1
                  : actionMode.kind === 'SKILL' && actionMode.skill.id === 'tac_coop_strike'
                  ? Boolean(
                      unit &&
                        unit.team === 'ENEMY' &&
                        manhattanDist(selectedUnit.x, selectedUnit.y, x, y) <= activeCastRange &&
                        getCoopSurroundingAllies(unit, units, 'ALLY').length >= 2
                    )
                  : manhattanDist(selectedUnit.x, selectedUnit.y, x, y) <= activeCastRange);

              const isAoePreview =
                actionMode.kind === 'SKILL' && actionMode.skill.id === 'tac_barrage' && selectedUnit
                  ? Math.max(Math.abs(x - selectedUnit.x), Math.abs(y - selectedUnit.y)) <= 1 &&
                    !(x === selectedUnit.x && y === selectedUnit.y)
                  : isHoverCellValidTarget &&
                    hoveredCell &&
                    manhattanDist(hoveredCell.x, hoveredCell.y, x, y) <= activeAoeRadius;

              const isFlashing = Boolean(unit && flashingUids[unit.uid]);
              const actingKind = unit ? actingAnims[unit.uid] : undefined;
              const hitKind = unit ? hitAnims[unit.uid] : undefined;
              const unitAnimClass =
                actingKind === 'LUNGE_R'
                  ? 'anim-battle-lunge-r'
                  : actingKind === 'LUNGE_L'
                  ? 'anim-battle-lunge-l'
                  : actingKind === 'LUNGE_U'
                  ? 'anim-battle-lunge-u'
                  : actingKind === 'LUNGE_D'
                  ? 'anim-battle-lunge-d'
                  : actingKind === 'CAST'
                  ? 'anim-battle-cast'
                  : hitKind === 'CRIT'
                  ? 'anim-battle-crit-hit'
                  : hitKind === 'HIT'
                  ? 'anim-battle-hit'
                  : '';
              const cellVfxList = cellVfx.filter((v) => v.x === x && v.y === y);
              const cellPopups = floatingPopups.filter((p) => p.x === x && p.y === y);

              let borderClass = 'border-[#2D3440]';
              if (isSelected) borderClass = 'border-[#D4A853] ring-1 ring-[#D4A853]';
              else if (isAoePreview) borderClass = 'border-[#F5B041] ring-1 ring-[#F5B041] bg-[#D4A853]/25';
              else if (isAttackable) borderClass = 'border-[#E05A47] ring-1 ring-[#E05A47]/80';
              else if (isSkillRange) borderClass = 'border-[#D4A853]/80 bg-[#D4A853]/10';
              else if (isReachable) borderClass = 'border-[#4CA97E]';

              return (
                <button
                  key={`${x}-${y}`}
                  onClick={() => handleCellClick(x, y)}
                  onMouseEnter={() => setHoveredCell({ x, y })}
                  onMouseLeave={() => setHoveredCell(null)}
                  style={{
                    backgroundColor: isAoePreview
                      ? 'rgba(212, 168, 83, 0.24)'
                      : isReachable
                      ? 'rgba(46, 139, 110, 0.24)'
                      : tInfo.tileBg,
                  }}
                  className={`relative border flex flex-col justify-between text-left transition-all duration-150 cursor-pointer min-h-0 overflow-hidden ${
                    compact ? 'rounded-md p-0.5' : 'rounded-lg p-1'
                  } ${borderClass} ${
                    isFlashing ? 'brightness-150 scale-[1.03]' : ''
                  }`}
                >
                  {/* Top tile terrain & icon */}
                  <div
                    className={`flex items-center justify-between w-full text-[#9EA4B0] leading-none shrink-0 ${
                      compact ? 'text-[7.5px]' : 'text-[9px]'
                    }`}
                  >
                    <span className="truncate">{tInfo.name}</span>
                    {TERRAIN_ICONS[terrain]}
                  </div>

                  {unit ? (
                    <div className={`w-full space-y-0.5 min-w-0 ${unitAnimClass}`}>
                      <div className="flex items-center gap-1 min-w-0">
                        <HeroPortrait
                          src={unit.portraitUrl}
                          name={unit.name}
                          element={unit.element}
                          promotionTier={unit.promotionTier}
                          awakened={isZhaoyunAwakened(unit)}
                          masterGrade={unit.masterGrade ?? unit.zhaoyunMasterGrade}
                          zhaoyunMasterGrade={unit.zhaoyunMasterGrade}
                          size="xs"
                          className={`${compact ? '!w-4 !h-4' : '!w-5 !h-5 @2xl:!w-6 @2xl:!h-6'} ${
                            unit.team === 'ENEMY' ? 'border-[#E05A47]/80' : 'border-[#4CA97E]/80'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div
                            className={`${compact ? 'text-[8.5px]' : 'text-[9.5px] @2xl:text-[10px]'} font-bold truncate leading-tight ${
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
                          {!compact && (
                            <div className="text-[8px] text-[#9EA4B0] truncate leading-tight">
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
                          )}
                        </div>
                      </div>

                      {/* HP & SP micro-bars */}
                      <div className="space-y-0.5">
                        <div
                          className={`flex justify-between font-mono-num text-[#EAE6DF] leading-none ${
                            compact ? 'text-[7.5px]' : 'text-[8px]'
                          }`}
                        >
                          <span className="truncate">
                            {compact ? unit.hp : `${unit.hp}/${unit.stats.maxHp}`}
                          </span>
                          {unit.team === 'ALLY' && cantoUnitUid === unit.uid ? (
                            <span className="text-[#4CA97E] font-bold shrink-0">재이동</span>
                          ) : unit.team === 'ALLY' && unit.hasActed ? (
                            <span className="text-[#6E7685] shrink-0">완료</span>
                          ) : (
                            <span className="text-[#4F94D4] shrink-0">SP{unit.sp}</span>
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
                    <div className={`${compact ? 'text-[8px]' : 'text-[9px]'} text-[#666F7E] self-end font-mono-num leading-none`}>
                      {isReachable ? (isSelectedCantoActive ? '재이동' : '이동') : `${x + 1},${y + 1}`}
                    </div>
                  )}

                  {/* Skill / Arrow / Crit / Element Cell VFX Overlays */}
                  {cellVfxList.length > 0 && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20 overflow-hidden">
                      {cellVfxList.map((v) => {
                        if (v.kind === 'ARROW') {
                          return (
                            <div
                              key={v.id}
                              className="anim-battle-arrow flex items-center"
                              style={{ filter: `drop-shadow(0 0 6px ${v.color})` }}
                            >
                              <div className="w-8 h-0.5 rounded-full" style={{ backgroundColor: v.color }} />
                              <div
                                className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px]"
                                style={{ borderLeftColor: v.color }}
                              />
                            </div>
                          );
                        }
                        if (v.kind === 'CRIT_SLASH' || v.kind === 'COOP_SLASH') {
                          return (
                            <div
                              key={v.id}
                              className="relative flex items-center justify-center w-14 h-14"
                            >
                              <div
                                className="anim-battle-crit-ring absolute inset-0 rounded-full border-2"
                                style={{
                                  borderColor: v.kind === 'COOP_SLASH' ? '#F5B041' : '#FFE08A',
                                  boxShadow: '0 0 18px rgba(245,176,65,0.85)',
                                  background:
                                    'radial-gradient(circle, rgba(255,224,138,0.45) 0%, rgba(224,90,71,0.22) 55%, transparent 72%)',
                                }}
                              />
                              <div
                                className="anim-battle-coop-slash absolute w-12 h-1 rounded-full"
                                style={{
                                  background: 'linear-gradient(90deg, transparent, #FFF6D6, #F5B041, transparent)',
                                  boxShadow: '0 0 10px #F5B041',
                                }}
                              />
                              <div
                                className="anim-battle-coop-slash absolute w-12 h-1 rounded-full rotate-90"
                                style={{
                                  background: 'linear-gradient(90deg, transparent, #FFF6D6, #E05A47, transparent)',
                                  boxShadow: '0 0 10px #E05A47',
                                }}
                              />
                            </div>
                          );
                        }
                        if (v.kind === 'DRAIN') {
                          return (
                            <div
                              key={v.id}
                              className="anim-battle-fx-drain w-12 h-12 rounded-full border-2 border-[#60A5FA]"
                              style={{
                                background:
                                  'radial-gradient(circle, rgba(96,165,250,0.6) 0%, rgba(59,130,246,0.2) 60%, transparent 75%)',
                                boxShadow: '0 0 16px rgba(96,165,250,0.8)',
                              }}
                            />
                          );
                        }
                        if (
                          v.kind === 'FIRE' ||
                          v.kind === 'WATER' ||
                          v.kind === 'WOOD' ||
                          v.kind === 'METAL' ||
                          v.kind === 'EARTH'
                        ) {
                          return (
                            <div
                              key={v.id}
                              className="anim-battle-fx-elem w-12 h-12 rounded-full border-2"
                              style={{
                                borderColor: v.color,
                                background: `radial-gradient(circle, ${v.color}77 0%, ${v.color}25 55%, transparent 75%)`,
                                boxShadow: `0 0 16px ${v.color}`,
                              }}
                            />
                          );
                        }
                        return (
                          <div
                            key={v.id}
                            className="anim-battle-burst w-11 h-11 rounded-full border-2"
                            style={{
                              borderColor: v.color,
                              background: `radial-gradient(circle, ${v.color}55 0%, transparent 70%)`,
                            }}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Floating Damage / Heal / Crit Popups */}
                  {cellPopups.length > 0 && (
                    <div className="pointer-events-none absolute inset-x-0 -top-1 flex flex-col items-center z-30">
                      {cellPopups.slice(-2).map((p) => (
                        <span
                          key={p.id}
                          className={`text-[11px] font-mono-num font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] anim-battle-float whitespace-nowrap ${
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

          {/* FULL-GRID FALLING ARROW STORM OVERLAY FOR [난사] */}
          {barrageOverlay && (
            <div
              key={barrageOverlay.id}
              data-testid="barrage-arrow-storm-overlay"
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-lg"
              style={{
                background: barrageOverlay.isEnhanced
                  ? 'radial-gradient(circle at center, rgba(96,165,250,0.18), rgba(15,23,42,0.35))'
                  : 'radial-gradient(circle at center, rgba(224,90,71,0.18), rgba(15,10,10,0.38))',
              }}
            >
              {Array.from({ length: Math.min(44, 24 + barrageOverlay.volleyCount * 5) }, (_, idx) => {
                const leftPct = (idx * 7.3 + (idx % 3) * 4) % 96;
                const topPct = ((idx * 13) % 55) - 18;
                const delayMs = (idx % 6) * 65 + Math.floor(idx / 12) * 80;
                const accent = barrageOverlay.isEnhanced ? '#7DD3FC' : idx % 3 === 0 ? '#F5B041' : '#FF7664';
                return (
                  <div
                    key={idx}
                    className="anim-battle-barrage-rain absolute flex flex-col items-center"
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      animationDelay: `${delayMs}ms`,
                      filter: `drop-shadow(0 0 6px ${accent})`,
                    }}
                  >
                    <div className="w-[2px] h-10 rounded-full" style={{ backgroundColor: accent }} />
                    <div
                      className="w-0 h-0 border-x-[3.5px] border-x-transparent border-t-[7px]"
                      style={{ borderTopColor: '#FFF6DC' }}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* FLOATING IMPACT / CRIT / SKILL BANNER */}
          {impactBanner && (
            <div
              key={impactBanner.id}
              className="pointer-events-none absolute top-3 left-1/2 z-35 anim-battle-banner-pop"
            >
              <div
                className="px-4 py-1.5 rounded-lg bg-[#14110E]/92 border-2 shadow-2xl text-center backdrop-blur-sm"
                style={{
                  borderColor: impactBanner.color,
                  boxShadow: `0 0 18px ${impactBanner.color}55`,
                }}
              >
                <div className="text-xs @xl:text-sm font-black tracking-wide" style={{ color: impactBanner.color }}>
                  {impactBanner.title}
                </div>
                <div className="text-[10px] @xl:text-[11px] text-[#F5ECD9] whitespace-nowrap">
                  {impactBanner.subtitle}
                </div>
              </div>
            </div>
          )}

          {/* RADIAL COMMAND RING AROUND CLICKED UNIT */}
          {ringUnit && ringPos && phase === 'ALLY' && !autoRunning && (
            <div
              className="absolute z-40 pointer-events-none"
              style={{
                left: `${ringPos.leftPct}%`,
                top: `${ringPos.topPct}%`,
              }}
            >
              <div
                className={`relative -translate-x-1/2 -translate-y-1/2 ${
                  compact ? 'w-[124px] h-[124px]' : 'w-[156px] h-[156px] @2xl:w-[176px] @2xl:h-[176px]'
                }`}
              >
                {/* Glowing cyan/gold outer aura circle */}
                <div className="absolute inset-2.5 @2xl:inset-3 rounded-full border-2 border-[#64D2C8]/65 shadow-[0_0_24px_rgba(100,210,200,0.35),inset_0_0_18px_rgba(231,198,115,0.2)] bg-[#0E1318]/25 pointer-events-none" />

                {ringUnit.team === 'ALLY' ? (
                  <>
                    {/* TOP: 일반 (Move / Attack) */}
                    {(!ringUnit.hasActed || cantoUnitUid === ringUnit.uid) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActionMode({ kind: 'MOVE_OR_ATTACK' });
                          setShowRingSkills(false);
                          setRingUnitUid(null);
                        }}
                        className={`pointer-events-auto absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 ${
                          compact ? 'w-10 h-10' : 'w-12 h-12'
                        } rounded-full bg-gradient-to-b from-[#6B2318] to-[#3B110B] border-2 border-[#E7C673] shadow-[0_0_12px_rgba(231,198,115,0.6)] flex flex-col items-center justify-center text-[#FFF3D1] hover:scale-105 transition-transform cursor-pointer`}
                      >
                        <Swords className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#F5B041]`} />
                        <span className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-bold leading-tight mt-0.5`}>
                          {cantoUnitUid === ringUnit.uid ? '재이동' : '일반'}
                        </span>
                      </button>
                    )}

                    {/* LEFT: 스킬 (Opens skill selector + 스킬 종료) */}
                    {!ringUnit.hasActed && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          playSfx('select');
                          setShowRingSkills((prev) => !prev);
                        }}
                        className={`pointer-events-auto absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 ${
                          compact ? 'w-10 h-10' : 'w-12 h-12'
                        } rounded-full bg-gradient-to-b border-2 shadow-[0_0_12px_rgba(231,198,115,0.6)] flex flex-col items-center justify-center hover:scale-105 transition-transform cursor-pointer ${
                          showRingSkills
                            ? 'from-[#A55A18] to-[#5E2E0A] border-[#FFF1B8] text-[#FFF8E1]'
                            : 'from-[#6B2318] to-[#3B110B] border-[#E7C673] text-[#FFF3D1]'
                        }`}
                      >
                        <Star className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#F5B041] fill-[#F5B041]`} />
                        <span className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-bold leading-tight mt-0.5`}>스킬</span>
                      </button>
                    )}

                    {/* BOTTOM-LEFT: 방어 */}
                    {!ringUnit.hasActed && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowRingSkills(false);
                          setRingUnitUid(null);
                          executeGuard(ringUnit);
                        }}
                        className={`pointer-events-auto absolute bottom-0 ${
                          compact ? 'left-2 w-10 h-10' : 'left-3 w-12 h-12'
                        } rounded-full bg-gradient-to-b from-[#6B2318] to-[#3B110B] border-2 border-[#E7C673] shadow-[0_0_12px_rgba(231,198,115,0.55)] flex flex-col items-center justify-center text-[#FFF3D1] hover:scale-105 transition-transform cursor-pointer`}
                      >
                        <Shield className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#93C5FD]`} />
                        <span className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-bold leading-tight mt-0.5`}>방어</span>
                      </button>
                    )}

                    {/* BOTTOM-RIGHT: 이동취소 (when moved this turn) */}
                    {canUndoSelectedMove && undoMove?.uid === ringUnit.uid && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUndoMove();
                        }}
                        className={`pointer-events-auto absolute bottom-0 ${
                          compact ? 'right-2 w-10 h-10' : 'right-3 w-12 h-12'
                        } rounded-full bg-gradient-to-b from-[#1D405F] to-[#112438] border-2 border-[#7CC3F7] shadow-[0_0_12px_rgba(124,195,247,0.5)] flex flex-col items-center justify-center text-[#E6F4FF] hover:scale-105 transition-transform cursor-pointer`}
                      >
                        <Undo2 className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                        <span className={`${compact ? 'text-[8.5px]' : 'text-[9.5px]'} font-bold leading-tight mt-0.5`}>이동취소</span>
                      </button>
                    )}

                    {/* RIGHT: 정보 */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playSfx('select');
                        setInfoModalUid(ringUnit.uid);
                        setInfoModalTab('ABILITY');
                        setSelectedInfoSkillId(null);
                        setShowInfoBio(false);
                        setRingUnitUid(null);
                        setShowRingSkills(false);
                      }}
                      className={`pointer-events-auto absolute right-0 top-1/2 translate-x-1 -translate-y-1/2 ${
                        compact ? 'w-10 h-10' : 'w-12 h-12'
                      } rounded-full bg-gradient-to-b from-[#6B2318] to-[#3B110B] border-2 border-[#E7C673] shadow-[0_0_12px_rgba(231,198,115,0.6)] flex flex-col items-center justify-center text-[#FFF3D1] hover:scale-105 transition-transform cursor-pointer`}
                    >
                      <Info className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#F5E6C8]`} />
                      <span className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-bold leading-tight mt-0.5`}>정보</span>
                    </button>
                  </>
                ) : (
                  <>
                    {/* ENEMY UNIT RADIAL: 정보 + 닫기 */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playSfx('select');
                        setInfoModalUid(ringUnit.uid);
                        setInfoModalTab('ABILITY');
                        setSelectedInfoSkillId(null);
                        setShowInfoBio(false);
                        setRingUnitUid(null);
                        setShowRingSkills(false);
                      }}
                      className={`pointer-events-auto absolute right-0 top-1/2 translate-x-1 -translate-y-1/2 ${
                        compact ? 'w-10 h-10' : 'w-12 h-12'
                      } rounded-full bg-gradient-to-b from-[#6B2318] to-[#3B110B] border-2 border-[#E7C673] shadow-[0_0_12px_rgba(231,198,115,0.6)] flex flex-col items-center justify-center text-[#FFF3D1] hover:scale-105 transition-transform cursor-pointer`}
                    >
                      <Info className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#F5E6C8]`} />
                      <span className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-bold leading-tight mt-0.5`}>정보</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setRingUnitUid(null);
                      }}
                      className={`pointer-events-auto absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 ${
                        compact ? 'w-9 h-9' : 'w-11 h-11'
                      } rounded-full bg-[#241B15]/95 border border-[#8E734B] flex flex-col items-center justify-center text-[#E8DCC4] cursor-pointer`}
                    >
                      <X className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                      <span className={`${compact ? 'text-[8.5px]' : 'text-[9.5px]'} font-bold`}>닫기</span>
                    </button>
                  </>
                )}

                {/* SKILL SUB-SELECTOR PANEL (Triggered by clicking "스킬" medallion) */}
                {showRingSkills && ringUnit.team === 'ALLY' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`pointer-events-auto absolute top-1/2 -translate-y-1/2 z-50 ${
                      compact ? 'w-[180px] p-2' : 'w-[210px] p-2.5'
                    } rounded-xl bg-[#1E1610]/96 border-2 border-[#D4A853] shadow-2xl space-y-1.5 ${
                      ringPos.openLeft ? 'right-[104%]' : 'left-[104%]'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-[#4A3826] pb-1">
                      <span className="text-[11px] font-bold text-[#F5E6C8] flex items-center gap-1">
                        <Zap className="w-3 h-3 text-[#F5B041]" />
                        {ringUnit.name} 스킬 선택
                      </span>
                      <span className="text-[10px] font-mono-num text-[#7CC3F7]">SP {ringUnit.sp}</span>
                    </div>

                    <div className={`${compact ? 'max-h-[110px]' : 'max-h-[155px]'} overflow-y-auto space-y-1 pr-0.5`}>
                      {ringUnitSkills.map((sk) => {
                        const lv = ringUnit.skillLevels[sk.id] ?? 1;
                        const grade = getSkillGrade(lv);
                        const gColor = getSkillGradeColor(grade);
                        const effSp = getSkillEffectiveSpCost(sk, lv);
                        const cd = ringUnit.cooldowns[sk.id] ?? 0;
                        const coopTargetExists =
                          sk.id !== 'tac_coop_strike' ||
                          enemyUnits.some(
                            (e) =>
                              manhattanDist(ringUnit.x, ringUnit.y, e.x, e.y) <= sk.range &&
                              getCoopSurroundingAllies(e, units, 'ALLY').length >= 2
                          );
                        const canCast = cd === 0 && ringUnit.sp >= effSp && coopTargetExists;
                        return (
                          <button
                            key={sk.id}
                            disabled={!canCast}
                            onClick={() => {
                              setActionMode({ kind: 'SKILL', skill: sk });
                              setRingUnitUid(null);
                              setShowRingSkills(false);
                            }}
                            className={`w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg border text-left text-[11px] transition-colors ${
                              canCast
                                ? 'bg-[#362619] hover:bg-[#4B3421] border-[#8E6A38] text-[#FFF3D1] cursor-pointer'
                                : 'bg-[#191410] border-[#2E251C] text-[#706455] cursor-not-allowed'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: ELEMENT_INFO[sk.element].color }}
                              />
                              <span className="font-bold truncate">{sk.name}</span>
                              <span className="text-[10px] font-mono-num font-bold" style={{ color: gColor }}>
                                {grade}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono-num shrink-0 text-[#D7C4A3]">
                              {cd > 0
                                ? `쿨${cd}`
                                : !coopTargetExists
                                ? '포위2+'
                                : sk.consumesAllSp
                                ? `전부(≥${effSp})`
                                : `SP${effSp}`}
                            </span>
                          </button>
                        );
                      })}

                      {availableCombosForSelected.map(({ combo, partner }) => (
                        <button
                          key={combo.id}
                          onClick={() => {
                            setActionMode({ kind: 'COMBO', combo, partner });
                            setRingUnitUid(null);
                            setShowRingSkills(false);
                          }}
                          className="w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg border bg-[#3D2C14] hover:bg-[#523A18] border-[#D4A853] text-[11px] font-bold text-[#FFF1D6] cursor-pointer"
                        >
                          <span className="truncate flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-[#F5B041]" />
                            {combo.name}
                          </span>
                          <span className="text-[10px] font-mono-num">SP{combo.spCost}</span>
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        setShowRingSkills(false);
                        setActionMode({ kind: 'MOVE_OR_ATTACK' });
                      }}
                      className="w-full py-1 rounded-md bg-[#7D221B] hover:bg-[#9C2B22] border border-[#E7C673] text-[11px] font-bold text-[#FFF3D1] cursor-pointer"
                    >
                      스킬 종료
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* "무장 정보" MODAL */}
      {infoUnit && (
        <div
          onClick={() => setInfoModalUid(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-1.5 @2xl:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[680px] max-h-[94%] flex flex-col rounded-xl bg-[#2A1F15] border-2 border-[#8D6C3E] shadow-[0_18px_50px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Bronze Modal Header */}
            <div
              className={`shrink-0 relative flex items-center justify-center ${
                compact ? 'py-1.5 px-3' : 'py-2 px-4'
              } bg-gradient-to-r from-[#3D2B1B] via-[#594028] to-[#3D2B1B] border-b border-[#8D6C3E]`}
            >
              <h2 className="text-sm @2xl:text-base font-bold text-[#F7E5BF] tracking-wider">무장 정보</h2>
              <button
                onClick={() => setInfoModalUid(null)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#E4C27D] hover:text-white hover:bg-black/25 cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Two-Column Body */}
            <div
              className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${
                compact ? 'p-2.5 gap-2' : 'p-3 @2xl:p-4 gap-3'
              } grid grid-cols-12 text-[#EFE3CC]`}
            >
              {/* LEFT COLUMN: Portrait + Faction + Vertical Troop + 5 Core Stats + 전기 */}
              <div className={`col-span-4 flex flex-col justify-between gap-1.5 border-r border-[#493725] ${compact ? 'pr-2' : 'pr-3'}`}>
                <div className="space-y-1.5">
                  {/* Portrait + Vertical Troop Tag */}
                  <div className="flex items-start justify-center gap-1.5">
                    <div
                      className={`relative rounded-lg border-2 border-[#A67C46] bg-[#1A130D] overflow-hidden shadow-md ${
                        compact ? 'w-[68px]' : 'w-[84px] @2xl:w-[96px]'
                      }`}
                    >
                      {(() => {
                        const fKey: Faction | 'ENEMY' =
                          infoUnit.team === 'ALLY'
                            ? HERO_TEMPLATES[infoUnit.heroId]?.faction ?? 'WARLORD'
                            : 'ENEMY';
                        const fb = FACTION_BADGE[fKey];
                        return (
                          <span
                            className="absolute top-1 left-1 z-10 px-1 py-0.5 rounded text-[9.5px] font-black leading-none border"
                            style={{ backgroundColor: fb.bg, borderColor: fb.border, color: fb.text }}
                          >
                            {fb.label}
                          </span>
                        );
                      })()}

                      {infoUnit.portraitUrl && failedInfoSrc !== infoUnit.portraitUrl ? (
                        <img
                          src={infoUnit.portraitUrl}
                          alt={infoUnit.name}
                          referrerPolicy="no-referrer"
                          onError={() => setFailedInfoSrc(infoUnit.portraitUrl)}
                          style={getPortraitImgStyle(infoUnit.portraitUrl, 'square')}
                          className={`w-full ${compact ? 'h-[70px]' : 'h-[88px] @2xl:h-[98px]'} object-cover ${
                            getPortraitImgStyle(infoUnit.portraitUrl, 'square') ? '' : 'object-top'
                          }`}
                        />
                      ) : (
                        <div className={`w-full ${compact ? 'h-[70px]' : 'h-[88px] @2xl:h-[98px]'} flex items-center justify-center bg-[#18120C] text-xs font-bold text-[#E8D5B3]`}>
                          {infoUnit.name.slice(0, 2)}
                        </div>
                      )}

                      {/* Star Rating Overlay */}
                      <div className="absolute bottom-[20px] inset-x-0 flex justify-center gap-0.5 pointer-events-none">
                        {Array.from({
                          length: Math.max(1, Math.min(3, (infoUnit.promotionTier ?? 0) >= 4 ? 3 : (infoUnit.promotionTier ?? 0) >= 2 ? 2 : 1)),
                        }).map((_, idx) => (
                          <Star key={idx} className="w-2.5 h-2.5 text-[#FACC15] fill-[#FACC15] drop-shadow" />
                        ))}
                      </div>

                      {/* Nameplate */}
                      <div className="bg-gradient-to-r from-[#8E3519] via-[#B44A24] to-[#8E3519] py-0.5 px-1 text-center border-t border-[#D69E56]">
                        <span className="text-[11px] font-bold text-[#FFF5DC] truncate block">
                          {infoUnit.name}
                        </span>
                      </div>
                    </div>

                    {/* Vertical Troop Tag */}
                    <div className="rounded-lg bg-gradient-to-b from-[#694E2C] to-[#46331B] border border-[#B3894E] px-1 py-1.5 flex flex-col items-center justify-center shadow">
                      <span className="text-[9.5px] @2xl:text-[11px] font-bold text-[#F8E7C0] [writing-mode:vertical-rl] tracking-widest leading-none">
                        {TROOP_CLASSES[infoUnit.troopClass].name}
                      </span>
                    </div>
                  </div>

                  {/* 5 Stat Rows (통솔/무력/지력/민첩/친화) */}
                  {(() => {
                    const tpl = HERO_TEMPLATES[infoUnit.heroId];
                    const baseCore = tpl
                      ? {
                          ldr: tpl.baseStats.ldr + (infoUnit.level - 1) * tpl.growthPerLevel.ldr,
                          str: tpl.baseStats.str + (infoUnit.level - 1) * tpl.growthPerLevel.str,
                          int: tpl.baseStats.int + (infoUnit.level - 1) * tpl.growthPerLevel.int,
                          agi: tpl.baseStats.agi + (infoUnit.level - 1) * tpl.growthPerLevel.agi,
                        }
                      : null;
                    const finalCore = infoUnitCore?.calc.core;
                    const rows = [
                      {
                        label: '통솔',
                        val: finalCore?.ldr ?? Math.round(infoUnit.stats.def * 0.9),
                        bonus: finalCore && baseCore ? Math.max(0, finalCore.ldr - baseCore.ldr) : 0,
                      },
                      {
                        label: '무력',
                        val: finalCore?.str ?? Math.round(infoUnit.stats.atk * 0.85),
                        bonus: finalCore && baseCore ? Math.max(0, finalCore.str - baseCore.str) : 0,
                      },
                      {
                        label: '지력',
                        val: finalCore?.int ?? Math.round(infoUnit.stats.mag * 0.85),
                        bonus: finalCore && baseCore ? Math.max(0, finalCore.int - baseCore.int) : 0,
                      },
                      {
                        label: '민첩',
                        val: finalCore?.agi ?? Math.round(infoUnit.stats.spd * 1.4),
                        bonus: finalCore && baseCore ? Math.max(0, finalCore.agi - baseCore.agi) : 0,
                      },
                      {
                        label: '친화',
                        val: infoUnitAvgAffinity,
                        bonus: 0,
                      },
                    ];
                    return (
                      <div className={`${compact ? 'space-y-0.5 px-0.5 text-[11px]' : 'space-y-1 px-1 text-xs'}`}>
                        {rows.map((r) => (
                          <div key={r.label} className="flex items-center justify-between border-b border-[#3A2B1D] pb-0.5">
                            <span className="text-[#C7B390]">{r.label}</span>
                            <div className="font-mono-num font-bold flex items-center gap-1.5">
                              <span className="text-[#FAF0DC]">{r.val}</span>
                              {r.bonus > 0 && <span className="text-[11px] text-[#5CE07E]">+{r.bonus}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Bottom-Left 전기 Button */}
                <div className="pt-1 flex items-center justify-between">
                  <button
                    onClick={() => setShowInfoBio((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-bold cursor-pointer transition-colors ${
                      showInfoBio
                        ? 'bg-[#6A4A23] border-[#E7C673] text-[#FFF4D6]'
                        : 'bg-[#392A1C] border-[#785B36] text-[#DFCCA8] hover:border-[#C8A165]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#E7C673]" />
                    전기
                  </button>
                  <span className="text-[10px] font-mono-num text-[#B59D79]">
                    {ELEMENT_INFO[infoUnit.element].name}({ELEMENT_INFO[infoUnit.element].hanja})
                  </span>
                </div>
              </div>

              {/* RIGHT COLUMN: Tab Content + Bottom 4-Tab Bar */}
              <div className="col-span-8 flex flex-col justify-between gap-2.5 min-w-0">
                {showInfoBio ? (
                  <div className="flex-1 rounded-lg bg-[#20170F] border border-[#543F29] p-3 space-y-2 text-xs leading-relaxed text-[#E9DBC0]">
                    <div className="flex items-center justify-between border-b border-[#463422] pb-1.5">
                      <span className="font-bold text-[#F5D68E]">
                        {infoUnit.name} · {infoUnit.title ?? HERO_TEMPLATES[infoUnit.heroId]?.title ?? '무장'}
                      </span>
                      <button
                        onClick={() => setShowInfoBio(false)}
                        className="text-[11px] text-[#D4A853] underline cursor-pointer"
                      >
                        돌아가기
                      </button>
                    </div>
                    <p>
                      {HERO_TEMPLATES[infoUnit.heroId]?.bio ??
                        ENEMY_TEMPLATES[infoUnit.heroId]?.quote ??
                        '전장을 누비는 맹장입니다.'}
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 space-y-2.5 min-w-0">
                    {infoModalTab === 'ABILITY' && (
                      <>
                        {/* Top 2x3 Combat Metrics */}
                        <div className="grid grid-cols-3 gap-x-3 gap-y-1.5 rounded-lg bg-[#211810] border border-[#493624] px-3 py-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">병력</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">
                              {infoUnit.hp}/{infoUnit.stats.maxHp}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">방어</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">{infoUnit.stats.def}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">기력</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">
                              {infoUnit.sp}/{infoUnit.stats.maxSp}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">공격</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">{infoUnit.stats.atk}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">책략</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">{infoUnit.stats.mag}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">상태</span>
                            <span
                              className={`font-bold ${
                                infoUnit.statuses.length > 0 ? 'text-[#F5B041]' : 'text-[#73D998]'
                              }`}
                            >
                              {infoUnit.statuses.length > 0
                                ? STATUS_SHORT[infoUnit.statuses[0].type] ?? '이상'
                                : '건강'}
                            </span>
                          </div>
                        </div>

                        {/* 진형 Section */}
                        <div className="space-y-1">
                          <div className="text-[11px] font-bold text-[#D7C29D]">진형</div>
                          <div className="grid grid-cols-4 gap-1">
                            {(Object.keys(FORMATIONS) as FormationId[]).map((fid) => {
                              const active = (infoUnit.formationId ?? formationId) === fid;
                              return (
                                <div
                                  key={fid}
                                  className={`px-2 py-1 rounded border text-[11px] font-bold text-center truncate ${
                                    active
                                      ? 'bg-gradient-to-b from-[#1A73A8] to-[#0E4A73] border-[#78D7FF] text-white shadow'
                                      : 'bg-[#222B35] border-[#384656] text-[#8E9EB2]'
                                  }`}
                                >
                                  {FORMATIONS[fid].name.replace('진', '')}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* 스킬 Section */}
                        <div className="space-y-1">
                          <div className="text-[11px] font-bold text-[#D7C29D]">스킬</div>
                          <div className="flex flex-wrap gap-1.5">
                            {infoUnitSkills.map((sk) => {
                              const lv = infoUnit.skillLevels[sk.id] ?? 1;
                              const grade = getSkillGrade(lv);
                              const gradeBadge = sk.gradeLabel ?? grade;
                              const isSelectedSk = selectedInfoSkillId === sk.id;
                              const btnTone = sk.isPassive
                                ? 'from-[#6A3F8E] to-[#44235E] border-[#BA85E8]'
                                : sk.type === 'PHYSICAL'
                                ? 'from-[#A84A24] to-[#742F13] border-[#D9824C]'
                                : sk.type === 'STRATAGEM'
                                ? 'from-[#22714C] to-[#14472F] border-[#5AC18E]'
                                : 'from-[#1F608E] to-[#123D5D] border-[#64B3EB]';
                              return (
                                <button
                                  key={sk.id}
                                  onClick={() => setSelectedInfoSkillId(isSelectedSk ? null : sk.id)}
                                  className={`px-2.5 py-1 rounded border bg-gradient-to-b text-[11px] font-bold text-[#FFF6E5] cursor-pointer transition-transform ${btnTone} ${
                                    isSelectedSk ? 'ring-2 ring-[#FACC15] scale-[1.03]' : ''
                                  }`}
                                >
                                  {sk.name} ({gradeBadge})
                                </button>
                              );
                            })}
                          </div>
                          {selectedInfoSkillId && SKILLS[selectedInfoSkillId] && (
                            <div className="rounded bg-[#1D150E] border border-[#56402A] px-2.5 py-1.5 text-[11px] text-[#E6D6B8]">
                              <strong className="text-[#F5D68E] mr-1.5">
                                {SKILLS[selectedInfoSkillId].name}:
                              </strong>
                              {SKILLS[selectedInfoSkillId].description}{' '}
                              {SKILLS[selectedInfoSkillId].isPassive
                                ? '(영웅등급 패시브)'
                                : `(SP ${getSkillEffectiveSpCost(
                                    SKILLS[selectedInfoSkillId],
                                    infoUnit.skillLevels[selectedInfoSkillId] ?? 1
                                  )}·사거리 ${SKILLS[selectedInfoSkillId].range})`}
                            </div>
                          )}
                        </div>

                        {/* 등급 & 경험 Progress Bars */}
                        {(() => {
                          const tier = infoUnit.promotionTier ?? 0;
                          const tierPct = Math.round(((tier + 1) / 6) * 100);
                          const heroExp = infoUnit.team === 'ALLY' ? roster[infoUnit.heroId]?.exp ?? 0 : 0;
                          const reqExp = getRequiredExpForNextLevel(infoUnit.level);
                          const expPct =
                            infoUnit.team === 'ALLY' ? Math.min(100, Math.round((heroExp / Math.max(1, reqExp)) * 100)) : 50;
                          return (
                            <div className="space-y-1.5 pt-1 border-t border-[#463422] text-[11px]">
                              <div className="flex items-center gap-2">
                                <span className="w-8 text-[#C7B390]">등급</span>
                                <span className="w-12 font-mono-num font-bold text-[#F5D68E]">
                                  {getPromotionLabel(tier)}
                                </span>
                                <div className="flex-1 h-2 rounded-full bg-[#19120C] border border-[#493725] overflow-hidden">
                                  <div className="h-full bg-[#D4A853]" style={{ width: `${tierPct}%` }} />
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="w-8 text-[#C7B390]">경험</span>
                                <span className="w-12 font-mono-num font-bold text-[#FAF0DC]">
                                  LV{infoUnit.level}
                                </span>
                                <div className="flex-1 h-2 rounded-full bg-[#19120C] border border-[#493725] overflow-hidden">
                                  <div className="h-full bg-[#6BB84D]" style={{ width: `${expPct}%` }} />
                                </div>
                                <span className="font-mono-num text-[10px] text-[#B59D79]">
                                  {infoUnit.team === 'ALLY' ? `${heroExp}/${reqExp}` : '적군'}
                                </span>
                              </div>
                            </div>
                          );
                        })()}
                      </>
                    )}

                    {infoModalTab === 'TREASURE' && (
                      <div className="rounded-lg bg-[#211810] border border-[#493624] p-3 space-y-2 text-xs">
                        <div className="font-bold text-[#F5D68E]">장착 보물 · 특수 병종</div>
                        {infoUnit.equippedItemNames && infoUnit.equippedItemNames.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {infoUnit.equippedItemNames.map((nm, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 rounded bg-[#362619] border border-[#8E6A38] text-[#FAF0DC]"
                              >
                                {nm}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[#9E8B6C]">장착한 보물 장비가 없습니다.</div>
                        )}
                        {infoUnit.specialTroopId && SPECIAL_TROOPS[infoUnit.specialTroopId] && (
                          <div className="pt-2 border-t border-[#423120]">
                            <div className="font-bold text-[#73D998]">
                              배속 특수병종: {SPECIAL_TROOPS[infoUnit.specialTroopId].name} Lv.
                              {infoUnit.specialTroopLevel ?? 1}
                            </div>
                            <p className="text-[11px] text-[#CBB897] mt-0.5">
                              {SPECIAL_TROOPS[infoUnit.specialTroopId].tacticalMechanic}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {infoModalTab === 'MASTER' && infoUnit.team === 'ALLY' && (
                      <div className="rounded-lg bg-[#211810] border border-[#493624] p-3 space-y-2 text-xs">
                        {(() => {
                          const mGrade = getHeroMasterGrade(infoUnit);
                          const mDef = getHeroMasterTierDef(infoUnit.heroId, mGrade);
                          const unlockedIds = infoUnit.unlockedMasterFeatureIds ?? [];
                          const featCap = getHeroMasterFeatureCap(
                            (infoUnit.promotionTier ?? 0) as HeroInstance['promotionTier'],
                            mGrade
                          );
                          const unlockedNames = MASTER_FEATURES.filter((f) => unlockedIds.includes(f.id)).map(
                            (f) => f.name
                          );
                          return (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-[#F5D68E]">
                                  {infoUnit.name} 명장 {mGrade}/5 · {mDef.title}
                                </span>
                                <span className="font-mono-num text-[11px] text-[#75D488] shrink-0">
                                  기능 {unlockedIds.length}/{featCap}
                                </span>
                              </div>
                              <div className="rounded bg-[#2C2015] border border-[#8E6A38] px-2.5 py-1.5 text-[11px] text-[#E9DBC0]">
                                {mDef.summary}
                              </div>
                              {unlockedNames.length > 0 && (
                                <div className="text-[11px] text-[#CBB897]">
                                  <strong className="text-[#F5D68E]">개방 기능:</strong> {unlockedNames.join(' · ')}
                                </div>
                              )}
                            </>
                          );
                        })()}
                        <div className="font-bold text-[#F5D68E] pt-1">보유 특성 · 오행</div>
                        <div className="space-y-1.5">
                          {infoUnit.traits.map((tid) => {
                            const tr = TRAITS[tid];
                            if (!tr) return null;
                            return (
                              <div key={tid} className="rounded bg-[#2C2015] border border-[#56402A] px-2.5 py-1.5">
                                <div className="font-bold text-[#FAF0DC]">{tr.name}</div>
                                <div className="text-[11px] text-[#CBB897]">{tr.combatEffectLabel}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {infoModalTab === 'BOOK' && (
                      <div className="rounded-lg bg-[#211810] border border-[#493624] p-3 space-y-2 text-xs">
                        <div className="font-bold text-[#F5D68E]">장착 병서</div>
                        {infoUnit.equippedBookIds && infoUnit.equippedBookIds.length > 0 ? (
                          <div className="space-y-1.5">
                            {infoUnit.equippedBookIds.map((bid) => {
                              const bk = MILITARY_BOOKS[bid];
                              if (!bk) return null;
                              const lv = infoUnit.bookLevels?.[bid] ?? 1;
                              return (
                                <div key={bid} className="rounded bg-[#2C2015] border border-[#56402A] px-2.5 py-1.5">
                                  <div className="font-bold text-[#FAF0DC]">
                                    {bk.name} Lv.{lv}
                                  </div>
                                  <div className="text-[11px] text-[#CBB897]">{bk.summary}</div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-[#9E8B6C]">장착한 병서가 없습니다.</div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom Tab Bar (아군 전원 '명장' 포함 4탭, 적군 3탭) */}
                {(() => {
                  const infoTabs: { id: InfoModalTab; label: string }[] =
                    infoUnit.team === 'ALLY'
                      ? [
                          { id: 'ABILITY', label: '능력' },
                          { id: 'TREASURE', label: '보물' },
                          { id: 'MASTER', label: '명장' },
                          { id: 'BOOK', label: '병서' },
                        ]
                      : [
                          { id: 'ABILITY', label: '능력' },
                          { id: 'TREASURE', label: '보물' },
                          { id: 'BOOK', label: '병서' },
                        ];
                  return (
                    <div className={`shrink-0 grid ${infoTabs.length === 4 ? 'grid-cols-4' : 'grid-cols-3'} gap-1.5 pt-1`}>
                      {infoTabs.map((t) => {
                        const active = !showInfoBio && infoModalTab === t.id;
                        return (
                          <button
                            key={t.id}
                            onClick={() => {
                              setShowInfoBio(false);
                              setInfoModalTab(t.id);
                            }}
                            className={`py-1.5 rounded border text-xs font-bold cursor-pointer transition-colors ${
                              active
                                ? 'bg-gradient-to-b from-[#B38642] to-[#785525] border-[#F0CE84] text-[#FFF4D6] shadow'
                                : 'bg-[#382A1D] border-[#664D32] text-[#C8B89A] hover:text-[#FAF0DC]'
                            }`}
                          >
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Post-Battle RPG Result Summary Modal (with Advance Day option) */}
      {summary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 @xl:p-4">
          <div className="w-full max-w-2xl max-h-[94%] overflow-y-auto overscroll-contain rounded-xl bg-[#16191E] border border-[#2F3642] p-3.5 @xl:p-6 space-y-3.5 @xl:space-y-5 shadow-2xl">
            <div className="border-b border-[#2A303B] pb-3 flex items-center justify-between gap-3">
              <div>
                <p className={`text-xs font-semibold ${summary.victory ? 'text-[#4CA97E]' : 'text-[#E05A47]'}`}>
                  {summary.victory ? '전투 승리' : '전술 후퇴'} · {summary.turnsTaken}턴 소요
                </p>
                <h2 className="text-lg @xl:text-2xl font-bold text-[#F3EFE8] mt-0.5">{summary.mission.title} 결과</h2>
              </div>
              <div className="text-right font-mono-num text-[11px] @xl:text-xs text-[#C6CBD4] space-y-0.5">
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
            <div className="space-y-2">
              <h3 className="text-xs @xl:text-sm font-bold text-[#EAE6DF]">참전 영웅 성장 기록</h3>
              <div className="grid grid-cols-2 gap-2">
                {summary.heroExpGains.map((g) => {
                  const tpl = HERO_TEMPLATES[g.heroId];
                  const heroRef = roster[g.heroId];
                  return (
                    <div
                      key={g.heroId}
                      className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#1C2026] border border-[#282E39]"
                    >
                      <HeroPortrait
                        src={tpl.portraitUrl}
                        name={tpl.name}
                        element={tpl.element}
                        promotionTier={heroRef?.promotionTier ?? 0}
                        awakened={isZhaoyunAwakened(heroRef)}
                        masterGrade={heroRef?.masterGrade ?? heroRef?.zhaoyunMasterGrade}
                        zhaoyunMasterGrade={heroRef?.zhaoyunMasterGrade}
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

            {/* Bond Gains, Book Drops & Loot */}
            {(summary.bondGains.length > 0 || summary.droppedItems.length > 0 || summary.droppedBookGrade) && (
              <div className="border-t border-[#2A303B] pt-3 space-y-2 text-xs">
                {summary.bondGains.slice(0, 6).map((bg) => (
                  <div key={bg.pairKey} className="text-[#4CA97E]">
                    인연 상승: {HERO_TEMPLATES[bg.heroes[0]].name} · {HERO_TEMPLATES[bg.heroes[1]].name} (+{bg.delta})
                    {bg.leveledUp && <strong className="text-[#D4A853] ml-1.5">인연 등급 상승!</strong>}
                  </div>
                ))}
                {summary.droppedBookGrade && (summary.droppedBookCount ?? 0) > 0 && (() => {
                  const bkDrop = MILITARY_BOOK_DROPS[summary.droppedBookGrade];
                  return (
                    <div
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#182028] border"
                      style={{ borderColor: `${bkDrop.color}88` }}
                    >
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="w-5 h-5 shrink-0" style={{ color: bkDrop.color }} />
                        <div>
                          <div className="font-bold" style={{ color: bkDrop.color }}>
                            병서 드랍: {bkDrop.name} ×{summary.droppedBookCount}권
                          </div>
                          <div className="text-[11px] text-[#9EA4B0]">
                            장수 육성 &gt; 명장 UI에서 수련 시 1권당 병서 EXP +{bkDrop.expGain.toLocaleString()} (10,000 달성 시 랜덤 속성 +1~2)
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
                {summary.droppedItems.map((it) => {
                  const itTpl = ITEM_TEMPLATES[it.templateId];
                  return (
                    <div
                      key={it.instanceId}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-[#1C2026] border border-[#D4A853]/40"
                    >
                      <ItemArt src={itTpl.imageUrl} slot={itTpl.slot} name={itTpl.name} rarity={itTpl.rarity} size="xs" />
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

            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => onFinishBattle(summary, true)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#2E8B6E] hover:bg-[#38A381] text-white text-xs @xl:text-sm font-bold transition-colors cursor-pointer"
              >
                <SunMedium className="w-4 h-4" />
                전투 종료 & 하루 보내기 (+1일·보급)
              </button>
              <button
                onClick={() => onFinishBattle(summary, false)}
                className="py-2.5 px-3 rounded-lg bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] text-xs @xl:text-sm font-bold transition-colors cursor-pointer"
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
