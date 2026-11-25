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
  ScrollText,
  Eye,
  Compass,
  Crosshair,
  AlertTriangle,
  Users,
  ShieldCheck,
  TrendingUp,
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
  SKILLS,
  SPECIAL_TROOPS,
  TERRAIN_INFO,
  TRAITS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
  WEATHER_INFO,
  getDecisiveSkillDialogue,
  isMasterEligibleHero,
  makePairKey,
} from '../data/gameData';
import {
  BattleResultSummary,
  BattleUnit,
  BondState,
  BuildingId,
  CitadelEdictId,
  ComboSkillDef,
  Faction,
  FormationId,
  FormationSlot,
  HeroInstance,
  InventoryItem,
  MissionDef,
  Rarity,
  SkillDef,
  StatusEffectType,
  TerrainType,
} from '../types/game';
import {
  BattleCoopForecast,
  MILITARY_BOOK_GRADE_BY_DIFFICULTY,
  NEGATIVE_STATUS_TYPES,
  UnitTerrainModifiers,
  UnitThreatEnvelope,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  computeBarrageProfile,
  computeGeukdaecheonDirectStrikes,
  computeHealingSkillAmount,
  computeMindAbsorbOutcome,
  computeWhiteHorseChainThrustCount,
  computeWhiteHorseEnemyScale,
  evaluateCollections,
  getAllEnemyThreatTiles,
  getBattleCoopForecast,
  getCastleGlobalBuffs,
  getCoopSurroundingAllies,
  getCoveringSpearman,
  getDiamondDefenseProfile,
  getEffectiveAttackRange,
  getElementMultiplier,
  getFormationMatchup,
  getFormationRowBonus,
  getGeukdaecheonReactionSpec,
  getHeroActiveTroopClass,
  getHeroAffectionCap,
  getHeroMasterFeatureCap,
  getHeroMasterFeatureTotals,
  getHeroMasterGrade,
  getHeroMasterTierDef,
  getHeroTroopVariantLevel,
  getMilitaryBookDropCount,
  getPromotionLabel,
  getReachableTiles,
  getRequiredExpForNextLevel,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillPowerMultiplier,
  getSquadSynergySummary,
  getSupportingArchers,
  getTroopMultiplier,
  getUnitLiveCritProfile,
  getUnitTerrainModifiers,
  getUnitThreatEnvelope,
  getYeonjuArrowCount,
  isInsightStratagemImmune,
  isRangedIncomingAttack,
  isStatusImmune,
  isWhiteHorseSealUnit,
  isZhaoyunAwakened,
  manhattanDist,
  previewAttackDamage,
  unitHasSkill,
} from '../utils/combatMath';
import { playSfx } from '../utils/sound';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import {
  BoardTrajectory,
  BoardTrajectoryKind,
  BoardTrajectoryOverlay,
  CellVfx,
  CellVfxKind,
  CellVfxRenderer,
  getTroopAttackVfxProfile,
} from './BattleVfxLayer';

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
  activeCitadelEdicts?: CitadelEdictId[];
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

type InfoModalTab = 'ABILITY' | 'TREASURE' | 'MASTER';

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
type ScreenFlashKind = 'CRIT' | 'KILL' | 'ULT' | 'ENEMY';

interface PhaseCurtainState {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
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

interface SkillDialogueCutInState {
  id: string;
  heroName: string;
  heroTitle?: string;
  portraitUrl: string;
  element: BattleUnit['element'];
  team: 'ALLY' | 'ENEMY';
  skillName: string;
  skillGradeLabel?: string;
  isAwakened?: boolean;
  isCombo?: boolean;
  quote: string;
  durationMs: number;
}

interface TroopBannerCutInState {
  id: string;
  title: string;
  subtitle?: string;
}

interface HorseChargeCutInState {
  id: string;
  title: string;
}

interface ActiveActorRibbonState {
  id: string;
  text: string;
  team: 'ALLY' | 'ENEMY';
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
  FOREST: <Trees className="w-3 h-3 text-[#6FE3A8]" />,
  MOUNTAIN: <Mountain className="w-3 h-3 text-[#DFBA8C]" />,
  RIVER: <Droplets className="w-3 h-3 text-[#63B3ED]" />,
  FORTRESS: <Castle className="w-3 h-3 text-[#F2C15A]" />,
  SCORCHED: <Flame className="w-3 h-3 text-[#FF7664]" />,
};

const TERRAIN_SHORT_BADGE: Record<TerrainType, string> = {
  PLAIN: '기병+10%',
  FOREST: '방+12·회+15',
  MOUNTAIN: '방+18·고지',
  RIVER: '수+15%·이동2',
  FORTRESS: '방+25·회복6%',
  SCORCHED: '화상-7%',
};

const TerrainTileArt: React.FC<{ terrain: TerrainType }> = ({ terrain }) => {
  if (terrain === 'PLAIN') return null;
  if (terrain === 'FOREST') {
    return (
      <svg
        viewBox="0 0 80 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
      >
        <path d="M8 58 L16 32 L24 58 Z" fill="#1F6D45" />
        <path d="M18 58 L28 24 L38 58 Z" fill="#2A8B59" />
        <path d="M54 58 L63 28 L72 58 Z" fill="#1F6D45" />
        <circle cx="64" cy="40" r="9" fill="#329963" opacity="0.45" />
      </svg>
    );
  }
  if (terrain === 'MOUNTAIN') {
    return (
      <svg
        viewBox="0 0 80 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-60"
      >
        <polygon points="4,58 26,18 46,58" fill="#5D4935" />
        <polygon points="26,18 35,34 22,36" fill="#A98B68" opacity="0.7" />
        <polygon points="32,58 56,14 78,58" fill="#6F5740" />
        <polygon points="56,14 66,32 50,33" fill="#C6A278" opacity="0.65" />
      </svg>
    );
  }
  if (terrain === 'RIVER') {
    return (
      <svg
        viewBox="0 0 80 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-60"
      >
        <path d="M0 24 Q20 16, 40 24 T80 24" fill="none" stroke="#63B3ED" strokeWidth="2.2" />
        <path d="M0 38 Q22 30, 44 38 T80 38" fill="none" stroke="#93C5FD" strokeWidth="1.8" opacity="0.85" />
        <path d="M8 50 Q28 44, 48 50 T76 50" fill="none" stroke="#3B82C4" strokeWidth="2" />
      </svg>
    );
  }
  if (terrain === 'FORTRESS') {
    return (
      <svg
        viewBox="0 0 80 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-58"
      >
        <path
          d="M6 58 V24 H16 V32 H26 V24 H36 V32 H44 V24 H54 V32 H64 V24 H74 V58 Z"
          fill="#6C5230"
          stroke="#D4A853"
          strokeWidth="1.4"
        />
        <path d="M33 58 V41 A7 7 0 0 1 47 41 V58 Z" fill="#2A1D12" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 80 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-65"
    >
      <path d="M10 54 L26 38 L22 24" fill="none" stroke="#F97316" strokeWidth="1.6" />
      <path d="M46 56 L58 36 L68 44" fill="none" stroke="#EF4444" strokeWidth="1.8" />
      <circle cx="38" cy="46" r="10" fill="#EF4444" opacity="0.25" />
    </svg>
  );
};

const STATUS_SHORT: Record<string, string> = {
  BURN: '화상',
  CONFUSION: '혼란',
  ROUT: '궤주',
  STUN: '기절',
  SLOW: '둔화',
  MORALE_DOWN: '사기↓',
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
  activeCitadelEdicts = [],
  bonds,
  compact = false,
  onFinishBattle,
  onRetreat,
}) => {
  const [tiles, setTiles] = useState<TerrainType[][]>(() => mission.tiles.map((row) => [...row]));
  const enemyFormationId: FormationId = mission.enemyFormationId ?? 'SQUARE';
  const enemyFormationLv = Math.min(5, Math.max(1, Math.ceil(mission.difficulty / 2)));
  const getDocLv = (fid: FormationId) => formationLevels?.[fid] ?? formationLevel;
  const castleBuffs = useMemo(() => getCastleGlobalBuffs(buildings), [buildings]);
  const edictSet = useMemo(() => new Set(activeCitadelEdicts), [activeCitadelEdicts]);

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
          activeCitadelEdicts,
        });

        const masterEligible = isMasterEligibleHero(slot.heroId);
        const masterFeatureIds = masterEligible ? [...(hero.unlockedMasterFeatureIds ?? [])] : [];
        const featureTotals = masterEligible
          ? getHeroMasterFeatureTotals(masterFeatureIds)
          : { startSp: 0, spPerTurn: 0 };
        const startSp = Math.min(
          derived.maxSp,
          50 +
            (hasAuraTeam ? 15 : 0) +
            synStartSp +
            colEval.bonuses.startSp +
            featureTotals.startSp +
            (edictSet.has('SWIFT_MARCH') ? 25 : 0)
        );

        const equippedItemNames: string[] = [];
        const equippedTemplateIds: string[] = [];
        for (const instId of Object.values(hero.equippedItems)) {
          if (!instId) continue;
          const inv = inventory.find((i) => i.instanceId === instId);
          if (!inv) continue;
          equippedTemplateIds.push(inv.templateId);
          const it = ITEM_TEMPLATES[inv.templateId];
          if (it) {
            equippedItemNames.push(inv.upgradeLevel > 0 ? `${it.name} +${inv.upgradeLevel}` : it.name);
          }
        }

        const weaponInstId = hero.equippedItems?.WEAPON;
        const weaponInv = weaponInstId ? inventory.find((i) => i.instanceId === weaponInstId) : undefined;
        const equippedWeaponTemplateId = weaponInv?.templateId;

        const relicInstId = hero.equippedItems?.RELIC;
        const relicInv = relicInstId ? inventory.find((i) => i.instanceId === relicInstId) : undefined;
        const equippedRelicTemplateId = relicInv?.templateId;

        const troopInstId = hero.equippedItems?.TROOP;
        const troopInv = troopInstId ? inventory.find((i) => i.instanceId === troopInstId) : undefined;
        const equippedTroopTemplateId = troopInv?.templateId;

        const isZhaoyun = slot.heroId === 'zhaoyun';
        const masterGrade = masterEligible ? getHeroMasterGrade(hero) : 0;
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
          unlockedMasterFeatureIds: masterFeatureIds,
          legendAwakened: isZyAwakened,
          classVariantLevel: variantLv,
          specialTroopId: hero.equippedSpecialTroopId,
          specialTroopLevel: hero.equippedSpecialTroopId
            ? hero.specialTroopLevels?.[hero.equippedSpecialTroopId] ?? 1
            : undefined,
          hasLubuCollectionAoe: slot.heroId === 'lubu' && colEval.hasLubuMasterAoe,
          equippedItemNames,
          equippedWeaponTemplateId,
          equippedRelicTemplateId,
          equippedTroopTemplateId,
          equippedTemplateIds,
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
      const derived = calculateEnemyDerived(tpl.id, e.troopClass, e.level, e.isBoss, mission.difficulty);
      const eqSkills = e.equippedSkillIds ?? tpl.equippedSkillIds ?? [];
      const skLv = e.skillGradeLevel ?? (mission.difficulty >= 5 ? 5 : e.isBoss ? 3 : 2);
      const allEnemySkills = [tpl.signatureSkillId, ...eqSkills];
      const skillLevels: Record<string, number> = {};
      for (const sid of allEnemySkills) {
        if (sid) skillLevels[sid] = skLv;
      }
      const enemyTraits = e.isBoss ? [...tpl.innateTraits] : tpl.innateTraits.slice(0, 1);
      if (mission.difficulty >= 5 && !enemyTraits.includes('iron_bulwark')) {
        enemyTraits.push('iron_bulwark');
      }
      if (mission.difficulty >= 7 && e.isBoss && !enemyTraits.includes('one_vs_thousand')) {
        enemyTraits.push('one_vs_thousand');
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
        specialTroopLevel: e.specialTroopId
          ? mission.difficulty >= 6
            ? 5
            : e.isBoss
            ? 4
            : 2
          : undefined,
        troopClass: e.troopClass,
        element: e.element,
        traits: enemyTraits,
        stats: derived,
        hp: derived.maxHp,
        sp: Math.min(derived.maxSp, (e.isBoss ? 68 : 55) + (mission.difficulty >= 4 ? (mission.difficulty - 3) * 6 : 0)),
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
  const [trajectories, setTrajectories] = useState<BoardTrajectory[]>([]);
  const [boardShake, setBoardShake] = useState<'NONE' | 'LIGHT' | 'HEAVY'>('NONE');
  const [barrageOverlay, setBarrageOverlay] = useState<BarrageOverlayState | null>(null);
  const [impactBanner, setImpactBanner] = useState<ImpactBannerState | null>(null);
  const [screenFlash, setScreenFlash] = useState<{ id: string; kind: ScreenFlashKind } | null>(null);
  const [phaseCurtain, setPhaseCurtain] = useState<PhaseCurtainState | null>(null);
  const [activeActorRibbon, setActiveActorRibbon] = useState<ActiveActorRibbonState | null>(null);
  const [skillDialogueCutIn, setSkillDialogueCutIn] = useState<SkillDialogueCutInState | null>(null);
  const [troopBannerCutIn, setTroopBannerCutIn] = useState<TroopBannerCutInState | null>(null);
  const [horseChargeCutIn, setHorseChargeCutIn] = useState<HorseChargeCutInState | null>(null);
  const [battleLogs, setBattleLogs] = useState<
    { id: string; text: string; tone: string; turn: number }[]
  >([]);
  const [showLogModal, setShowLogModal] = useState(false);
  const [showFieldGuideModal, setShowFieldGuideModal] = useState(false);
  const [showMobileTacticalDrawer, setShowMobileTacticalDrawer] = useState(false);
  const [inspectedEnemyUid, setInspectedEnemyUid] = useState<string | null>(null);
  const [showAllEnemyThreat, setShowAllEnemyThreat] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);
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
  const enragedBossUidsRef = useRef<Set<string>>(new Set());
  const latestAutoTurnRef = useRef<() => void>(() => {});
  const [failedInfoSrc, setFailedInfoSrc] = useState<string | null>(null);
  const [failedCutInSrc, setFailedCutInSrc] = useState<string | null>(null);
  const [failedGridPortraits, setFailedGridPortraits] = useState<Record<string, boolean>>({});

  useEffect(() => {
    playSfx('horn');
    const drumId = window.setTimeout(() => playSfx('war_drum'), 180);
    const id = `curtain_open_${Date.now()}`;
    setPhaseCurtain({
      id,
      title: mission.difficulty >= 6 ? '악몽 전장 개전!' : '전군 개전!',
      subtitle: `${mission.title}${mission.tacticalDoctrine ? ` · ${mission.tacticalDoctrine}` : ''}`,
      accent: mission.difficulty >= 6 ? '#FB7185' : '#D4A853',
    });
    const clearCurtainId = window.setTimeout(() => {
      setPhaseCurtain((cur) => (cur?.id === id ? null : cur));
    }, 1550);
    timersRef.current.push(drumId, clearCurtainId);
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const addLog = (text: string, tone = 'INFO', t?: number) => {
    setBattleLogs((prev) => [
      {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        text,
        tone,
        turn: t ?? turn,
      },
      ...prev.slice(0, 44),
    ]);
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
    setCellVfx((prev) => [...prev.slice(-28), { id, x, y, kind, color }]);
    const tId = window.setTimeout(() => {
      setCellVfx((prev) => prev.filter((v) => v.id !== id));
    }, 620);
    timersRef.current.push(tId);
  };

  const triggerBoardTrajectory = (
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    kind: BoardTrajectoryKind,
    color: string,
    isCrit = false
  ) => {
    if (fromX === toX && fromY === toY) return;
    const id = `traj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setTrajectories((prev) => [...prev.slice(-14), { id, fromX, fromY, toX, toY, kind, color, isCrit }]);
    const tId = window.setTimeout(() => {
      setTrajectories((prev) => prev.filter((tr) => tr.id !== id));
    }, 460);
    timersRef.current.push(tId);
  };

  const triggerBoardShake = (heavy = false) => {
    setBoardShake(heavy ? 'HEAVY' : 'LIGHT');
    const tId = window.setTimeout(() => setBoardShake('NONE'), heavy ? 440 : 380);
    timersRef.current.push(tId);
  };

  const triggerTroopStrikeVfx = (
    attacker: BattleUnit,
    defender: BattleUnit,
    isCrit: boolean,
    options?: { skipTrajectory?: boolean; showDeflect?: boolean }
  ) => {
    const profile = getTroopAttackVfxProfile(attacker, isCrit);
    if (!options?.skipTrajectory) {
      triggerBoardTrajectory(
        attacker.x,
        attacker.y,
        defender.x,
        defender.y,
        profile.trajectoryKind,
        profile.accentColor,
        isCrit
      );
    }
    triggerCellVfx(defender.x, defender.y, profile.primaryCellVfx, profile.accentColor);
    const secId = window.setTimeout(() => {
      triggerCellVfx(defender.x, defender.y, profile.secondaryCellVfx, profile.accentColor);
    }, 65);
    timersRef.current.push(secId);

    const atkFamily = TROOP_CLASSES[attacker.troopClass]?.family;
    if (
      (options?.showDeflect ?? true) &&
      (defender.specialTroopId === 'sp_rattan_armor' || defender.isGuarding) &&
      atkFamily !== 'STRATEGIST'
    ) {
      const defId = window.setTimeout(() => {
        triggerCellVfx(defender.x, defender.y, 'ARMOR_DEFLECT', '#F5B041');
      }, 110);
      timersRef.current.push(defId);
    }

    if (profile.heavyShake || isCrit) {
      triggerBoardShake(true);
    }
    return profile;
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

  const triggerScreenFlash = (kind: ScreenFlashKind) => {
    const id = `flash_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setScreenFlash({ id, kind });
    const tId = window.setTimeout(() => {
      setScreenFlash((cur) => (cur?.id === id ? null : cur));
    }, 460);
    timersRef.current.push(tId);
  };

  const triggerPhaseCurtain = (title: string, subtitle: string, accent: string) => {
    const id = `curtain_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setPhaseCurtain({ id, title, subtitle, accent });
    const tId = window.setTimeout(() => {
      setPhaseCurtain((cur) => (cur?.id === id ? null : cur));
    }, 1550);
    timersRef.current.push(tId);
  };

  const triggerActiveActorRibbon = (unitName: string, team: 'ALLY' | 'ENEMY') => {
    const id = `actor_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setActiveActorRibbon({ id, text: `${unitName} 행동중`, team });
    const tId = window.setTimeout(() => {
      setActiveActorRibbon((cur) => (cur?.id === id ? null : cur));
    }, 1150);
    timersRef.current.push(tId);
  };

  const isDecisiveSkillCast = (
    caster: BattleUnit,
    skill: SkillDef,
    skillLv: number,
    opts?: { hadCrit?: boolean; killCount?: number; hitCount?: number }
  ) => {
    if (skill.isAwakenedUltimate) return true;
    if (skill.id === caster.signatureSkillId || skill.id.startsWith('sig_')) return true;
    if (
      skill.id === 'tac_barrage' ||
      skill.id === 'tac_coop_strike' ||
      skill.id === 'tac_boss_breaker' ||
      skill.id === 'tac_flame_brand' ||
      skill.id === 'tac_armor_pierce' ||
      skill.id === 'tac_blood_reap' ||
      skill.id === 'tac_ambush_trap' ||
      skill.id === 'tac_tactical_tempo' ||
      skill.id === 'tac_iron_aegis' ||
      skill.id === 'tac_mind_absorb' ||
      skill.id === 'tac_crit_focus' ||
      skill.id === 'tac_rout_charge' ||
      skill.id === 'tac_fame'
    ) {
      return true;
    }
    if (
      skill.baseGrade === 'A' ||
      skill.baseGrade === 'S' ||
      skill.baseGrade === 'SS' ||
      skillLv >= 3 ||
      caster.isBoss
    ) {
      return true;
    }
    if (opts?.hadCrit || (opts?.killCount ?? 0) > 0 || (opts?.hitCount ?? 0) >= 2) return true;
    return false;
  };

  const triggerSkillDialogueCutIn = (
    caster: BattleUnit,
    skillName: string,
    opts?: {
      skillId?: string;
      skillGradeLabel?: string;
      isAwakened?: boolean;
      isCombo?: boolean;
      customQuote?: string;
    }
  ) => {
    const id = `sdlg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const quote = getDecisiveSkillDialogue({
      skillId: opts?.skillId,
      skillName,
      heroId: caster.heroId,
      heroName: caster.name,
      isEnemy: caster.team === 'ENEMY',
      customQuote: opts?.customQuote,
    });
    const durationMs = battleSpeedRef.current >= 2 ? 1100 : 1550;
    setFailedCutInSrc(null);
    setSkillDialogueCutIn({
      id,
      heroName: caster.name,
      heroTitle: caster.title ?? HERO_TEMPLATES[caster.heroId]?.title ?? ENEMY_TEMPLATES[caster.heroId]?.title,
      portraitUrl: caster.portraitUrl,
      element: caster.element,
      team: caster.team,
      skillName,
      skillGradeLabel: opts?.skillGradeLabel,
      isAwakened: opts?.isAwakened,
      isCombo: opts?.isCombo,
      quote,
      durationMs,
    });
    const tId = window.setTimeout(() => {
      setSkillDialogueCutIn((cur) => (cur?.id === id ? null : cur));
    }, durationMs);
    timersRef.current.push(tId);
  };

  const triggerTroopBannerCutIn = (title: string, subtitle?: string) => {
    const id = `tcut_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setTroopBannerCutIn({ id, title, subtitle });
    const tId = window.setTimeout(() => {
      setTroopBannerCutIn((cur) => (cur?.id === id ? null : cur));
    }, 1250);
    timersRef.current.push(tId);
  };

  const triggerHorseChargeCutIn = (title = '분습') => {
    const id = `hcut_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setHorseChargeCutIn({ id, title });
    const tId = window.setTimeout(() => {
      setHorseChargeCutIn((cur) => (cur?.id === id ? null : cur));
    }, 1150);
    timersRef.current.push(tId);
  };

  const triggerKillExplosion = (x: number, y: number, defeatedName: string, killerTeam: 'ALLY' | 'ENEMY', isBoss = false) => {
    triggerCellVfx(x, y, 'EXPLOSION', killerTeam === 'ALLY' ? '#F5B041' : '#EF4444');
    triggerCellVfx(x, y, 'SHOCKWAVE', killerTeam === 'ALLY' ? '#FFE08A' : '#FB7185');
    triggerCellVfx(x, y, 'SPARK_SHATTER', '#FEF08A');
    triggerBoardShake(true);
    triggerScreenFlash('KILL');
    playSfx('explosion');
    if (isBoss) {
      triggerImpactBanner(
        killerTeam === 'ALLY' ? '적장 격파!' : '주장 전멸!',
        `${defeatedName} 전선 붕괴`,
        killerTeam === 'ALLY' ? '#F5B041' : '#EF4444'
      );
    }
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
  const isSelectedIncapacitated = Boolean(
    selectedUnit?.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
  );

  // Reachable tiles via shared BFS
  const reachableTiles = useMemo(() => {
    if (!selectedUnit || selectedUnit.team !== 'ALLY' || phase !== 'ALLY') return new Set<string>();
    if (actionMode.kind !== 'MOVE_OR_ATTACK') return new Set<string>();

    const cantoMode = cantoUnitUid === selectedUnit.uid;
    if (!cantoMode && (selectedUnit.hasMoved || selectedUnit.hasActed)) return new Set<string>();

    const cantoBudget = selectedUnit.troopClass === 'hyohui_archers' ? 1 : 2;
    return getReachableTiles({
      unit: selectedUnit,
      units,
      tiles,
      cols: COLS,
      rows: ROWS,
      budgetOverride: cantoMode ? cantoBudget : undefined,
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

      const lootBonusTotal = castleBuffs.lootBonusPct + (edictSet.has('SPOILS_HUNTER') ? 40 : 0);
      const lootMult = victory ? 1 + lootBonusTotal / 100 : 1;
      const baseGold = victory
        ? Math.round(mission.rewardsPreview.gold * lootMult)
        : Math.round(mission.rewardsPreview.gold * 0.25);
      const baseFame = victory
        ? Math.round(mission.rewardsPreview.fame * lootMult)
        : 5;
      const baseStones = victory ? Math.round(mission.rewardsPreview.stones * lootMult) : 0;
      const baseWood = victory
        ? Math.round(mission.rewardsPreview.wood * lootMult)
        : Math.round(mission.rewardsPreview.wood * 0.25);
      const baseIron = victory
        ? Math.round(mission.rewardsPreview.iron * lootMult)
        : Math.round(mission.rewardsPreview.iron * 0.25);
      const baseStoneMat = victory
        ? Math.round(mission.rewardsPreview.stoneMat * lootMult)
        : Math.round(mission.rewardsPreview.stoneMat * 0.25);
      const huntingTicketBonus = mission.category === 'HUNTING_GROUND' && mission.difficulty >= 4 ? 1 : 0;
      const ticketsEarned = victory
        ? (mission.difficulty >= 8 ? 5 : mission.difficulty >= 6 ? 4 : mission.difficulty >= 5 ? 3 : mission.difficulty >= 3 ? 2 : 1) +
          huntingTicketBonus
        : 0;
      const sealsEarned = victory
        ? mission.difficulty >= 8
          ? 12
          : mission.difficulty >= 6
          ? 9
          : mission.difficulty >= 5
          ? 7
          : mission.difficulty + 1
        : 1;

      // 전장에서는 경험치가 오르지 않으며 속성은 병서로만 육성
      const heroExpGains = activeHeroIds
        .filter((hid) => Boolean(roster[hid]))
        .map((hid) => {
          const hero = roster[hid];
          const kills = nextKills[hid] ?? 0;
          return {
            heroId: hid,
            expGained: 0,
            leveledUp: false,
            newLevel: hero.level,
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
              const delta = mission.difficulty >= 6 ? 18 : 12;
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
        const dropRolls =
          mission.difficulty >= 7 || (mission.category === 'HUNTING_GROUND' && mission.difficulty >= 5) ? 2 : 1;
        for (let r = 0; r < dropRolls; r++) {
          if (r === 1 && Math.random() > 0.55) continue;
          if (candidates.length > 0) {
            const picked = candidates[Math.floor(Math.random() * candidates.length)];
            droppedItems.push({
              instanceId: `loot_${Date.now()}_${r}_${Math.random().toString(36).slice(2, 6)}`,
              templateId: picked.id,
              upgradeLevel: mission.difficulty >= 9 ? 3 : mission.difficulty >= 6 ? 2 : mission.difficulty >= 3 ? 1 : 0,
            });
          }
        }
      }

      const droppedBookGrade = victory ? MILITARY_BOOK_GRADE_BY_DIFFICULTY[mission.difficulty] : undefined;
      const droppedBookCount = victory
        ? getMilitaryBookDropCount(mission.difficulty, mission.category, lootBonusTotal)
        : 0;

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

    const nextUnits = units.map((u) =>
      u.uid === selectedUnit.uid
        ? {
            ...u,
            x: tx,
            y: ty,
            hasMoved: true,
            movedDistThisTurn: wasCanto ? u.movedDistThisTurn : distMoved,
          }
        : u
    );
    setUnits(nextUnits);
    if (wasCanto) {
      setCantoUnitUid(null);
      setRingUnitUid(null);
      if (!endedRef.current) {
        advanceFocusToNextReadyAlly(nextUnits, selectedUnit.uid);
      }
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
        triggerCellVfx(spear.x, spear.y, 'SHIELD_CLASH', '#7DD3FC');
        triggerCellVfx(targetRef.x, targetRef.y, 'ARMOR_DEFLECT', '#93C5FD');
        triggerBoardTrajectory(spear.x, spear.y, targetRef.x, targetRef.y, 'SPEAR_LUNGE', '#7DD3FC');
        spawnPopup(targetRef.x, targetRef.y, `사병 ↓${net}`, 'DAMAGE');
        spawnPopup(spear.x, spear.y, `방패 엄호 ↓${absorbed}`, 'INFO');
        addLog(`${logPrefix} ${net} 피해! ([창진 엄호] ${spear.name}이(가) ${absorbed} 대신 부담)`, tone);
        if (spear.hp === 0) {
          triggerKillExplosion(spear.x, spear.y, spear.name, 'ENEMY', false);
          addLog(`${spear.name} 엄호 중 전사!`, 'WARN');
        }
        return;
      }
    }
    targetRef.hp = Math.max(0, targetRef.hp - rawDamage);
    spawnPopup(targetRef.x, targetRef.y, `사병 ↓${rawDamage}`, 'DAMAGE');
    addLog(`${logPrefix} ${rawDamage} 피해.`, tone);
  };

  // Safe Status Application respecting [통찰] (status immunity)
  const applyStatusSafe = (unitRef: BattleUnit, statusType: StatusEffectType, turns: number): boolean => {
    if (isStatusImmune(unitRef, statusType)) {
      spawnPopup(unitRef.x, unitRef.y, '통찰 면역!', 'INFO');
      addLog(`[통찰 면역] ${unitRef.name}이(가) ${STATUS_SHORT[statusType] ?? statusType} 상태이상을 무효화!`, 'SYNERGY');
      return false;
    }
    unitRef.statuses = [
      ...unitRef.statuses.filter((s) => s.type !== statusType),
      { type: statusType, turns },
    ];
    spawnPopup(unitRef.x, unitRef.y, STATUS_SHORT[statusType] ?? '', 'INFO');
    return true;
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

    const pickTargetInRange = (unit: BattleUnit, maxRange: number): BattleUnit | undefined => {
      const aliveCandidate = candidateTargets.find(
        (c) => c.hp > 0 && manhattanDist(unit.x, unit.y, c.x, c.y) <= maxRange
      );
      if (aliveCandidate) return aliveCandidate;
      return nextUnits
        .filter(
          (u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(unit.x, unit.y, u.x, u.y) <= maxRange
        )
        .sort(
          (a, b) =>
            manhattanDist(actorRef.x, actorRef.y, a.x, a.y) -
            manhattanDist(actorRef.x, actorRef.y, b.x, b.y)
        )[0];
    };

    // A. Sun Shangxiang + 연주 hidden guaranteed-crit assist (up to 3 times per ally turn, within bow range)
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
        const ssxRange = Math.min(3, Math.max(2, getEffectiveAttackRange(ssx, tiles[ssx.y][ssx.x])));
        const target = pickTargetInRange(ssx, ssxRange);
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
          const diamond = getDiamondDefenseProfile(target);
          const assistBlockedCrit = diamond.active && Math.random() * 100 < diamond.critBlockRate;
          const assistDmg = Math.max(
            18,
            Math.round(forecast.estimatedDamage * 0.85 * (assistBlockedCrit ? 1.0 : 1.55))
          );
          yeonjuAssistCountRef.current += 1;
          target.hp = Math.max(0, target.hp - assistDmg);
          triggerActingAnim(ssx.uid, getDirectionalLunge(ssx.x, ssx.y, target.x, target.y));
          triggerBoardTrajectory(ssx.x, ssx.y, target.x, target.y, 'ARROW_VOLLEY', '#FDA4AF', !assistBlockedCrit);
          triggerCellVfx(target.x, target.y, 'ARROW_RAIN', '#F5B041');
          triggerHitFlash(target.uid, !assistBlockedCrit);
          playSfx(assistBlockedCrit ? 'hit' : 'crit');
          spawnPopup(
            target.x,
            target.y,
            assistBlockedCrit
              ? `금강 치명방어 -${assistDmg}`
              : `연주 지원 치명 -${assistDmg} (${yeonjuAssistCountRef.current}/3)`,
            assistBlockedCrit ? 'DAMAGE' : 'CRIT'
          );
          if (target.hp === 0) {
            nextKills[ssx.heroId] = (nextKills[ssx.heroId] ?? 0) + 1;
            triggerKillExplosion(target.x, target.y, target.name, 'ALLY', Boolean(target.isBoss));
            spawnPopup(target.x, target.y, '격파!', 'CRIT');
            addLog(`[연주 지원] ${ssx.name}의 사격으로 ${target.name} 격파!`, 'VICTORY');
          }
        }
      }
    }

    // B. Hero-grade skill '도움' (tac_assist): 1x per ally turn per unit, capped within range <= 3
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
      const helperRange = Math.min(3, Math.max(2, getEffectiveAttackRange(helper, tiles[helper.y][helper.x])));
      const target = pickTargetInRange(helper, helperRange);
      if (!target) continue;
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
      triggerActingAnim(helper.uid, getDirectionalLunge(helper.x, helper.y, target.x, target.y));
      triggerBoardTrajectory(helper.x, helper.y, target.x, target.y, 'ARROW_VOLLEY', '#C084FC', false);
      triggerCellVfx(target.x, target.y, 'ARROW_RAIN', '#BA85E8');
      triggerHitFlash(target.uid, false);
      playSfx('hit');
      spawnPopup(target.x, target.y, `도움 지원 -${assistDmg}`, 'DAMAGE');
      if (target.hp === 0) {
        nextKills[helper.heroId] = (nextKills[helper.heroId] ?? 0) + 1;
        triggerKillExplosion(target.x, target.y, target.name, 'ALLY', Boolean(target.isBoss));
        spawnPopup(target.x, target.y, '격파!', 'CRIT');
        addLog(`[도움 지원] ${helper.name}의 사격으로 ${target.name} 격파!`, 'VICTORY');
      }
    }
  };

  // 전설 보물 [극대천]: 아군의 근접 공격(100%) / 원거리 공격(조운·특정조건 60%)마다 병종 사용 아군과 근접한 적군에게 반응 일격
  const triggerGeukdaecheonReactions = (
    actorRef: BattleUnit,
    candidateTargets: BattleUnit[],
    nextUnits: BattleUnit[],
    nextKills: Record<string, number>,
    skill?: SkillDef
  ) => {
    if (actorRef.team !== 'ALLY') return;
    const primaryTarget = candidateTargets.find((c) => c.hp > 0) ?? candidateTargets[0];
    if (!primaryTarget) return;

    const isRangedAllyAttack = isRangedIncomingAttack(actorRef, primaryTarget, skill);
    const wearers = nextUnits.filter(
      (u) => u.team === actorRef.team && u.hp > 0 && u.uid !== actorRef.uid
    );

    for (const wearer of wearers) {
      const target =
        candidateTargets.find((c) => c.hp > 0) ??
        nextUnits.find((u) => u.team !== actorRef.team && u.hp > 0);
      if (!target) break;

      const spec = getGeukdaecheonReactionSpec({
        wearer,
        actor: actorRef,
        target,
        allUnits: nextUnits,
        isRangedAllyAttack,
      });
      if (!spec.canTrigger) continue;
      if (spec.triggerChance < 1 && Math.random() >= spec.triggerChance) continue;

      const wearerForm: FormationId = wearer.formationId ?? formationId;
      const targetForm: FormationId = target.formationId ?? enemyFormationId;
      const forecast = previewAttackDamage({
        attacker: wearer,
        defender: target,
        allUnits: nextUnits,
        bonds,
        weather: mission.weather,
        targetTerrain: tiles[target.y][target.x],
        attackerTerrain: tiles[wearer.y][wearer.x],
        formationId: wearerForm,
        attackerFormationId: wearerForm,
        defenderFormationId: targetForm,
        formationLevel: getDocLv(wearerForm),
        formationLevels,
      });

      const diamond = getDiamondDefenseProfile(target);
      let hitCount = 0;
      let totalReactDmg = 0;
      let anyCrit = false;
      for (let s = 0; s < spec.strikeCount; s++) {
        if (target.hp <= 0) break;
        hitCount++;
        let strikeDmg = Math.max(14, Math.round(forecast.estimatedDamage * 0.68));
        if (forecast.estimatedCritRate > 0 && Math.random() * 100 < forecast.estimatedCritRate) {
          if (diamond.active && Math.random() * 100 < diamond.critBlockRate) {
            spawnPopup(target.x, target.y, '금강 치명방어!', 'INFO');
          } else {
            anyCrit = true;
            strikeDmg = Math.round(strikeDmg * 1.55);
          }
        }
        target.hp = Math.max(0, target.hp - strikeDmg);
        totalReactDmg += strikeDmg;
      }

      if (hitCount > 0) {
        triggerActingAnim(wearer.uid, getDirectionalLunge(wearer.x, wearer.y, target.x, target.y));
        triggerBoardTrajectory(wearer.x, wearer.y, target.x, target.y, 'BLADE_WAVE', '#F5B041', anyCrit);
        triggerCellVfx(target.x, target.y, 'HALBERD_CLEAVE', '#F5B041');
        triggerCellVfx(target.x, target.y, 'SPARK_SHATTER', '#FEF08A');
        triggerHitFlash(target.uid, anyCrit);
        playSfx(anyCrit ? 'crit' : 'hit');
        spawnPopup(
          target.x,
          target.y,
          `극대천 ${isRangedAllyAttack ? '원거리' : '근접'} 호응${hitCount > 1 ? `×${hitCount}` : ''} -${totalReactDmg}`,
          anyCrit ? 'CRIT' : 'DAMAGE'
        );
        addLog(
          `[극대천 호응] ${wearer.name}이(가) ${actorRef.name}의 ${
            isRangedAllyAttack ? '원거리' : '근접'
          } 공격에 반응해 ${target.name}에게 ${hitCount}회(${totalReactDmg}) 추가 일격!`,
          'SYNERGY'
        );
        if (target.hp > 0 && unitHasSkill(wearer, 'tac_fame')) {
          applyStatusSafe(target, 'MORALE_DOWN', 3);
        }
        if (target.hp === 0) {
          nextKills[wearer.heroId] = (nextKills[wearer.heroId] ?? 0) + 1;
          triggerKillExplosion(target.x, target.y, target.name, 'ALLY', Boolean(target.isBoss));
          spawnPopup(target.x, target.y, '격파!', 'CRIT');
          addLog(`${target.name} 극대천 호응 일격에 격파!`, 'VICTORY');
        }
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
    triggerTroopBannerCutIn('백마의종', `${attackerRef.name} 연쇄 돌파`);
    const variantLv = attackerRef.classVariantLevel ?? 1;
    let remainingThrusts = Math.min(6, computeWhiteHorseChainThrustCount(initialKills, variantLv));
    let executed = 0;

    while (remainingThrusts > 0 && executed < 6) {
      remainingThrusts--;
      executed++;
      const originCls = HERO_TEMPLATES[attackerRef.heroId]?.defaultClass;
      const isOriginMelee = originCls ? (TROOP_CLASSES[originCls]?.attackRange ?? 1) <= 1 : false;
      const curClassRange = TROOP_CLASSES[attackerRef.troopClass]?.attackRange ?? 1;
      // 근접 영웅/근접 병종은 인접 1~2칸 이내, 순수 원거리도 최대 3칸까지만 연쇄 창격 반응 (4칸 이상 반응 방지)
      const reachRange =
        curClassRange <= 1
          ? 1
          : isOriginMelee
          ? 2
          : Math.min(3, getEffectiveAttackRange(attackerRef, tiles[attackerRef.y][attackerRef.x]));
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
      triggerActingAnim(attackerRef.uid, getDirectionalLunge(attackerRef.x, attackerRef.y, nextTarget.x, nextTarget.y));
      triggerBoardTrajectory(attackerRef.x, attackerRef.y, nextTarget.x, nextTarget.y, 'SPEAR_LUNGE', '#FEF08A', true);
      triggerCellVfx(nextTarget.x, nextTarget.y, 'SPEAR_THRUST', '#FFF3B0');
      triggerCellVfx(nextTarget.x, nextTarget.y, 'PIERCE_BEAM', '#FFF3B0');
      triggerHitFlash(nextTarget.uid, true);
      spawnPopup(nextTarget.x, nextTarget.y, `치명타 ↓${thrustDmg}`, 'CRIT');
      addLog(
        `[백마 철현인장 · 연쇄 창격 ${executed}회] ${attackerRef.name} → ${nextTarget.name} ${thrustDmg} 관통 피해!`,
        'CRIT'
      );

      if (nextTarget.hp === 0) {
        if (attackerRef.team === 'ALLY') {
          nextKills[attackerRef.heroId] = (nextKills[attackerRef.heroId] ?? 0) + 1;
        }
        triggerKillExplosion(nextTarget.x, nextTarget.y, nextTarget.name, attackerRef.team, Boolean(nextTarget.isBoss));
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
    if (endedRef.current) {
      return { nextUnits: snapshotUnits, nextKills: snapshotKills };
    }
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
    let blockedCritByDiamond = false;
    const diamond = getDiamondDefenseProfile(defender);

    if (isYeonju) {
      const perArrowBase = Math.max(8, Math.round(preview.estimatedDamage * 0.32));
      for (let i = 0; i < arrowCount; i++) {
        const hitRoll = Math.random() * 100;
        let arrowDmg = perArrowBase;
        if (hitRoll < Math.max(0, Math.min(45, evadeChance - 12))) {
          arrowDmg = Math.round(arrowDmg * 0.45);
        } else if (Math.random() * 100 < preview.estimatedCritRate) {
          if (diamond.active && Math.random() * 100 < diamond.critBlockRate) {
            blockedCritByDiamond = true;
          } else {
            critCount += 1;
            arrowDmg = Math.round(arrowDmg * 1.55);
          }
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
          if (diamond.active && Math.random() * 100 < diamond.critBlockRate) {
            blockedCritByDiamond = true;
            addLog(`[금강 치명방어] ${defender.name}이(가) 치명타를 막아냈습니다!`, 'SYNERGY');
          } else {
            isCrit = true;
            dmg = Math.round(dmg * 1.55);
          }
        }
      }
    }
    if (blockedCritByDiamond) {
      spawnPopup(defender.x, defender.y, '금강 치명방어!', 'INFO');
    }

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

    const isRangedShot = isYeonju || TROOP_CLASSES[attRef.troopClass].family === 'ARCHER';
    triggerActiveActorRibbon(attRef.name, attRef.team);
    triggerActingAnim(attRef.uid, getDirectionalLunge(attRef.x, attRef.y, defRef.x, defRef.y));
    if (preview.momentumPct >= 14) {
      triggerHorseChargeCutIn('분습');
    }
    const troopVfxProfile = triggerTroopStrikeVfx(attRef, defRef, isCrit);
    if (isYeonju) {
      const burstVisuals = Math.min(3, arrowCount);
      for (let i = 0; i < burstVisuals; i++) {
        const tId = window.setTimeout(() => {
          triggerCellVfx(defRef.x, defRef.y, i === 0 ? 'PIERCE_BEAM' : 'ARROW_RAIN', isCrit ? '#F5B041' : '#7DD3FC');
        }, i * 85);
        timersRef.current.push(tId);
      }
    }

    if (isCrit) {
      triggerBoardShake(true);
      triggerScreenFlash('CRIT');
      triggerCellVfx(defRef.x, defRef.y, 'GOLDEN_CROSS_SLASH', '#F5B041');
      triggerImpactBanner(
        troopVfxProfile.calloutText ?? '치명 일격!',
        `${attRef.name} → ${defRef.name} (${dmg} 피해)`,
        troopVfxProfile.accentColor
      );
    } else if (!isRangedShot) {
      triggerCellVfx(defRef.x, defRef.y, 'SHOCKWAVE', troopVfxProfile.accentColor);
    }

    playSfx(isCrit ? 'crit' : isRangedShot ? 'hit' : 'clash');
    triggerHitFlash(defRef.uid, isCrit);
    spawnPopup(
      defRef.x,
      defRef.y,
      isCrit ? `치명타 ↓${dmg}` : `사병 ↓${dmg}`,
      isCrit ? 'CRIT' : 'DAMAGE'
    );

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
      applyStatusSafe(defRef, 'BURN', 2);
    }

    // [명성] 스킬 / 극대천: 사기 저하(MORALE_DOWN) 부여
    if (defRef.hp > 0 && unitHasSkill(attRef, 'tac_fame')) {
      applyStatusSafe(defRef, 'MORALE_DOWN', 3);
    }

    let basicKillsThisAction = 0;

    // [극대천] 직격 추가 일격 (기본 +1회, 통찰 +1회, 조운+병종만랩 Lv.10 +3회 → 총 5연격)
    const directGeuk = computeGeukdaecheonDirectStrikes(attRef);
    if (directGeuk.hasGeukdaecheon && directGeuk.extraFollowUpStrikes > 0) {
      if (directGeuk.zhaoyunTroopMaxBonus) {
        triggerImpactBanner(
          `극대천 만개 · 총 ${directGeuk.totalStrikes}연격!`,
          `${attRef.name} [조자룡 각성] · 사기 붕괴 연타`,
          '#F5B041'
        );
      }
      let extraDone = 0;
      let extraDmgSum = 0;
      for (let s = 0; s < directGeuk.extraFollowUpStrikes; s++) {
        const directReach = Math.min(3, getEffectiveAttackRange(attRef, attackerTerrain));
        const extraTarget =
          defRef.hp > 0
            ? defRef
            : nextUnits.find(
                (u) =>
                  u.team !== attRef.team &&
                  u.hp > 0 &&
                  manhattanDist(attRef.x, attRef.y, u.x, u.y) <= directReach
              );
        if (!extraTarget) break;
        extraDone++;
        const exPreview =
          extraTarget.uid === defRef.uid
            ? preview
            : previewAttackDamage({
                attacker: attRef,
                defender: extraTarget,
                allUnits: nextUnits,
                bonds,
                weather: mission.weather,
                targetTerrain: tiles[extraTarget.y][extraTarget.x],
                attackerTerrain,
                formationId: attFormation,
                attackerFormationId: attFormation,
                defenderFormationId: extraTarget.team === 'ALLY' ? (extraTarget.formationId ?? formationId) : enemyFormationId,
                formationLevel: getDocLv(attFormation),
                formationLevels,
              });
        const exDmg = Math.max(12, Math.round(exPreview.estimatedDamage * 0.62));
        extraTarget.hp = Math.max(0, extraTarget.hp - exDmg);
        extraDmgSum += exDmg;
        triggerCellVfx(extraTarget.x, extraTarget.y, 'CRIT_SLASH', '#F5B041');
        triggerHitFlash(extraTarget.uid, true);
        if (extraTarget.hp > 0) {
          applyStatusSafe(extraTarget, 'MORALE_DOWN', 3);
        } else if (extraTarget.uid !== defRef.uid) {
          basicKillsThisAction += 1;
          nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
          triggerKillExplosion(extraTarget.x, extraTarget.y, extraTarget.name, 'ALLY', Boolean(extraTarget.isBoss));
          spawnPopup(extraTarget.x, extraTarget.y, '격파!', 'CRIT');
          addLog(`${extraTarget.name} 격파!`, 'VICTORY');
        }
      }
      if (extraDone > 0) {
        spawnPopup(
          defRef.x,
          defRef.y,
          directGeuk.zhaoyunTroopMaxBonus
            ? `극대천 ${1 + extraDone}연격 -${extraDmgSum}`
            : `극대천 +${extraDone}타 -${extraDmgSum}`,
          'CRIT'
        );
        addLog(
          `[극대천] ${attRef.name} 추가 ${extraDone}연격 (총 ${1 + extraDone}타 · +${extraDmgSum} 피해 · 적 사기 저하)!`,
          'CRIT'
        );
      }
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
        triggerBoardTrajectory(defRef.x, defRef.y, adjEnemy.x, adjEnemy.y, 'BLADE_WAVE', '#F59E0B', true);
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'HALBERD_CLEAVE', '#F59E0B');
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'SPARK_SHATTER', '#FEF08A');
        triggerHitFlash(adjEnemy.uid);
        spawnPopup(adjEnemy.x, adjEnemy.y, `참격 ↓${splashDmg}`, 'DAMAGE');
        addLog(`[연환 참격] ${adjEnemy.name}에게 ${splashDmg} 광역 피해!`, 'DAMAGE');
        if (adjEnemy.hp === 0) {
          nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
          triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, 'ALLY', Boolean(adjEnemy.isBoss));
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
        triggerBoardTrajectory(defRef.x, defRef.y, adjEnemy.x, adjEnemy.y, 'BLADE_WAVE', '#FB7185', true);
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'HALBERD_CLEAVE', '#FB7185');
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'SPARK_SHATTER', '#FEF08A');
        triggerHitFlash(adjEnemy.uid, true);
        spawnPopup(adjEnemy.x, adjEnemy.y, `무쌍 ↓${aoeDmg}`, 'CRIT');
        addLog(`[여포 무쌍 광역딜] ${adjEnemy.name}에게 ${aoeDmg} 추가 여파!`, 'CRIT');
        if (adjEnemy.hp === 0) {
          nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
          triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, 'ALLY', Boolean(adjEnemy.isBoss));
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
    }

    // Check primary kill by attacker (including 극대천 direct multi-strikes) BEFORE ally crossfires/assists
    let killedPrimaryByAttacker = false;
    if (defRef.hp === 0) {
      killedPrimaryByAttacker = true;
      basicKillsThisAction += 1;
      nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
      triggerKillExplosion(defRef.x, defRef.y, defRef.name, 'ALLY', Boolean(defRef.isBoss));
      spawnPopup(defRef.x, defRef.y, '격파!', 'CRIT');
      addLog(`${defRef.name} 격파!`, 'VICTORY');
      if (attRef.traits.includes('swift_raid')) {
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 25);
        attRef.statuses = [
          ...attRef.statuses.filter((s) => s.type !== 'ATK_UP'),
          { type: 'ATK_UP', turns: 2 },
        ];
      }
    }

    // 2. Archer Support Crossfire (strictly ARCHER class passive)
    if (defRef.hp > 0) {
      const archers = getSupportingArchers(attRef, defRef, nextUnits, tiles);
      if (archers.length > 0) {
        const archer = archers[0];
        const ratio =
          archer.troopClass === 'shin_guno' ? 0.38 : archer.troopClass === 'white_horse' ? 0.35 : 0.3;
        const volleyDmg = Math.max(10, Math.round(archer.stats.atk * ratio));
        defRef.hp = Math.max(0, defRef.hp - volleyDmg);
        triggerActingAnim(archer.uid, getDirectionalLunge(archer.x, archer.y, defRef.x, defRef.y));
        triggerTroopStrikeVfx(archer, defRef, false);
        spawnPopup(defRef.x, defRef.y, `화살 엄호 ↓${volleyDmg}`, 'DAMAGE');
        addLog(`[궁병 지원 사격] ${archer.name} → ${defRef.name} ${volleyDmg} 추가 피해!`, 'SYNERGY');
        if (defRef.hp === 0) {
          nextKills[archer.heroId] = (nextKills[archer.heroId] ?? 0) + 1;
          triggerKillExplosion(defRef.x, defRef.y, defRef.name, 'ALLY', Boolean(defRef.isBoss));
          spawnPopup(defRef.x, defRef.y, '격파!', 'CRIT');
          addLog(`[궁병 지원 사격] ${archer.name}이(가) ${defRef.name} 격파!`, 'VICTORY');
        }
      }
    }

    // 3. 연주(손상향 3회 치명 지원) + 영웅등급 스킬 [도움] + 전설 [극대천] 호응 일격
    triggerAllyAssists(attRef, [defRef], nextUnits, nextKills);
    triggerGeukdaecheonReactions(attRef, [defRef], nextUnits, nextKills);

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
      triggerActingAnim(defRef.uid, getDirectionalLunge(defRef.x, defRef.y, attRef.x, attRef.y));
      triggerTroopStrikeVfx(defRef, attRef, defIsSpearVsCav);
      applyDamageWithSpearCover(
        attRef,
        counterDmg,
        nextUnits,
        defEffRange === 1,
        `${defRef.name}의 ${defIsSpearVsCav ? '기병 저지 ' : ''}반격! ${attRef.name}에게`,
        'WARN'
      );
      if (attRef.hp === 0) {
        triggerKillExplosion(attRef.x, attRef.y, attRef.name, 'ENEMY', false);
        addLog(`${attRef.name} 적의 반격에 전사!`, 'WARN');
      }
    }

    if (isWhiteHorse && basicKillsThisAction > 0) {
      triggerWhiteHorseChainThrusts(attRef, nextUnits, nextKills, basicKillsThisAction, attFormation);
    }

    // 5. Cavalry & Hyohui Hit & Run (Canto) Mechanic
    const isHyohuiCanto = attRef.troopClass === 'hyohui_archers';
    const canCanto =
      attRef.hp > 0 &&
      (isHyohuiCanto ||
        (atkFamily === 'CAVALRY' &&
          (killedPrimaryByAttacker ||
            attRef.troopClass === 'tiger_cavalry' ||
            attRef.troopClass === 'cheongnyong_gisa')));

    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });

    const ended = endedRef.current || checkBattleEnd(nextUnits, nextKills, turn);
    if (!ended && canCanto && !autoRunning && !continuousAutoRef.current) {
      setCantoUnitUid(attRef.uid);
      addLog(
        isHyohuiCanto
          ? `[효희 재이동] ${attRef.name}이(가) 공격 후 1칸 이내 재배치할 수 있습니다.`
          : `[기병 재이동] ${attRef.name}이(가) 2칸 이내 재배치할 수 있습니다.`,
        'SYNERGY'
      );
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
    snapshotKills: Record<string, number> = killTracker,
    snapshotTiles: TerrainType[][] = tiles
  ) => {
    if (endedRef.current) {
      return { nextUnits: snapshotUnits, nextKills: snapshotKills, nextTiles: snapshotTiles };
    }
    setUndoMove(null);
    const nextUnits = snapshotUnits.map((u) => ({ ...u }));
    const nextTiles = snapshotTiles.map((r) => [...r]);
    const casterRef = nextUnits.find((u) => u.uid === caster.uid)!;
    const skillLv = casterRef.skillLevels[skill.id] ?? 1;
    const skillGrade = getSkillGradeBadgeLabel(skillLv);
    const effSpCost = getSkillEffectiveSpCost(skill, skillLv);
    const preCastSp = casterRef.sp;
    const prevHasMoved = casterRef.hasMoved;

    casterRef.sp = Math.max(0, casterRef.sp - effSpCost);
    casterRef.cooldowns = { ...casterRef.cooldowns, [skill.id]: skill.cooldown };
    casterRef.hasActed = true;
    casterRef.hasMoved = true;
    setCantoUnitUid(null);
    const skillVfxKind = getSkillVfxKind(skill);
    triggerActiveActorRibbon(casterRef.name, casterRef.team);
    triggerActingAnim(casterRef.uid, 'CAST');
    if (skill.type === 'PHYSICAL' || skill.type === 'STRATAGEM') {
      const castProfile = getTroopAttackVfxProfile(casterRef, Boolean(skill.isAwakenedUltimate));
      triggerBoardTrajectory(
        casterRef.x,
        casterRef.y,
        tx,
        ty,
        skill.type === 'STRATAGEM' ? 'STRATAGEM_BEAM' : castProfile.trajectoryKind,
        ELEMENT_INFO[skill.element].color,
        Boolean(skill.isAwakenedUltimate)
      );
      if (TROOP_CLASSES[casterRef.troopClass].family === 'STRATEGIST') {
        triggerCellVfx(tx, ty, 'BAGUA_SEAL', ELEMENT_INFO[skill.element].color);
      }
    }
    triggerCellVfx(
      tx,
      ty,
      skill.type === 'HEAL' ? 'HEAL_AURA' : skillVfxKind,
      ELEMENT_INFO[skill.element].color
    );
    const preDecisive = isDecisiveSkillCast(casterRef, skill, skillLv);
    let cutInFired = false;
    if (skill.id !== 'tac_coop_strike' && preDecisive) {
      cutInFired = true;
      setTroopBannerCutIn(null);
      setHorseChargeCutIn(null);
      triggerSkillDialogueCutIn(casterRef, skill.name, {
        skillId: skill.id,
        skillGradeLabel: skillGrade,
        isAwakened: skill.isAwakenedUltimate,
      });
    } else if (
      skill.id === 'tac_charge' ||
      skill.id === 'sig_crimson_charge' ||
      skill.id === 'sig_peerless_blade' ||
      skill.id === 'sig_war_god'
    ) {
      triggerHorseChargeCutIn(skill.name);
    } else if (
      skill.isAwakenedUltimate ||
      TROOP_CLASSES[casterRef.troopClass].isVariant
    ) {
      triggerTroopBannerCutIn(TROOP_CLASSES[casterRef.troopClass].name, `${casterRef.name} · ${skill.name}`);
    }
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
      if (!cutInFired && isDecisiveSkillCast(casterRef, skill, skillLv)) {
        cutInFired = true;
        setTroopBannerCutIn(null);
        setHorseChargeCutIn(null);
        triggerSkillDialogueCutIn(casterRef, skill.name, {
          skillId: skill.id,
          skillGradeLabel: skillGrade,
          isAwakened: skill.isAwakenedUltimate,
        });
      }
      const allies = affected.filter((u) => u.team === casterRef.team);
      const scaleMult = getSkillPowerMultiplier(skillLv);
      let cleansedCount = 0;
      allies.forEach((ally) => {
        const healAmt =
          skill.id === 'tac_healing'
            ? computeHealingSkillAmount({ caster: casterRef, target: ally, skillLv })
            : Math.round(casterRef.stats.mag * skill.powerRatio * scaleMult * 0.9 + 45);
        ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
        triggerCellVfx(ally.x, ally.y, 'HEAL_AURA', '#4CA97E');
        spawnPopup(ally.x, ally.y, skill.id === 'tac_healing' ? `의병 ↑${healAmt}` : `사병 ↑${healAmt}`, 'HEAL');
        if (skill.id === 'tac_purify_array') {
          const debuffs = ally.statuses.filter((s) => NEGATIVE_STATUS_TYPES.includes(s.type)).length;
          if (debuffs > 0) {
            ally.statuses = ally.statuses.filter((s) => !NEGATIVE_STATUS_TYPES.includes(s.type));
            cleansedCount += debuffs;
            spawnPopup(ally.x, ally.y, `정화(${debuffs})`, 'INFO');
          }
        }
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
        `${casterRef.team === 'ENEMY' ? '적 ' : ''}${casterRef.name} [${skill.name} ${skillGrade}] 발동! ${allies.length}부대 회복${
          cleansedCount > 0 ? ` · 상태이상 ${cleansedCount}건 정화` : ''
        }.`,
        'HEAL'
      );
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      if (casterRef.team === 'ALLY') advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      return { nextUnits, nextKills: snapshotKills, nextTiles };
    }

    if (skill.type === 'SUPPORT') {
      playSfx('skill');
      if (!cutInFired && isDecisiveSkillCast(casterRef, skill, skillLv)) {
        cutInFired = true;
        setTroopBannerCutIn(null);
        setHorseChargeCutIn(null);
        triggerSkillDialogueCutIn(casterRef, skill.name, {
          skillId: skill.id,
          skillGradeLabel: skillGrade,
          isAwakened: skill.isAwakenedUltimate,
        });
      }
      const allies = affected.filter((u) => u.team === casterRef.team);
      const bonusSp =
        skill.id === 'awk_imperial_expedition'
          ? 25
          : skill.id === 'awk_imperial_purge'
          ? 20
          : skill.id === 'tac_tactical_tempo'
          ? 20 + (skillLv - 1) * 3
          : skill.id === 'sig_hegemon_command' || skill.id === 'sig_minister_scheme'
          ? (skillLv - 1) * 6
          : skill.id === 'tac_spear_wall'
          ? (skillLv - 1) * 5
          : (skillLv - 1) * 4;

      allies.forEach((ally) => {
        triggerCellVfx(ally.x, ally.y, skillVfxKind, ELEMENT_INFO[skill.element].color);
        if (skill.id === 'tac_iron_aegis' || skill.id === 'tac_spear_wall') {
          triggerCellVfx(ally.x, ally.y, 'SHIELD_CLASH', '#7DD3FC');
          triggerCellVfx(ally.x, ally.y, 'ARMOR_DEFLECT', '#93C5FD');
        }
        if (skill.statusEffect) {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== skill.statusEffect),
            { type: skill.statusEffect, turns: skill.statusDuration ?? 2 },
          ];
        }
        if (skill.id === 'tac_iron_aegis') {
          ally.statuses = [
            ...ally.statuses.filter((s) => s.type !== 'DEF_UP'),
            { type: 'DEF_UP', turns: 2 },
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
        spawnPopup(
          ally.x,
          ally.y,
          skill.id === 'tac_tactical_tempo'
            ? `공격↑ SP+${bonusSp}`
            : skill.id === 'tac_iron_aegis'
            ? '철벽 보호막!'
            : skill.statusEffect
            ? STATUS_SHORT[skill.statusEffect]
            : '강화!',
          'INFO'
        );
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
      return { nextUnits, nextKills: snapshotKills, nextTiles };
    }

    // Offensive Skill (PHYSICAL or STRATAGEM)
    playSfx('skill');
    const nextKills = { ...snapshotKills };
    const castFormation: FormationId = casterRef.team === 'ALLY' ? (casterRef.formationId ?? formationId) : enemyFormationId;
    const casterTerrain = nextTiles[casterRef.y][casterRef.x];

    // Special Case 1: [난사] (tac_barrage)
    if (skill.id === 'tac_barrage') {
      const profile = computeBarrageProfile({
        caster: { ...casterRef, sp: preCastSp },
        variantLevel: casterRef.classVariantLevel ?? 1,
      });
      // Consumes ALL mana/SP!
      casterRef.sp = 0;

      if (!cutInFired) {
        cutInFired = true;
        setTroopBannerCutIn(null);
        setHorseChargeCutIn(null);
        triggerSkillDialogueCutIn(casterRef, skill.name, {
          skillId: skill.id,
          skillGradeLabel: skillGrade,
          isAwakened: skill.isAwakenedUltimate,
        });
      }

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
        const tDiamond = getDiamondDefenseProfile(target);
        for (let v = 0; v < profile.volleyCount; v++) {
          let hitDmg = Math.max(
            8,
            Math.round(preview.estimatedDamage * profile.spScaleMult * profile.perVolleyRatio * whScale.damageMult)
          );
          if (preview.estimatedCritRate > 0 && Math.random() * 100 < preview.estimatedCritRate) {
            if (tDiamond.active && Math.random() * 100 < tDiamond.critBlockRate) {
              spawnPopup(target.x, target.y, '금강 방어!', 'INFO');
            } else {
              hadCrit = true;
              hitDmg = Math.round(hitDmg * 1.55);
            }
          }
          totalTargetDmg += hitDmg;
        }

        if (target.team === casterRef.team) {
          // Friendly fire hits for reduced-but-real damage so it's genuinely risky
          totalTargetDmg = Math.max(10, Math.round(totalTargetDmg * 0.72));
        }

        target.hp = Math.max(0, target.hp - totalTargetDmg);
        triggerBoardTrajectory(
          casterRef.x,
          casterRef.y,
          target.x,
          target.y,
          'ARROW_VOLLEY',
          target.team === casterRef.team ? '#E05A47' : '#F5B041',
          hadCrit
        );
        triggerCellVfx(target.x, target.y, 'ARROW_RAIN', target.team === casterRef.team ? '#E05A47' : '#F5B041');
        triggerCellVfx(target.x, target.y, 'SPARK_SHATTER', '#FEF08A');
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

        if (target.hp > 0 && target.team !== casterRef.team && unitHasSkill(casterRef, 'tac_fame')) {
          applyStatusSafe(target, 'MORALE_DOWN', 3);
        }

        if (target.hp === 0) {
          if (target.team !== casterRef.team) {
            barrageKills += 1;
            if (casterRef.team === 'ALLY') {
              nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
            }
            triggerKillExplosion(target.x, target.y, target.name, casterRef.team, Boolean(target.isBoss));
            addLog(`${target.name} 난사 일격에 격파!`, casterRef.team === 'ALLY' ? 'VICTORY' : 'WARN');
          } else {
            triggerKillExplosion(target.x, target.y, target.name, casterRef.team === 'ALLY' ? 'ENEMY' : 'ALLY', Boolean(target.isBoss));
            addLog(`아군 ${target.name}이(가) 난사 화살에 쓰러졌습니다!`, 'WARN');
          }
        } else if (target.team !== casterRef.team) {
          survivingEnemyTargets.push(target);
        }
      });

      if (enemyHitList.length > 0) {
        triggerGeukdaecheonReactions(casterRef, enemyHitList, nextUnits, nextKills, skill);
      }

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
          if (casterRef.hp === 0) {
            triggerKillExplosion(casterRef.x, casterRef.y, casterRef.name, enemy.team, Boolean(casterRef.isBoss));
            addLog(`${casterRef.name} 난사 반격에 전사!`, 'WARN');
          }
        });
      }

      setTiles(nextTiles);
      setKillTracker(nextKills);
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      const ended = endedRef.current || checkBattleEnd(nextUnits, nextKills, turn);
      if (!ended && casterRef.team === 'ALLY') {
        advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      }
      return { nextUnits, nextKills, nextTiles };
    }

    // Special Case 2: [협동] (tac_coop_strike)
    if (skill.id === 'tac_coop_strike') {
      const targetEnemy = nextUnits.find((u) => u.hp > 0 && u.team !== casterRef.team && u.x === tx && u.y === ty);
      const surroundingAllies = targetEnemy
        ? getCoopSurroundingAllies(targetEnemy, nextUnits, casterRef.team)
        : [];
      if (!targetEnemy || surroundingAllies.length < 2) {
        // Refund & cancel cleanly if condition isn't met
        casterRef.sp = preCastSp;
        casterRef.hasActed = false;
        casterRef.hasMoved = prevHasMoved;
        const nextCd = { ...casterRef.cooldowns };
        delete nextCd[skill.id];
        casterRef.cooldowns = nextCd;
        addLog(`[협동] 아군 2명 이상이 근접 포위한 적에게만 사용할 수 있습니다.`, 'WARN');
        setActionMode({ kind: 'MOVE_OR_ATTACK' });
        return { nextUnits: snapshotUnits, nextKills: snapshotKills, nextTiles: snapshotTiles };
      }

      if (!cutInFired) {
        cutInFired = true;
        setTroopBannerCutIn(null);
        setHorseChargeCutIn(null);
        triggerSkillDialogueCutIn(casterRef, skill.name, {
          skillId: skill.id,
          skillGradeLabel: skillGrade,
          isAwakened: skill.isAwakenedUltimate,
        });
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
          triggerTroopStrikeVfx(ally, targetEnemy, true);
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
        triggerKillExplosion(targetEnemy.x, targetEnemy.y, targetEnemy.name, casterRef.team, Boolean(targetEnemy.isBoss));
        spawnPopup(targetEnemy.x, targetEnemy.y, '포위 격파!', 'CRIT');
        addLog(`${targetEnemy.name} 협동 포위 격파!`, casterRef.team === 'ALLY' ? 'VICTORY' : 'WARN');
      }

      triggerAllyAssists(casterRef, [targetEnemy], nextUnits, nextKills);
      triggerGeukdaecheonReactions(casterRef, [targetEnemy], nextUnits, nextKills, skill);
      setTiles(nextTiles);
      setKillTracker(nextKills);
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      const ended = endedRef.current || checkBattleEnd(nextUnits, nextKills, turn);
      if (!ended && casterRef.team === 'ALLY') {
        advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      }
      return { nextUnits, nextKills, nextTiles };
    }

    // Special Case 3: [심공] (tac_mind_absorb)
    if (skill.id === 'tac_mind_absorb') {
      const targetEnemy = nextUnits.find((u) => u.hp > 0 && u.team !== casterRef.team && u.x === tx && u.y === ty);
      let mindKill = 0;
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
          mindKill = 1;
          if (casterRef.team === 'ALLY') {
            nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          }
          triggerKillExplosion(targetEnemy.x, targetEnemy.y, targetEnemy.name, casterRef.team, Boolean(targetEnemy.isBoss));
          addLog(`${targetEnemy.name} 격파!`, casterRef.team === 'ALLY' ? 'VICTORY' : 'WARN');
        }
      }
      if (!cutInFired && isDecisiveSkillCast(casterRef, skill, skillLv, { killCount: mindKill })) {
        cutInFired = true;
        setTroopBannerCutIn(null);
        setHorseChargeCutIn(null);
        triggerSkillDialogueCutIn(casterRef, skill.name, {
          skillId: skill.id,
          skillGradeLabel: skillGrade,
          isAwakened: skill.isAwakenedUltimate,
        });
      }

      setTiles(nextTiles);
      setKillTracker(nextKills);
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      const ended = endedRef.current || checkBattleEnd(nextUnits, nextKills, turn);
      if (!ended && casterRef.team === 'ALLY') {
        advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      }
      return { nextUnits, nextKills, nextTiles };
    }

    const enemies = affected.filter((u) => u.team !== casterRef.team);

    let maxPrimaryDmg = 0;
    let totalSkillDmg = 0;
    let hadSkillCrit = false;
    let killedBySkill = 0;
    const hitUids = new Set<string>();

    const directGeuk = computeGeukdaecheonDirectStrikes(casterRef);
    const hasFameSkill = unitHasSkill(casterRef, 'tac_fame');

    enemies.forEach((enemy) => {
      if (isInsightStratagemImmune(enemy, skill)) {
        triggerCellVfx(enemy.x, enemy.y, 'BURST', '#60A5FA');
        spawnPopup(enemy.x, enemy.y, '통찰 면역!', 'INFO');
        addLog(`[통찰 면역] ${enemy.name}이(가) 지력 스킬 [${skill.name}]을 완전 무효화!`, 'SYNERGY');
        return;
      }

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

      let dmg =
        casterRef.team === 'ALLY' && castleBuffs.skillDmgPct > 0
          ? Math.round(preview.estimatedDamage * (1 + castleBuffs.skillDmgPct / 100))
          : preview.estimatedDamage;
      let isCrit = false;
      const diamond = getDiamondDefenseProfile(enemy);
      if (preview.estimatedCritRate > 0 && Math.random() * 100 < preview.estimatedCritRate) {
        if (diamond.active && Math.random() * 100 < diamond.critBlockRate) {
          spawnPopup(enemy.x, enemy.y, '금강 치명방어!', 'INFO');
          addLog(`[금강 치명방어] ${enemy.name}이(가) 스킬 치명타를 막아냈습니다!`, 'SYNERGY');
        } else {
          isCrit = true;
          hadSkillCrit = true;
          dmg = Math.round(dmg * 1.55);
          playSfx('crit');
        }
      }
      if (dmg > maxPrimaryDmg) maxPrimaryDmg = dmg;
      totalSkillDmg += dmg;

      enemy.hp = Math.max(0, enemy.hp - dmg);
      triggerTroopStrikeVfx(casterRef, enemy, isCrit, { skipTrajectory: true });
      triggerCellVfx(enemy.x, enemy.y, skillVfxKind, ELEMENT_INFO[skill.element].color);
      triggerCellVfx(
        enemy.x,
        enemy.y,
        isCrit
          ? 'GOLDEN_CROSS_SLASH'
          : skill.type === 'STRATAGEM'
          ? 'GOLDEN_RING_SLASH'
          : 'BLUE_SLASH',
        isCrit ? '#F5B041' : '#7DD3FC'
      );
      triggerHitFlash(enemy.uid, isCrit);
      spawnPopup(enemy.x, enemy.y, isCrit ? `폭격 ↓${dmg}` : `사병 ↓${dmg}`, isCrit ? 'CRIT' : 'DAMAGE');

      if (enemy.hp > 0 && skill.statusEffect) {
        const extraDuration = casterRef.specialTroopId === 'sp_stratagem_corps' ? 1 : 0;
        const duration = (skill.statusDuration ?? 2) + extraDuration;
        applyStatusSafe(enemy, skill.statusEffect, duration);
      }
      if (enemy.hp > 0 && skill.id === 'tac_flame_brand') {
        applyStatusSafe(enemy, 'MORALE_DOWN', 2);
      }
      if (enemy.hp > 0 && skill.id === 'tac_frost_snare') {
        applyStatusSafe(enemy, 'MORALE_DOWN', 1);
      }
      if (enemy.hp > 0 && skill.id === 'tac_ambush_trap' && Math.random() < 0.6) {
        applyStatusSafe(enemy, 'STUN', 1);
      }
      if (skill.id === 'tac_sp_siphon') {
        if (enemy.hp > 0) {
          enemy.sp = Math.max(0, enemy.sp - 25);
          spawnPopup(enemy.x, enemy.y, 'SP -25', 'INFO');
        }
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 25);
        spawnPopup(casterRef.x, casterRef.y, '탈기 SP+25', 'INFO');
      }
      if (skill.id === 'tac_blood_reap' && casterRef.hp > 0) {
        const reapHeal = Math.max(8, Math.round(dmg * 0.45));
        const actualHeal = Math.min(reapHeal, casterRef.stats.maxHp - casterRef.hp);
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + reapHeal);
        triggerCellVfx(casterRef.x, casterRef.y, 'HEAL', '#4CA97E');
        if (actualHeal > 0) {
          spawnPopup(casterRef.x, casterRef.y, `흡혼 +${actualHeal}`, 'HEAL');
        }
        if (enemy.hp === 0) {
          casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 20);
          spawnPopup(casterRef.x, casterRef.y, '처치 SP+20', 'INFO');
        }
      }
      if (enemy.hp > 0 && hasFameSkill) {
        applyStatusSafe(enemy, 'MORALE_DOWN', 3);
      }
      const skillGeukRange = Math.min(3, TROOP_CLASSES[casterRef.troopClass].attackRange);
      if (
        directGeuk.hasGeukdaecheon &&
        enemy.hp > 0 &&
        enemies.length <= 2 &&
        manhattanDist(casterRef.x, casterRef.y, enemy.x, enemy.y) <= skillGeukRange
      ) {
        let extraSum = 0;
        for (let s = 0; s < directGeuk.extraFollowUpStrikes; s++) {
          if (enemy.hp <= 0) break;
          const exDmg = Math.max(12, Math.round(preview.estimatedDamage * 0.55));
          enemy.hp = Math.max(0, enemy.hp - exDmg);
          extraSum += exDmg;
          totalSkillDmg += exDmg;
          triggerCellVfx(enemy.x, enemy.y, 'CRIT_SLASH', '#F5B041');
        }
        if (extraSum > 0) {
          spawnPopup(enemy.x, enemy.y, `극대천 연격 -${extraSum}`, 'CRIT');
        }
      }
      addLog(
        `${casterRef.team === 'ENEMY' ? '적 ' : ''}${casterRef.name} [${skill.name} ${skillGrade}] → ${enemy.name} ${isCrit ? '치명타 ' : ''}${dmg} 피해!`,
        casterRef.team === 'ENEMY' ? 'WARN' : isCrit ? 'CRIT' : 'DAMAGE'
      );
      if (enemy.hp === 0) {
        killedBySkill += 1;
        if (casterRef.team === 'ALLY') {
          nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
        }
        triggerKillExplosion(enemy.x, enemy.y, enemy.name, casterRef.team, Boolean(enemy.isBoss));
        addLog(`${enemy.name} 격파!`, casterRef.team === 'ALLY' ? 'VICTORY' : 'WARN');
      }
    });
    if (hadSkillCrit || skill.aoeRadius > 0 || skill.isAwakenedUltimate) {
      triggerBoardShake(true);
      triggerScreenFlash(skill.isAwakenedUltimate ? 'ULT' : 'CRIT');
      triggerCellVfx(tx, ty, 'SHOCKWAVE', ELEMENT_INFO[skill.element].color);
      if (skill.isAwakenedUltimate || skill.aoeRadius > 0) {
        playSfx('explosion');
      }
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
          killedBySkill += 1;
          if (casterRef.team === 'ALLY') {
            nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          }
          triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, casterRef.team, Boolean(adjEnemy.isBoss));
          addLog(`${adjEnemy.name} 격파!`, casterRef.team === 'ALLY' ? 'VICTORY' : 'WARN');
        }
      });
    }

    if (
      !cutInFired &&
      isDecisiveSkillCast(casterRef, skill, skillLv, {
        hadCrit: hadSkillCrit,
        killCount: killedBySkill,
        hitCount: hitUids.size,
      })
    ) {
      cutInFired = true;
      setTroopBannerCutIn(null);
      setHorseChargeCutIn(null);
      triggerSkillDialogueCutIn(casterRef, skill.name, {
        skillId: skill.id,
        skillGradeLabel: skillGrade,
        isAwakened: skill.isAwakenedUltimate,
      });
    }

    if (skill.element === 'FIRE' && skill.aoeRadius > 0) {
      if (nextTiles[ty][tx] === 'FOREST' || nextTiles[ty][tx] === 'PLAIN') {
        nextTiles[ty][tx] = 'SCORCHED';
      }
    }

    // Trigger ally arrow assists & 극대천 reactions on offensive ally skill cast
    triggerAllyAssists(casterRef, enemies, nextUnits, nextKills);
    triggerGeukdaecheonReactions(casterRef, enemies, nextUnits, nextKills, skill);

    setTiles(nextTiles);
    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    const ended = endedRef.current || checkBattleEnd(nextUnits, nextKills, turn);
    if (!ended && casterRef.team === 'ALLY') {
      advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
    }
    return { nextUnits, nextKills, nextTiles };
  };

  // Handle Combo Bond Ultimate
  const executeComboSkill = (
    caster: BattleUnit,
    partner: BattleUnit,
    combo: ComboSkillDef,
    tx: number,
    ty: number
  ) => {
    if (endedRef.current) return;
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
    triggerActiveActorRibbon(casterRef.name, 'ALLY');
    setTroopBannerCutIn(null);
    setHorseChargeCutIn(null);
    triggerSkillDialogueCutIn(casterRef, combo.name, {
      skillId: combo.id,
      skillGradeLabel: '합동기',
      isCombo: true,
      customQuote: combo.battleCry,
    });
    triggerActingAnim(casterRef.uid, 'CAST');
    triggerActingAnim(partnerRef.uid, 'CAST');
    triggerBoardShake(true);
    triggerScreenFlash('ULT');
    triggerImpactBanner(
      `인연 합동기 · ${combo.name}`,
      `${casterRef.name} · ${partnerRef.name} 동시 일격`,
      ELEMENT_INFO[combo.element].color
    );
    triggerBoardTrajectory(casterRef.x, casterRef.y, tx, ty, 'BLADE_WAVE', ELEMENT_INFO[combo.element].color, true);
    triggerBoardTrajectory(partnerRef.x, partnerRef.y, tx, ty, 'STRATAGEM_BEAM', '#F5B041', true);
    triggerCellVfx(tx, ty, 'GOLDEN_CROSS_SLASH', '#F5B041');
    triggerCellVfx(tx, ty, 'GOLDEN_RING_SLASH', '#F5B041');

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
      triggerTroopStrikeVfx(casterRef, enemy, true, { skipTrajectory: true });
      triggerCellVfx(enemy.x, enemy.y, 'CRIT_SLASH', ELEMENT_INFO[combo.element].color);
      triggerHitFlash(enemy.uid, true);
      spawnPopup(enemy.x, enemy.y, `합동 ↓${dmg}!`, 'CRIT');
      addLog(`[합동기 · ${combo.name}] → ${enemy.name}에게 ${dmg} 폭발 피해!`, 'CRIT');
      if (enemy.hp === 0) {
        nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
        triggerKillExplosion(enemy.x, enemy.y, enemy.name, 'ALLY', Boolean(enemy.isBoss));
        addLog(`${enemy.name} 격파!`, 'VICTORY');
      }
    });

    // Trigger ally arrow assists & 극대천 reactions on combo cast
    triggerAllyAssists(casterRef, enemies, nextUnits, nextKills);
    triggerGeukdaecheonReactions(casterRef, enemies, nextUnits, nextKills);

    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    const ended = endedRef.current || checkBattleEnd(nextUnits, nextKills, turn);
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

  // Run Enemy AI Phase (with active Enemy Skills, Boss Enrage & Role-Aware Positioning!)
  const runEnemyAiPhase = (initialUnits: BattleUnit[], currentKills: Record<string, number>) => {
    if (endedRef.current) return;
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setRingUnitUid(null);
    setShowRingSkills(false);
    setCantoUnitUid(null);
    setUndoMove(null);
    setPhase('ENEMY');
    playSfx('war_drum');
    triggerScreenFlash('ENEMY');
    triggerPhaseCurtain(
      mission.difficulty >= 5 ? '적군 총공세!' : '적군 행동 개시',
      `${mission.tacticalDoctrine ?? '전면 반격'} · 제 ${turn}턴`,
      '#E05A47'
    );
    addLog('적군 행동 개시...', 'WARN');

    let workingUnits = initialUnits.map((u) => ({ ...u }));
    let workingKills = { ...currentKills };
    let workingTiles = tiles.map((r) => [...r]);
    const activeEnemies = workingUnits.filter((u) => u.team === 'ENEMY' && u.hp > 0);
    const delayMs = Math.round(330 / battleSpeedRef.current);

    const stepEnemy = (index: number) => {
      if (endedRef.current) return;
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
          const prevHp = u.hp;
          let hp = u.hp;
          const tile = workingTiles[u.y][u.x];

          if (tile === 'FORTRESS') {
            hp = Math.min(u.stats.maxHp, hp + Math.round(u.stats.maxHp * 0.06));
          } else if (tile === 'SCORCHED') {
            hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.07));
          }

          if (u.statuses.some((s) => s.type === 'BURN') && !isStatusImmune(u, 'BURN')) {
            const burnMult =
              (mission.weather === 'WIND' ? 1.25 : mission.weather === 'RAIN' ? 0.65 : 1.0) *
              (u.specialTroopId === 'sp_rattan_armor' && mission.weather !== 'RAIN' ? 1.3 : 1.0);
            hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.08 * burnMult));
          }

          if (u.statuses.some((s) => s.type === 'ROUT') && !isStatusImmune(u, 'ROUT')) {
            hp = Math.max(0, hp - Math.max(8, Math.round(u.stats.maxHp * 0.08)));
          }

          if (prevHp > 0 && hp === 0) {
            triggerKillExplosion(u.x, u.y, u.name, u.team === 'ALLY' ? 'ENEMY' : 'ALLY', Boolean(u.isBoss));
            addLog(
              `${u.team === 'ENEMY' ? '적 ' : ''}${u.name}이(가) 화상·전장 지속 피해로 쓰러졌습니다.`,
              u.team === 'ALLY' ? 'WARN' : 'VICTORY'
            );
          }

          // [치유] 스킬 보유 시 친화 속성에 따라 턴 개시마다 부상병 회복 (풀체력 유지 가능)
          if (hp > 0 && hp < u.stats.maxHp && unitHasSkill(u, 'tac_healing')) {
            const tickHeal = computeHealingSkillAmount({
              caster: u,
              target: { hp, stats: u.stats },
              passiveTurnTick: true,
            });
            if (tickHeal > 0) {
              hp = Math.min(u.stats.maxHp, hp + tickHeal);
              spawnPopup(u.x, u.y, `치유 +${tickHeal}`, 'HEAL');
            }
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
            u.team === 'ALLY' && isMasterEligibleHero(u.heroId)
              ? getHeroMasterTierDef(u.heroId, getHeroMasterGrade(u)).spPerTurn +
                getHeroMasterFeatureTotals(u.unlockedMasterFeatureIds ?? []).spPerTurn
              : 0;
          const bookSpRegen =
            u.team === 'ALLY' && u.specialTroopId === 'sp_stratagem_corps' ? 5 : 0;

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

        if (!endedRef.current && !checkBattleEnd(workingUnits, workingKills, nextTurn)) {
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

      triggerActiveActorRibbon(enemy.name, 'ENEMY');

      if (enemy.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) {
        const isConf = enemy.statuses.some((s) => s.type === 'CONFUSION');
        spawnPopup(enemy.x, enemy.y, isConf ? '혼란!' : '기절!', 'INFO');
        addLog(`적 ${enemy.name}은(는) ${isConf ? '혼란' : '기절'} 상태여 행동 불가.`, 'INFO');
        const tId = window.setTimeout(() => stepEnemy(index + 1), delayMs);
        timersRef.current.push(tId);
        return;
      }

      // 0. Boss War Enrage trigger (HP <= 58% on diff >= 3, once per battle)
      if (
        enemy.isBoss &&
        mission.difficulty >= 3 &&
        enemy.hp <= enemy.stats.maxHp * 0.58 &&
        !enragedBossUidsRef.current.has(enemy.uid)
      ) {
        enragedBossUidsRef.current.add(enemy.uid);
        enemy.statuses = [
          ...enemy.statuses.filter((s) => s.type !== 'ATK_UP' && (mission.difficulty < 5 || s.type !== 'SHIELD')),
          { type: 'ATK_UP', turns: 2 },
          ...(mission.difficulty >= 5 ? [{ type: 'SHIELD' as const, turns: 1 }] : []),
        ];
        enemy.sp =
          mission.difficulty >= 7
            ? enemy.stats.maxSp
            : Math.min(enemy.stats.maxSp, enemy.sp + 40);
        playSfx('horn');
        triggerBoardShake();
        triggerScreenFlash('ENEMY');
        triggerCellVfx(enemy.x, enemy.y, 'SHOCKWAVE', '#E05A47');
        triggerImpactBanner('적장 분노 각성!', `${enemy.name} · 전군 결사 돌격!`, '#E05A47');
        spawnPopup(enemy.x, enemy.y, '분노 각성!', 'CRIT');
        showCry(ENEMY_TEMPLATES[enemy.heroId]?.quote ?? `${enemy.name}: "물러서지 마라! 전원 돌파하라!"`);
      }

      const readyEnemySkills = [enemy.signatureSkillId, ...enemy.equippedSkillIds]
        .map((sid) => SKILLS[sid])
        .filter((sk): sk is SkillDef => {
          if (!sk || sk.isPassive) return false;
          const lv = enemy.skillLevels[sk.id] ?? 1;
          const effCost = getSkillEffectiveSpCost(sk, lv);
          return (enemy.cooldowns[sk.id] ?? 0) === 0 && enemy.sp >= effCost;
        });

      // 1. Enemy HEAL skill check (prioritize Boss or critically injured comrade, or debuffed if tac_purify_array)
      const healSkill = readyEnemySkills.find((sk) => sk.type === 'HEAL');
      if (healSkill) {
        const injuredComrade = workingUnits
          .filter(
            (u) =>
              u.team === 'ENEMY' &&
              u.hp > 0 &&
              (u.hp <= u.stats.maxHp * 0.72 ||
                (healSkill.id === 'tac_purify_array' &&
                  u.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type)))) &&
              manhattanDist(enemy.x, enemy.y, u.x, u.y) <= healSkill.range
          )
          .sort((a, b) => {
            const aWeight = (a.isBoss ? -0.18 : 0) + a.hp / a.stats.maxHp;
            const bWeight = (b.isBoss ? -0.18 : 0) + b.hp / b.stats.maxHp;
            return aWeight - bWeight;
          })[0];
        if (injuredComrade) {
          const res = executeSkill(enemy, healSkill, injuredComrade.x, injuredComrade.y, workingUnits, workingKills, workingTiles);
          workingUnits = res.nextUnits;
          workingKills = res.nextKills;
          workingTiles = res.nextTiles;
          if (endedRef.current) return;
          const skillPauseMs = Math.round(760 / battleSpeedRef.current);
          const tId = window.setTimeout(() => stepEnemy(index + 1), skillPauseMs);
          timersRef.current.push(tId);
          return;
        }
      }

      // 2. Enemy SUPPORT buff check
      const supportSkill = readyEnemySkills.find((sk) => sk.type === 'SUPPORT');
      if (supportSkill && !enemy.statuses.some((s) => s.type === supportSkill.statusEffect)) {
        const res = executeSkill(enemy, supportSkill, enemy.x, enemy.y, workingUnits, workingKills, workingTiles);
        workingUnits = res.nextUnits;
        workingKills = res.nextKills;
        workingTiles = res.nextTiles;
        if (endedRef.current) return;
        const skillPauseMs = Math.round(760 / battleSpeedRef.current);
        const tId = window.setTimeout(() => stepEnemy(index + 1), skillPauseMs);
        timersRef.current.push(tId);
        return;
      }

      // 3. Pick highest tactical priority Ally target
      const allies = workingUnits.filter((u) => u.team === 'ALLY' && u.hp > 0);
      if (allies.length === 0) {
        stepEnemy(activeEnemies.length);
        return;
      }

      const enemyBaseEffRange = getEffectiveAttackRange(enemy, workingTiles[enemy.y][enemy.x]);
      let bestAlly = allies[0];
      let bestScore = -99999;
      for (const a of allies) {
        const d = manhattanDist(enemy.x, enemy.y, a.x, a.y);
        const troopMult = getTroopMultiplier(enemy.troopClass, a.troopClass).mult;
        const elemMult = getElementMultiplier(enemy.element, a.element, mission.weather, workingTiles[a.y][a.x]).mult;
        const targetFam = TROOP_CLASSES[a.troopClass].family;
        const fragileBonus = targetFam === 'ARCHER' || targetFam === 'STRATEGIST' ? 18 : 0;
        const finishBonus = a.hp <= a.stats.maxHp * 0.4 ? 42 : (1 - a.hp / a.stats.maxHp) * 32;
        const inReachBonus = d <= enemyBaseEffRange + enemy.stats.moveRange ? 26 : 0;
        const score = troopMult * 36 + elemMult * 18 + fragileBonus + finishBonus + inReachBonus - d * 10;
        if (score > bestScore) {
          bestScore = score;
          bestAlly = a;
        }
      }

      const enemyEffRange = enemyBaseEffRange;
      const offSkills = readyEnemySkills.filter((sk) => sk.type === 'PHYSICAL' || sk.type === 'STRATAGEM');
      const maxSkillRange = offSkills.length > 0 ? Math.max(...offSkills.map((s) => s.range)) : enemyEffRange;
      const desiredRange = Math.max(enemyEffRange, maxSkillRange);
      const curDist = manhattanDist(enemy.x, enemy.y, bestAlly.x, bestAlly.y);
      const isRangedEnemy = TROOP_CLASSES[enemy.troopClass].attackRange >= 2;
      const nearestMeleeThreatDist = Math.min(
        99,
        ...allies
          .filter((a) => TROOP_CLASSES[a.troopClass].attackRange === 1)
          .map((a) => manhattanDist(enemy.x, enemy.y, a.x, a.y))
      );

      // Role-aware tactical positioning: ranged/strategist kites out of melee & holds cover; melee closes gap
      if (
        (isRangedEnemy && (curDist > desiredRange || nearestMeleeThreatDist <= 1)) ||
        (!isRangedEnemy && curDist > enemyEffRange && (offSkills.length === 0 || curDist > desiredRange))
      ) {
        const terrainCoverScore = (t: TerrainType) =>
          t === 'FORTRESS' ? 24 : t === 'MOUNTAIN' ? 18 : t === 'FOREST' ? 14 : t === 'SCORCHED' ? -20 : 0;

        const scorePos = (px: number, py: number) => {
          const dToTarget = manhattanDist(px, py, bestAlly.x, bestAlly.y);
          const minThreat = Math.min(
            99,
            ...allies
              .filter((a) => TROOP_CLASSES[a.troopClass].attackRange === 1)
              .map((a) => manhattanDist(px, py, a.x, a.y))
          );
          if (isRangedEnemy) {
            const canHit = dToTarget <= desiredRange && dToTarget >= 1 ? 80 : 0;
            const optimalRangeBonus = dToTarget === enemyEffRange ? 26 : dToTarget >= 2 && dToTarget <= desiredRange ? 18 : 0;
            const safeDistBonus = minThreat >= 2 ? 32 : -22;
            return canHit + optimalRangeBonus + safeDistBonus - Math.abs(dToTarget - enemyEffRange) * 8 + terrainCoverScore(workingTiles[py][px]);
          }
          const inHitRange = dToTarget <= enemyEffRange ? 90 : 0;
          const cavBonus =
            TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY'
              ? Math.min(20, manhattanDist(enemy.x, enemy.y, px, py) * 5)
              : 0;
          return inHitRange - dToTarget * 22 + cavBonus + terrainCoverScore(workingTiles[py][px]);
        };

        let bestPos = { x: enemy.x, y: enemy.y };
        let bestPosScore = scorePos(enemy.x, enemy.y);

        const enemyReach = getReachableTiles({
          unit: enemy,
          units: workingUnits,
          tiles: workingTiles,
          cols: COLS,
          rows: ROWS,
        });
        for (const key of enemyReach) {
          const [x, y] = key.split(',').map(Number);
          const sc = scorePos(x, y);
          if (sc > bestPosScore + 2) {
            bestPosScore = sc;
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

      let castSkillFlag = false;
      if (castableOffSkill) {
        castSkillFlag = true;
        const res = executeSkill(enemy, castableOffSkill, bestAlly.x, bestAlly.y, workingUnits, workingKills, workingTiles);
        workingUnits = res.nextUnits;
        workingKills = res.nextKills;
        workingTiles = res.nextTiles;
      } else if (newDist <= getEffectiveAttackRange(enemy, workingTiles[enemy.y][enemy.x])) {
        const bestAllyForm: FormationId = bestAlly.formationId ?? formationId;
        const forecast = previewAttackDamage({
          attacker: enemy,
          defender: bestAlly,
          allUnits: workingUnits,
          bonds,
          weather: mission.weather,
          targetTerrain: workingTiles[bestAlly.y][bestAlly.x],
          attackerTerrain: workingTiles[enemy.y][enemy.x],
          formationId: enemyFormationId,
          attackerFormationId: enemyFormationId,
          defenderFormationId: bestAllyForm,
          formationLevel: enemyFormationLv,
          formationLevels,
        });
        let dmg = forecast.estimatedDamage;
        let enemyCrit = false;
        const allyDiamond = getDiamondDefenseProfile(bestAlly);
        if (forecast.estimatedCritRate > 0 && Math.random() * 100 < forecast.estimatedCritRate) {
          if (allyDiamond.active && Math.random() * 100 < allyDiamond.critBlockRate) {
            spawnPopup(bestAlly.x, bestAlly.y, '금강 치명방어!', 'INFO');
            addLog(`[금강 치명방어] ${bestAlly.name}이(가) 적 치명타를 막아냈습니다!`, 'SYNERGY');
          } else {
            enemyCrit = true;
            dmg = Math.round(dmg * 1.55);
          }
        }
        const isEnemyMelee = TROOP_CLASSES[enemy.troopClass].attackRange === 1;
        playSfx(enemyCrit ? 'crit' : isEnemyMelee ? 'clash' : 'hit');
        triggerActingAnim(enemy.uid, getDirectionalLunge(enemy.x, enemy.y, bestAlly.x, bestAlly.y));
        triggerTroopStrikeVfx(enemy, bestAlly, enemyCrit);
        if (enemyCrit) {
          triggerBoardShake(true);
          triggerScreenFlash('CRIT');
          triggerCellVfx(bestAlly.x, bestAlly.y, 'GOLDEN_CROSS_SLASH', '#F5B041');
        }
        applyDamageWithSpearCover(
          bestAlly,
          dmg,
          workingUnits,
          isEnemyMelee,
          `적 ${enemy.name} → ${bestAlly.name} ${enemyCrit ? '치명 ' : ''}공격!`,
          enemyCrit ? 'CRIT' : 'WARN'
        );
        if (bestAlly.hp === 0) {
          triggerKillExplosion(bestAlly.x, bestAlly.y, bestAlly.name, 'ENEMY', false);
        }
        if (bestAlly.hp > 0 && unitHasSkill(enemy, 'tac_fame')) {
          applyStatusSafe(bestAlly, 'MORALE_DOWN', 2);
        }
        if (bestAlly.hp > 0 && enemy.traits.includes('fire_master') && enemy.element === 'FIRE') {
          applyStatusSafe(bestAlly, 'BURN', 2);
        }

        const allyEffRange = getEffectiveAttackRange(bestAlly, workingTiles[bestAlly.y][bestAlly.x]);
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
            targetTerrain: workingTiles[enemy.y][enemy.x],
            attackerTerrain: workingTiles[bestAlly.y][bestAlly.x],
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
          triggerActingAnim(bestAlly.uid, getDirectionalLunge(bestAlly.x, bestAlly.y, enemy.x, enemy.y));
          triggerTroopStrikeVfx(bestAlly, enemy, counterCrit);
          triggerHitFlash(enemy.uid, counterCrit);
          spawnPopup(enemy.x, enemy.y, counterCrit ? `반격 치명 -${cDmg}!` : `반격 -${cDmg}`, counterCrit ? 'CRIT' : 'DAMAGE');
          addLog(
            `${bestAlly.name}의 ${isSpearVsCav ? '기병 저지 ' : ''}${counterCrit ? '치명 ' : ''}반격! 적 ${enemy.name}에게 ${cDmg} 피해.`,
            counterCrit ? 'CRIT' : 'DAMAGE'
          );
          if (enemy.hp === 0) {
            workingKills[bestAlly.heroId] = (workingKills[bestAlly.heroId] ?? 0) + 1;
            triggerKillExplosion(enemy.x, enemy.y, enemy.name, 'ALLY', Boolean(enemy.isBoss));
            addLog(`적 ${enemy.name} 격파!`, 'VICTORY');
          }
        }
      }

      setKillTracker(workingKills);
      setUnits([...workingUnits]);
      if (endedRef.current || checkBattleEnd(workingUnits, workingKills, turn)) return;

      const nextPauseMs = castSkillFlag ? Math.round(760 / battleSpeedRef.current) : delayMs;
      const tId = window.setTimeout(() => stepEnemy(index + 1), nextPauseMs);
      timersRef.current.push(tId);
    };

    const startId = window.setTimeout(() => stepEnemy(0), delayMs);
    timersRef.current.push(startId);
  };

  // End Ally Turn -> Run Enemy AI Phase
  const handleEndAllyPhase = () => {
    if (endedRef.current || phase !== 'ALLY' || autoRunning) return;
    runEnemyAiPhase(units, killTracker);
  };

  // Auto-Command Remaining Ready Allies
  const handleAutoAllyTurn = () => {
    if (endedRef.current || phase !== 'ALLY' || autoRunning) return;
    setAutoRunning(true);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setRingUnitUid(null);
    setShowRingSkills(false);
    setCantoUnitUid(null);
    setUndoMove(null);

    let simUnits = units.map((u) => ({ ...u }));
    let simKills = { ...killTracker };
    let simTiles = tiles.map((r) => [...r]);
    const delayMs = Math.round(300 / battleSpeedRef.current);

    const readyAllies = simUnits.filter(
      (u) =>
        u.team === 'ALLY' &&
        u.hp > 0 &&
        !u.hasActed &&
        !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
    );

    const stepAlly = (idx: number) => {
      if (endedRef.current) return;
      if (idx >= readyAllies.length) {
        setUnits(simUnits);
        setKillTracker(simKills);
        if (!endedRef.current && !checkBattleEnd(simUnits, simKills, turn)) {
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
        ...(isZhaoyunAwakened(ally) && ally.awakenedSkillId ? [ally.awakenedSkillId] : []),
        ally.signatureSkillId,
        ...ally.equippedSkillIds,
      ];

      // Check heal skill first if hurt or debuffed ally is nearby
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
            (u.hp <= u.stats.maxHp * 0.58 ||
              (healSk.id === 'tac_purify_array' &&
                u.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type)) &&
                u.hp <= u.stats.maxHp * 0.9)) &&
            manhattanDist(ally.x, ally.y, u.x, u.y) <= healSk.range
        );
        if (injured) {
          const res = executeSkill(ally, healSk, injured.x, injured.y, simUnits, simKills, simTiles);
          simUnits = res.nextUnits;
          simKills = res.nextKills;
          simTiles = res.nextTiles;
          if (endedRef.current) return;
          const skillPauseMs = Math.round(760 / battleSpeedRef.current);
          const tId = window.setTimeout(() => stepAlly(idx + 1), skillPauseMs);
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
      const curEffRange = getEffectiveAttackRange(ally, simTiles[ally.y][ally.x]);
      const curDist = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);
      if (curDist > curEffRange && !ally.hasMoved) {
        let bestPos = { x: ally.x, y: ally.y };
        let bestD = curDist;
        const allyReach = getReachableTiles({
          unit: ally,
          units: simUnits,
          tiles: simTiles,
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

      const newEffRange = getEffectiveAttackRange(ally, simTiles[ally.y][ally.x]);

      let castSkillFlag = false;
      if (allySkills.length > 0) {
        castSkillFlag = true;
        const rankedSkills = [...allySkills].sort((a, b) => {
          const scoreSk = (sk: SkillDef) => {
            let sc = sk.powerRatio * 100 + sk.aoeRadius * 20;
            if (sk.id === 'tac_boss_breaker' && (bestTarget.isBoss || bestTarget.hp >= bestTarget.stats.maxHp * 0.7)) {
              sc += 80;
            }
            if (sk.id === 'tac_armor_pierce' && (bestTarget.isGuarding || bestTarget.specialTroopId === 'sp_rattan_armor')) {
              sc += 75;
            }
            if (sk.id === 'tac_flame_brand' && bestTarget.specialTroopId === 'sp_rattan_armor') {
              sc += 65;
            }
            if (sk.id === 'tac_blood_reap' && ally.hp < ally.stats.maxHp * 0.65) {
              sc += 65;
            }
            if (sk.id === 'tac_ambush_trap' && bestTarget.isBoss) {
              sc += 45;
            }
            return sc;
          };
          return scoreSk(b) - scoreSk(a);
        });
        const chosenSkill = rankedSkills[0];
        const res = executeSkill(ally, chosenSkill, bestTarget.x, bestTarget.y, simUnits, simKills, simTiles);
        simUnits = res.nextUnits;
        simKills = res.nextKills;
        simTiles = res.nextTiles;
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

      if (endedRef.current || checkBattleEnd(simUnits, simKills, turn)) return;

      const nextPauseMs = castSkillFlag ? Math.round(760 / battleSpeedRef.current) : delayMs;
      const tId = window.setTimeout(() => stepAlly(idx + 1), nextPauseMs);
      timersRef.current.push(tId);
    };

    const startTimer = window.setTimeout(() => stepAlly(0), Math.round(180 / battleSpeedRef.current));
    timersRef.current.push(startTimer);
  };

  latestAutoTurnRef.current = handleAutoAllyTurn;

  // Continuous auto-battle driver across turns
  useEffect(() => {
    if (continuousAuto && !endedRef.current && phase === 'ALLY' && !autoRunning && !summary) {
      const tId = window.setTimeout(() => {
        latestAutoTurnRef.current();
      }, 220);
      return () => window.clearTimeout(tId);
    }
  }, [continuousAuto, phase, autoRunning, summary]);

  // Click handler on Grid Cell
  const handleCellClick = (x: number, y: number) => {
    if (endedRef.current || phase !== 'ALLY' || autoRunning) return;

    const unitHere = units.find((u) => u.hp > 0 && u.x === x && u.y === y);

    if (actionMode.kind === 'COMBO' && selectedUnit) {
      if (isSelectedIncapacitated) {
        setActionMode({ kind: 'MOVE_OR_ATTACK' });
        return;
      }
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
      if (isSelectedIncapacitated) {
        setActionMode({ kind: 'MOVE_OR_ATTACK' });
        return;
      }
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
      if (!inspectMode && selectedUnit && !selectedUnit.hasActed && !isSelectedIncapacitated) {
        const effRange = getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y][selectedUnit.x]);
        const dist = manhattanDist(selectedUnit.x, selectedUnit.y, unitHere.x, unitHere.y);
        if (dist <= effRange) {
          setRingUnitUid(null);
          setShowRingSkills(false);
          setInspectedEnemyUid(null);
          executeBasicAttack(selectedUnit, unitHere);
          return;
        }
      }
      playSfx('select');
      const alreadyOpen = inspectedEnemyUid === unitHere.uid && ringUnitUid === unitHere.uid;
      setInspectedEnemyUid(alreadyOpen ? null : unitHere.uid);
      setRingUnitUid(alreadyOpen ? null : unitHere.uid);
      setShowRingSkills(false);
      return;
    }

    if (!unitHere && selectedUnit && reachableTiles.has(`${x},${y}`)) {
      moveSelectedUnitTo(x, y);
      return;
    }

    setRingUnitUid(null);
    setShowRingSkills(false);
    setInspectedEnemyUid(null);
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
      (actionMode.kind === 'SKILL' && actionMode.skill.id === 'tac_barrage'
        ? Math.max(Math.abs(hoveredCell.x - selectedUnit.x), Math.abs(hoveredCell.y - selectedUnit.y)) <= 1
        : activeCastRange > 0 &&
          manhattanDist(selectedUnit.x, selectedUnit.y, hoveredCell.x, hoveredCell.y) <= activeCastRange)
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
          activeCitadelEdicts,
        }),
      };
    }
    return null;
  }, [infoUnit, roster, formationSlots, formationId, inventory, buildings, colEval.bonuses, bonds, activeHeroIds, activeCitadelEdicts]);

  const infoUnitAvgAffinity = useMemo(() => {
    if (!infoUnit) return 0;
    if (infoUnit.team !== 'ALLY') return 0;
    const related = Object.values(bonds).filter((b) => b.heroes.includes(infoUnit.heroId));
    if (related.length === 0) return roster[infoUnit.heroId]?.affection ?? 0;
    const maxAff = Math.max(...related.map((b) => Math.round((b.affinity / 300) * 100)));
    return Math.max(maxAff, roster[infoUnit.heroId]?.affection ?? 0);
  }, [infoUnit, bonds, roster]);

  // Live hovered enemy combat forecast when an ally can attack (includes full coop/assist/counter transparency)
  const hoveredCombatForecast = useMemo(() => {
    if (
      phase !== 'ALLY' ||
      autoRunning ||
      !selectedUnit ||
      selectedUnit.hasActed ||
      isSelectedIncapacitated ||
      actionMode.kind !== 'MOVE_OR_ATTACK' ||
      !hoveredCell
    ) {
      return null;
    }
    const target = units.find(
      (u) => u.hp > 0 && u.team === 'ENEMY' && u.x === hoveredCell.x && u.y === hoveredCell.y
    );
    if (!target) return null;
    const effRange = getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y][selectedUnit.x]);
    if (manhattanDist(selectedUnit.x, selectedUnit.y, target.x, target.y) > effRange) return null;
    const attForm: FormationId = selectedUnit.formationId ?? formationId;
    const preview = previewAttackDamage({
      attacker: selectedUnit,
      defender: target,
      allUnits: units,
      bonds,
      weather: mission.weather,
      targetTerrain: tiles[target.y][target.x],
      attackerTerrain: tiles[selectedUnit.y][selectedUnit.x],
      formationId: attForm,
      attackerFormationId: attForm,
      defenderFormationId: enemyFormationId,
      formationLevel: getDocLv(attForm),
      formationLevels,
    });
    const coop = getBattleCoopForecast({
      unit: selectedUnit,
      defender: target,
      allUnits: units,
      tiles,
      bonds,
      weather: mission.weather,
      formationId: attForm,
      enemyFormationId,
      formationLevel: getDocLv(attForm),
      formationLevels,
      yeonjuUsesRemaining: Math.max(0, 3 - yeonjuAssistCountRef.current),
      usedAssistUids: assistSkillUsedUidsRef.current,
      primaryEstimatedDamage: preview.estimatedDamage,
    });
    let effectiveDirectDmg = preview.estimatedDamage;
    if (selectedUnit.equippedWeaponTemplateId === 'wpn_yeonju') {
      const arrows = getYeonjuArrowCount(selectedUnit.str ?? Math.round(selectedUnit.stats.atk * 0.75));
      effectiveDirectDmg = arrows * Math.max(8, Math.round(preview.estimatedDamage * 0.32));
    }
    if (isWhiteHorseSealUnit(selectedUnit)) {
      const nearbyEnemies = Math.max(
        1,
        units.filter(
          (u) => u.team !== selectedUnit.team && u.hp > 0 && manhattanDist(u.x, u.y, target.x, target.y) <= 2
        ).length
      );
      const whScale = computeWhiteHorseEnemyScale(nearbyEnemies, selectedUnit.classVariantLevel ?? 1);
      effectiveDirectDmg = Math.max(8, Math.round(effectiveDirectDmg * whScale.damageMult));
    }
    if (coop.geukdaecheonDirect.hasGeukdaecheon && coop.geukdaecheonDirect.extraFollowUpStrikes > 0) {
      effectiveDirectDmg +=
        coop.geukdaecheonDirect.extraFollowUpStrikes * Math.max(12, Math.round(preview.estimatedDamage * 0.62));
    }
    const relScore =
      (preview.elementRelation === 'ADVANTAGE' ? 1 : preview.elementRelation === 'DISADVANTAGE' ? -1 : 0) +
      (preview.troopRelation === 'ADVANTAGE' ? 1 : preview.troopRelation === 'DISADVANTAGE' ? -1 : 0);
    const totalExpectedDamage = effectiveDirectDmg + coop.estimatedCoopBonusDmg;
    return {
      attackerUid: selectedUnit.uid,
      attackerName: selectedUnit.name,
      targetUid: target.uid,
      targetName: target.name,
      targetHp: target.hp,
      estimatedDamage: effectiveDirectDmg,
      totalExpectedDamage,
      estimatedCritRate: preview.estimatedCritRate,
      isLethal: effectiveDirectDmg >= target.hp,
      isCoopLethal: totalExpectedDamage >= target.hp,
      advantage: relScore > 0 ? '유리' : relScore < 0 ? '불리' : '대등',
      momentumPct: preview.momentumPct,
      cavalryIntercepted: preview.cavalryIntercepted,
      hasRivalryBonus: preview.hasRivalryBonus,
      coop,
    };
  }, [
    phase,
    autoRunning,
    selectedUnit,
    isSelectedIncapacitated,
    actionMode.kind,
    hoveredCell,
    units,
    tiles,
    formationId,
    bonds,
    mission.weather,
    enemyFormationId,
    formationLevels,
    turn,
  ]);

  // Live hovered skill / combo AoE forecast
  const hoveredSkillForecast = useMemo(() => {
    if (
      phase !== 'ALLY' ||
      autoRunning ||
      !selectedUnit ||
      selectedUnit.hasActed ||
      isSelectedIncapacitated ||
      !hoveredCell ||
      !isHoverCellValidTarget ||
      actionMode.kind === 'MOVE_OR_ATTACK'
    ) {
      return null;
    }
    const tx = hoveredCell.x;
    const ty = hoveredCell.y;
    const attForm: FormationId = selectedUnit.formationId ?? formationId;
    const attackerTerrain = tiles[selectedUnit.y][selectedUnit.x];

    if (actionMode.kind === 'COMBO') {
      const { combo, partner } = actionMode;
      const targets = units.filter(
        (u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= combo.aoeRadius
      );
      if (targets.length === 0) return null;
      const fBonus = getFormationRowBonus(attForm, selectedUnit.row, getDocLv(attForm));
      const combinedPower =
        (Math.max(selectedUnit.stats.atk, selectedUnit.stats.mag) +
          Math.max(partner.stats.atk, partner.stats.mag) * 0.48) *
        fBonus.skillMult;
      let totalDmg = 0;
      let lethalCount = 0;
      targets.forEach((enemy) => {
        const elemMult = getElementMultiplier(combo.element, enemy.element, mission.weather, tiles[enemy.y][enemy.x]).mult;
        const d = Math.max(40, Math.round((combinedPower * combo.powerRatio * 0.72 - enemy.stats.def * 0.45) * elemMult));
        totalDmg += d;
        if (d >= enemy.hp) lethalCount += 1;
      });
      return {
        skillName: combo.name,
        kind: 'OFFENSE' as const,
        targetCount: targets.length,
        primaryName: targets[0].name,
        estimatedTotal: totalDmg,
        maxCritRate: 0,
        lethalCount,
      };
    }

    const sk = actionMode.skill;
    const skLv = selectedUnit.skillLevels[sk.id] ?? 1;
    if (sk.type === 'HEAL') {
      const alliesHit = units.filter(
        (u) => u.team === 'ALLY' && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= sk.aoeRadius
      );
      if (alliesHit.length === 0) return null;
      const scaleMult = getSkillPowerMultiplier(skLv);
      const totalHeal = alliesHit.reduce((acc, ally) => {
        const h =
          sk.id === 'tac_healing'
            ? computeHealingSkillAmount({ caster: selectedUnit, target: ally, skillLv: skLv })
            : Math.round(selectedUnit.stats.mag * sk.powerRatio * scaleMult * 0.9 + 45);
        return acc + h;
      }, 0);
      return {
        skillName: sk.name,
        kind: 'HEAL' as const,
        targetCount: alliesHit.length,
        primaryName: alliesHit[0].name,
        estimatedTotal: totalHeal,
        maxCritRate: 0,
        lethalCount: 0,
      };
    }

    if (sk.type === 'SUPPORT') {
      const alliesHit = units.filter(
        (u) => u.team === 'ALLY' && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= sk.aoeRadius
      );
      return {
        skillName: sk.name,
        kind: 'SUPPORT' as const,
        targetCount: alliesHit.length,
        primaryName: alliesHit[0]?.name ?? selectedUnit.name,
        estimatedTotal: 0,
        maxCritRate: 0,
        lethalCount: 0,
      };
    }

    const enemiesHit =
      sk.id === 'tac_barrage'
        ? units.filter(
            (u) =>
              u.team === 'ENEMY' &&
              u.hp > 0 &&
              Math.max(Math.abs(u.x - selectedUnit.x), Math.abs(u.y - selectedUnit.y)) <= 1
          )
        : units.filter(
            (u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= sk.aoeRadius
          );
    if (enemiesHit.length === 0) return null;

    let totalDmg = 0;
    let maxCrit = 0;
    let lethalCount = 0;
    enemiesHit.forEach((enemy) => {
      if (isInsightStratagemImmune(enemy, sk)) return;
      const preview = previewAttackDamage({
        attacker: selectedUnit,
        defender: enemy,
        allUnits: units,
        bonds,
        weather: mission.weather,
        targetTerrain: tiles[enemy.y][enemy.x],
        attackerTerrain,
        skill: sk,
        formationId: attForm,
        attackerFormationId: attForm,
        defenderFormationId: enemyFormationId,
        formationLevel: getDocLv(attForm),
        formationLevels,
      });
      const dmg =
        castleBuffs.skillDmgPct > 0
          ? Math.round(preview.estimatedDamage * (1 + castleBuffs.skillDmgPct / 100))
          : preview.estimatedDamage;
      totalDmg += dmg;
      if (preview.estimatedCritRate > maxCrit) maxCrit = preview.estimatedCritRate;
      if (dmg >= enemy.hp) lethalCount += 1;
    });
    return {
      skillName: sk.name,
      kind: 'OFFENSE' as const,
      targetCount: enemiesHit.length,
      primaryName: enemiesHit[0].name,
      estimatedTotal: totalDmg,
      maxCritRate: maxCrit,
      lethalCount,
    };
  }, [
    phase,
    autoRunning,
    selectedUnit,
    hoveredCell,
    isHoverCellValidTarget,
    actionMode,
    units,
    tiles,
    formationId,
    bonds,
    mission.weather,
    enemyFormationId,
    formationLevels,
    castleBuffs.skillDmgPct,
  ]);

  // Inspected enemy attack/threat envelope & global threat overlay
  const inspectedEnemy = useMemo(
    () => units.find((u) => u.uid === inspectedEnemyUid && u.team === 'ENEMY' && u.hp > 0) ?? null,
    [units, inspectedEnemyUid]
  );

  const inspectedEnemyEnvelope = useMemo<UnitThreatEnvelope | null>(() => {
    if (!inspectedEnemy) return null;
    return getUnitThreatEnvelope({
      unit: inspectedEnemy,
      units,
      tiles,
      cols: COLS,
      rows: ROWS,
    });
  }, [inspectedEnemy, units, tiles]);

  const allEnemyThreat = useMemo(() => {
    if (!showAllEnemyThreat) return null;
    return getAllEnemyThreatTiles({ units, tiles, cols: COLS, rows: ROWS });
  }, [showAllEnemyThreat, units, tiles]);

  const formationMatchup = useMemo(
    () => getFormationMatchup(selectedUnit?.formationId ?? formationId, enemyFormationId),
    [selectedUnit, formationId, enemyFormationId]
  );

  const activeTileCoords = hoveredCell
    ? hoveredCell
    : inspectedEnemy
    ? { x: inspectedEnemy.x, y: inspectedEnemy.y }
    : selectedUnit
    ? { x: selectedUnit.x, y: selectedUnit.y }
    : { x: 0, y: 0 };
  const activeTileTerrain = tiles[activeTileCoords.y]?.[activeTileCoords.x] ?? 'PLAIN';
  const activeTileInfo = TERRAIN_INFO[activeTileTerrain];

  const displayUnit = inspectedEnemy ?? selectedUnit;
  const displayUnitCrit = useMemo(() => {
    if (!displayUnit) return null;
    return getUnitLiveCritProfile(
      displayUnit,
      displayUnit.team === 'ALLY' ? (displayUnit.formationId ?? formationId) : undefined
    );
  }, [displayUnit, formationId]);

  const displayUnitSkills: SkillDef[] = useMemo(() => {
    if (!displayUnit) return [];
    const ids = [
      ...(isZhaoyunAwakened(displayUnit) && displayUnit.awakenedSkillId ? [displayUnit.awakenedSkillId] : []),
      displayUnit.signatureSkillId,
      ...displayUnit.equippedSkillIds,
    ];
    return [...new Set(ids)].map((id) => SKILLS[id]).filter(Boolean);
  }, [displayUnit]);

  // Radial ring percentage coordinates clamped within grid
  const ringPos = ringUnit
    ? {
        leftPct: Math.min(82, Math.max(18, ((ringUnit.x + 0.5) / COLS) * 100)),
        topPct: Math.min(76, Math.max(24, ((ringUnit.y + 0.5) / ROWS) * 100)),
        openLeft: ringUnit.x >= 5,
      }
    : null;

  const selectedAllyCoop = useMemo<BattleCoopForecast | null>(() => {
    if (!selectedUnit || selectedUnit.team !== 'ALLY') return null;
    const attForm: FormationId = selectedUnit.formationId ?? formationId;
    return getBattleCoopForecast({
      unit: selectedUnit,
      defender: null,
      allUnits: units,
      tiles,
      bonds,
      weather: mission.weather,
      formationId: attForm,
      enemyFormationId,
      formationLevel: getDocLv(attForm),
      formationLevels,
      yeonjuUsesRemaining: Math.max(0, 3 - yeonjuAssistCountRef.current),
      usedAssistUids: assistSkillUsedUidsRef.current,
    });
  }, [selectedUnit, units, tiles, bonds, mission.weather, formationId, enemyFormationId, formationLevels, turn]);

  // Spatial map of allied cooperation badges shown directly on grid cards
  const coopGridBadgeMap = useMemo(() => {
    const map = new Map<
      string,
      { role: string; tone: 'ARCHER' | 'ASSIST' | 'GEUK' | 'BOND' | 'COVER'; detail: string }
    >();
    const activeCoop = hoveredCombatForecast?.coop ?? selectedAllyCoop;
    if (!activeCoop) return map;

    if (hoveredCombatForecast) {
      const leadArcher = activeCoop.supportingArchers.find((a) => a.willFire);
      if (leadArcher) {
        map.set(leadArcher.uid, {
          role: `엄호 +${leadArcher.estDmg}`,
          tone: 'ARCHER',
          detail: `${leadArcher.name} 궁병 지원사격 (+${leadArcher.estDmg})`,
        });
      }
      for (const a of activeCoop.assistAllies) {
        if (!a.inRangeOfTarget) continue;
        map.set(a.uid, {
          role: a.kind === 'YEONJU' ? `연주 +${a.estDmg}` : `도움 +${a.estDmg}`,
          tone: 'ASSIST',
          detail: `${a.name} ${a.label} (+${a.estDmg})`,
        });
      }
      for (const r of activeCoop.geukdaecheonReactors) {
        if (!r.inRangeOfTarget) continue;
        map.set(r.uid, {
          role: `호응 ${r.triggerChancePct}%`,
          tone: 'GEUK',
          detail: `${r.name} 극대천 호응 (${r.triggerChancePct}% 확률, +${r.estDmg})`,
        });
      }
    }

    for (const b of activeCoop.adjacentBondAllies) {
      if (!map.has(b.uid)) {
        map.set(b.uid, {
          role: `인연 +${b.atkBonusPct}%`,
          tone: 'BOND',
          detail: `${b.name} 인접 인연(Lv.${b.bondLevel}) 공+${b.atkBonusPct}%`,
        });
      }
    }
    if (activeCoop.coveringSpearman && !map.has(activeCoop.coveringSpearman.uid)) {
      map.set(activeCoop.coveringSpearman.uid, {
        role: `창진 엄호`,
        tone: 'COVER',
        detail: `${activeCoop.coveringSpearman.name} 근접 반격 ${activeCoop.coveringSpearman.absorbPct}% 흡수`,
      });
    }
    if (!hoveredCombatForecast) {
      for (const c of activeCoop.availableCombos) {
        if (!map.has(c.partnerUid)) {
          map.set(c.partnerUid, {
            role: '합동 가능',
            tone: 'GEUK',
            detail: `${c.partnerName}과 [${c.combo.name}] 합동기 발동 가능`,
          });
        }
      }
    }
    return map;
  }, [hoveredCombatForecast, selectedAllyCoop]);

  const displayUnitTerrainMod = useMemo<UnitTerrainModifiers | null>(() => {
    if (!displayUnit) return null;
    const t = tiles[displayUnit.y]?.[displayUnit.x] ?? 'PLAIN';
    return getUnitTerrainModifiers(displayUnit, t, mission.weather);
  }, [displayUnit, tiles, mission.weather]);

  const hoveredMoveTerrainMod = useMemo<UnitTerrainModifiers | null>(() => {
    if (!hoveredCell || !selectedUnit) return null;
    if (hoveredCell.x === selectedUnit.x && hoveredCell.y === selectedUnit.y) return null;
    const t = tiles[hoveredCell.y]?.[hoveredCell.x] ?? 'PLAIN';
    return getUnitTerrainModifiers(selectedUnit, t, mission.weather);
  }, [hoveredCell, selectedUnit, tiles, mission.weather]);

  const renderTacticalInspector = () => {
    const unit = displayUnit;
    const critProfile = displayUnitCrit;
    const isEnemyInspected = Boolean(unit && unit.team === 'ENEMY');
    const unitElementInfo = unit ? ELEMENT_INFO[unit.element] : null;
    const unitTroopDef = unit ? TROOP_CLASSES[unit.troopClass] : null;
    const unitSpecialTroop = unit?.specialTroopId ? SPECIAL_TROOPS[unit.specialTroopId] : null;
    const unitFormId: FormationId | null = unit
      ? unit.team === 'ALLY'
        ? unit.formationId ?? formationId
        : enemyFormationId
      : null;

    const previewMod = hoveredMoveTerrainMod ?? displayUnitTerrainMod;
    const previewModUnit = hoveredMoveTerrainMod ? selectedUnit : unit;

    return (
      <div className="space-y-2 text-xs">
        {/* 1. Live Standing Terrain & Unit-Specific Modifier Intel */}
        <div className="rounded-lg bg-[#19130D]/95 border border-[#6E5233] p-2 space-y-1.5">
          <div className="flex items-center justify-between gap-1.5 border-b border-[#3A2B1D] pb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              {TERRAIN_ICONS[activeTileTerrain] ?? <Compass className="w-3.5 h-3.5 text-[#D4A853] shrink-0" />}
              <span className="font-bold text-[#FAF0DC] truncate">
                {activeTileInfo.name}
              </span>
              <span className="font-mono-num text-[10px] text-[#B59D79] shrink-0">
                ({activeTileCoords.x + 1}열,{activeTileCoords.y + 1}행)
              </span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-[#241B13] border border-[#6C5133] text-[10px] font-semibold text-[#F5D689] shrink-0">
              {WEATHER_INFO[mission.weather].name}
            </span>
          </div>

          {previewMod && previewModUnit ? (
            <div className="rounded bg-[#120D09] border border-[#493725] p-1.5 space-y-1">
              <div className="flex items-center justify-between gap-1 text-[10px]">
                <span className="font-bold text-[#F5D689] truncate">
                  {hoveredMoveTerrainMod
                    ? `${previewModUnit.name} 이동 시 · ${previewMod.terrainName}`
                    : `${previewModUnit.name} 현재 거점 · ${previewMod.terrainName}`}
                </span>
                <span className="font-mono-num text-[#B59D79] shrink-0">
                  이동소모 {previewMod.moveCost}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1 font-mono-num text-[10.5px] text-center">
                <div className="rounded bg-[#19130D] border border-[#34271A] py-0.5 px-1">
                  <div className="text-[9px] text-[#9E8B6C]">공격력 보정</div>
                  <div
                    className={`font-bold ${
                      previewMod.atkModPct > 0
                        ? 'text-[#6FE3A8]'
                        : previewMod.atkModPct < 0
                        ? 'text-[#FF7664]'
                        : 'text-[#D8CBB8]'
                    }`}
                  >
                    {previewMod.atkModPct > 0
                      ? `+${previewMod.atkModPct}%`
                      : previewMod.atkModPct < 0
                      ? `${previewMod.atkModPct}%`
                      : '0%'}
                  </div>
                </div>
                <div className="rounded bg-[#19130D] border border-[#34271A] py-0.5 px-1">
                  <div className="text-[9px] text-[#9E8B6C]">방어력 보정</div>
                  <div
                    className={`font-bold ${
                      previewMod.defBonusPct > 0
                        ? 'text-[#6FE3A8]'
                        : previewMod.defBonusPct < 0
                        ? 'text-[#FF7664]'
                        : 'text-[#D8CBB8]'
                    }`}
                  >
                    {previewMod.defBonusPct > 0
                      ? `+${previewMod.defBonusPct}%`
                      : previewMod.defBonusPct < 0
                      ? `${previewMod.defBonusPct}%`
                      : '0%'}
                  </div>
                </div>
                <div className="rounded bg-[#19130D] border border-[#34271A] py-0.5 px-1">
                  <div className="text-[9px] text-[#9E8B6C]">회피 · 사거리</div>
                  <div
                    className={`font-bold ${
                      previewMod.evadeBonusPct > 0 || previewMod.rangeBonus > 0
                        ? 'text-[#7CC3F7]'
                        : 'text-[#D8CBB8]'
                    }`}
                  >
                    {previewMod.evadeBonusPct > 0 ? `+${previewMod.evadeBonusPct}%` : '0%'}
                    {previewMod.rangeBonus > 0 ? ` · 사+${previewMod.rangeBonus}` : ''}
                  </div>
                </div>
              </div>
              {previewMod.notes.length > 0 && (
                <div className="space-y-0.5 pt-0.5 border-t border-[#2B2016]">
                  {previewMod.notes.map((n, i) => (
                    <div key={i} className="text-[9.5px] text-[#DECBA8] leading-snug">
                      · {n}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1 font-mono-num text-[10.5px] text-center">
              <div className="rounded bg-[#120D09] border border-[#34271A] py-0.5 px-1">
                <div className="text-[9.5px] text-[#9E8B6C]">방어 보정</div>
                <div className={`font-bold ${activeTileInfo.defBonus > 0 ? 'text-[#6FE3A8]' : activeTileInfo.defBonus < 0 ? 'text-[#FF7664]' : 'text-[#D8CBB8]'}`}>
                  {activeTileInfo.defBonus > 0 ? `+${activeTileInfo.defBonus}%` : `${activeTileInfo.defBonus}%`}
                </div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#34271A] py-0.5 px-1">
                <div className="text-[9.5px] text-[#9E8B6C]">회피 보정</div>
                <div className={`font-bold ${activeTileInfo.evadeBonus > 0 ? 'text-[#6FE3A8]' : 'text-[#D8CBB8]'}`}>
                  {activeTileInfo.evadeBonus > 0 ? `+${activeTileInfo.evadeBonus}%` : '0%'}
                </div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#34271A] py-0.5 px-1">
                <div className="text-[9.5px] text-[#9E8B6C]">이동 소모</div>
                <div className={`font-bold ${activeTileInfo.moveCost > 1 ? 'text-[#F5B041]' : 'text-[#D8CBB8]'}`}>
                  {activeTileInfo.moveCost}
                </div>
              </div>
            </div>
          )}

          <p className="text-[10px] text-[#A8967B] leading-snug">
            기상: {WEATHER_INFO[mission.weather].effectDesc}
          </p>
        </div>

        {/* 2. Systematic Ally Cooperation & Assist Readiness (Allies only) */}
        {!isEnemyInspected && selectedAllyCoop && selectedUnit && (
          <div
            data-testid="ally-coop-intel-panel"
            className="rounded-lg bg-[#141A16]/95 border border-[#3E6A52] p-2 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-1 border-b border-[#294536] pb-1">
              <span className="font-bold text-[#88F0BC] flex items-center gap-1 text-[11px]">
                <Users className="w-3.5 h-3.5 text-[#5ED098]" />
                {selectedUnit.name} · 협동·연계 현황
              </span>
              <span className="font-mono-num text-[9.5px] text-[#B7DEC8]">
                {selectedAllyCoop.totalAdjacentBondAtkPct > 0
                  ? `인연 공+${selectedAllyCoop.totalAdjacentBondAtkPct}%`
                  : '인접 인연 없음'}
              </span>
            </div>

            <div className="space-y-1 text-[10px]">
              {/* Adjacent Bond Passives */}
              <div className="flex items-start justify-between gap-1.5">
                <span className="text-[#9AC2AD] shrink-0">인접 인연</span>
                <span className="text-right font-semibold text-[#EAF8F0]">
                  {selectedAllyCoop.adjacentBondAllies.length > 0
                    ? selectedAllyCoop.adjacentBondAllies
                        .map((b) => `${b.name}(Lv.${b.bondLevel} +${b.atkBonusPct}%)`)
                        .join(', ')
                    : '1칸 내 Lv.2+ 아군 배치 시 공+8%'}
                </span>
              </div>

              {/* Spear Cover */}
              <div className="flex items-start justify-between gap-1.5">
                <span className="text-[#9AC2AD] shrink-0">창병 엄호</span>
                <span className="text-right font-semibold text-[#93C5FD]">
                  {selectedAllyCoop.coveringSpearman
                    ? `${selectedAllyCoop.coveringSpearman.name} (${selectedAllyCoop.coveringSpearman.absorbPct}% 흡수)`
                    : '인접 창병 없음'}
                </span>
              </div>

              {/* Support Archers */}
              {selectedAllyCoop.supportingArchers.length > 0 && (
                <div className="flex items-start justify-between gap-1.5">
                  <span className="text-[#9AC2AD] shrink-0">궁병 엄호</span>
                  <span className="text-right text-[#FDE68A]">
                    {selectedAllyCoop.supportingArchers
                      .map((a) => `${a.name}(~${a.estDmg})`)
                      .join(', ')}
                  </span>
                </div>
              )}

              {/* 연주 & 도움 Assists */}
              {selectedAllyCoop.assistAllies.length > 0 && (
                <div className="flex items-start justify-between gap-1.5">
                  <span className="text-[#9AC2AD] shrink-0">지원·도움</span>
                  <span className="text-right font-semibold text-[#FDA4AF]">
                    {selectedAllyCoop.assistAllies
                      .map((a) => `${a.name}[${a.label}]`)
                      .join(', ')}
                  </span>
                </div>
              )}

              {/* 극대천 Direct / Reactions */}
              {(selectedAllyCoop.geukdaecheonDirect.hasGeukdaecheon ||
                selectedAllyCoop.geukdaecheonReactors.length > 0) && (
                <div className="flex items-start justify-between gap-1.5">
                  <span className="text-[#9AC2AD] shrink-0">극대천</span>
                  <span className="text-right font-semibold text-[#F5B041]">
                    {selectedAllyCoop.geukdaecheonDirect.hasGeukdaecheon
                      ? `본인 직접 ${selectedAllyCoop.geukdaecheonDirect.totalStrikes}연격 `
                      : ''}
                    {selectedAllyCoop.geukdaecheonReactors
                      .map((r) => `${r.name}(${r.triggerChancePct > 0 ? `${r.triggerChancePct}% ×${r.strikeCount}` : '근접시 호응'})`)
                      .join(', ')}
                  </span>
                </div>
              )}

              {/* Available Combos */}
              {selectedAllyCoop.availableCombos.length > 0 && (
                <div className="flex items-start justify-between gap-1.5">
                  <span className="text-[#9AC2AD] shrink-0">합동기</span>
                  <span className="text-right font-bold text-[#FFE08A]">
                    {selectedAllyCoop.availableCombos
                      .map((c) => `${c.combo.name}(${c.partnerName})`)
                      .join(', ')}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. Selected Ally / Inspected Enemy Dossier */}
        {unit && unitElementInfo && unitTroopDef && (
          <div className="rounded-lg bg-[#19130D]/95 border border-[#56402A] p-2 space-y-2">
            <div className="flex items-start gap-2">
              <HeroPortrait
                src={unit.portraitUrl}
                name={unit.name}
                element={unit.element}
                promotionTier={unit.promotionTier}
                awakened={isZhaoyunAwakened(unit)}
                masterGrade={unit.masterGrade ?? unit.zhaoyunMasterGrade}
                zhaoyunMasterGrade={unit.zhaoyunMasterGrade}
                size="sm"
                className={isEnemyInspected ? 'border-[#E05A47]' : 'border-[#4CA97E]'}
              />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-sm text-[#FAF0DC] truncate">
                    {unit.isBoss ? '★ ' : ''}
                    {unit.name}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold shrink-0 ${
                      isEnemyInspected
                        ? 'bg-[#3D1614] border-[#E05A47]/80 text-[#FFB5AA]'
                        : 'bg-[#163628] border-[#4CA97E]/80 text-[#9CF0C4]'
                    }`}
                  >
                    {isEnemyInspected ? (unit.isBoss ? '적 주장' : '적 부대') : '아군'} · Lv.{unit.level}
                  </span>
                </div>
                <div className="text-[10.5px] text-[#D8CBB8] truncate">
                  {unitTroopDef.name} ·{' '}
                  <span style={{ color: unitElementInfo.color }}>{unitElementInfo.name}({unitElementInfo.hanja})</span>
                  {unitFormId && (
                    <span className="text-[#D4A853]">
                      {' '}
                      · {FORMATIONS[unitFormId].name} ({unit.row === 'FRONT' ? '전열' : '후열'})
                    </span>
                  )}
                </div>
                {unitSpecialTroop && (
                  <div className="text-[10px] text-[#73D998] truncate">
                    특수: {unitSpecialTroop.name} Lv.{unit.specialTroopLevel ?? 1}
                  </div>
                )}
              </div>
            </div>

            {/* Enemy Attack Range Summary & Quick Actions */}
            {isEnemyInspected && inspectedEnemyEnvelope && (
              <div
                data-testid="enemy-threat-summary"
                className="rounded bg-[#2A1311] border border-[#E05A47]/70 px-2 py-1.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10.5px] font-bold text-[#FFB8AE] flex items-center gap-1">
                    <Crosshair className="w-3 h-3 text-[#FF7664]" />
                    적 공격·위협 범위 표시중
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setFailedInfoSrc(null);
                        setInfoModalUid(unit.uid);
                        setInfoModalTab('ABILITY');
                        setSelectedInfoSkillId(null);
                        setShowInfoBio(false);
                      }}
                      className="px-1.5 py-0.5 rounded bg-[#3B2A1A] hover:bg-[#523A24] border border-[#C89F5D] text-[10px] font-bold text-[#FFE8B3] cursor-pointer whitespace-nowrap"
                    >
                      상세정보
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInspectedEnemyUid(null);
                        setRingUnitUid(null);
                      }}
                      className="px-1.5 py-0.5 rounded bg-[#4A1C19] hover:bg-[#662622] border border-[#E05A47] text-[10px] font-bold text-[#FFDAD4] cursor-pointer whitespace-nowrap"
                    >
                      해제
                    </button>
                  </div>
                </div>
                <div className="font-mono-num text-[10px] text-[#F5D6CE] flex flex-wrap gap-x-2 gap-y-0.5">
                  <span>이동 {unit.stats.moveRange}칸</span>
                  <span>· 기본사거리 {inspectedEnemyEnvelope.maxBasicRange}</span>
                  <span>
                    · 스킬사거리 {inspectedEnemyEnvelope.maxReadySkillRange > 0 ? inspectedEnemyEnvelope.maxReadySkillRange : '-'}
                  </span>
                </div>
              </div>
            )}

            {/* Matchup quick lines */}
            <div className="rounded bg-[#120D09] border border-[#34271A] px-2 py-1 text-[10px] text-[#C7B390] space-y-0.5">
              <div>
                병종: 유리[{unitTroopDef.strongAgainst.map((f) => TROOP_FAMILY_NAMES[f]).join('·') || '없음'}] · 약세[
                {unitTroopDef.weakAgainst.map((f) => TROOP_FAMILY_NAMES[f]).join('·') || '없음'}]
              </div>
              <div>
                오행: 강함[{ELEMENT_INFO[unitElementInfo.beats].name}] · 약함[
                {ELEMENT_INFO[unitElementInfo.weakTo].name}]
              </div>
            </div>

            {/* 8 Live Combat Stats */}
            <div className="grid grid-cols-4 gap-1 font-mono-num text-[10px]">
              <div className="rounded bg-[#120D09] border border-[#322518] px-1.5 py-0.5">
                <div className="text-[9px] text-[#9E8B6C]">병력</div>
                <div className="font-bold text-[#FAF0DC]">
                  {unit.hp}/{unit.stats.maxHp}
                </div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#322518] px-1.5 py-0.5">
                <div className="text-[9px] text-[#9E8B6C]">기력</div>
                <div className="font-bold text-[#7CC3F7]">
                  {unit.sp}/{unit.stats.maxSp}
                </div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#322518] px-1.5 py-0.5">
                <div className="text-[9px] text-[#9E8B6C]">공격</div>
                <div className="font-bold text-[#FAF0DC]">{unit.stats.atk}</div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#322518] px-1.5 py-0.5">
                <div className="text-[9px] text-[#9E8B6C]">책략</div>
                <div className="font-bold text-[#FAF0DC]">{unit.stats.mag}</div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#322518] px-1.5 py-0.5">
                <div className="text-[9px] text-[#9E8B6C]">방어</div>
                <div className="font-bold text-[#FAF0DC]">{unit.stats.def}</div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#322518] px-1.5 py-0.5">
                <div className="text-[9px] text-[#9E8B6C]">속도</div>
                <div className="font-bold text-[#FAF0DC]">{unit.stats.spd}</div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#322518] px-1.5 py-0.5">
                <div className="text-[9px] text-[#9E8B6C]">치명</div>
                <div className="font-bold text-[#F5B041]">
                  {critProfile ? `${critProfile.critRate}%` : `${unit.stats.critRate}%`}
                </div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#322518] px-1.5 py-0.5">
                <div className="text-[9px] text-[#9E8B6C]">회피</div>
                <div className="font-bold text-[#6FE3A8]">{unit.stats.evadeRate}%</div>
              </div>
            </div>

            {/* Active Statuses */}
            {unit.statuses.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {unit.statuses.map((st, idx) => (
                  <span
                    key={`${st.type}_${idx}`}
                    className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${
                      NEGATIVE_STATUS_TYPES.includes(st.type)
                        ? 'bg-[#361513] border-[#E05A47]/70 text-[#FFA598]'
                        : 'bg-[#173226] border-[#4CA97E]/70 text-[#86F2BA]'
                    }`}
                  >
                    {STATUS_SHORT[st.type] ?? st.type} {st.turns}턴
                  </span>
                ))}
              </div>
            )}

            {/* Unit Skills List (Clickable for Ready Allies) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#CBB897]">
                <span>보유 스킬 ({displayUnitSkills.length})</span>
                {!isEnemyInspected && !unit.hasActed && phase === 'ALLY' && (
                  <span className="text-[#D4A853]">클릭 시 바로 조준</span>
                )}
              </div>
              <div className="space-y-1">
                {displayUnitSkills.map((sk) => {
                  const lv = unit.skillLevels[sk.id] ?? 1;
                  const gradeBadge = sk.gradeLabel ?? getSkillGradeBadgeLabel(lv);
                  const effSp = getSkillEffectiveSpCost(sk, lv);
                  const cd = unit.cooldowns[sk.id] ?? 0;
                  const coopOk =
                    sk.id !== 'tac_coop_strike' ||
                    enemyUnits.some(
                      (e) =>
                        manhattanDist(unit.x, unit.y, e.x, e.y) <= sk.range &&
                        getCoopSurroundingAllies(e, units, 'ALLY').length >= 2
                    );
                  const canCastFromPanel =
                    !isEnemyInspected &&
                    !sk.isPassive &&
                    phase === 'ALLY' &&
                    !autoRunning &&
                    !unit.hasActed &&
                    !unit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
                    cd === 0 &&
                    unit.sp >= effSp &&
                    coopOk;
                  const isActiveMode = actionMode.kind === 'SKILL' && actionMode.skill.id === sk.id;

                  return (
                    <button
                      key={sk.id}
                      type="button"
                      disabled={!canCastFromPanel}
                      onClick={() => {
                        if (!canCastFromPanel) return;
                        setSelectedUid(unit.uid);
                        setActionMode({ kind: 'SKILL', skill: sk });
                        setRingUnitUid(null);
                        setShowRingSkills(false);
                        setShowMobileTacticalDrawer(false);
                      }}
                      className={`w-full text-left px-2 py-1 rounded border transition-colors ${
                        isActiveMode
                          ? 'bg-[#4D3418] border-[#F5B041] text-[#FFF4D6]'
                          : canCastFromPanel
                          ? 'bg-[#221911] hover:bg-[#312316] border-[#6E5233] text-[#EFE3CC] cursor-pointer'
                          : 'bg-[#140F0B] border-[#2E2216] text-[#9E8B6C]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10.5px]">
                        <span className="font-bold truncate text-[#FAF0DC]">
                          {sk.name} <span className="font-mono-num text-[#D4A853]">[{gradeBadge}]</span>
                        </span>
                        <span className="font-mono-num text-[10px] shrink-0">
                          {sk.isPassive
                            ? '패시브'
                            : cd > 0
                            ? `쿨${cd}`
                            : `SP${effSp} · 사거리${sk.range}${sk.aoeRadius > 0 ? `·범${sk.aoeRadius}` : ''}`}
                        </span>
                      </div>
                      <div className="text-[9.5px] text-[#B59D79] truncate">{sk.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 3. Formation Matchup & Squad Synergies */}
        <div className="rounded-lg bg-[#19130D]/95 border border-[#56402A] p-2 space-y-1.5">
          <div className="flex items-center justify-between gap-1 text-[10.5px]">
            <span className="font-bold text-[#D4A853]">진형 상성</span>
            <span
              className={`font-bold ${
                formationMatchup.relation === 'ADVANTAGE'
                  ? 'text-[#6FE3A8]'
                  : formationMatchup.relation === 'DISADVANTAGE'
                  ? 'text-[#FF7664]'
                  : 'text-[#C7B390]'
              }`}
            >
              {FORMATIONS[selectedUnit?.formationId ?? formationId].name} vs {FORMATIONS[enemyFormationId].name} (
              {formationMatchup.relation === 'ADVANTAGE'
                ? '유리'
                : formationMatchup.relation === 'DISADVANTAGE'
                ? '불리'
                : '대등'}
              )
            </span>
          </div>
          <p className="text-[10px] text-[#B59D79] leading-snug">{formationMatchup.label}</p>
          {squadSynergies.length > 0 && (
            <div className="border-t border-[#34271A] pt-1 space-y-0.5">
              <div className="text-[10px] font-bold text-[#73D998]">활성 부대 시너지 ({squadSynergies.length})</div>
              {squadSynergies.map((syn) => (
                <div key={syn.id} className="text-[9.5px] text-[#D7C4A3] truncate">
                  · {syn.name}: {syn.desc}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 min-h-0 h-full flex flex-col relative overflow-hidden">
      {/* FULL-SCREEN 8x5 TACTICAL BATTLEFIELD */}
      <div
        className={`flex-1 min-h-0 rounded-xl bg-[#100D09] border-2 border-[#5A442C] ${
          compact ? 'p-1' : 'p-1.5 @2xl:p-2'
        } relative flex flex-col overflow-hidden shadow-2xl`}
      >
        <img
          src={BACKDROP_WAR_MAP}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-[0.90] pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#0E0B08]/32 via-transparent to-[#0B0906]/42"
        />

        {/* Dedicated Slim Battle HUD Strip (non-overlapping above the 8x5 grid) */}
        <div
          className={`relative z-30 shrink-0 flex flex-wrap items-center justify-between gap-1.5 ${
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
                  className="px-1.5 py-0.5 rounded bg-[#9E2B22] hover:bg-[#B8352B] border border-[#E7C673] text-[10px] font-bold text-[#FFF4D6] cursor-pointer whitespace-nowrap shrink-0"
                >
                  스킬 종료
                </button>
              </div>
            ) : battleCry ? (
              <div className="px-2 py-0.5 rounded-md bg-[#221D15]/95 border border-[#D4A853] text-[10.5px] font-bold text-[#F5E6C8] truncate shadow">
                {battleCry}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-[10.5px] text-[#C6CBD4] truncate">
                <span className="font-bold text-[#FAF0DC] truncate">{mission.title}</span>
                {mission.difficulty >= 6 && (
                  <span className="px-1.5 py-0 rounded bg-[#3B1018] border border-[#FB7185]/70 text-[9.5px] font-black text-[#FDA4AF] shrink-0">
                    악몽 {['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'][mission.difficulty - 6] ?? ''}
                  </span>
                )}
                {mission.difficulty === 5 && (
                  <span className="px-1.5 py-0 rounded bg-[#361230] border border-[#E879F9]/70 text-[9.5px] font-black text-[#F0ABFC] shrink-0">
                    폐업
                  </span>
                )}
                {mission.tacticalDoctrine && !compact && (
                  <span
                    className="hidden @2xl:inline-flex items-center gap-1 px-1.5 py-0 rounded bg-[#221914] border border-[#7A5335]/70 text-[9.5px] font-semibold text-[#F0C88C] shrink-0"
                    title={mission.tacticalDoctrineDesc}
                  >
                    <Swords className="w-2.5 h-2.5 text-[#E05A47]" />
                    {mission.tacticalDoctrine}
                  </span>
                )}
                <span className="hidden @lg:inline text-[#8E96A4]">·</span>
                <span
                  className="hidden @lg:inline text-[#F5D689] font-semibold shrink-0"
                  title={WEATHER_INFO[mission.weather].effectDesc}
                >
                  {WEATHER_INFO[mission.weather].name}
                </span>
                <span className="hidden @2xl:inline text-[#8E96A4]">·</span>
                <span
                  className={`hidden @2xl:inline font-semibold shrink-0 ${
                    formationMatchup.relation === 'ADVANTAGE'
                      ? 'text-[#6FE3A8]'
                      : formationMatchup.relation === 'DISADVANTAGE'
                      ? 'text-[#FF8C7A]'
                      : 'text-[#B5A48B]'
                  }`}
                  title={formationMatchup.label}
                >
                  {FORMATIONS[selectedUnit?.formationId ?? formationId].name} vs {FORMATIONS[enemyFormationId].name}
                </span>
              </div>
            )}
          </div>

          {/* Right: Turn Counter, Tactical Toggles, Speed, Auto, End Turn, Retreat */}
          <div
            className={`shrink-0 flex items-center flex-wrap ${
              compact ? 'gap-1 px-1.5 py-0.5' : 'gap-1.5 px-2 py-0.5'
            } rounded-md bg-[#130F0B]/95 border border-[#4E3B28] shadow`}
          >
            <div className={`flex items-center gap-1 font-mono-num ${compact ? 'text-[10px] pr-1' : 'text-[11px] pr-1.5'} border-r border-[#3B2D1F]`}>
              <span className="text-[#D4A853] font-bold">제{turn}턴</span>
              <span
                className={`font-sans font-bold ${
                  phase === 'ALLY' ? 'text-[#5ED098]' : 'text-[#F06A59]'
                }`}
              >
                {phase === 'ALLY' ? '아군' : '적군'}
              </span>
              <span className="text-[#6E7685]">·</span>
              <span className="text-[#4CA97E]">{allyUnits.length}</span>
              <span className="text-[#6E7685]">/</span>
              <span className="text-[#E05A47]">{enemyUnits.length}</span>
            </div>

            <button
              type="button"
              onClick={() => setInspectMode((v) => !v)}
              data-testid="toggle-enemy-inspect-mode"
              className={`inline-flex items-center gap-1 ${
                compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
              } rounded font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
                inspectMode
                  ? 'bg-[#6A2B1D] border-[#F5B041] text-[#FFF3D1]'
                  : 'bg-[#20252E] border-transparent text-[#D6C4A6] hover:bg-[#2B313D]'
              }`}
              title="적 클릭 시 공격 대신 공격범위와 능력치를 확인합니다"
            >
              <Crosshair className="w-3 h-3" />
              {compact ? '정찰' : '적 정찰'}
            </button>

            <button
              type="button"
              onClick={() => setShowAllEnemyThreat((v) => !v)}
              data-testid="toggle-all-enemy-threat"
              className={`inline-flex items-center gap-1 ${
                compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
              } rounded font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
                showAllEnemyThreat
                  ? 'bg-[#6E1F1B] border-[#FF7664] text-[#FFE4E0]'
                  : 'bg-[#20252E] border-transparent text-[#F0A095] hover:bg-[#2B313D]'
              }`}
              title="생존한 모든 적 부대의 이동+공격 위험 범위를 표시합니다"
            >
              <AlertTriangle className="w-3 h-3" />
              위험범위
            </button>

            <button
              type="button"
              onClick={() => setShowFieldGuideModal(true)}
              className={`inline-flex items-center gap-1 ${
                compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
              } rounded bg-[#20252E] hover:bg-[#2C3340] font-semibold text-[#D4A853] cursor-pointer whitespace-nowrap shrink-0`}
              title="지형 · 기상 · 병종 · 오행 전술 도감"
            >
              <BookOpen className="w-3 h-3" />
              <span className="hidden @lg:inline">전장도감</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMobileTacticalDrawer((v) => !v)}
              className={`@xl:hidden inline-flex items-center gap-1 ${
                compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
              } rounded font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                showMobileTacticalDrawer
                  ? 'bg-[#362916] border border-[#D4A853] text-[#FFE8B3]'
                  : 'bg-[#20252E] text-[#E6D6B8]'
              }`}
            >
              <Eye className="w-3 h-3" />
              전장정보
            </button>

            <button
              onClick={() => setBattleSpeed((s) => (s === 1 ? 2 : 1))}
              className={`inline-flex items-center gap-0.5 ${
                compact ? 'px-1 py-0.5 text-[10px]' : 'px-1.5 py-0.5 text-[11px]'
              } rounded font-mono-num font-bold cursor-pointer whitespace-nowrap shrink-0 ${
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
              } rounded font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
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
              } rounded font-bold whitespace-nowrap shrink-0 ${
                phase === 'ALLY' && !autoRunning
                  ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                  : 'bg-[#252A33] text-[#666F7E] cursor-not-allowed'
              }`}
            >
              <SkipForward className="w-3 h-3" />
              턴 종료
            </button>

            <button
              onClick={() => {
                endedRef.current = true;
                timersRef.current.forEach((t) => window.clearTimeout(t));
                timersRef.current = [];
                onRetreat();
              }}
              className={`inline-flex items-center gap-1 ${
                compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
              } rounded bg-[#232832] hover:bg-[#313846] font-medium text-[#C6CBD4] cursor-pointer whitespace-nowrap shrink-0`}
            >
              <LogOut className="w-3 h-3" />
              퇴각
            </button>
          </div>
        </div>

        {/* Slim Quick-Select Ally & Enemy Attack-Range Strip */}
        <div className="relative z-[25] shrink-0 flex items-center justify-between gap-2 pb-1 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[9.5px] font-bold text-[#7BE3B0] shrink-0 mr-0.5">아군</span>
            {allyUnits.map((au) => {
              const isSel = selectedUid === au.uid;
              const tMod = getUnitTerrainModifiers(au, tiles[au.y]?.[au.x] ?? 'PLAIN', mission.weather);
              const badge = coopGridBadgeMap.get(au.uid);
              const hpPct = Math.max(0, Math.min(100, Math.round((au.hp / au.stats.maxHp) * 100)));
              return (
                <button
                  key={au.uid}
                  type="button"
                  title={`${au.name} · ${TROOP_CLASSES[au.troopClass].name} · HP ${au.hp}/${au.stats.maxHp} · SP ${au.sp} | ${tMod.tooltipText}`}
                  onClick={() => {
                    playSfx('select');
                    setSelectedUid(au.uid);
                    setRingUnitUid(null);
                    setShowRingSkills(false);
                    setActionMode({ kind: 'MOVE_OR_ATTACK' });
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isSel
                      ? 'bg-[#1D4E39] border-[#6FE3A8] text-[#EEFFF6] ring-1 ring-[#6FE3A8]/50'
                      : badge
                      ? 'bg-[#292013]/95 border-[#D4A853] text-[#FFF1D1]'
                      : au.hasActed
                      ? 'bg-[#161310]/85 border-[#32281E] text-[#7D7568]'
                      : 'bg-[#171E19]/90 border-[#385E4B] text-[#C8E8D6] hover:border-[#5ED098]'
                  }`}
                >
                  <span className="truncate">{au.name}</span>
                  <span className="w-5 h-1 rounded-sm bg-[#0D100F] overflow-hidden shrink-0">
                    <span
                      className={`block h-full ${hpPct <= 35 ? 'bg-[#E05A47]' : 'bg-[#4CA97E]'}`}
                      style={{ width: `${hpPct}%` }}
                    />
                  </span>
                  <span className="font-mono-num text-[9px] opacity-85 shrink-0">
                    {badge
                      ? badge.role.split(' ')[0]
                      : cantoUnitUid === au.uid
                      ? '재이동'
                      : au.hasActed
                      ? '완료'
                      : `SP${au.sp}`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[9.5px] font-bold text-[#FF9B8E] shrink-0 mr-0.5">적 범위</span>
            {enemyUnits.map((eu) => {
              const isLock = inspectedEnemyUid === eu.uid;
              return (
                <button
                  key={eu.uid}
                  type="button"
                  onClick={() => {
                    playSfx('select');
                    setInspectedEnemyUid((prev) => (prev === eu.uid ? null : eu.uid));
                  }}
                  className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isLock
                      ? 'bg-[#74211A] border-[#FF7664] text-[#FFF1EE] ring-1 ring-[#FF7664]/60'
                      : 'bg-[#221311]/90 border-[#5E2D27] text-[#E6B8B1] hover:border-[#E05A47]'
                  }`}
                  title={`${eu.name} 이동 및 공격·스킬 범위 표시`}
                >
                  {eu.isBoss ? '★' : ''}
                  {eu.name}
                  <span className="ml-1 font-mono-num text-[9px] opacity-80">{eu.hp}</span>
                </button>
              );
            })}
            {inspectedEnemyUid && (
              <button
                type="button"
                onClick={() => {
                  setInspectedEnemyUid(null);
                  setRingUnitUid(null);
                }}
                className="px-1.5 py-0.5 rounded border border-[#7A5E39] bg-[#241B12] text-[9.5px] font-bold text-[#F5D689] hover:bg-[#36281A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                범위해제
              </button>
            )}
          </div>
        </div>

        {/* Main Battlefield Row: 8x5 Grid (Left) + Live Tactical Inspector Panel (Right on >=xl) */}
        <div className="relative z-10 flex-1 min-h-0 flex gap-2">
          {/* 8x5 Tactical Grid */}
          <div
            className={`relative grid grid-cols-8 grid-rows-5 ${
              compact ? 'gap-0.5' : 'gap-1 @2xl:gap-1.5'
            } flex-1 min-w-0 min-h-0 ${
              boardShake === 'HEAVY'
                ? 'anim-battle-board-heavy-shake'
                : boardShake === 'LIGHT'
                ? 'anim-battle-board-shake'
                : ''
            }`}
          >
          {Array.from({ length: ROWS }, (_, y) =>
            Array.from({ length: COLS }, (_, x) => {
              const terrain = tiles[y][x];
              const tInfo = TERRAIN_INFO[terrain];
              const tileKey = `${x},${y}`;
              const unit = units.find((u) => u.hp > 0 && u.x === x && u.y === y);
              const isSelected = unit && unit.uid === selectedUid;
              const isReachable = !unit && reachableTiles.has(tileKey);

              const isInspectedEnemyTile = Boolean(inspectedEnemy && inspectedEnemy.x === x && inspectedEnemy.y === y);
              const isEnemyDirectRange = Boolean(
                inspectedEnemyEnvelope &&
                  (inspectedEnemyEnvelope.directAttackTiles.has(tileKey) ||
                    inspectedEnemyEnvelope.directSkillTiles.has(tileKey))
              );
              const isEnemyMoveThreat = Boolean(
                !isEnemyDirectRange &&
                  inspectedEnemyEnvelope &&
                  (inspectedEnemyEnvelope.moveAttackTiles.has(tileKey) ||
                    inspectedEnemyEnvelope.moveSkillTiles.has(tileKey))
              );
              const isEnemyMoveOnly = Boolean(
                !isEnemyDirectRange &&
                  !isEnemyMoveThreat &&
                  inspectedEnemyEnvelope?.moveTiles.has(tileKey)
              );
              const isGlobalThreat = Boolean(
                !inspectedEnemyEnvelope &&
                  allEnemyThreat &&
                  (allEnemyThreat.attackThreat.has(tileKey) ||
                    allEnemyThreat.skillThreat.has(tileKey))
              );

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

              const isCoopLinkedUnit = Boolean(unit && coopGridBadgeMap.has(unit.uid));
              const coopBadge = unit ? coopGridBadgeMap.get(unit.uid) : undefined;
              const unitTerrainMod = unit
                ? getUnitTerrainModifiers(unit, terrain, mission.weather)
                : null;
              const isHoveredEmptyMove = Boolean(!unit && isReachable && hoveredCell?.x === x && hoveredCell?.y === y && selectedUnit);
              const hoveredEmptyMod = isHoveredEmptyMove && selectedUnit
                ? getUnitTerrainModifiers(selectedUnit, terrain, mission.weather)
                : null;
              const cellTooltip = unitTerrainMod
                ? `${unit!.name} · ${unitTerrainMod.tooltipText}${coopBadge ? ` | ${coopBadge.detail}` : ''}`
                : hoveredEmptyMod
                ? `${selectedUnit!.name} 이동 시: ${hoveredEmptyMod.tooltipText}`
                : `${tInfo.name} (${TERRAIN_SHORT_BADGE[terrain]}) — ${tInfo.desc}`;

              let borderClass =
                terrain === 'RIVER'
                  ? 'border-[#3B6D8C]/80'
                  : terrain === 'FORTRESS'
                  ? 'border-[#967749]/85'
                  : terrain === 'MOUNTAIN'
                  ? 'border-[#6E6050]/85'
                  : terrain === 'SCORCHED'
                  ? 'border-[#8A3A28]/85'
                  : 'border-[#3C352B]/75';
              if (isSelected) borderClass = 'border-[#FFE08A] ring-2 ring-[#D4A853]';
              else if (isInspectedEnemyTile) borderClass = 'border-[#FFE08A] ring-2 ring-[#FF5E4D]';
              else if (isAoePreview) borderClass = 'border-[#F5B041] ring-1 ring-[#F5B041]';
              else if (isAttackable) borderClass = 'border-[#FF6B57] ring-2 ring-[#E05A47]/85';
              else if (coopBadge) {
                borderClass =
                  coopBadge.tone === 'ASSIST' || coopBadge.tone === 'GEUK'
                    ? 'border-[#F5B041] ring-2 ring-[#F5B041]/80'
                    : coopBadge.tone === 'ARCHER'
                    ? 'border-[#FDE047] ring-2 ring-[#FDE047]/75'
                    : 'border-[#5ED098] ring-1 ring-[#5ED098]/75';
              } else if (isSkillRange) borderClass = 'border-[#D4A853]/85';
              else if (isEnemyDirectRange) borderClass = 'border-[#FF5745] ring-1 ring-[#FF5745]/75';
              else if (isEnemyMoveThreat) borderClass = 'border-dashed border-[#FB923C]/90';
              else if (isEnemyMoveOnly) borderClass = 'border-[#F5B041]/80';
              else if (isReachable) borderClass = 'border-[#4CA97E]';
              else if (isGlobalThreat) borderClass = 'border-[#E05A47]/75';

              const isCriticalLow = Boolean(unit && unit.hp > 0 && unit.hp <= unit.stats.maxHp * 0.35);

              const cellBg = isAoePreview
                ? 'rgba(212, 168, 83, 0.32)'
                : isReachable
                ? 'rgba(46, 139, 110, 0.30)'
                : isEnemyDirectRange
                ? 'rgba(220, 38, 38, 0.30)'
                : isEnemyMoveThreat
                ? 'rgba(234, 88, 12, 0.24)'
                : isEnemyMoveOnly
                ? 'rgba(245, 176, 65, 0.18)'
                : isGlobalThreat
                ? 'rgba(201, 59, 59, 0.20)'
                : isSkillRange
                ? 'rgba(212, 168, 83, 0.14)'
                : tInfo.tileBg;

              const elemColor = unit ? ELEMENT_INFO[unit.element].color : '#D4A853';
              const troopFam = unit ? TROOP_CLASSES[unit.troopClass].family : null;
              const troopFamChar =
                troopFam === 'CAVALRY'
                  ? '기'
                  : troopFam === 'ARCHER'
                  ? '궁'
                  : troopFam === 'SPEAR'
                  ? '창'
                  : troopFam === 'STRATEGIST'
                  ? '책'
                  : troopFam === 'GUARDIAN'
                  ? '무'
                  : '';
              const showPortraitImg = Boolean(unit?.portraitUrl && !failedGridPortraits[unit.uid]);

              return (
                <button
                  key={`${x}-${y}`}
                  title={cellTooltip}
                  onClick={() => handleCellClick(x, y)}
                  onMouseEnter={() => setHoveredCell({ x, y })}
                  onMouseLeave={() => setHoveredCell(null)}
                  style={{ backgroundColor: cellBg }}
                  className={`relative border flex flex-col justify-between text-left transition-all duration-150 cursor-pointer min-h-0 overflow-hidden shadow-[inset_0_1px_0_rgba(255,244,214,0.08)] ${
                    compact ? 'rounded-md p-0.5' : 'rounded-lg p-0.5 @xl:p-1'
                  } ${borderClass} ${
                    isFlashing ? 'brightness-150 scale-[1.03]' : ''
                  } ${isCriticalLow ? 'shadow-[inset_0_0_12px_rgba(224,90,71,0.45)]' : ''}`}
                >
                  {/* Terrain Vector Feature Overlay */}
                  <TerrainTileArt terrain={terrain} />

                  {/* Standing Terrain Emphasis Glow for Selected Ally / Inspected Enemy */}
                  {(isSelected || isInspectedEnemyTile) && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 z-[1] ${
                        isSelected
                          ? 'ring-2 ring-inset ring-[#F5D689]/75 bg-[#D4A853]/12'
                          : 'ring-2 ring-inset ring-[#FF7664]/75 bg-[#E05A47]/12'
                      }`}
                    />
                  )}

                  {/* Top edge team / boss hairline bar */}
                  {unit && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-0 inset-x-0 h-[2.5px] z-[4] ${
                        unit.isBoss
                          ? 'bg-gradient-to-r from-[#F5B041] via-[#FFE08A] to-[#F5B041]'
                          : unit.team === 'ALLY'
                          ? 'bg-[#4CA97E]'
                          : 'bg-[#E05A47]'
                      }`}
                    />
                  )}

                  {/* Top Terrain Strip (Emphasized with Unit-Specific Bonus when Selected/Inspected) */}
                  <div
                    className={`relative z-[3] flex items-center justify-between w-full leading-none shrink-0 gap-0.5 ${
                      compact ? 'text-[7.5px]' : 'text-[8.5px] @2xl:text-[9px]'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-0.5 truncate px-1 py-[1px] rounded border ${
                        (isSelected || isInspectedEnemyTile) && unitTerrainMod
                          ? 'bg-[#261A0E]/95 border-[#D4A853] text-[#FFE8B3] font-bold shadow'
                          : 'bg-[#120E0A]/75 border-[#3A2E21]/80 text-[#EDE4D3] font-semibold'
                      }`}
                    >
                      {TERRAIN_ICONS[terrain]}
                      <span className="truncate">
                        {(isSelected || isInspectedEnemyTile) && unitTerrainMod && !compact
                          ? `${tInfo.name} ${unitTerrainMod.shortBadge}`
                          : tInfo.name}
                      </span>
                    </span>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {unit &&
                        unit.statuses.some((s) => s.type === 'SHIELD' || s.type === 'DEF_UP' || s.type === 'ATK_UP') && (
                          <span
                            aria-label="가호 활성"
                            className="inline-flex items-center justify-center w-3 h-3 rounded-[2px] bg-[#1D4ED8] border border-[#93C5FD] text-[8px] font-black text-white shadow"
                          >
                            +
                          </span>
                        )}
                      {unit && unit.statuses.length > 0 ? (
                        <span className="px-1 py-[1px] rounded bg-[#140F0B]/90 border border-[#6E5233]/70 text-[7.5px] font-bold text-[#F5B041] truncate max-w-[38px]">
                          {STATUS_SHORT[unit.statuses[0].type] ?? unit.statuses[0].type}
                        </span>
                      ) : unit ? (
                        <span
                          className="px-1 py-[1px] rounded bg-[#120E0A]/85 border border-[#493827] text-[7.5px] font-bold leading-none"
                          style={{ color: elemColor }}
                        >
                          {troopFamChar}·{ELEMENT_INFO[unit.element].hanja}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {unit ? (
                    /* Portrait-Forward General Unit Card (Clear large art + readable bottom scrim) */
                    <div
                      className={`relative z-[2] flex-1 min-h-0 w-full mt-0.5 rounded-md overflow-hidden border bg-[#120E0A] ${
                        unit.isBoss
                          ? 'border-[#F5B041]/90'
                          : unit.team === 'ALLY'
                          ? isSelected
                            ? 'border-[#7BE3B0]'
                            : 'border-[#4CA97E]/75'
                          : isAttackable
                          ? 'border-[#FF7664]'
                          : 'border-[#E05A47]/75'
                      } ${unitAnimClass}`}
                    >
                      {showPortraitImg ? (
                        <img
                          src={unit.portraitUrl}
                          alt={unit.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedGridPortraits((prev) => ({ ...prev, [unit.uid]: true }))
                          }
                          style={getPortraitImgStyle(unit.portraitUrl, 'square')}
                          className={`w-full h-full object-cover transition-transform duration-200 ${
                            unit.team === 'ALLY' && unit.hasActed && cantoUnitUid !== unit.uid
                              ? 'brightness-[0.72] saturate-[0.75]'
                              : ''
                          }`}
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{
                            background: `radial-gradient(circle at 50% 35%, ${elemColor}42 0%, #1E1610 65%, #0F0C09 100%)`,
                          }}
                        >
                          <span className="font-display font-black text-base @xl:text-xl text-[#F5E4BF]">
                            {unit.name.slice(0, 1)}
                          </span>
                        </div>
                      )}

                      {/* Contrast Scrim for Name & HP */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#080604]/95 via-[#080604]/68 to-transparent"
                      />

                      {/* Cooperation / Assist Role Tag on Ally Grid Card */}
                      {isCoopLinkedUnit && coopBadge && (
                        <div
                          className={`pointer-events-none absolute top-0.5 left-0.5 right-0.5 z-[3] px-1 py-[1px] rounded border text-center font-bold truncate leading-none shadow ${
                            compact ? 'text-[7px]' : 'text-[8px]'
                          } ${
                            coopBadge.tone === 'ASSIST' || coopBadge.tone === 'GEUK'
                              ? 'bg-[#5A2D0C]/92 border-[#F5B041] text-[#FFF4D1]'
                              : coopBadge.tone === 'ARCHER'
                              ? 'bg-[#42340B]/92 border-[#FDE047] text-[#FEF9C3]'
                              : 'bg-[#123A28]/92 border-[#5ED098] text-[#DCFCE7]'
                          }`}
                        >
                          {coopBadge.role}
                        </div>
                      )}

                      {/* Attackable Target Tag on Enemy Grid Card */}
                      {isAttackable && !coopBadge && (
                        <div
                          className={`pointer-events-none absolute top-0.5 right-0.5 z-[3] px-1 py-[1px] rounded bg-[#7A1D16]/92 border border-[#FF8C7A] font-bold text-[#FFE8E4] leading-none ${
                            compact ? 'text-[7px]' : 'text-[8px]'
                          }`}
                        >
                          공격
                        </div>
                      )}

                      {/* Bottom Unit Identity & Vitality */}
                      <div className={`absolute z-[3] inset-x-0 bottom-0 ${compact ? 'px-0.5 pb-0.5' : 'px-1 pb-0.5'} space-y-[2px]`}>
                        <div className="flex items-center justify-between gap-0.5 leading-none">
                          <span
                            className={`${compact ? 'text-[8.5px]' : 'text-[9.5px] @2xl:text-[10.5px]'} font-bold truncate drop-shadow-[0_1px_2px_rgba(0,0,0,1)] ${
                              unit.team === 'ALLY'
                                ? 'text-[#F8F4EC]'
                                : unit.isBoss || unit.era === 'ANCIENT_LEGEND'
                                ? 'text-[#FFD97D]'
                                : 'text-[#FFD0CA]'
                            }`}
                          >
                            {unit.isBoss ? '★' : ''}
                            {unit.name}
                          </span>
                          <span
                            className={`font-mono-num shrink-0 leading-none ${
                              compact ? 'text-[7px]' : 'text-[8px]'
                            } ${
                              isCriticalLow
                                ? 'text-[#FF7664] font-black'
                                : unit.team === 'ALLY' && cantoUnitUid === unit.uid
                                ? 'text-[#6FE3A8] font-bold'
                                : unit.team === 'ALLY' && unit.hasActed
                                ? 'text-[#9EA6B4]'
                                : 'text-[#7CC3F7] font-semibold'
                            }`}
                          >
                            {isCriticalLow
                              ? '위기'
                              : unit.team === 'ALLY' && cantoUnitUid === unit.uid
                              ? '재이동'
                              : unit.team === 'ALLY' && unit.hasActed
                              ? '완료'
                              : `SP${unit.sp}`}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <div className="flex-1 h-1.5 rounded-[2px] bg-[#0B0D11]/90 border border-white/10 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-200 ${
                                unit.team === 'ALLY' ? 'bg-[#38A883]' : 'bg-[#D94646]'
                              }`}
                              style={{ width: `${Math.max(2, Math.round((unit.hp / unit.stats.maxHp) * 100))}%` }}
                            />
                          </div>
                          {!compact && (
                            <span className="font-mono-num text-[7.5px] text-[#E6DDD0] leading-none shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,1)]">
                              {unit.hp}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={`relative z-[2] ${compact ? 'text-[7.5px]' : 'text-[8.5px]'} self-end font-mono-num leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)]`}>
                      {isReachable ? (
                        <span className="font-sans font-bold text-[#7BE3B0]">
                          {isSelectedCantoActive ? '재이동' : hoveredEmptyMod ? `진격(${hoveredEmptyMod.shortBadge})` : '진격'}
                        </span>
                      ) : isEnemyDirectRange ? (
                        <span className="font-sans font-bold text-[#FFB0A6]">사거리</span>
                      ) : isEnemyMoveThreat ? (
                        <span className="font-sans font-bold text-[#FDBA74]">위협</span>
                      ) : isEnemyMoveOnly ? (
                        <span className="font-sans font-bold text-[#FDE68A]">적이동</span>
                      ) : isGlobalThreat ? (
                        <span className="font-sans font-bold text-[#FCA5A5]">위험</span>
                      ) : (
                        <span className="text-[#DFD2BA]/85">{TERRAIN_SHORT_BADGE[terrain]}</span>
                      )}
                    </div>
                  )}

                  {/* Troop-Specific / Skill / Arrow / Crit / Element Cell VFX Overlays */}
                  {cellVfxList.length > 0 && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20 overflow-visible">
                      {cellVfxList.map((v) => (
                        <CellVfxRenderer key={v.id} v={v} />
                      ))}
                    </div>
                  )}

                  {/* Floating Damage / Heal / Crit Popups (4_d82e031e.PNG / 5_1e6bf298.PNG / 14_29c6c800.PNG / 15_7c05d9db.PNG) */}
                  {cellPopups.length > 0 && (
                    <div className="pointer-events-none absolute inset-x-0 -top-1 flex flex-col items-center z-30">
                      {cellPopups.slice(-2).map((p) => {
                        const match = p.text.match(/^([^\d↓↑+-]+)\s*([↓↑+-].+)$/);
                        return (
                          <span
                            key={p.id}
                            className="text-[11px] font-mono-num font-black anim-battle-float whitespace-nowrap leading-none"
                            style={{
                              textShadow: '0 1px 2px #000, 0 0 6px rgba(0,0,0,0.95)',
                            }}
                          >
                            {match ? (
                              <>
                                <span
                                  className="mr-0.5"
                                  style={{
                                    color: p.tone === 'HEAL' ? '#FFF6C8' : '#BCEBFF',
                                    textShadow:
                                      p.tone === 'HEAL'
                                        ? '0 0 6px rgba(250,204,21,0.9), 0 1px 2px #000'
                                        : '0 0 6px rgba(56,189,248,0.95), 0 1px 2px #000',
                                  }}
                                >
                                  {match[1].trim()}
                                </span>
                                <span
                                  style={{
                                    color:
                                      p.tone === 'HEAL'
                                        ? '#45F257'
                                        : p.tone === 'CRIT'
                                        ? '#FF3B1F'
                                        : p.tone === 'DAMAGE'
                                        ? '#FF3B2F'
                                        : '#93C5FD',
                                  }}
                                >
                                  {match[2]}
                                </span>
                              </>
                            ) : (
                              <span
                                className={
                                  p.tone === 'CRIT'
                                    ? 'text-[#F5B041]'
                                    : p.tone === 'HEAL'
                                    ? 'text-[#45F257]'
                                    : p.tone === 'DAMAGE'
                                    ? 'text-[#FF3B2F]'
                                    : 'text-[#93C5FD]'
                                }
                              >
                                {p.text}
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </button>
              );
            })
          )}

          {/* BOARD-WIDE ATTACK TRAJECTORIES (ARROW VOLLEYS, CAVALRY WAKES, SPEAR LANCES, BLADE WAVES, ARCANE BEAMS) */}
          <BoardTrajectoryOverlay trajectories={trajectories} />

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

          {/* AMBIENT WAR EMBERS & WEATHER ATMOSPHERE OVERLAYS */}
          <div className="pointer-events-none absolute inset-0 z-[15] overflow-hidden rounded-lg">
            {/* Subtle glowing battle embers drifting upwards */}
            {Array.from({ length: 14 }, (_, idx) => (
              <span
                key={`ember_${idx}`}
                className="anim-battle-ember absolute rounded-full"
                style={{
                  width: idx % 3 === 0 ? '3px' : '2px',
                  height: idx % 3 === 0 ? '3px' : '2px',
                  left: `${(idx * 17 + 5) % 96}%`,
                  bottom: `${(idx * 13) % 45}%`,
                  backgroundColor: idx % 2 === 0 ? '#F5B041' : '#FF7664',
                  boxShadow: '0 0 6px rgba(245,176,65,0.8)',
                  animationDelay: `${(idx * 290) % 3200}ms`,
                  animationDuration: `${2800 + (idx % 4) * 550}ms`,
                }}
              />
            ))}

            {/* Rain weather atmosphere */}
            {mission.weather === 'RAIN' && (
              <>
                <div className="absolute inset-0 bg-[#0D1E33]/20" />
                {Array.from({ length: 18 }, (_, idx) => (
                  <span
                    key={`rain_${idx}`}
                    className="anim-battle-rain absolute w-[1.5px] h-7 rounded-full bg-[#93C5FD]/50"
                    style={{
                      left: `${(idx * 11 + 3) % 98}%`,
                      top: `${(idx * 17) % 35}%`,
                      animationDelay: `${(idx * 110) % 900}ms`,
                    }}
                  />
                ))}
              </>
            )}

            {/* Wind weather atmosphere */}
            {mission.weather === 'WIND' &&
              Array.from({ length: 8 }, (_, idx) => (
                <span
                  key={`wind_${idx}`}
                  className="anim-battle-wind absolute h-[1.5px] w-20 rounded-full bg-gradient-to-r from-transparent via-[#E5D3B3]/45 to-transparent"
                  style={{
                    left: '-10%',
                    top: `${12 + idx * 11}%`,
                    animationDelay: `${idx * 260}ms`,
                  }}
                />
              ))}

            {/* Fog weather atmosphere */}
            {mission.weather === 'FOG' && (
              <div
                className="anim-battle-fog absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 30% 45%, rgba(203,213,225,0.16), transparent 55%), radial-gradient(circle at 75% 60%, rgba(148,163,184,0.18), transparent 60%)',
                }}
              />
            )}
          </div>

          {/* SCREEN-EDGE COMBAT IMPACT VIGNETTE FLASH */}
          {screenFlash && (
            <div
              key={screenFlash.id}
              className="pointer-events-none absolute inset-0 z-[25] rounded-lg anim-battle-vignette"
              style={{
                boxShadow:
                  screenFlash.kind === 'KILL' || screenFlash.kind === 'ENEMY'
                    ? 'inset 0 0 48px rgba(224, 58, 58, 0.72)'
                    : screenFlash.kind === 'ULT'
                    ? 'inset 0 0 56px rgba(245, 176, 65, 0.75)'
                    : 'inset 0 0 38px rgba(245, 176, 65, 0.55)',
              }}
            />
          )}

          {/* FLOATING HOVERED ATTACK & COOPERATION FORECAST CARD */}
          {hoveredCombatForecast && !compact && (
            <div
              data-testid="floating-combat-coop-card"
              className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-[32] w-max max-w-[92%]"
            >
              <div className="rounded-lg bg-[#120E0B]/95 border border-[#D4A853]/85 px-3 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.85)] backdrop-blur-sm space-y-1">
                <div className="flex items-center justify-between gap-3 text-[11px]">
                  <span className="font-bold text-[#FAF0DC] flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-[#F5B041]" />
                    {hoveredCombatForecast.attackerName} → {hoveredCombatForecast.targetName}
                    <span className="font-mono-num text-[#B59D79]">(적 HP {hoveredCombatForecast.targetHp})</span>
                  </span>
                  <div className="flex items-center gap-2 font-mono-num">
                    <span className="font-bold text-[#FF8C7A]">
                      기본 {hoveredCombatForecast.estimatedDamage}
                    </span>
                    {hoveredCombatForecast.coop.estimatedCoopBonusDmg > 0 && (
                      <span className="font-bold text-[#FFE08A]">
                        +협동 {hoveredCombatForecast.coop.estimatedCoopBonusDmg} = 합 {hoveredCombatForecast.totalExpectedDamage}
                      </span>
                    )}
                    <span className="text-[#F5B041]">치명 {hoveredCombatForecast.estimatedCritRate}%</span>
                    <span
                      className={`font-sans font-bold ${
                        hoveredCombatForecast.advantage === '유리'
                          ? 'text-[#6FE3A8]'
                          : hoveredCombatForecast.advantage === '불리'
                          ? 'text-[#FF7664]'
                          : 'text-[#C6BEB0]'
                      }`}
                    >
                      {hoveredCombatForecast.advantage}
                    </span>
                  </div>
                </div>

                {(hoveredCombatForecast.coop.supportingArchers.some((a) => a.willFire) ||
                  hoveredCombatForecast.coop.assistAllies.some((a) => a.inRangeOfTarget) ||
                  hoveredCombatForecast.coop.geukdaecheonReactors.some((r) => r.inRangeOfTarget) ||
                  hoveredCombatForecast.coop.totalAdjacentBondAtkPct > 0 ||
                  hoveredCombatForecast.momentumPct > 0 ||
                  hoveredCombatForecast.coop.enemyCounter) && (
                  <div className="flex flex-wrap items-center gap-1 text-[9.5px]">
                    {hoveredCombatForecast.momentumPct > 0 && (
                      <span className="px-1.5 py-[1px] rounded bg-[#182B20] border border-[#4CA97E]/70 text-[#88F0BC] font-semibold">
                        기병 돌격 +{hoveredCombatForecast.momentumPct}%
                      </span>
                    )}
                    {hoveredCombatForecast.coop.totalAdjacentBondAtkPct > 0 && (
                      <span className="px-1.5 py-[1px] rounded bg-[#152B23] border border-[#5ED098]/70 text-[#9CF0C4] font-semibold">
                        인접 인연 공+{hoveredCombatForecast.coop.totalAdjacentBondAtkPct}%
                      </span>
                    )}
                    {hoveredCombatForecast.coop.supportingArchers
                      .filter((a) => a.willFire)
                      .map((a) => (
                        <span
                          key={a.uid}
                          className="px-1.5 py-[1px] rounded bg-[#3A2E0E] border border-[#FDE047]/70 text-[#FEF08A] font-bold"
                        >
                          궁병 엄호: {a.name} (+{a.estDmg})
                        </span>
                      ))}
                    {hoveredCombatForecast.coop.assistAllies
                      .filter((a) => a.inRangeOfTarget)
                      .map((a) => (
                        <span
                          key={a.uid}
                          className="px-1.5 py-[1px] rounded bg-[#4A1C24] border border-[#FB7185]/80 text-[#FFE4E6] font-bold"
                        >
                          {a.kind === 'YEONJU' ? `연주 치명(${a.remainingUses}/3)` : '도움 연계'}: {a.name} (+{a.estDmg})
                        </span>
                      ))}
                    {hoveredCombatForecast.coop.geukdaecheonReactors
                      .filter((r) => r.inRangeOfTarget)
                      .map((r) => (
                        <span
                          key={r.uid}
                          className="px-1.5 py-[1px] rounded bg-[#46290C] border border-[#F5B041]/80 text-[#FEF3C7] font-bold"
                        >
                          극대천 호응: {r.name} ({r.triggerChancePct}% 확률 · +{r.estDmg})
                        </span>
                      ))}
                    {hoveredCombatForecast.coop.enemyCounter && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-[#1E1915] border border-[#5A4834] text-[#DFD2BA]">
                        <ShieldCheck className="w-3 h-3 text-[#93C5FD]" />
                        {hoveredCombatForecast.coop.enemyCounter.willCounter
                          ? `적 반격 ~${hoveredCombatForecast.coop.enemyCounter.estDmg}${
                              hoveredCombatForecast.coop.enemyCounter.spearCoveredBy
                                ? ` (${hoveredCombatForecast.coop.enemyCounter.spearCoveredBy} 엄호)`
                                : ''
                            }`
                          : hoveredCombatForecast.coop.enemyCounter.reason}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* WAR PHASE CURTAIN BANNER (OPENING / ENEMY PHASE / CLASH) */}
          {phaseCurtain && (
            <div
              key={phaseCurtain.id}
              className="pointer-events-none absolute inset-x-4 top-1/2 z-[35] anim-battle-phase-curtain"
            >
              <div
                className="mx-auto max-w-md px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#120D0A]/90 via-[#221510]/96 to-[#120D0A]/90 border-y-2 shadow-[0_12px_36px_rgba(0,0,0,0.85)] text-center backdrop-blur-sm"
                style={{ borderColor: phaseCurtain.accent }}
              >
                <div
                  className="font-display text-base @xl:text-xl font-black tracking-wider drop-shadow"
                  style={{ color: phaseCurtain.accent }}
                >
                  {phaseCurtain.title}
                </div>
                <div className="text-[10.5px] @xl:text-xs text-[#F5ECD9]/90 mt-0.5 truncate">
                  {phaseCurtain.subtitle}
                </div>
              </div>
            </div>
          )}

          {/* FLOATING IMPACT / CRIT / SKILL BANNER */}
          {impactBanner && (
            <div
              key={impactBanner.id}
              className="pointer-events-none absolute top-3 left-1/2 z-[35] anim-battle-banner-pop"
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

          {/* TOP-RIGHT CRIMSON INK-BRUSH ACTOR RIBBON (○○ 행동중 - 4_d82e031e.PNG) */}
          {activeActorRibbon && (
            <div
              key={activeActorRibbon.id}
              className="pointer-events-none absolute top-2 right-3 z-[35] anim-battle-actor-ribbon"
            >
              <div
                className="px-6 py-1.5 shadow-[0_4px_14px_rgba(0,0,0,0.7)]"
                style={{
                  background:
                    activeActorRibbon.team === 'ENEMY'
                      ? 'linear-gradient(90deg, transparent 0%, #8A2417 18%, #6B170E 85%, transparent 100%)'
                      : 'linear-gradient(90deg, transparent 0%, #1F5B3D 18%, #15402A 85%, transparent 100%)',
                  clipPath: 'polygon(6% 0%, 100% 6%, 94% 100%, 0% 92%)',
                }}
              >
                <span className="text-xs @xl:text-sm font-extrabold text-[#FFF4DC] tracking-wide drop-shadow">
                  {activeActorRibbon.text}
                </span>
              </div>
            </div>
          )}

          {/* INK-BRUSH TROOP CHARGE CUT-IN (13_452d782b.PNG - 백마의종 / elite surge) */}
          {troopBannerCutIn && (
            <div
              key={troopBannerCutIn.id}
              className="pointer-events-none absolute inset-x-4 top-1/2 z-40 anim-battle-troop-cutin"
            >
              <div className="relative mx-auto max-w-lg flex flex-col items-center">
                <div
                  className="w-full h-24 @xl:h-28 relative flex items-center justify-center overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(12,9,8,0.92) 15%, rgba(12,9,8,0.95) 85%, transparent 100%)',
                    clipPath: 'polygon(3% 14%, 97% 4%, 100% 82%, 0% 94%)',
                  }}
                >
                  {/* Fiery Orange-White Cavalry & Banner Silhouette SVG */}
                  <svg viewBox="0 0 420 110" className="w-full h-full opacity-95" aria-hidden="true">
                    <defs>
                      <linearGradient id="charge-fire" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#F97316" />
                        <stop offset="50%" stopColor="#FDE047" />
                        <stop offset="85%" stopColor="#FFF7ED" />
                        <stop offset="100%" stopColor="#EF4444" />
                      </linearGradient>
                    </defs>
                    <g fill="url(#charge-fire)">
                      <path d="M36 82 L58 46 L72 52 L92 34 L106 50 L122 82 Z" opacity="0.85" />
                      <path d="M108 82 L134 38 L154 46 L176 28 L194 52 L214 82 Z" />
                      <path d="M192 84 L224 32 L252 44 L280 24 L302 52 L322 84 Z" opacity="0.95" />
                      <path d="M300 84 L334 30 L364 46 L392 28 L404 62 L386 84 Z" />
                    </g>
                    <g stroke="#FB923C" strokeWidth="2.5">
                      <line x1="64" y1="54" x2="40" y2="12" />
                      <line x1="150" y1="48" x2="178" y2="8" />
                      <line x1="256" y1="42" x2="296" y2="6" />
                      <line x1="348" y1="44" x2="386" y2="10" />
                    </g>
                  </svg>
                </div>
                <div className="-mt-4 text-center">
                  <div
                    className="font-display text-xl @xl:text-2xl font-black tracking-widest text-[#FFE79E]"
                    style={{
                      textShadow: '0 0 12px rgba(245,158,11,0.95), 0 2px 4px #000',
                    }}
                  >
                    {troopBannerCutIn.title}
                  </div>
                  {troopBannerCutIn.subtitle && (
                    <div className="text-[11px] font-bold text-[#FDE68A] drop-shadow">
                      {troopBannerCutIn.subtitle}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* GOLDEN LUMINOUS WARHORSE CHARGE CUT-IN (3_54217bfc.PNG - 분습) */}
          {horseChargeCutIn && (
            <div
              key={horseChargeCutIn.id}
              className="pointer-events-none absolute inset-x-4 top-1/2 z-40 anim-battle-horse-cutin"
            >
              <div className="relative mx-auto max-w-sm flex flex-col items-center justify-center">
                <svg viewBox="0 0 240 150" className="w-56 h-36 drop-shadow-[0_0_22px_rgba(250,204,21,0.85)]" aria-hidden="true">
                  <defs>
                    <radialGradient id="horse-aura" cx="50%" cy="55%" r="50%">
                      <stop offset="0%" stopColor="rgba(254,240,138,0.85)" />
                      <stop offset="60%" stopColor="rgba(245,158,11,0.3)" />
                      <stop offset="100%" stopColor="rgba(0,0,0,0)" />
                    </radialGradient>
                    <linearGradient id="kirin-gold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFBEB" />
                      <stop offset="50%" stopColor="#FDE047" />
                      <stop offset="100%" stopColor="#D97706" />
                    </linearGradient>
                  </defs>
                  <circle cx="120" cy="78" r="68" fill="url(#horse-aura)" />
                  <path
                    d="M44 114 C56 84, 72 62, 92 48 L84 22 L102 36 L116 14 L126 38 C154 46, 178 68, 198 76 C182 88, 160 88, 142 80 C142 98, 152 114, 160 128 L124 116 L86 128 Z"
                    fill="url(#kirin-gold)"
                    stroke="#FFF7ED"
                    strokeWidth="2"
                  />
                  <path d="M92 48 Q58 58 34 94" fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
                </svg>
                <div
                  className="-mt-10 font-display text-2xl @xl:text-3xl font-black tracking-widest text-[#FFF3B0]"
                  style={{
                    textShadow: '0 0 14px rgba(234,88,12,0.95), 0 3px 6px #000',
                  }}
                >
                  {horseChargeCutIn.title}
                </div>
              </div>
            </div>
          )}

          {/* DECISIVE SKILL ACTIVATION CENTER-SCREEN CUT-IN POPUP */}
          {skillDialogueCutIn && (() => {
            const elemColor = ELEMENT_INFO[skillDialogueCutIn.element].color;
            const isEnemyCast = skillDialogueCutIn.team === 'ENEMY';
            const bandAccent = skillDialogueCutIn.isCombo
              ? '#F5B041'
              : skillDialogueCutIn.isAwakened
              ? '#38BDF8'
              : isEnemyCast
              ? '#E05A47'
              : '#D4A853';
            const animDur = `${skillDialogueCutIn.durationMs}ms`;
            return (
              <div
                key={skillDialogueCutIn.id}
                data-testid="decisive-skill-cutin-overlay"
                className="pointer-events-none absolute inset-0 z-[55] flex items-center justify-center px-3"
              >
                {/* Dramatic Horizontal Ink-Slash Cut-In Band */}
                <div
                  className="relative w-full max-w-2xl flex items-center justify-center anim-battle-decisive-band"
                  style={{ animationDuration: animDur }}
                >
                  <div
                    className="w-full rounded-xl border-y-2 shadow-[0_18px_52px_rgba(0,0,0,0.92)] backdrop-blur-sm overflow-visible"
                    style={{
                      borderColor: bandAccent,
                      background: isEnemyCast
                        ? 'linear-gradient(90deg, rgba(16,9,8,0.45) 0%, rgba(72,18,14,0.94) 24%, rgba(28,11,9,0.96) 78%, rgba(16,9,8,0.45) 100%)'
                        : skillDialogueCutIn.isAwakened
                        ? 'linear-gradient(90deg, rgba(10,16,26,0.45) 0%, rgba(18,45,74,0.94) 24%, rgba(12,24,42,0.96) 78%, rgba(10,16,26,0.45) 100%)'
                        : 'linear-gradient(90deg, rgba(14,11,8,0.45) 0%, rgba(56,37,16,0.94) 24%, rgba(26,18,11,0.96) 78%, rgba(14,11,8,0.45) 100%)',
                      boxShadow: `0 0 38px ${bandAccent}55, 0 16px 46px rgba(0,0,0,0.9)`,
                    }}
                  >
                    <div
                      className={`relative flex items-center gap-3 @xl:gap-5 ${
                        compact ? 'px-3 py-2' : 'px-4 @xl:px-6 py-3'
                      }`}
                    >
                      {/* General Illustration Frame */}
                      <div
                        className={`relative shrink-0 -my-5 @xl:-my-7 rounded-xl overflow-hidden border-2 bg-[#140F0A] shadow-[0_12px_32px_rgba(0,0,0,0.9)] anim-battle-decisive-portrait ${
                          compact ? 'w-20 h-26' : 'w-28 h-36 @xl:w-36 @xl:h-44'
                        }`}
                        style={{
                          borderColor: bandAccent,
                          boxShadow: `0 0 26px ${elemColor}70, 0 12px 30px rgba(0,0,0,0.9)`,
                          animationDuration: animDur,
                        }}
                      >
                        {skillDialogueCutIn.portraitUrl &&
                        failedCutInSrc !== skillDialogueCutIn.portraitUrl ? (
                          <img
                            src={skillDialogueCutIn.portraitUrl}
                            alt={skillDialogueCutIn.heroName}
                            referrerPolicy="no-referrer"
                            onError={() => setFailedCutInSrc(skillDialogueCutIn.portraitUrl)}
                            style={getPortraitImgStyle(skillDialogueCutIn.portraitUrl, 'square')}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#1C140E] text-2xl font-display font-black text-[#F5E6C8]">
                            {skillDialogueCutIn.heroName.slice(0, 2)}
                          </div>
                        )}
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                        />
                        <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                          <span className="text-[11px] @xl:text-xs font-black text-[#FFF5DC] truncate drop-shadow">
                            {skillDialogueCutIn.heroName}
                          </span>
                          <span
                            className="px-1 py-[1px] rounded text-[9px] font-black shrink-0 border border-white/25"
                            style={{ backgroundColor: `${elemColor}44`, color: '#FFF7E6' }}
                          >
                            {ELEMENT_INFO[skillDialogueCutIn.element].hanja}
                          </span>
                        </div>
                      </div>

                      {/* Skill Title & Unique Tactical Dialogue */}
                      <div
                        className="flex-1 min-w-0 space-y-1.5 anim-battle-skill-dialogue"
                        style={{ animationDuration: animDur }}
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="px-2 py-0.5 rounded text-[10px] @xl:text-[11px] font-black tracking-wide border"
                            style={{
                              borderColor: bandAccent,
                              backgroundColor: `${bandAccent}28`,
                              color: '#FFF6DE',
                            }}
                          >
                            {skillDialogueCutIn.isCombo
                              ? '인연 합동기'
                              : skillDialogueCutIn.isAwakened
                              ? '각성 절기'
                              : isEnemyCast
                              ? '적장 필살'
                              : '결전 전술'}
                            {skillDialogueCutIn.skillGradeLabel ? ` · ${skillDialogueCutIn.skillGradeLabel}` : ''}
                          </span>
                          {skillDialogueCutIn.heroTitle && (
                            <span className="text-[11px] font-semibold text-[#D9C6A3] truncate">
                              {skillDialogueCutIn.heroTitle} {skillDialogueCutIn.heroName}
                            </span>
                          )}
                        </div>

                        <div
                          className={`font-display font-black tracking-wider text-white leading-tight ${
                            compact ? 'text-lg' : 'text-xl @xl:text-3xl'
                          }`}
                          style={{
                            textShadow: `0 0 14px ${bandAccent}, 0 2px 6px rgba(0,0,0,0.95)`,
                          }}
                        >
                          {skillDialogueCutIn.skillName}
                        </div>

                        <div
                          className={`rounded-lg border border-[#7A5E39]/80 bg-[#120D09]/92 ${
                            compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs @xl:text-base'
                          } font-semibold text-[#FAF0DC] leading-snug shadow-inner`}
                        >
                          {skillDialogueCutIn.quote}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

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

                {ringUnit.team === 'ALLY' ? (() => {
                  const ringIncap = ringUnit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION');
                  return (
                  <>
                    {/* TOP: 일반 (Move / Attack) */}
                    {(!ringUnit.hasActed || cantoUnitUid === ringUnit.uid) && !ringIncap && (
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
                    {!ringUnit.hasActed && !ringIncap && (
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
                    {!ringUnit.hasActed && !ringIncap && (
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
                        setFailedInfoSrc(null);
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
                  );
                })() : (
                  <>
                    {/* ENEMY UNIT RADIAL: 정보 + 닫기 */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playSfx('select');
                        setFailedInfoSrc(null);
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
                        const gradeBadge = getSkillGradeBadgeLabel(lv);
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
                              <span className="text-[10px] font-mono-num font-bold shrink-0" style={{ color: gColor }}>
                                {gradeBadge}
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

          {/* Right Live Tactical Inspector Panel (Desktop / Tablet >=@xl) */}
          <aside className="hidden @xl:flex flex-col w-[256px] @2xl:w-[288px] shrink-0 rounded-lg bg-[#120E0A]/92 border border-[#4E3B28] overflow-y-auto overscroll-contain p-2.5 shadow-xl">
            {renderTacticalInspector()}
          </aside>

          {/* Mobile Tactical Drawer Overlay (< @xl) */}
          {showMobileTacticalDrawer && (
            <div className="@xl:hidden absolute inset-0 z-[45] flex justify-end bg-black/55">
              <div className="w-[86%] max-w-[320px] h-full bg-[#130E0A]/98 border-l-2 border-[#7A5E39] p-2.5 overflow-y-auto shadow-2xl space-y-2">
                <div className="flex items-center justify-between border-b border-[#493725] pb-1.5">
                  <span className="text-xs font-bold text-[#F5D689]">전장 상세 정보</span>
                  <button
                    type="button"
                    onClick={() => setShowMobileTacticalDrawer(false)}
                    className="p-1 rounded text-[#D4A853] hover:text-white cursor-pointer"
                    aria-label="닫기"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {renderTacticalInspector()}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Slim Live Forecast, Cooperation Preview, Grid Legend & War Chronicle Ticker */}
        <div
          className={`relative z-30 shrink-0 flex items-center justify-between gap-2 border-t border-[#3E2F20] bg-[#120E0A]/94 rounded-b-lg ${
            compact ? 'mt-0.5 px-2 py-0.5 text-[9.5px]' : 'mt-1 px-2.5 py-1 text-[11px]'
          }`}
        >
          <div className="min-w-0 flex-1 flex items-center gap-2 truncate">
            {hoveredCombatForecast ? (
              <div
                data-testid="hovered-combat-forecast-bar"
                className="flex items-center gap-1.5 font-mono-num truncate"
              >
                <span className="font-sans font-bold text-[#F5B041] shrink-0">전투 예상</span>
                <span className="font-sans text-[#FAF0DC] shrink-0">
                  {hoveredCombatForecast.attackerName}→{hoveredCombatForecast.targetName}
                </span>
                <span className="text-[#FF7664] font-bold shrink-0">
                  기본 {hoveredCombatForecast.estimatedDamage}
                </span>
                {hoveredCombatForecast.coop.estimatedCoopBonusDmg > 0 && (
                  <span className="text-[#FFE08A] font-bold shrink-0">
                    +협동 {hoveredCombatForecast.coop.estimatedCoopBonusDmg} (합 {hoveredCombatForecast.totalExpectedDamage})
                  </span>
                )}
                <span className="text-[#F5B041] shrink-0">
                  치명 {hoveredCombatForecast.estimatedCritRate}%
                </span>
                {hoveredCombatForecast.coop.supportingArchers.find((a) => a.willFire) && (
                  <span className="font-sans px-1 py-0 rounded bg-[#3A2E0E] border border-[#FDE047]/60 text-[9.5px] text-[#FEF08A] shrink-0">
                    엄호:{hoveredCombatForecast.coop.supportingArchers.find((a) => a.willFire)!.name}
                  </span>
                )}
                {hoveredCombatForecast.coop.assistAllies
                  .filter((a) => a.inRangeOfTarget)
                  .map((a) => (
                    <span
                      key={a.uid}
                      className="font-sans px-1 py-0 rounded bg-[#4A1C24] border border-[#FB7185]/70 text-[9.5px] text-[#FFE4E6] shrink-0"
                    >
                      {a.kind === 'YEONJU' ? '연주' : '도움'}:{a.name}
                    </span>
                  ))}
                {hoveredCombatForecast.coop.geukdaecheonReactors
                  .filter((r) => r.inRangeOfTarget)
                  .map((r) => (
                    <span
                      key={r.uid}
                      className="font-sans px-1 py-0 rounded bg-[#46290C] border border-[#F5B041]/70 text-[9.5px] text-[#FEF3C7] shrink-0"
                    >
                      극대천:{r.name}({r.triggerChancePct}%)
                    </span>
                  ))}
                {hoveredCombatForecast.coop.totalAdjacentBondAtkPct > 0 && (
                  <span className="font-sans text-[#7BE3B0] text-[9.5px] shrink-0">
                    인연+{hoveredCombatForecast.coop.totalAdjacentBondAtkPct}%
                  </span>
                )}
                {hoveredCombatForecast.coop.enemyCounter && (
                  <span className="font-sans text-[9.5px] text-[#C8BFB0] shrink-0">
                    {hoveredCombatForecast.coop.enemyCounter.willCounter
                      ? `반격~${hoveredCombatForecast.coop.enemyCounter.estDmg}${
                          hoveredCombatForecast.coop.enemyCounter.spearCoveredBy
                            ? `(${hoveredCombatForecast.coop.enemyCounter.spearCoveredBy}엄호)`
                            : ''
                        }`
                      : '반격없음'}
                  </span>
                )}
                {(hoveredCombatForecast.isLethal || hoveredCombatForecast.isCoopLethal) && (
                  <span className="font-sans font-black text-[#FFE08A] shrink-0">
                    · {hoveredCombatForecast.isLethal ? '단독 격파!' : '협동 격파!'}
                  </span>
                )}
              </div>
            ) : hoveredSkillForecast ? (
              <div className="flex items-center gap-2 font-mono-num truncate">
                <span className="font-sans font-bold text-[#6FE3A8] shrink-0">스킬 예상</span>
                <span className="font-sans text-[#FAF0DC] truncate">
                  {hoveredSkillForecast.skillName} → {hoveredSkillForecast.primaryName}
                  {hoveredSkillForecast.targetCount > 1 ? ` 외 ${hoveredSkillForecast.targetCount - 1}부대` : ''}
                </span>
                {hoveredSkillForecast.kind === 'HEAL' ? (
                  <span className="text-[#45F257] font-bold shrink-0">총 회복 +{hoveredSkillForecast.estimatedTotal}</span>
                ) : hoveredSkillForecast.kind === 'SUPPORT' ? (
                  <span className="text-[#7CC3F7] font-bold shrink-0">강화 {hoveredSkillForecast.targetCount}부대</span>
                ) : (
                  <>
                    <span className="text-[#FF7664] font-bold shrink-0">예상 피해 {hoveredSkillForecast.estimatedTotal}</span>
                    {hoveredSkillForecast.maxCritRate > 0 && (
                      <span className="text-[#F5B041] shrink-0">치명 {hoveredSkillForecast.maxCritRate}%</span>
                    )}
                    {hoveredSkillForecast.lethalCount > 0 && (
                      <span className="font-sans font-black text-[#FFE08A] shrink-0">
                        · {hoveredSkillForecast.lethalCount}부대 격파 예상!
                      </span>
                    )}
                  </>
                )}
              </div>
            ) : hoveredCell ? (
              <div className="flex items-center gap-2 truncate">
                <span className="font-bold text-[#D4A853] shrink-0">
                  [{activeTileCoords.x + 1}열,{activeTileCoords.y + 1}행] {activeTileInfo.name}
                </span>
                <span className="text-[#CFC0A7] truncate">{activeTileInfo.desc}</span>
              </div>
            ) : battleLogs.length > 0 ? (
              <div className="flex items-center gap-1.5 truncate">
                <span className="font-mono-num text-[#D4A853] font-bold shrink-0">
                  [{battleLogs[0].turn}턴]
                </span>
                <span
                  className={`truncate ${
                    battleLogs[0].tone === 'VICTORY' || battleLogs[0].tone === 'HEAL'
                      ? 'text-[#6FE3A8]'
                      : battleLogs[0].tone === 'WARN'
                      ? 'text-[#FF8C7A]'
                      : battleLogs[0].tone === 'CRIT' || battleLogs[0].tone === 'SYNERGY'
                      ? 'text-[#F5D689]'
                      : 'text-[#D8CBB8]'
                  }`}
                >
                  {battleLogs[0].text}
                </span>
              </div>
            ) : (
              <span className="text-[#9E8E78] truncate">
                적 부대 또는 상단 적 범위 버튼을 누르면 이동·공격 사거리와 위협 범위를 즉시 확인할 수 있습니다.
              </span>
            )}
          </div>

          <div className="hidden @2xl:flex items-center gap-2 text-[9.5px] text-[#C6CBD4] shrink-0">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#2E8B6E]/60 border border-[#4CA97E]" />
              진격
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#DC2626]/45 border border-[#FF5745]" />
              적 사거리
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#EA580C]/40 border border-dashed border-[#FB923C]" />
              적 위협
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowLogModal(true)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#5B442C] bg-[#1F1710] hover:bg-[#2C2016] text-[#DFCAA2] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ScrollText className="w-3 h-3 text-[#D4A853]" />
            <span>전황록 ({battleLogs.length})</span>
          </button>
        </div>
      </div>

      {/* Battle Chronicle Modal (전황록) */}
      {showLogModal && (
        <div
          onClick={() => setShowLogModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[82%] flex flex-col rounded-xl bg-[#19140F] border-2 border-[#7A5E39] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#493725] bg-gradient-to-r from-[#241A12] via-[#312418] to-[#241A12]">
              <h3 className="text-sm @xl:text-base font-bold text-[#F5E6C8] flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#D4A853]" />
                {mission.title} · 전황록
              </h3>
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="p-1 rounded text-[#D4A853] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 @xl:p-4 overflow-y-auto space-y-1.5 text-xs">
              {battleLogs.length === 0 ? (
                <div className="text-center py-6 text-[#9E8E78]">아직 기록된 전황이 없습니다.</div>
              ) : (
                battleLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-baseline gap-2 px-2.5 py-1.5 rounded bg-[#130F0B] border border-[#322619]"
                  >
                    <span className="font-mono-num text-[10.5px] font-bold text-[#D4A853] shrink-0">
                      제{entry.turn}턴
                    </span>
                    <span
                      className={
                        entry.tone === 'VICTORY' || entry.tone === 'HEAL'
                          ? 'text-[#6FE3A8]'
                          : entry.tone === 'WARN'
                          ? 'text-[#FF8C7A]'
                          : entry.tone === 'CRIT' || entry.tone === 'SYNERGY'
                          ? 'text-[#F5D689]'
                          : 'text-[#E3D7C3]'
                      }
                    >
                      {entry.text}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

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
                          className={`w-full ${compact ? 'h-[70px]' : 'h-[88px] @2xl:h-[98px]'} object-cover`}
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
                              const gradeBadge = sk.gradeLabel ?? getSkillGradeBadgeLabel(lv);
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

                    {infoModalTab === 'MASTER' && infoUnit.team === 'ALLY' && isMasterEligibleHero(infoUnit.heroId) && (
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
                  </div>
                )}

                {/* Bottom Tab Bar (조운·여포·공손찬만 '명장' 포함 3탭, 나머지 장수 2탭) */}
                {(() => {
                  const infoTabs: { id: InfoModalTab; label: string }[] =
                    infoUnit.team === 'ALLY' && isMasterEligibleHero(infoUnit.heroId)
                      ? [
                          { id: 'ABILITY', label: '능력' },
                          { id: 'TREASURE', label: '보물' },
                          { id: 'MASTER', label: '명장' },
                        ]
                      : [
                          { id: 'ABILITY', label: '능력' },
                          { id: 'TREASURE', label: '보물' },
                        ];
                  return (
                    <div className={`shrink-0 grid ${infoTabs.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} gap-1.5 pt-1`}>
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

      {/* Post-Battle RPG Result Summary Modal (승전보 / 철수 보고) */}
      {summary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 @xl:p-4">
          <div className="w-full max-w-2xl max-h-[94%] overflow-y-auto overscroll-contain rounded-xl bg-gradient-to-b from-[#211912] to-[#15100C] border-2 border-[#8D6C3E] p-3.5 @xl:p-6 space-y-3.5 @xl:space-y-5 shadow-2xl">
            <div className="border-b border-[#493725] pb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`shrink-0 w-11 h-11 rounded-lg border-2 flex items-center justify-center font-display font-black text-sm shadow-inner ${
                    summary.victory
                      ? 'bg-gradient-to-b from-[#236947] to-[#133D29] border-[#5ED098] text-[#E6FFF2]'
                      : 'bg-gradient-to-b from-[#8A2424] to-[#4E1212] border-[#E05A47] text-[#FFECEB]'
                  }`}
                >
                  {summary.victory ? '勝戰' : '撤收'}
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-bold ${summary.victory ? 'text-[#5ED098]' : 'text-[#F06A59]'}`}>
                    {summary.victory ? '전투 승전보' : '전술 철수 보고'} · 총 {summary.turnsTaken}턴 교전
                  </p>
                  <h2 className="text-lg @xl:text-2xl font-bold text-[#FAF0DC] mt-0.5 truncate">
                    {summary.mission.title}
                  </h2>
                </div>
              </div>
              <div className="text-right font-mono-num text-[11px] @xl:text-xs text-[#DFD1BC] space-y-0.5 shrink-0">
                <div>
                  은화 +{summary.goldEarned} · 위명 +{summary.fameEarned} · 제련석 +{summary.stonesEarned} · 공훈인장{' '}
                  <strong className="text-[#F5B041]">+{summary.sealsEarned}</strong>
                </div>
                <div className="text-[#B7A68E]">
                  목재 +{summary.woodEarned} · 철광 +{summary.ironEarned} · 석재 +{summary.stoneMatEarned}
                  {summary.ticketsEarned > 0 && ` · 등용패 +${summary.ticketsEarned}`}
                </div>
              </div>
            </div>

            {/* Individual Hero Battle Record (EXP only comes from Military Books) */}
            <div className="space-y-2">
              {(() => {
                const topKill = Math.max(0, ...summary.heroExpGains.map((g) => g.kills));
                const mvpHero = topKill > 0 ? summary.heroExpGains.find((g) => g.kills === topKill) : null;
                return (
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs @xl:text-sm font-bold text-[#F5E6C8]">
                      참전 영웅 전공 기록
                      {mvpHero && (
                        <span className="ml-2 text-xs font-semibold text-[#F5B041]">
                          · 일등공신: {HERO_TEMPLATES[mvpHero.heroId].name} ({mvpHero.kills}격파)
                        </span>
                      )}
                    </h3>
                    <span className="text-[11px] text-[#B7A68E]">전장 경험치 없음 · 병서 수련으로 성장</span>
                  </div>
                );
              })()}
              <div className="grid grid-cols-2 gap-2">
                {summary.heroExpGains.map((g) => {
                  const tpl = HERO_TEMPLATES[g.heroId];
                  const heroRef = roster[g.heroId];
                  const topKill = Math.max(0, ...summary.heroExpGains.map((x) => x.kills));
                  const isMvp = topKill > 0 && g.kills === topKill;
                  return (
                    <div
                      key={g.heroId}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border ${
                        isMvp
                          ? 'bg-[#261C12] border-[#D4A853]'
                          : 'bg-[#17120D] border-[#3B2D1F]'
                      }`}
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
                          <span className="font-bold text-[#FAF0DC]">
                            {tpl.name}
                            {isMvp && <span className="ml-1 text-[10px] text-[#F5B041]">★수훈</span>}
                          </span>
                          <span className="font-mono-num text-[#D4A853]">{getPromotionLabel(heroRef?.promotionTier ?? 0)}</span>
                        </div>
                        <div className="text-[11px] font-mono-num text-[#5ED098] mt-0.5">
                          격파 {g.kills}부대 · 전공 기록
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bond Gains, Book Drops & Loot */}
            {(summary.bondGains.length > 0 || summary.droppedItems.length > 0 || summary.droppedBookGrade) && (
              <div className="border-t border-[#3E2F20] pt-3 space-y-2 text-xs">
                {summary.bondGains.slice(0, 6).map((bg) => (
                  <div key={bg.pairKey} className="text-[#5ED098]">
                    인연 상승: {HERO_TEMPLATES[bg.heroes[0]].name} · {HERO_TEMPLATES[bg.heroes[1]].name} (+{bg.delta})
                    {bg.leveledUp && <strong className="text-[#D4A853] ml-1.5">인연 등급 상승!</strong>}
                  </div>
                ))}
                {summary.droppedBookGrade && (summary.droppedBookCount ?? 0) > 0 && (() => {
                  const bkDrop = MILITARY_BOOK_DROPS[summary.droppedBookGrade];
                  return (
                    <div
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#16120E] border"
                      style={{ borderColor: `${bkDrop.color}88` }}
                    >
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="w-5 h-5 shrink-0" style={{ color: bkDrop.color }} />
                        <div>
                          <div className="font-bold" style={{ color: bkDrop.color }}>
                            병서 획득: {bkDrop.name} ×{summary.droppedBookCount}권
                          </div>
                          <div className="text-[11px] text-[#B7A68E]">
                            창고 또는 장수 육성 &gt; 병서에서 수련 시 1권당 EXP +{bkDrop.expGain.toLocaleString()} (10,000 달성 시 랜덤 속성 +1~2)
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
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-[#17120D] border border-[#D4A853]/45"
                    >
                      <ItemArt src={itTpl.imageUrl} slot={itTpl.slot} name={itTpl.name} rarity={itTpl.rarity} size="xs" />
                      <div>
                        <div className="text-[#D4A853] font-semibold">
                          전리품 획득: {itTpl.name}
                          {it.upgradeLevel > 0 ? ` +${it.upgradeLevel}` : ''}
                        </div>
                        <div className="text-[11px] text-[#B7A68E]">{itTpl.description}</div>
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
                className="py-2.5 px-3 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-[#17110A] text-xs @xl:text-sm font-bold transition-all cursor-pointer"
              >
                보상 수령 후 본영 복귀 (상단에서 하루 가능)
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Tactical Field Guide Modal (전장 도감) */}
      {showFieldGuideModal && (
        <div
          onClick={() => setShowFieldGuideModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-2 @xl:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88%] flex flex-col rounded-xl bg-[#19140F] border-2 border-[#7A5E39] shadow-2xl overflow-hidden text-xs text-[#EFE3CC]"
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#493725] bg-gradient-to-r from-[#241A12] via-[#312418] to-[#241A12]">
              <h3 className="text-sm @xl:text-base font-bold text-[#F5E6C8] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#D4A853]" />
                전장 전술 도감 · 지형 · 기상 · 상성표
              </h3>
              <button
                type="button"
                onClick={() => setShowFieldGuideModal(false)}
                className="p-1 rounded text-[#D4A853] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 @xl:p-4 overflow-y-auto space-y-4">
              {/* Terrain Table */}
              <div className="space-y-1.5">
                <div className="font-bold text-[#F5D689]">지형 전술 효과</div>
                <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2">
                  {(Object.keys(TERRAIN_INFO) as TerrainType[]).map((tKey) => {
                    const info = TERRAIN_INFO[tKey];
                    return (
                      <div key={tKey} className="rounded-lg bg-[#130F0B] border border-[#3B2D1F] p-2.5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#FAF0DC] flex items-center gap-1.5">
                            {TERRAIN_ICONS[tKey]}
                            {info.name}
                          </span>
                          <span className="font-mono-num text-[10.5px] text-[#D4A853]">
                            방 +{info.defBonus}% · 회 +{info.evadeBonus}% · 이동 {info.moveCost}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#CBB897]">{info.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weather Effects */}
              <div className="space-y-1.5">
                <div className="font-bold text-[#F5D689]">기상 효과 (현재: {WEATHER_INFO[mission.weather].name})</div>
                <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2">
                  {(Object.keys(WEATHER_INFO) as (keyof typeof WEATHER_INFO)[]).map((wKey) => {
                    const w = WEATHER_INFO[wKey];
                    const isNow = mission.weather === wKey;
                    return (
                      <div
                        key={wKey}
                        className={`rounded-lg p-2 border ${
                          isNow ? 'bg-[#261D12] border-[#D4A853]' : 'bg-[#130F0B] border-[#322619]'
                        }`}
                      >
                        <div className="font-bold text-[#FAF0DC]">
                          {w.name} {isNow && <span className="text-[#5ED098] text-[10px]">(현재 전장)</span>}
                        </div>
                        <div className="text-[11px] text-[#CBB897]">{w.effectDesc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Element Cycle & Troop Matchups */}
              <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3">
                <div className="rounded-lg bg-[#130F0B] border border-[#3B2D1F] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#F5D689]">오행 상극 순환</div>
                  <p className="text-[11px] text-[#E3D7C3]">
                    화(火) → 금(金) → 목(木) → 토(土) → 수(水) → 화(火)
                  </p>
                  <p className="text-[10.5px] text-[#B59D79]">
                    상극 우위 시 피해 증가, 열세 시 피해 감소. 숲은 화공 피해 증가/목계 강화, 수계는 하천에서 위력 상승.
                  </p>
                </div>
                <div className="rounded-lg bg-[#130F0B] border border-[#3B2D1F] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#F5D689]">병종 상성</div>
                  <p className="text-[11px] text-[#E3D7C3]">
                    보병 ↔ 궁병/책사 · 기병 → 보병/궁병 · 창병 → 기병 · 공성/특수병종 개별 특성
                  </p>
                  <p className="text-[10.5px] text-[#B59D79]">
                    적 클릭 또는 상단 적 정찰 토글로 모든 적의 이동·공격·스킬 범위를 확인하고 요격하세요.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
