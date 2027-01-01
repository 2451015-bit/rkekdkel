import { buildInventoryMap } from './itemIntegrity';
import { WINTER_SKIN_SET_HP_PCT, isWinterSkinSetCompleteRuntime } from '../data/skinsData';
import {
  ENEMY_TEMPLATES,
  GONGSUNZAN_MASTER_SKILL_META,
  GUOJIA_MASTER_SKILL_META,
  SUYEONHWA_MASTER_SKILL_META,
  HERO_TEMPLATES,
  HORSE_COMBAT_SKILLS,
  ITEM_TEMPLATES,
  SKILLS,
  TERRAIN_INFO,
  TROOP_CLASSES,
  WEATHER_INFO,
  ZHANGLIANG_MASTER_SKILL_META,
  createInitialBonds,
  getMasterSkillMeta,
  isMasterEligibleHero,
} from '../data/gameData';
import {
  getHeroActiveTrainingSkillIdsForScope,
  getArmyRpgTraitTotals,
  TRAINING_BATTLEFIELD_BUFFS,
} from '../data/trainingOverhaulData';
import {
  computeCampaignModifiers,
  loadCampaignTactics,
  type CampaignTacticsState,
} from './tacticalExpansion2026';
import {
  isBossSupremeSkillActive,
  resolveEnemyBossMechanicId,
  resolveEnemySpecialArchetype,
} from '../data/bossMechanicsData';
import {
  getHeroMasterEmblemsSummary,
  getMasterEmblemBonusesForLevel,
} from '../data/masterEmblems';
import {
  getArmySpecialTalismanTotals,
} from '../data/specialTalismans';
import { getArmySacredRelicTotals } from '../data/sacredRelics';
import { MAX_REGIMENT_LEVEL } from '../data/specialRegiments';
import {
  computeDestinySoulBattleBonuses,
  evaluateAllDestinySoulPairs,
  getDestinySoulPairByHeroId,
} from '../data/destinySoulData';
import { computeBattleHealAmount } from '../systems/domestic/battleRecoverySystem';
import {
  BattleUnit,
  BuildingId,
  CitadelEdictId,
  CitadelReadinessStanceId,
  CitadelStratagemOpId,
  CommandSealState,
  DestinySoulState,
  FormationId,
  FormationSlot,
  HeroInstance,
  HeroPromotionTier,
  HeroStatShopKey,
  HorseInstance,
  InventoryItem,
  MasterEmblemState,
  MasterTreasureInstance,
  MasterTreasureSlotId,
  MissionDef,
  RpgTraitId,
  SkillDef,
  SpecialRegimentState,
  SpecialTalismanState,
  SacredRelicId,
  SacredRelicState,
  StrategicFlagState,
  TerrainType,
  TrainingGlobalUnlocks,
  TrainingSupplyId,
  TroopClassId,
  WarArtState,
  WeatherType,
  NationalMilitaryState,
  NationalPolicyId,
  PaladinSanctuaryState,
  PetSystemState,
  UnifiedBonusSummary,
} from '../types/game';
import { computeActivePetBonuses } from '../data/petData';
import {
  getTranscendentAwakeningBonuses,
  mergeUnitDebuffMitigation,
} from './debuffSuppressionAffixes';
import { getNationalMilitaryCombatModifiers } from '../systems/military/militarySystem';
import {
  CitadelGovernanceOptions,
  FULL_CLEANSE_SKILL_IDS,
  MAX_DEPLOY_UNITS,
  MAX_EQUIPPED_SKILLS,
  NEGATIVE_STATUS_TYPES,
  POSITIVE_STATUS_TYPES,
  SINGLE_CLEANSE_SKILL_IDS,
  applyEnemyArchetypeToStats,
  applySkillHealExtraEffects,
  applySkillOffensePostCastExtraEffects,
  applySkillOffenseTargetExtraEffects,
  applySkillSupportAllyExtraEffects,
  applySkillSupportPostCastExtraEffects,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  canCastConditionalMasterSkill,
  computeCitadelStratagemOpBonus,
  computeSupportSkillSpBonuses,
  computeYellowTurbanWoundedReturnPulse,
  evaluateAndApplyUnitStatus,
  evaluateCollections,
  evaluateGuojiaMasterTacticCondition,
  evaluateGuojiaRegimentRejuvenation,
  evaluateLegionResonance,
  evaluateMasterTreasureLoadout,
  executeUnifiedBossMechanicTurn,
  getAoeDamageBalanceMultiplier,
  getBaekmaCounterBlockChance,
  getBingzhouCritMultiplier,
  getBingzhouCritSplashProfile,
  getCastleGlobalBuffs,
  getCheonsimHealConvertRatio,
  getCitadelReadinessStanceDef,
  getCommandSealBonusesForLevel,
  getCoveringSpearman,
  getEffectiveAttackRange,
  getEffectiveSkillAoeRadius,
  getElementMultiplier,
  getFormationRowBonus,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getHeroActiveTroopClass,
  getHeroAssignedCommandSeal,
  getHeroAssignedHorse,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroAssignedWarArt,
  getHeroConstellationBonuses,
  getHeroHorseBonuses,
  getHeroHorseGrantedSkillIds,
  getHeroSpecialRegimentSkillIds,
  getHeroStrategicFlagSkillIds,
  getPaladinSanctuaryBonuses,
  getHyeonmuRearGuardForUnit,
  getReachableTiles,
  getSkillEffectiveSpCost,
  getSkillPowerMultiplier,
  getSkillStageDamagePct,
  getSpecialRegimentBonusesForLevel,
  getHeroActiveBaseSkills,
  normalizeHeroBaseSkills,
  getSquadSynergySummary,
  getStrategicFlagBonusesForLevel,
  getStrategyDebuffMitigation,
  getTroopMultiplier,
  getUnitAllTreasureSkillIds,
  getUnitPassiveSkillCombatEffects,
  getWangYuanjiCheonroeAoeDamage,
  getWarArtBonusesForLevel,
  getWeaponHealBonusMult,
  getWeatherHealMultiplier,
  getYeonjuArrowCount,
  isCheonsimRegimentUnit,
  isGuixinRegimentUnit,
  isHardCcStatus,
  isHpAtOrBelowPct,
  isRearSupportAllyUnit,
  isSimgongCampUnit,
  manhattanDist,
  unitHasSkill,
  normalizeSpecialRegiments,
  previewAttackDamage,
  resolveBattleSpawnPositions,
  resolveHeroPortraitUrl,
  resolveSimgongConsecutiveStrikes,
  syncPostHardCcImmunityOnStatusClear,
  tickUnitCcStateOnTurnEnd,
  unitHasArmor,
  unitHasTreasure,
  unitHasWeapon,
} from './combatMath';

const DEFAULT_BUILDINGS: Record<BuildingId, number> = {
  grand_citadel: 0,
  war_academy: 0,
  imperial_forge: 0,
  granary_mill: 1,
  iron_mine: 1,
  stone_quarry: 1,
  book_hall: 0,
  war_shrine: 0,
  cathedral: 0,
  windmill: 0,
  royal_stable: 0,
  apothecary_hall: 0,
  shadow_pavilion: 0,
  merchant_guild: 0,
};

function createSeededRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSimHero(
  id: string,
  opts: {
    level?: number;
    promo?: HeroPromotionTier;
    elemLv?: number;
    bookEach?: number;
    skillLv?: number;
    troopClass?: TroopClassId;
    extraSkills?: string[];
  } = {}
): HeroInstance {
  const tpl = HERO_TEMPLATES[id];
  const cls = opts.troopClass ?? tpl.defaultClass;
  const baseSkillIds = normalizeHeroBaseSkills({ id, troopClass: cls });
  const baseSet = new Set(baseSkillIds);
  const gradeSkillIds = [...new Set(opts.extraSkills ?? [])]
    .filter((sid) => !baseSet.has(sid))
    .slice(0, MAX_EQUIPPED_SKILLS);
  const skLv = opts.skillLv ?? 1;
  const skillLevels: Record<string, number> = { [tpl.signatureSkillId]: skLv };
  for (const s of baseSkillIds) skillLevels[s] = skLv;
  for (const s of gradeSkillIds) skillLevels[s] = skLv;
  const b = opts.bookEach ?? 0;

  return {
    id,
    level: opts.level ?? 1,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    bookBonusStats: { str: b, int: b, ldr: b, agi: b },
    promotionTier: opts.promo ?? 0,
    gongsunMasterRank: isMasterEligibleHero(id) ? (opts.promo ?? 0) : undefined,
    gongsunMasterSkillLevel: isMasterEligibleHero(id) ? skLv : undefined,
    elementLevel: opts.elemLv ?? 1,
    affection: (opts.promo ?? 0) * 50,
    legendAwakened: (opts.promo ?? 0) >= 4,
    troopClass: cls,
    unlockedClasses: [tpl.defaultClass, cls],
    equippedItems: {},
    baseSkillIds,
    equippedSkillIds: gradeSkillIds,
    learnedSkillIds: gradeSkillIds,
    skillLevels,
    activeTraits: [
      ...tpl.innateTraits,
      ...((opts.promo ?? 0) >= 3 && tpl.awakenableTraits?.[0] ? [tpl.awakenableTraits[0]] : []),
    ],
    awakenedTraitUnlocked: (opts.promo ?? 0) >= 3,
    battlesWon: 0,
    kills: 0,
    formationId: 'CRANE',
  };
}

function makeSimInventoryItem(templateId: string, idx: number): InventoryItem {
  return { instanceId: `sim_item_${templateId}_${idx}`, templateId, upgradeLevel: 0 };
}

export interface SimPartyPreset {
  name: string;
  roster: Record<string, HeroInstance>;
  slots: FormationSlot[];
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  formationId: FormationId;
  formationLevel: number;
  edicts: CitadelEdictId[];
  specialRegiments: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
  readinessStanceId?: CitadelReadinessStanceId;
  activeStratagemOpId?: CitadelStratagemOpId | null;
  horses: HorseInstance[];
  masterTreasures?: MasterTreasureInstance[];
  equippedMasterTreasures?: Partial<Record<MasterTreasureSlotId, string>>;
  rpgTraitLevels?: Partial<Record<RpgTraitId, number>>;
  heroStatShopLevels?: Partial<Record<HeroStatShopKey, number>>;
  familyUnionBonuses?: {
    atkPct: number;
    magPct: number;
    defPct: number;
    hpPct: number;
    critRatePct: number;
    critDmgPct: number;
    evadePct: number;
    magDef: number;
    dmgReductionPct: number;
    stunAccuracyPct: number;
    stunResistPct: number;
    defPiercePct?: number;
    bossDmgPct?: number;
    expBonusPct?: number;
  };
  unifiedCollectionBonuses?: UnifiedBonusSummary;
  activeTrainingSupplyId?: TrainingSupplyId | null;
  masterEmblems?: Record<string, MasterEmblemState>;
  specialTalismans?: Record<string, SpecialTalismanState>;
  sacredRelics?: Partial<Record<SacredRelicId, SacredRelicState>>;
  citadelGovernance?: CitadelGovernanceOptions;
  trainingGlobalUnlocks?: TrainingGlobalUnlocks;
  unlockedFormations?: FormationId[];
  bondLevel: 0 | 1 | 2 | 3;
  nationalPolicyId?: NationalPolicyId;
  nationalMilitary?: NationalMilitaryState;
  food?: number;
  paladinSanctuary?: PaladinSanctuaryState;
  destinySoul?: DestinySoulState;
  pets?: PetSystemState;
  jinhaeChangryongUpgraded?: boolean;
}

export type SimTier =
  | 'STARTER_SHU'
  | 'STARTER_WEI'
  | 'STARTER_WU'
  | 'EARLY_MID'
  | 'MID_LATE'
  | 'MID_LATE_NEW_GEAR'
  | 'ENDGAME_MED_BOOK'
  | 'ENDGAME_HIGH_BOOK'
  | 'ENDGAME_NEW_GEAR';

export function buildSimPreset(tier: SimTier): SimPartyPreset {
  const roster: Record<string, HeroInstance> = {};
  const inventory: InventoryItem[] = [];
  const specialRegiments = normalizeSpecialRegiments({});
  const horses: HorseInstance[] = [];

  if (tier === 'STARTER_SHU' || tier === 'STARTER_WEI' || tier === 'STARTER_WU') {
    const ids =
      tier === 'STARTER_SHU'
        ? ['liubei', 'guanyu', 'zhangfei']
        : tier === 'STARTER_WEI'
        ? ['caocao', 'simayi', 'zhaoyun']
        : ['zhouyu', 'sunshangxiang', 'zhaoyun'];
    ids.forEach((id) => (roster[id] = makeSimHero(id)));
    const slots: FormationSlot[] = ids.map((hid, idx) => ({
      heroId: hid,
      row: TROOP_CLASSES[roster[hid].troopClass].recommendedRow,
      lane: idx,
    }));
    return {
      name: tier,
      roster,
      slots,
      inventory,
      buildings: { ...DEFAULT_BUILDINGS },
      formationId: 'CRANE',
      formationLevel: 1,
      edicts: [],
      specialRegiments,
      horses,
      bondLevel: 0,
    };
  }

  if (tier === 'EARLY_MID') {
    const ids = ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang'];
    ids.forEach((id, idx) => {
      const h = makeSimHero(id, { level: 3, promo: 1, elemLv: 3, bookEach: 3, skillLv: 2 });
      if (idx === 1 && ITEM_TEMPLATES.arm_iron_brigandine) {
        const arm = makeSimInventoryItem('arm_iron_brigandine', idx);
        inventory.push(arm);
        h.equippedItems.ARMOR = arm.instanceId;
      }
      roster[id] = h;
    });
    const slots: FormationSlot[] = [
      { heroId: 'guanyu', row: 'FRONT', lane: 0 },
      { heroId: 'zhangfei', row: 'FRONT', lane: 1 },
      { heroId: 'zhaoyun', row: 'FRONT', lane: 2 },
      { heroId: 'liubei', row: 'BACK', lane: 0 },
      { heroId: 'zhugeliang', row: 'BACK', lane: 1 },
    ];
    return {
      name: 'EARLY_MID (5인 B등급·Lv3·병서+3·스킬Lv2)',
      roster,
      slots,
      inventory,
      buildings: {
        grand_citadel: 1,
        war_academy: 2,
        imperial_forge: 1,
        granary_mill: 2,
        iron_mine: 2,
        stone_quarry: 2,
        book_hall: 1,
        war_shrine: 1,
        cathedral: 1,
        windmill: 1,
        royal_stable: 1,
        apothecary_hall: 1,
        shadow_pavilion: 1,
        merchant_guild: 1,
      },
      formationId: 'CRANE',
      formationLevel: 2,
      edicts: [],
      specialRegiments,
      horses,
      bondLevel: 1,
    };
  }

  if (tier === 'MID_LATE' || tier === 'MID_LATE_NEW_GEAR') {
    const useNewGear = tier === 'MID_LATE_NEW_GEAR';
    const specs: Array<[string, TroopClassId, string?, string?]> = useNewGear
      ? [
          ['guanyu', 'heavy_cavalry', 'wpn_kaishan_axe', 'arm_myeonggwang_plate'],
          ['zhangfei', 'halberdier', 'wpn_qinglong_guandao', 'arm_rattan_bulwark'],
          ['zhaoyun', 'heavy_cavalry', 'wpn_dragon_spear', 'arm_iron_brigandine'],
          ['caocao', 'blade_infantry', 'wpn_yitian_sword', 'arm_iron_brigandine'],
          ['liubei', 'shield_infantry', 'wpn_twin_swords', 'arm_rattan_bulwark'],
          ['zhugeliang', 'strategist', 'wpn_taigong_tome', 'arm_bagua_robe'],
          ['sunshangxiang', 'crossbowman', 'wpn_zhuge_crossbow', 'arm_baekeun_scale'],
        ]
      : [
          ['guanyu', 'heavy_cavalry', 'wpn_qinglong_guandao', 'arm_iron_brigandine'],
          ['zhangfei', 'halberdier', undefined, 'arm_rattan_bulwark'],
          ['zhaoyun', 'heavy_cavalry', 'wpn_dragon_spear', undefined],
          ['caocao', 'blade_infantry', undefined, undefined],
          ['liubei', 'shield_infantry', 'wpn_twin_swords', 'arm_iron_brigandine'],
          ['zhugeliang', 'siege', 'wpn_feather_fan', 'arm_bagua_robe'],
          ['sunshangxiang', 'crossbowman', 'wpn_yeonju_wonsa_bow', 'arm_baekeun_scale'],
        ];
    specs.forEach(([id, cls, wpn, arm], idx) => {
      const h = makeSimHero(id, {
        level: 7,
        promo: idx < 3 ? 3 : 2,
        elemLv: 6,
        bookEach: 10,
        skillLv: 4,
        troopClass: cls,
        extraSkills: ['tac_iron_aegis', 'tac_battle_medic'],
      });
      if (wpn && ITEM_TEMPLATES[wpn]) {
        const inv = makeSimInventoryItem(wpn, idx * 2);
        inventory.push(inv);
        h.equippedItems.WEAPON = inv.instanceId;
      }
      if (arm && ITEM_TEMPLATES[arm]) {
        const invArm = makeSimInventoryItem(arm, idx * 2 + 1);
        inventory.push(invArm);
        h.equippedItems.ARMOR = invArm.instanceId;
      }
      roster[id] = h;
    });
    const slots: FormationSlot[] = [
      { heroId: 'guanyu', row: 'FRONT', lane: 0 },
      { heroId: 'zhangfei', row: 'FRONT', lane: 1 },
      { heroId: 'zhaoyun', row: 'FRONT', lane: 2 },
      { heroId: 'caocao', row: 'FRONT', lane: 3 },
      { heroId: 'liubei', row: 'BACK', lane: 0 },
      { heroId: 'zhugeliang', row: 'BACK', lane: 1 },
      { heroId: 'sunshangxiang', row: 'BACK', lane: 2 },
    ];
    return {
      name: useNewGear
        ? 'MID_LATE_NEW_GEAR (7인 A~S·Lv7·신규무기/방어구·병서+10)'
        : 'MID_LATE (7인 A~S·Lv7·2차병종·전속장비·병서+10)',
      roster,
      slots,
      inventory,
      buildings: {
        grand_citadel: 3,
        war_academy: 3,
        imperial_forge: 3,
        granary_mill: 3,
        iron_mine: 3,
        stone_quarry: 3,
        book_hall: 3,
        war_shrine: 3,
        cathedral: 2,
        windmill: 2,
        royal_stable: 2,
        apothecary_hall: 2,
        shadow_pavilion: 2,
        merchant_guild: 2,
      },
      formationId: 'CRANE',
      formationLevel: 3,
      edicts: ['WAR_FURY'],
      specialRegiments,
      horses,
      bondLevel: 2,
    };
  }

  const bookEach = tier === 'ENDGAME_MED_BOOK' ? 10 : 28;
  const useNewEndgame = tier === 'ENDGAME_NEW_GEAR';
  const specs: Array<[string, TroopClassId, string?, string?, string?]> = useNewEndgame
    ? [
        ['lubu', 'heavy_cavalry', 'wpn_fangtian_halberd', 'arm_myeonggwang_plate', 'bingzhou_wolf'],
        ['guanyu', 'heavy_cavalry', 'wpn_kaishan_axe', 'arm_myeonggwang_plate', 'hamjin'],
        ['zhangfei', 'halberdier', 'wpn_qinglong_guandao', 'arm_rattan_bulwark', 'yeonin_hohyo'],
        ['zhaoyun', 'heavy_cavalry', 'wpn_dragon_spear', 'arm_baekeun_scale', 'baekma'],
        ['liubei', 'shield_infantry', 'wpn_yitian_sword', 'arm_myeonggwang_plate', 'baegibyeong'],
        ['zhugeliang', 'siege', 'wpn_taigong_tome', 'arm_bagua_robe', 'haebeon'],
        ['sunshangxiang', 'crossbowman', 'wpn_zhuge_crossbow', 'arm_baekeun_scale', 'gongyaoji_guard'],
        ['caocao', 'strategist', 'wpn_seven_star_staff', 'arm_bagua_robe', 'hopyogi'],
      ]
    : [
        ['lubu', 'heavy_cavalry', 'wpn_fangtian_halberd', 'arm_myeonggwang_plate', 'bingzhou_wolf'],
        ['guanyu', 'heavy_cavalry', 'wpn_qinglong_guandao', 'arm_myeonggwang_plate', 'hamjin'],
        ['zhangfei', 'halberdier', undefined, 'arm_rattan_bulwark', 'yeonin_hohyo'],
        ['zhaoyun', 'heavy_cavalry', 'wpn_dragon_spear', 'arm_baekeun_scale', 'baekma'],
        ['liubei', 'shield_infantry', 'wpn_twin_swords', 'arm_rattan_bulwark', 'baegibyeong'],
        ['zhugeliang', 'siege', 'wpn_feather_fan', 'arm_bagua_robe', 'haebeon'],
        ['sunshangxiang', 'crossbowman', 'wpn_yeonju_wonsa_bow', 'arm_baekeun_scale', 'gongyaoji_guard'],
        ['caocao', 'blade_infantry', 'wpn_yitian_sword', 'arm_iron_brigandine', 'hopyogi'],
      ];

  specs.forEach(([id, cls, wpn, arm, regId], idx) => {
    const h = makeSimHero(id, {
      level: 12,
      promo: HERO_TEMPLATES[id]?.baseGrade === 'EX' ? 5 : 4,
      elemLv: 10,
      bookEach,
      skillLv: 9,
      troopClass: cls,
      extraSkills: ['tac_iron_aegis', 'tac_battle_medic'],
    });
    if (wpn && ITEM_TEMPLATES[wpn]) {
      const inv = makeSimInventoryItem(wpn, idx * 2);
      inventory.push(inv);
      h.equippedItems.WEAPON = inv.instanceId;
    }
    if (arm && ITEM_TEMPLATES[arm]) {
      const invArm = makeSimInventoryItem(arm, idx * 2 + 1);
      inventory.push(invArm);
      h.equippedItems.ARMOR = invArm.instanceId;
    }
    roster[id] = h;
    if (regId && specialRegiments[regId]) {
      specialRegiments[regId] = {
        ...specialRegiments[regId],
        unlocked: true,
        level: 10,
        assignedHeroId: id,
      };
    }
    horses.push({
      id: `horse_${id}`,
      name: `${id}_명마`,
      breedName: '적토 준마',
      grade: 'LEGENDARY',
      level: 10,
      exp: 0,
      hoofLevel: 5,
      skillIds: ['hs_chitu_charge', 'hs_bailong_mane', 'hs_sanguo_vital'],
      assignedHeroId: id,
    });
  });

  const slots: FormationSlot[] = [
    { heroId: 'lubu', row: 'FRONT', lane: 0 },
    { heroId: 'guanyu', row: 'FRONT', lane: 1 },
    { heroId: 'zhangfei', row: 'FRONT', lane: 2 },
    { heroId: 'zhaoyun', row: 'FRONT', lane: 3 },
    { heroId: 'caocao', row: 'BACK', lane: 0 },
    { heroId: 'liubei', row: 'BACK', lane: 1 },
    { heroId: 'zhugeliang', row: 'BACK', lane: 2 },
    { heroId: 'sunshangxiang', row: 'BACK', lane: 3 },
  ];

  return {
    name: `${tier} (8인 S★★·Lv12·Lv9전설스킬·방어구·명마·특수부대·성채Lv5)`,
    roster,
    slots,
    inventory,
    buildings: {
      grand_citadel: 5,
      war_academy: 5,
      imperial_forge: 5,
      granary_mill: 5,
      iron_mine: 5,
      stone_quarry: 5,
      book_hall: 5,
      war_shrine: 5,
      cathedral: 4,
      windmill: 4,
      royal_stable: 4,
      apothecary_hall: 4,
      shadow_pavilion: 4,
      merchant_guild: 4,
    },
    formationId: 'CRANE',
    formationLevel: 5,
    edicts: ['WAR_FURY', 'IRON_GUARD'],
    specialRegiments,
    horses,
    bondLevel: 3,
  };
}

export function getSimAvgPartyLevel(roster: Record<string, HeroInstance>): number {
  const list = Object.values(roster);
  if (list.length === 0) return 1;
  const total = list.reduce((acc, h) => {
    const b = h.bookBonusStats;
    const bookSum = (b?.str ?? 0) + (b?.int ?? 0) + (b?.ldr ?? 0) + (b?.agi ?? 0);
    return (
      acc +
      h.level +
      Math.min(8, (h.promotionTier ?? 0) * 1.5) +
      Math.min(6, Math.floor(bookSum / 14))
    );
  }, 0);
  return total / list.length;
}

export interface SimResult {
  winner: 'ALLY' | 'ENEMY' | 'DRAW';
  turns: number;
  aliveCount: number;
  totalAllies: number;
  allyHpPct: number;
  enemyCount: number;
  bossLv: number;
  bossHp: number;
  bossAtk: number;
  allyAvgHp: number;
  allyAvgAtk: number;
}

export function simulateBattle(
  preset: SimPartyPreset,
  mission: MissionDef,
  seed = 1,
  campaignTactics?: CampaignTacticsState
): SimResult {
  const rng = createSeededRng(seed);
  const campaignMods = computeCampaignModifiers(campaignTactics ?? loadCampaignTactics());
  const bonds = createInitialBonds();
  if (preset.bondLevel > 0) {
    const aff = preset.bondLevel === 3 ? 250 : preset.bondLevel === 2 ? 140 : 70;
    for (const k of Object.keys(bonds)) {
      bonds[k] = { ...bonds[k], affinity: aff, level: preset.bondLevel };
    }
  }

  const tiles: TerrainType[][] = mission.tiles.map((r) => [...r]);
  const rows = tiles.length || 5;
  const cols = tiles[0]?.length ?? 8;
  const enemyFormationId: FormationId = mission.enemyFormationId ?? 'SQUARE';
  const enemyFormationLv = Math.min(5, Math.max(1, Math.ceil(mission.difficulty / 2)));
  const formationId = preset.formationId;
  const formationLevels: Record<FormationId, number> = {
    CRANE: preset.formationLevel,
    FISH: preset.formationLevel,
    SQUARE: preset.formationLevel,
    CRESCENT: preset.formationLevel,
    ARROW: preset.formationLevel,
    SNAKE: preset.formationLevel,
    ANHANG: preset.formationLevel,
    PURSUIT: preset.formationLevel,
    BAGUA: preset.formationLevel,
    BAISHUI: preset.formationLevel,
    HEXAGRAM: preset.formationLevel,
    IRON_BUCKET: preset.formationLevel,
    HWARYONG: preset.formationLevel,
    SAMJAE: preset.formationLevel,
    TAEGEUK: preset.formationLevel,
  };
  const battleScope: 'TRAINING' | 'GLOBAL' = mission.isTrainingBattlefield ? 'TRAINING' : 'GLOBAL';
  const allowRpgTraits =
    battleScope === 'TRAINING' || Boolean(preset.trainingGlobalUnlocks?.rpgTraitsGlobal);
  const rpgTotals = getArmyRpgTraitTotals(allowRpgTraits ? preset.rpgTraitLevels : undefined);
  const tbBuff = mission.trainingBattlefieldBuffId
    ? TRAINING_BATTLEFIELD_BUFFS[mission.trainingBattlefieldBuffId]
    : undefined;
  const readinessStanceId: CitadelReadinessStanceId = preset.readinessStanceId ?? 'NORMAL_GARRISON';
  const readinessStanceDef = getCitadelReadinessStanceDef(readinessStanceId);
  const stratagemEval = computeCitadelStratagemOpBonus({
    opId: preset.activeStratagemOpId,
    buildings: preset.buildings,
  });
  const castleBuffs = getCastleGlobalBuffs(preset.buildings, {
    ...(preset.citadelGovernance ?? {}),
    readinessStanceId,
  });
  const strategyDebuffMitigation = getStrategyDebuffMitigation(
    preset.citadelGovernance?.strategyTechLevels
  );
  const edictSet = new Set(preset.edicts);
  const activeSlots = preset.slots
    .filter((s) => Boolean(preset.roster[s.heroId] && HERO_TEMPLATES[s.heroId]))
    .slice(0, MAX_DEPLOY_UNITS);
  const spawnPositions = resolveBattleSpawnPositions({
    allySlots: activeSlots,
    enemies: mission.enemies,
    cols,
    rows,
  });
  const activeHeroIds = activeSlots.map((s) => s.heroId);
  const squadSynergies = getSquadSynergySummary(activeHeroIds);
  const synAtkPct = squadSynergies.reduce((acc, s) => acc + s.atkPct, 0);
  const synMagPct = squadSynergies.reduce((acc, s) => acc + s.magPct, 0);
  const synDefPct = squadSynergies.reduce((acc, s) => acc + s.defPct, 0);
  const synHpPct = squadSynergies.reduce((acc, s) => acc + s.hpPct, 0);
  const synStartSp = squadSynergies.reduce((acc, s) => acc + s.startSp, 0);
  const synCrit = squadSynergies.reduce((acc, s) => acc + s.critBonus, 0);
  const colEval = evaluateCollections(preset.roster, preset.inventory);
  const hasAuraTeam = activeSlots.some((s) => preset.roster[s.heroId]?.activeTraits.includes('benevolent_aura'));

  const petBonuses = computeActivePetBonuses(preset.pets);
  const destinySoulStatuses = evaluateAllDestinySoulPairs({
    roster: preset.roster,
    deployedIds: activeHeroIds,
    bonds,
    soulState: preset.destinySoul,
    inventory: preset.inventory,
  });
  const anyDestinySoulActive = destinySoulStatuses.some((s) => s.isResonanceActive);
  const activeDestinyTierDef = destinySoulStatuses.find((s) => s.isResonanceActive)?.tierDef;
  const allies: BattleUnit[] = activeSlots.map((slot, allyIdx) => {
    const hero = preset.roster[slot.heroId];
    const tpl = HERO_TEMPLATES[slot.heroId];
    const activeTroopClass = getHeroActiveTroopClass(hero, preset.inventory);
    const assignedReg = getHeroAssignedSpecialRegiment(slot.heroId, preset.specialRegiments);
    const assignedFlag = getHeroAssignedStrategicFlag(slot.heroId, preset.strategicFlags);
    const assignedWarArt = getHeroAssignedWarArt(slot.heroId, preset.warArts);
    const assignedSeal = getHeroAssignedCommandSeal(slot.heroId, preset.commandSeals);
    const legionRes = evaluateLegionResonance({
      heroId: slot.heroId,
      specialRegiments: preset.specialRegiments,
      strategicFlags: preset.strategicFlags,
      warArts: preset.warArts,
      commandSeals: preset.commandSeals,
    });
    const constBonuses = getHeroConstellationBonuses(hero);
    const assignedHorse = getHeroAssignedHorse(slot.heroId, preset.horses);
    const horseBonuses = getHeroHorseBonuses(assignedHorse, 0, slot.heroId);
    const { core, derived } = calculateHeroCoreAndDerived(hero, preset.inventory, preset.buildings, {
      formationId,
      formationLevel: preset.formationLevel,
      row: slot.row,
      collectionBonuses: colEval.bonuses,
      squadCritBonus: synCrit,
      squadAtkPct: synAtkPct,
      squadMagPct: synMagPct,
      squadDefPct: synDefPct,
      squadHpPct: synHpPct,
      roster: preset.roster,
      bonds,
      deployedIds: activeHeroIds,
      activeCitadelEdicts: preset.edicts,
      specialRegiments: preset.specialRegiments,
      strategicFlags: preset.strategicFlags,
      warArts: preset.warArts,
      commandSeals: preset.commandSeals,
      readinessStanceId,
      horses: preset.horses,
      masterTreasures: preset.masterTreasures,
      equippedMasterTreasures: preset.equippedMasterTreasures,
      rpgTraitLevels: preset.rpgTraitLevels,
      heroStatShopLevels: preset.heroStatShopLevels,
      familyUnionBonuses: preset.familyUnionBonuses,
      unifiedCollectionBonuses: preset.unifiedCollectionBonuses,
      trainingBattlefieldBuffId: mission.trainingBattlefieldBuffId,
      activeTrainingSupplyId: preset.activeTrainingSupplyId,
      masterEmblems: preset.masterEmblems,
      specialTalismans: preset.specialTalismans,
      sacredRelics: preset.sacredRelics,
      citadelGovernance: preset.citadelGovernance,
      battleScope,
      trainingGlobalUnlocks: preset.trainingGlobalUnlocks,
      unlockedFormations: preset.unlockedFormations,
      formationLevels,
      nationalPolicyId: preset.nationalPolicyId,
      nationalMilitary: preset.nationalMilitary,
      food: preset.food,
      paladinSanctuary: preset.paladinSanctuary,
      destinySoul: preset.destinySoul,
      petBonuses,
      jinhaeChangryongUpgraded: Boolean(preset.jinhaeChangryongUpgraded),
    });
    const matchedPairDef = getDestinySoulPairByHeroId(slot.heroId);
    const matchedSoulStatus = matchedPairDef
      ? destinySoulStatuses.find((s) => s.pairId === matchedPairDef.id)
      : undefined;
    const destinySoulBonus = matchedSoulStatus
      ? computeDestinySoulBattleBonuses({
          status: matchedSoulStatus,
          heroId: slot.heroId,
        })
      : {
          active: false,
          pairRingsActive: false,
          atkPct: 0,
          magPct: 0,
          hpPct: 0,
          defPct: 0,
          spdBonus: 0,
          critRate: 0,
          critDmgPct: 0,
          defPiercePct: 0,
          dmgReductionPct: 0,
          stunResistPct: 0,
          startSp: 0,
        };
    const winterSkinHpMult = isWinterSkinSetCompleteRuntime()
      ? 1 + WINTER_SKIN_SET_HP_PCT / 100
      : 1;
    const adjustedDerived = destinySoulBonus.active
      ? {
          ...derived,
          maxHp: Math.max(
            1,
            Math.round(derived.maxHp * (1 + destinySoulBonus.hpPct / 100) * winterSkinHpMult)
          ),
          atk: Math.max(1, Math.round(derived.atk * (1 + destinySoulBonus.atkPct / 100))),
          mag: Math.max(1, Math.round(derived.mag * (1 + destinySoulBonus.magPct / 100))),
          def: Math.max(1, Math.round(derived.def * (1 + destinySoulBonus.defPct / 100))),
          spd: derived.spd + destinySoulBonus.spdBonus,
          critRate: Math.min(derived.critCap, derived.critRate + destinySoulBonus.critRate),
          critDmgPct: (derived.critDmgPct ?? 150) + destinySoulBonus.critDmgPct,
          defPiercePct: (derived.defPiercePct ?? 0) + destinySoulBonus.defPiercePct,
          dmgReductionPct: Math.min(75, (derived.dmgReductionPct ?? 0) + destinySoulBonus.dmgReductionPct),
          stunResistPct: Math.min(90, (derived.stunResistPct ?? 0) + destinySoulBonus.stunResistPct),
        }
      : winterSkinHpMult > 1
      ? {
          ...derived,
          maxHp: Math.max(1, Math.round(derived.maxHp * winterSkinHpMult)),
        }
      : derived;
    const paladinBonuses = getPaladinSanctuaryBonuses(preset.paladinSanctuary, slot.heroId);
    const transAwakening = getTranscendentAwakeningBonuses(hero.transcendentAwakening);
    const natMilMods =
      preset.nationalMilitary || preset.nationalPolicyId
        ? getNationalMilitaryCombatModifiers({
            nationalMilitary: preset.nationalMilitary,
            nationalPolicyId: preset.nationalPolicyId,
            food: preset.food,
          })
        : null;
    const unitDebuffMitigation = mergeUnitDebuffMitigation({
      base: strategyDebuffMitigation,
      flagState: assignedFlag?.state,
      sealState: assignedSeal?.state,
      transcendentTier: transAwakening.tier,
    });
    const masterEligible = isMasterEligibleHero(slot.heroId);
    const masterSkillId = masterEligible ? getMasterSkillMeta(slot.heroId).id : '';
    const emblemSummary = masterEligible
      ? getHeroMasterEmblemsSummary(slot.heroId, preset.masterEmblems)
      : null;
    const talismanTotals = preset.specialTalismans
      ? getArmySpecialTalismanTotals(preset.specialTalismans)
      : null;
    const relicTotals = preset.sacredRelics
      ? getArmySacredRelicTotals(preset.sacredRelics)
      : null;
    const mtEval = masterEligible
      ? evaluateMasterTreasureLoadout(preset.masterTreasures, preset.equippedMasterTreasures)
      : null;
    const invMap = buildInventoryMap(preset.inventory);
    const resolveSlotTemplateId = (slotKey: keyof NonNullable<HeroInstance['equippedItems']>) => {
      const instId = hero.equippedItems?.[slotKey];
      return instId ? invMap.get(instId)?.templateId : undefined;
    };
    const equippedTroopTemplateId = resolveSlotTemplateId('TROOP');
    const equippedWeaponTemplateId = resolveSlotTemplateId('WEAPON');
    const equippedArmorTemplateId = resolveSlotTemplateId('ARMOR');
    const equippedHelmetTemplateId = resolveSlotTemplateId('HELMET');
    const equippedGauntletTemplateId = resolveSlotTemplateId('GAUNTLET');
    const equippedBookTemplateId = resolveSlotTemplateId('BOOK');
    const equippedShipTemplateId = resolveSlotTemplateId('SHIP');
    const equippedHorseTemplateId = resolveSlotTemplateId('HORSE');
    const equippedRingTemplateId = resolveSlotTemplateId('RING');
    const equippedFlagTemplateId = resolveSlotTemplateId('FLAG');

    const equippedTemplateIds: string[] = [];
    for (const instId of Object.values(hero.equippedItems ?? {})) {
      if (!instId) continue;
      const inv = invMap.get(instId);
      if (inv) equippedTemplateIds.push(inv.templateId);
    }

    const weaponStartSp =
      equippedWeaponTemplateId === 'wpn_mythic_kunlun_fan'
        ? 20
        : equippedWeaponTemplateId === 'wpn_mythic_qilin_crossbow'
        ? 16
        : equippedWeaponTemplateId === 'wpn_taigong_tome'
        ? 15
        : 0;
    const bookStartSp =
      equippedBookTemplateId === 'bk_mythic_hetu_luoshu'
        ? 20
        : equippedBookTemplateId === 'bk_taiping_yao'
        ? 18
        : 0;
    const helmetStartSp =
      equippedHelmetTemplateId === 'hlm_mythic_dragon_crown'
        ? 16
        : equippedHelmetTemplateId === 'hlm_fengchi_crown'
        ? 12
        : 0;
    const horseTreasureStartSp =
      equippedHorseTemplateId === 'hrs_mythic_chitu_sovereign'
        ? 18
        : equippedHorseTemplateId === 'hrs_mythic_celestial_dragon'
        ? 16
        : equippedHorseTemplateId === 'hrs_feidian_yellow'
        ? 12
        : equippedHorseTemplateId === 'hrs_chitu_redhare'
        ? 10
        : 0;
    const armorStartSp = equippedArmorTemplateId === 'arm_mythic_zhuque_robe' ? 18 : 0;
    const ringStartSp =
      equippedRingTemplateId === 'rng_mythic_taiji'
        ? 18
        : equippedRingTemplateId === 'rng_imperial_dragon_ring'
        ? 14
        : 0;
    const flagStartSp =
      equippedFlagTemplateId === 'flg_mythic_sky_banner'
        ? 16
        : equippedFlagTemplateId === 'flg_han_imperial_banner'
        ? 12
        : equippedFlagTemplateId === 'flg_dragon_standard'
        ? 10
        : 0;
    const guojiaRejuv = evaluateGuojiaRegimentRejuvenation(hero, preset.inventory, preset.specialRegiments);
    const startSp = Math.min(
      derived.maxSp,
      50 +
        (hasAuraTeam ? 15 : 0) +
        synStartSp +
        colEval.bonuses.startSp +
        (assignedReg?.bonuses.totals.startSp ?? 0) +
        (assignedFlag?.bonuses.totals.startSp ?? 0) +
        (assignedWarArt?.bonuses.totals.startSp ?? 0) +
        (assignedSeal?.bonuses.totals.startSp ?? 0) +
        legionRes.bonuses.startSp +
        constBonuses.startSp +
        horseBonuses.startSp +
        (mtEval?.totals.startSp ?? 0) +
        weaponStartSp +
        bookStartSp +
        helmetStartSp +
        horseTreasureStartSp +
        armorStartSp +
        ringStartSp +
        flagStartSp +
        readinessStanceDef.startSp +
        Math.round(emblemSummary?.totals.startSp ?? 0) +
        Math.round(talismanTotals?.startSp ?? 0) +
        Math.round(relicTotals?.startSp ?? 0) +
        (preset.activeStratagemOpId === 'COUNTER_INTEL' ? stratagemEval.allyStartSpBonus : 0) +
        (castleBuffs.startSpBonus ?? 0) +
        (edictSet.has('SWIFT_MARCH') ? 25 : 0) +
        (tbBuff?.startSpBonus ?? 0) +
        (preset.activeTrainingSupplyId === 'SUP_WAR_RATIONS' ? 15 : 0) +
        (slot.heroId === 'guojia' && getGongsunMasterRank(hero) >= 2 ? 15 : 0) +
        (slot.heroId === 'suyeonhwa' && getGongsunMasterRank(hero) >= 2 ? 15 : 0) +
        (guojiaRejuv.active ? 12 : 0) +
        transAwakening.startSp +
        (paladinBonuses.startSp ?? 0) +
        destinySoulBonus.startSp +
        (anyDestinySoulActive && activeDestinyTierDef ? activeDestinyTierDef.armyOpeningSp : 0) +
        (natMilMods?.startSp ?? 0) +
        campaignMods.allyStartSpBonus
    );
    const initialStatuses: BattleUnit['statuses'] = [];
    const pushSimStatus = (type: BattleUnit['statuses'][number]['type'], turns: number) => {
      if (!initialStatuses.some((s) => s.type === type)) {
        initialStatuses.push({ type, turns });
      }
    };
    if (equippedArmorTemplateId === 'arm_mythic_xuanwu_mail') {
      pushSimStatus('SHIELD', 2);
      pushSimStatus('DEF_UP', 2);
    } else if (equippedArmorTemplateId === 'arm_mythic_baihu_plate') {
      pushSimStatus('ATK_UP', 2);
      pushSimStatus('DEF_UP', 2);
    } else if (equippedArmorTemplateId === 'arm_mythic_zhuque_robe') {
      pushSimStatus('SHIELD', 2);
    } else if (
      equippedArmorTemplateId === 'arm_myeonggwang_plate' ||
      equippedArmorTemplateId === 'arm_xuanhuang_sacred_plate'
    ) {
      pushSimStatus('DEF_UP', 2);
    }
    if (paladinBonuses.active) {
      if (paladinBonuses.vowId === 'OATH_GUARDIAN') pushSimStatus('SHIELD', 2);
      else if (paladinBonuses.vowId === 'OATH_RETRIBUTION') pushSimStatus('ATK_UP', 2);
      else if (paladinBonuses.vowId === 'OATH_BULWARK') pushSimStatus('DEF_UP', 2);
    }
    if (readinessStanceId === 'IRON_PHALANX') {
      pushSimStatus('DEF_UP', 2);
    }
    if (preset.activeStratagemOpId === 'COUNTER_INTEL') {
      pushSimStatus('SHIELD', 2);
      pushSimStatus('ATK_UP', 2);
    }
    if (campaignMods.allyOpeningShield) pushSimStatus('SHIELD', 2);
    if (campaignMods.allyOpeningAtkUp) pushSimStatus('ATK_UP', 2);
    if (campaignMods.allyOpeningDefUp) pushSimStatus('DEF_UP', 2);
    if (anyDestinySoulActive && activeDestinyTierDef?.armyOpeningBuff) {
      pushSimStatus('ATK_UP', 2);
      pushSimStatus('DEF_UP', 2);
    }

    const regGrantedSkills = getHeroSpecialRegimentSkillIds(assignedReg?.def.id, slot.heroId);
    const flagGrantedSkills = getHeroStrategicFlagSkillIds(assignedFlag?.def.id);
    const treasureGrantedSkills = getUnitAllTreasureSkillIds({
      equippedWeaponTemplateId,
      equippedArmorTemplateId,
      equippedHelmetTemplateId,
      equippedGauntletTemplateId,
      equippedBookTemplateId,
      equippedShipTemplateId,
      equippedHorseTemplateId,
      equippedRingTemplateId,
      equippedFlagTemplateId,
      equippedTemplateIds,
    });
    const baseGrantedSkills = getHeroActiveBaseSkills(hero);
    const trainingGrantedSkills = getHeroActiveTrainingSkillIdsForScope(hero, battleScope);
    const horseGrantedSkills = getHeroHorseGrantedSkillIds(assignedHorse, slot.heroId);
    const mergedEquippedSkills = [
      ...new Set([
        ...baseGrantedSkills,
        ...hero.equippedSkillIds,
        ...trainingGrantedSkills,
        ...(masterEligible && masterSkillId ? [masterSkillId] : []),
        ...regGrantedSkills,
        ...flagGrantedSkills,
        ...treasureGrantedSkills,
        ...horseGrantedSkills,
      ]),
    ];
    const heroSkillLevels = { ...hero.skillLevels };
    if (masterEligible && masterSkillId) heroSkillLevels[masterSkillId] = 1;
    for (const rsid of [
      ...baseGrantedSkills,
      ...trainingGrantedSkills,
      ...regGrantedSkills,
      ...flagGrantedSkills,
      ...treasureGrantedSkills,
      ...horseGrantedSkills,
    ]) {
      if (!heroSkillLevels[rsid]) heroSkillLevels[rsid] = 1;
    }

    return {
      uid: `ally_${slot.heroId}`,
      heroId: slot.heroId,
      name: tpl.name,
      title: tpl.title,
      portraitUrl: resolveHeroPortraitUrl(hero, {
        inventory: preset.inventory,
        specialRegiments: preset.specialRegiments,
        fallbackUrl: tpl.portraitUrl,
      }),
      team: 'ALLY',
      row: slot.row,
      formationId,
      level: hero.level,
      promotionTier: hero.promotionTier ?? 0,
      gongsunMasterRank: masterEligible ? getGongsunMasterRank(hero) : 0,
      gongsunMasterSkillLevel: masterEligible ? getGongsunMasterSkillLevel(hero) : 0,
      sakpungBuffThisTurn: false,
      legendAwakened: false,
      hasLubuCollectionAoe: slot.heroId === 'lubu' && colEval.hasLubuMasterAoe,
      equippedTroopTemplateId,
      equippedWeaponTemplateId,
      equippedArmorTemplateId,
      equippedHelmetTemplateId,
      equippedGauntletTemplateId,
      equippedBookTemplateId,
      equippedShipTemplateId,
      jinhaeChangryongUpgraded: Boolean(preset.jinhaeChangryongUpgraded),
      equippedHorseTemplateId,
      equippedRingTemplateId,
      equippedFlagTemplateId,
      equippedTemplateIds,
      affection: hero.affection ?? 0,
      str: core.str,
      int: core.int,
      ldr: core.ldr,
      troopClass: activeTroopClass,
      element: tpl.element,
      elementLevel: hero.elementLevel ?? 1,
      battleStartHp: Math.max(1, Math.round(adjustedDerived.maxHp * (campaignMods.allyStartHpPct / 100))),
      inBattleHealedTotal: 0,
      traits: [...hero.activeTraits],
      stats: adjustedDerived,
      hp: Math.max(1, Math.round(adjustedDerived.maxHp * (campaignMods.allyStartHpPct / 100))),
      sp: startSp,
      x: spawnPositions.allyCoords[allyIdx]?.x ?? (slot.row === 'FRONT' ? 1 : 0),
      y: spawnPositions.allyCoords[allyIdx]?.y ?? (allyIdx % rows),
      movedDistThisTurn: 0,
      hasMoved: false,
      hasActed: false,
      isGuarding: false,
      cooldowns: {},
      statuses: initialStatuses,
      equippedSkillIds: mergedEquippedSkills,
      equippedNurtureSkillIds: [],
      equippedTrainingSkillIds: [...trainingGrantedSkills],
      signatureSkillId: tpl.signatureSkillId,
      skillLevels: heroSkillLevels,
      specialRegimentId: assignedReg?.def.id,
      specialRegimentLevel: assignedReg?.bonuses.level,
      specialRegimentHeirloomActive: assignedReg?.isHeirloom,
      strategicFlagId: assignedFlag?.def.id,
      strategicFlagLevel: assignedFlag?.bonuses.level,
      strategicFlagHeirloomActive: assignedFlag?.isHeirloom,
      warArtId: assignedWarArt?.def.id,
      warArtLevel: assignedWarArt?.bonuses.level,
      warArtHeirloomActive: assignedWarArt?.isHeirloom,
      commandSealId: assignedSeal?.def.id,
      commandSealLevel: assignedSeal?.bonuses.level,
      commandSealHeirloomActive: assignedSeal?.isHeirloom,
      legionResonanceTier: legionRes.tier,
      readinessStanceId,
      horseId: assignedHorse?.id,
      horseName: assignedHorse?.name,
      horseTier: assignedHorse?.tier,
      horseGrade: assignedHorse?.grade,
      horseLevel: assignedHorse?.level,
      horseHoofLevel: assignedHorse?.hoofLevel,
      horseSkillIds: assignedHorse?.skillIds,
      horseExclusiveHeroId: assignedHorse?.exclusiveHeroId,
      horseShinhaeng: assignedHorse?.shinhaeng,
      horseGwanhaeng: assignedHorse?.gwanhaeng,
      horseUnlockedSkillIds: assignedHorse?.unlockedSkillIds,
      horseCombatSkillIds: horseGrantedSkills,
      castleArmorPiercePct: castleBuffs.armorPiercePct ?? 0,
      debuffMitigation: unitDebuffMitigation,
      transcendentTier: transAwakening.tier,
      ...(paladinBonuses.active
        ? {
            paladinVowId: paladinBonuses.vowId,
            paladinSanctuaryLevel: paladinBonuses.consecrationLevel,
          }
        : {}),
      ...(emblemSummary && emblemSummary.equippedDefs.length > 0
        ? {
            masterEmblemIds: emblemSummary.equippedDefs.map((e) => e.def.id),
            masterEmblemLevels: Object.fromEntries(
              emblemSummary.equippedDefs.map((e) => [e.def.id, e.level])
            ),
          }
        : {}),
      ...(mtEval && mtEval.equippedCount > 0
        ? {
            masterTreasureIds: Object.keys(mtEval.equippedBySlot) as MasterTreasureSlotId[],
            masterTreasureBonuses: {
              defPiercePct: mtEval.totals.defPiercePct,
              dmgTakenReductionPct: mtEval.totals.dmgTakenReductionPct,
              counterDmgPct: mtEval.totals.counterDmgPct,
              lifestealPct: mtEval.totals.lifestealPct,
              specialSkillPct: mtEval.totals.specialSkillPct,
              resonanceTier: mtEval.resonanceTier,
            },
          }
        : {}),
    };
  });

  const fallbackEnemy = Object.values(ENEMY_TEMPLATES)[0];
  let bossOrderCounter = 0;
  const enemies: BattleUnit[] = mission.enemies.map((e, idx) => {
    const tpl = ENEMY_TEMPLATES[e.enemyTemplateId] ?? fallbackEnemy;
    const spawnPos = spawnPositions.enemyCoords[idx] ?? {
      x: e.x,
      y: e.y,
      row: (e.x <= Math.floor(cols / 2) + 2 ? 'FRONT' : 'BACK') as 'FRONT' | 'BACK',
    };
    const baseDerivedRaw = calculateEnemyDerived(tpl.id, e.troopClass, e.level, e.isBoss, mission.difficulty, {
      formationId: enemyFormationId,
      row: spawnPos.row,
    });
    const specialArch = e.specialEnemyArchetypeId
      ? undefined
      : resolveEnemySpecialArchetype(mission, idx, e.isBoss);
    const archId = e.specialEnemyArchetypeId ?? specialArch?.id;
    const baseDerived = applyEnemyArchetypeToStats(baseDerivedRaw, archId);
    const eqSkills = e.equippedSkillIds ?? tpl.equippedSkillIds ?? [];
    const skLv = e.skillGradeLevel ?? (mission.difficulty >= 5 ? 5 : e.isBoss ? 3 : 2);
    const skillLevels: Record<string, number> = {};
    for (const sid of [tpl.signatureSkillId, ...eqSkills]) {
      if (sid) skillLevels[sid] = skLv;
    }
    const enemyTraits = e.isBoss ? [...tpl.innateTraits] : tpl.innateTraits.slice(0, 1);
    if (mission.difficulty >= 5 && !enemyTraits.includes('iron_bulwark')) enemyTraits.push('iron_bulwark');
    if (mission.difficulty >= 7 && e.isBoss && !enemyTraits.includes('one_vs_thousand')) enemyTraits.push('one_vs_thousand');

    const enemyStats = {
      ...baseDerived,
      maxHp: Math.max(1, Math.round(baseDerived.maxHp * campaignMods.enemyHpMult)),
      atk: Math.max(
        1,
        Math.round(
          baseDerived.atk *
            campaignMods.enemyAtkMult *
            (e.isBoss ? campaignMods.bossAtkMult : 1)
        )
      ),
      def: Math.max(1, Math.round(baseDerived.def * campaignMods.enemyDefMult)),
    };
    const enemyStatuses: BattleUnit['statuses'] = [];
    let enemyHp = enemyStats.maxHp;
    let enemySp = Math.max(
      0,
      Math.min(
        enemyStats.maxSp,
        (e.isBoss ? 68 : 55) +
          (mission.difficulty >= 4 ? (mission.difficulty - 3) * 6 : 0) +
          campaignMods.enemyStartSpBonus
      )
    );
    if (campaignMods.enemyOpeningShield || (e.isBoss && campaignMods.bossOpeningShield)) {
      enemyStatuses.push({ type: 'SHIELD', turns: 2 });
    }
    if (campaignMods.enemyOpeningAtkUp) {
      enemyStatuses.push({ type: 'ATK_UP', turns: 2 });
    }
    if (campaignMods.enemyOpeningMoraleDown) {
      enemyStatuses.push({ type: 'MORALE_DOWN', turns: 2 });
    }
    if (anyDestinySoulActive && activeDestinyTierDef?.enemyOpeningDebuff) {
      enemyStats.def = Math.max(1, Math.round(enemyStats.def * 0.88));
      if (!enemyStatuses.some((s) => s.type === 'MORALE_DOWN')) {
        enemyStatuses.push({ type: 'MORALE_DOWN', turns: 2 });
      }
    }
    if (preset.activeStratagemOpId === 'DISCORD_SCHEME') {
      const mult = 1 - stratagemEval.enemyDebuffPct / 100;
      enemyStats.atk = Math.max(1, Math.round(enemyStats.atk * mult));
      enemyStats.def = Math.max(1, Math.round(enemyStats.def * mult));
      if (!enemyStatuses.some((s) => s.type === 'MORALE_DOWN')) {
        enemyStatuses.push({ type: 'MORALE_DOWN', turns: 2 });
      }
    } else if (preset.activeStratagemOpId === 'FIRE_AMBUSH') {
      enemyHp = Math.max(1, enemyStats.maxHp - Math.round(enemyStats.maxHp * (stratagemEval.fireDamagePct / 100)));
      enemyStatuses.push({ type: 'BURN', turns: 2 });
    } else if (preset.activeStratagemOpId === 'SUPPLY_RAID') {
      const mult = 1 - stratagemEval.enemyDebuffPct / 100;
      enemyStats.atk = Math.max(1, Math.round(enemyStats.atk * mult));
      enemySp = Math.max(0, enemySp - 25);
    }

    const bossMechId = e.isBoss ? resolveEnemyBossMechanicId(mission, e, bossOrderCounter++) : undefined;

    return {
      uid: `enemy_${idx}_${tpl.id}`,
      heroId: tpl.id,
      name: e.name,
      title: e.title ?? tpl.title,
      era: e.era ?? tpl.era,
      portraitUrl: e.portraitUrl ?? tpl.portraitUrl,
      team: 'ENEMY',
      row: spawnPos.row,
      formationId: enemyFormationId,
      formationRowApplied: true,
      isBoss: e.isBoss,
      specialEnemyArchetypeId: archId,
      bossSkillMechanicId: bossMechId,
      level: e.level,
      troopClass: e.troopClass,
      element: e.element,
      traits: enemyTraits,
      int: Math.round(tpl.baseStats.int + (e.level - 1) * tpl.growthPerLevel.int),
      stats: enemyStats,
      hp: enemyHp,
      sp: enemySp,
      x: spawnPos.x,
      y: spawnPos.y,
      movedDistThisTurn: 0,
      hasMoved: false,
      hasActed: false,
      isGuarding: false,
      cooldowns: {},
      statuses: enemyStatuses,
      equippedSkillIds: eqSkills,
      signatureSkillId: tpl.signatureSkillId,
      skillLevels,
    };
  });

  let units: BattleUnit[] = [...allies, ...enemies];
  const enragedBossUids = new Set<string>();
  const nanchamUsedUids = new Set<string>();
  const yeolgongTurnUses = new Map<string, number>();
  const gwanlanTurnUsedUids = new Set<string>();
  const josaengTurnUsedUids = new Set<string>();

  const bossSupremeActive = isBossSupremeSkillActive(mission);

  const applyStatus = (
    u: BattleUnit,
    type: BattleUnit['statuses'][number]['type'],
    turns: number,
    attacker?: BattleUnit,
    baseChance = 1
  ): boolean => {
    // 적 보스 전용 [이화]: 특수/고난이도(악몽+)·시나리오 보스전에서 의심·혼란·함락·패주 피격 시 70% 확률로 2칸 내 부하에게 전가
    if (
      bossSupremeActive &&
      u.team === 'ENEMY' &&
      u.isBoss &&
      u.hp > 0 &&
      (type === 'CONFUSION' || type === 'MORALE_DOWN' || type === 'STUN' || type === 'ROUT') &&
      rng() < 0.7
    ) {
      const subordinate = units.find(
        (sub) =>
          sub.team === 'ENEMY' &&
          !sub.isBoss &&
          sub.uid !== u.uid &&
          sub.hp > 0 &&
          manhattanDist(u.x, u.y, sub.x, sub.y) <= 2
      );
      if (subordinate) {
        return evaluateAndApplyUnitStatus({
          unit: subordinate,
          statusType: type,
          turns,
          attacker,
          allUnits: units,
          baseChance,
          rng,
        }).applied;
      }
    }
    return evaluateAndApplyUnitStatus({
      unit: u,
      statusType: type,
      turns,
      attacker,
      allUnits: units,
      baseChance,
      rng,
    }).applied;
  };

  // 현무철옹위 학소 전승 개전 수호: 자신 및 반경 3칸 후방지원 아군에게 2턴 SHIELD + DEF_UP
  for (const guardian of units) {
    if (
      guardian.team === 'ALLY' &&
      guardian.specialRegimentId === 'hyeonmu_cheolong' &&
      guardian.specialRegimentHeirloomActive
    ) {
      applyStatus(guardian, 'SHIELD', 2);
      applyStatus(guardian, 'DEF_UP', 2);
      for (const ally of units) {
        if (
          ally.team === 'ALLY' &&
          ally.uid !== guardian.uid &&
          isRearSupportAllyUnit(ally) &&
          manhattanDist(guardian.x, guardian.y, ally.x, ally.y) <= 3
        ) {
          applyStatus(ally, 'SHIELD', 2);
          applyStatus(ally, 'DEF_UP', 2);
        }
      }
    }
  }

  const triggerYellowTurbanPulse = (caster: BattleUnit, extraWoundedRef = 0) => {
    const pulse = computeYellowTurbanWoundedReturnPulse(caster, units, extraWoundedRef);
    if (!pulse.active) return;
    for (const rec of pulse.recipients) {
      const targetAlly = units.find((u) => u.uid === rec.uid && u.hp > 0);
      if (!targetAlly) continue;
      if (rec.healAmount > 0) {
        targetAlly.hp = Math.min(targetAlly.stats.maxHp, targetAlly.hp + rec.healAmount);
      }
      if (pulse.grantsShield && rec.shieldFallback) {
        applyStatus(targetAlly, 'SHIELD', 2);
      }
      if (pulse.grantsDefUp) {
        applyStatus(targetAlly, 'DEF_UP', 1);
      }
      if (pulse.grantsAtkUp) {
        applyStatus(targetAlly, 'ATK_UP', 2);
      }
      if (pulse.spGain > 0) {
        targetAlly.sp = Math.min(targetAlly.stats.maxSp, targetAlly.sp + pulse.spGain);
      }
    }
  };

  const applyGuixinPostHit = (attacker: BattleUnit, target: BattleUnit, prevHp: number) => {
    if (!isGuixinRegimentUnit(attacker)) return;
    const lv = Math.max(1, attacker.specialRegimentLevel ?? 1);
    const isMax = lv >= 10;
    const hadCollapseTrigger =
      (prevHp > 0 && target.hp === 0) ||
      target.statuses.some((s) => s.type === 'ROUT' || s.type === 'CONFUSION');
    if (target.hp > 0 && target.statuses.some((s) => s.type === 'MORALE_DOWN')) {
      applyStatus(target, 'ROUT', 2, attacker);
    }
    if (hadCollapseTrigger) {
      const spSteal = isMax ? 18 : 12;
      for (const foe of units) {
        if (foe.team !== attacker.team && foe.hp > 0 && manhattanDist(foe.x, foe.y, target.x, target.y) <= 1) {
          foe.sp = Math.max(0, foe.sp - spSteal);
        }
      }
      const allySp = isMax ? 10 : 6;
      for (const ally of units) {
        if (ally.team === attacker.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, attacker.x, attacker.y) <= 2) {
          ally.sp = Math.min(ally.stats.maxSp, ally.sp + allySp);
          ally.hp = Math.min(ally.stats.maxHp, ally.hp + Math.max(5, Math.round(ally.stats.maxHp * 0.06)));
        }
      }
    }
  };

  const applyCheonsimPostHit = (attacker: BattleUnit, target: BattleUnit, totalDmg: number) => {
    if (!isCheonsimRegimentUnit(attacker)) return;
    if (totalDmg > 0) {
      const healAmt = Math.max(6, Math.round(totalDmg * getCheonsimHealConvertRatio(attacker)));
      const injured = units
        .filter(
          (u) =>
            u.team === attacker.team &&
            u.hp > 0 &&
            u.hp < u.stats.maxHp &&
            manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 3
        )
        .sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp)[0];
      if (injured) {
        injured.hp = Math.min(injured.stats.maxHp, injured.hp + healAmt);
      }
    }
    if (attacker.specialRegimentHeirloomActive) {
      if (target.hp > 0) {
        target.statuses = target.statuses.filter((s) => s.type !== 'SHIELD' && s.type !== 'ATK_UP');
      }
      const pulseDmg = Math.max(8, Math.round(attacker.stats.mag * 0.25));
      for (const foe of units) {
        if (foe.team !== attacker.team && foe.uid !== target.uid && foe.hp > 0 && manhattanDist(foe.x, foe.y, target.x, target.y) <= 1) {
          foe.hp = Math.max(0, foe.hp - pulseDmg);
        }
      }
    }
  };

  const applyDamageWithCover = (
    targetRef: BattleUnit,
    rawDamage: number,
    isMelee: boolean,
    attackerRef?: BattleUnit
  ) => {
    let actualHit = rawDamage;
    if (targetRef.team === 'ALLY') {
      const hyeonmuRear = getHyeonmuRearGuardForUnit(targetRef, units);
      if (hyeonmuRear) {
        const absorbed = Math.max(4, Math.round(rawDamage * (hyeonmuRear.absorbPct / 100)));
        const net = Math.max(4, rawDamage - absorbed);
        const guardianTaken = Math.max(
          3,
          Math.round(absorbed * (1 - hyeonmuRear.guardianTakenMitigationRatio))
        );
        actualHit = net;
        targetRef.hp = Math.max(0, targetRef.hp - net);
        hyeonmuRear.guardian.hp = Math.max(0, hyeonmuRear.guardian.hp - guardianTaken);
        if (hyeonmuRear.guardian.hp > 0) {
          hyeonmuRear.guardian.sp = Math.min(
            hyeonmuRear.guardian.stats.maxSp,
            hyeonmuRear.guardian.sp + hyeonmuRear.spGrantEach
          );
          if (hyeonmuRear.isHeirloom && targetRef.hp > 0) {
            targetRef.sp = Math.min(
              targetRef.stats.maxSp,
              targetRef.sp + hyeonmuRear.spGrantEach
            );
          }
          if (attackerRef && attackerRef.hp > 0) {
            const reflectDmg = Math.max(
              8,
              Math.round(hyeonmuRear.guardian.stats.def * hyeonmuRear.reflectDefRatio)
            );
            attackerRef.hp = Math.max(0, attackerRef.hp - reflectDmg);
            if (hyeonmuRear.isHeirloom && attackerRef.hp > 0) {
              applyStatus(attackerRef, 'SLOW', 1, hyeonmuRear.guardian);
            }
          }
        }
        if (targetRef.hp > 0) {
          triggerYellowTurbanPulse(targetRef, actualHit);
        }
        return;
      }

      const baegibyeong = units.find(
        (u) =>
          u.team === 'ALLY' &&
          u.uid !== targetRef.uid &&
          u.hp > 0 &&
          u.specialRegimentId === 'baegibyeong' &&
          u.specialRegimentHeirloomActive &&
          manhattanDist(u.x, u.y, targetRef.x, targetRef.y) <= 1
      );
      const spear = isMelee ? getCoveringSpearman(targetRef, units) : null;
      const guard = baegibyeong ?? spear;
      if (guard) {
        const absorbPct = baegibyeong ? 0.38 : spear!.troopClass === 'halberdier' ? 0.32 : 0.25;
        const absorbed = Math.max(4, Math.round(rawDamage * absorbPct));
        const net = Math.max(4, rawDamage - absorbed);
        actualHit = net;
        targetRef.hp = Math.max(0, targetRef.hp - net);
        guard.hp = Math.max(0, guard.hp - absorbed);
        if (targetRef.hp > 0) {
          triggerYellowTurbanPulse(targetRef, actualHit);
        }
        return;
      }
    }
    targetRef.hp = Math.max(0, targetRef.hp - rawDamage);
    if (
      targetRef.hp > 0 &&
      (targetRef.specialRegimentId === 'hyeonmu_cheolong' || unitHasSkill(targetRef, 'reg_cheolong_boho'))
    ) {
      const isHao =
        targetRef.specialRegimentId === 'hyeonmu_cheolong' &&
        Boolean(targetRef.specialRegimentHeirloomActive);
      const isLv10 = (targetRef.specialRegimentLevel ?? 1) >= 10;
      const ratio = isHao ? (isLv10 ? 0.75 : 0.55) : 0.35;
      targetRef.sp = Math.min(targetRef.stats.maxSp, targetRef.sp + (isHao ? (isLv10 ? 8 : 6) : 5));
      if (attackerRef && attackerRef.hp > 0) {
        const rDmg = Math.max(8, Math.round(targetRef.stats.def * ratio));
        attackerRef.hp = Math.max(0, attackerRef.hp - rDmg);
        if (isHao && attackerRef.hp > 0) applyStatus(attackerRef, 'SLOW', 1, targetRef);
      }
    }
    if (targetRef.hp > 0 && targetRef.team === 'ALLY') {
      triggerYellowTurbanPulse(targetRef, actualHit);
    }
    // 신화 전선 진해창룡 [조생]: 물 위에서 피격 시 부상병 100~300 회복 (매 턴 1회)
    if (
      targetRef.hp > 0 &&
      tiles[targetRef.y]?.[targetRef.x] === 'RIVER' &&
      unitHasTreasure(targetRef, 'shp_jinhae_changryong') &&
      !josaengTurnUsedUids.has(targetRef.uid)
    ) {
      josaengTurnUsedUids.add(targetRef.uid);
      const josaengHeal = 100 + Math.floor(rng() * 201);
      targetRef.hp = Math.min(targetRef.stats.maxHp, targetRef.hp + josaengHeal);
    }
  };

  const runSkill = (caster: BattleUnit, skill: SkillDef, tx: number, ty: number) => {
    const skillLv = caster.skillLevels[skill.id] ?? 1;
    caster.sp = skill.consumesAllSp ? 0 : Math.max(0, caster.sp - getSkillEffectiveSpCost(skill, skillLv));
    caster.cooldowns = { ...caster.cooldowns, [skill.id]: skill.cooldown };
    caster.hasActed = true;
    caster.hasMoved = true;

    const effectiveSkillAoe = getEffectiveSkillAoeRadius(caster, skill);
    const affected = units.filter((u) => u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= effectiveSkillAoe);

    if (skill.type === 'HEAL') {
      const scaleMult = getSkillPowerMultiplier(skillLv, skill);
      const weaponHealMult = getWeaponHealBonusMult(caster);
      const castleHealMult = caster.team === 'ALLY' ? 1 + (castleBuffs.healBonusPct ?? 0) / 100 : 1;
      const weatherHealMult = getWeatherHealMultiplier(currentWeather);
      const healAllies = affected.filter((u) => u.team === caster.team);
      for (const ally of healAllies) {
        const rawBase = Math.round(
          (caster.stats.mag * skill.powerRatio * scaleMult * 0.9 + 45) *
            weaponHealMult *
            castleHealMult *
            weatherHealMult
        );
        const healCalc = computeBattleHealAmount({
          caster: {
            id: caster.heroId,
            element: caster.element,
            elementLevel: caster.elementLevel ?? 1,
            affection: caster.affection ?? 10,
            activeTraits: caster.traits,
          },
          skill,
          skillLevel: 1, // scaleMult already included in rawBase to avoid double-scaling
          baseHeal: rawBase,
          targetCurrentHp: ally.hp,
          targetMaxHp: ally.stats.maxHp,
          targetBattleStartHp: ally.battleStartHp ?? ally.stats.maxHp,
        });
        if (healCalc.finalHeal > 0) {
          ally.hp = Math.min(ally.stats.maxHp, ally.hp + healCalc.finalHeal);
          ally.inBattleHealedTotal = (ally.inBattleHealedTotal ?? 0) + healCalc.finalHeal;
        }
      }
      applySkillHealExtraEffects({
        caster,
        skill,
        affectedAllies: healAllies,
        callbacks: {
          applyStatus: (target, st, turns, src) => applyStatus(target, st, turns, src),
          rng,
        },
      });
      if (isCheonsimRegimentUnit(caster)) {
        const cLv = Math.max(1, caster.specialRegimentLevel ?? 1);
        const healPct = (8 + (cLv - 1)) / 100;
        for (const ally of units) {
          if (ally.team === caster.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, caster.x, caster.y) <= 2) {
            const negIdx = ally.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
            if (negIdx >= 0) {
              const hadHardCcBefore = ally.statuses.some((s) => isHardCcStatus(s.type));
              ally.statuses = ally.statuses.filter((_, i) => i !== negIdx);
              syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
            }
            applyStatus(ally, 'SHIELD', 2);
            const rawSancHeal = Math.max(8, Math.round(ally.stats.maxHp * healPct));
            const maxAllowedHp = Math.min(ally.stats.maxHp, ally.battleStartHp ?? ally.stats.maxHp);
            const actualSancHeal = Math.max(0, Math.min(maxAllowedHp, ally.hp + rawSancHeal) - ally.hp);
            if (actualSancHeal > 0) {
              ally.hp += actualSancHeal;
              ally.inBattleHealedTotal = (ally.inBattleHealedTotal ?? 0) + actualSancHeal;
            }
          }
        }
      }
      return;
    }

    if (skill.type === 'SUPPORT') {
      const isNegativeSupport = Boolean(skill.statusEffect && NEGATIVE_STATUS_TYPES.includes(skill.statusEffect));
      const { allyBonusSp, casterBonusSp, flatAllySp } = computeSupportSkillSpBonuses(skill, skillLv);
      const extraCallbacks = {
        applyStatus: (target: BattleUnit, st: BattleUnit['statuses'][number]['type'], turns: number, src?: BattleUnit) =>
          applyStatus(target, st, turns, src),
        rng,
      };

      if (isNegativeSupport && skill.statusEffect) {
        const negDur = skill.statusDuration ?? 2;
        for (const enemyUnit of units) {
          if (
            enemyUnit.team !== caster.team &&
            enemyUnit.hp > 0 &&
            manhattanDist(enemyUnit.x, enemyUnit.y, tx, ty) <= Math.max(1, effectiveSkillAoe)
          ) {
            applyStatus(enemyUnit, skill.statusEffect, negDur, caster);
            if (skill.id === 'reg_cheongi_heosil') {
              enemyUnit.statuses = enemyUnit.statuses.filter((s) => s.type !== 'DEF_UP');
              applyStatus(enemyUnit, 'SLOW', 2, caster);
            }
          }
        }
      } else {
        for (const ally of affected.filter((u) => u.team === caster.team)) {
          applySkillSupportAllyExtraEffects({
            caster,
            skill,
            ally,
            allyBonusSp,
            flatAllySp,
            callbacks: extraCallbacks,
          });
          if (skill.id === 'reg_suho_bangpae') {
            applyStatus(ally, 'SHIELD', 2);
          }
          if (skill.id === 'reg_taepyeong_bujeok') {
            applyStatus(ally, 'SHIELD', 2);
            ally.sp = Math.min(ally.stats.maxSp, ally.sp + 10);
          }
        }
      }
      applySkillSupportPostCastExtraEffects({
        caster,
        skill,
        casterBonusSp,
        allUnits: units,
        callbacks: extraCallbacks,
      });
      if (skill.id === 'reg_taepyeong_bujeok' && caster.team === 'ALLY' && caster.hp > 0) {
        triggerYellowTurbanPulse(caster, Math.round(caster.stats.maxHp * 0.18));
      }
      if (skill.id === 'reg_suho_bangpae') {
        caster.isGuarding = true;
      }
      if (skill.id === 'reg_eumseong_gucho') {
        const guchoRadius =
          caster.specialRegimentId === 'hyeonmu_cheolong' && caster.specialRegimentHeirloomActive ? 3 : 2;
        const grantShield =
          (caster.specialRegimentId === 'hyeonmu_cheolong' &&
            (Boolean(caster.specialRegimentHeirloomActive) || (caster.specialRegimentLevel ?? 1) >= 10)) ||
          skillLv >= 10;
        for (const ally of units) {
          if (ally.team === caster.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, caster.x, caster.y) <= guchoRadius) {
            applyStatus(ally, 'DEF_UP', 2);
            applyStatus(ally, 'ATK_UP', 2);
            const pct = isRearSupportAllyUnit(ally) ? 0.22 : 0.15;
            ally.hp = Math.min(ally.stats.maxHp, ally.hp + Math.max(12, Math.round(ally.stats.maxHp * pct)));
            if (grantShield) applyStatus(ally, 'SHIELD', 2);
          }
        }
      }
      if (isCheonsimRegimentUnit(caster)) {
        const cLv = Math.max(1, caster.specialRegimentLevel ?? 1);
        const healPct = (8 + (cLv - 1)) / 100;
        for (const ally of units) {
          if (ally.team === caster.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, caster.x, caster.y) <= 2) {
            const negIdx = ally.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
            if (negIdx >= 0) {
              const hadHardCcBefore = ally.statuses.some((s) => isHardCcStatus(s.type));
              ally.statuses = ally.statuses.filter((_, i) => i !== negIdx);
              syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
            }
            applyStatus(ally, 'SHIELD', 2);
            ally.hp = Math.min(ally.stats.maxHp, ally.hp + Math.max(8, Math.round(ally.stats.maxHp * healPct)));
          }
        }
      }
      return;
    }

    const castForm: FormationId = caster.team === 'ALLY' ? formationId : enemyFormationId;
    const casterTerrain = tiles[caster.y]?.[caster.x] ?? 'PLAIN';
    const targets = affected.filter((u) => u.team !== caster.team);

    if (
      (skill.id === 'wpn_yeonju' ||
        skill.id === 'wpn_zhuge_burst' ||
        skill.id === 'wpn_seondeung_mythic_volley') &&
      targets.length > 0
    ) {
      const targetEnemy = targets[0];
      const arrowCount =
        skill.id === 'wpn_zhuge_burst'
          ? 3
          : getYeonjuArrowCount(caster.str ?? 18, { unit: caster });
      let volleyTotal = 0;
      for (let shot = 0; shot < arrowCount; shot++) {
        if (targetEnemy.hp <= 0) break;
        const preview = previewAttackDamage({
          attacker: caster,
          defender: targetEnemy,
          allUnits: units,
          bonds,
          weather: currentWeather,
          targetTerrain: tiles[targetEnemy.y]?.[targetEnemy.x] ?? 'PLAIN',
          attackerTerrain: casterTerrain,
          skill,
          formationId: castForm,
          attackerFormationId: castForm,
          defenderFormationId: enemyFormationId,
          formationLevel: preset.formationLevel,
          formationLevels,
        });
        let dmg =
          caster.team === 'ALLY' && castleBuffs.skillDmgPct > 0
            ? Math.round(preview.estimatedDamage * (1 + castleBuffs.skillDmgPct / 100))
            : preview.estimatedDamage;
        if (preview.estimatedCritRate > 0 && rng() * 100 < preview.estimatedCritRate) {
          dmg = Math.round(dmg * getBingzhouCritMultiplier(caster, castForm, targetEnemy));
        }
        const shotDmg = Math.max(8, dmg);
        volleyTotal += shotDmg;
        targetEnemy.hp = Math.max(0, targetEnemy.hp - shotDmg);
      }
      if (caster.team === 'ALLY' && caster.hp > 0 && volleyTotal > 0 && unitHasTreasure(caster, 'gnt_qinglong_bracer')) {
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.max(5, Math.round(volleyTotal * 0.05)));
      }
      if (targetEnemy.hp > 0 && skill.statusEffect) {
        applyStatus(targetEnemy, skill.statusEffect, skill.statusDuration ?? 2);
      }
      return;
    }

    const offCallbacks = {
      applyStatus: (target: BattleUnit, st: BattleUnit['statuses'][number]['type'], turns: number, src?: BattleUnit) =>
        applyStatus(target, st, turns, src),
      rng,
    };

    let hadCrit = false;
    let kills = 0;
    let totalSkillDmg = 0;
    let wudangDrainedThisCast = false;
    let cheongiLv10SpGranted = false;
    for (const enemy of targets) {
      const defForm: FormationId = enemy.team === 'ALLY' ? formationId : enemyFormationId;
      const preview = previewAttackDamage({
        attacker: caster,
        defender: enemy,
        allUnits: units,
        bonds,
        weather: currentWeather,
        targetTerrain: tiles[enemy.y]?.[enemy.x] ?? 'PLAIN',
        attackerTerrain: casterTerrain,
        skill,
        formationId: castForm,
        attackerFormationId: castForm,
        defenderFormationId: defForm,
        formationLevel: castForm === formationId ? preset.formationLevel : enemyFormationLv,
        formationLevels,
      });
      const aoeMult = getAoeDamageBalanceMultiplier(skill, enemy.x, enemy.y, tx, ty);
      let dmg = Math.max(
        8,
        Math.round(
          (caster.team === 'ALLY' && castleBuffs.skillDmgPct > 0
            ? preview.estimatedDamage * (1 + castleBuffs.skillDmgPct / 100)
            : preview.estimatedDamage) * aoeMult
        )
      );
      if (preview.estimatedCritRate > 0 && rng() * 100 < preview.estimatedCritRate) {
        hadCrit = true;
        dmg = Math.round(dmg * getBingzhouCritMultiplier(caster, caster.team === 'ALLY' ? castForm : undefined, enemy));
      }
      totalSkillDmg += dmg;
      const prevHp = enemy.hp;
      enemy.hp = Math.max(0, enemy.hp - dmg);
      if (caster.team === 'ALLY' && isSimgongCampUnit(caster) && enemy.hp > 0) {
        const nearbyAlliesCount = units.filter(
          (u) =>
            u.team === caster.team &&
            u.uid !== caster.uid &&
            u.hp > 0 &&
            manhattanDist(u.x, u.y, caster.x, caster.y) <= 2
        ).length;
        const sgSkillRes = resolveSimgongConsecutiveStrikes({
          attacker: caster,
          defender: enemy,
          baseHitDamage: dmg,
          critRate: preview.estimatedCritRate,
          critDmgPct: caster.stats.critDmgPct,
          nearbyAlliesCount,
          rng,
          isSkill: true,
        });
        if (sgSkillRes.totalDamage > 0) {
          enemy.hp = Math.max(0, enemy.hp - sgSkillRes.totalDamage);
          totalSkillDmg += sgSkillRes.totalDamage;
          if (sgSkillRes.critCount > 0) hadCrit = true;
        }
        if (sgSkillRes.totalHeal > 0 && caster.hp > 0) {
          caster.hp = Math.min(caster.stats.maxHp, caster.hp + sgSkillRes.totalHeal);
        }
        if (sgSkillRes.totalTianyuSpGain > 0) {
          caster.sp = Math.min(caster.stats.maxSp, caster.sp + sgSkillRes.totalTianyuSpGain);
        }
        if (sgSkillRes.totalStolenSp > 0) {
          enemy.sp = Math.max(0, enemy.sp - sgSkillRes.totalStolenSp);
          const nearbyGrantEach = sgSkillRes.hits.reduce((sum, h) => sum + h.nearbyAllySpEach, 0);
          if (nearbyGrantEach > 0) {
            for (const ally of units) {
              if (
                ally.team === caster.team &&
                ally.uid !== caster.uid &&
                ally.hp > 0 &&
                manhattanDist(caster.x, caster.y, ally.x, ally.y) <= 2
              ) {
                ally.sp = Math.min(ally.stats.maxSp, ally.sp + nearbyGrantEach);
              }
            }
          }
        }
      }
      if (prevHp > 0 && enemy.hp === 0) kills++;
      applySkillOffenseTargetExtraEffects({
        caster,
        skill,
        enemy,
        tiles,
        callbacks: offCallbacks,
      });
      if (enemy.hp > 0 && skill.id === 'reg_cheonsim_cataclysm') {
        enemy.statuses = enemy.statuses.filter((s) => !POSITIVE_STATUS_TYPES.includes(s.type));
      }
      if (enemy.hp > 0 && skill.id === 'reg_jangpan_hohyo') {
        const confChance =
          caster.specialRegimentId === 'yeonin_hohyo' && caster.specialRegimentHeirloomActive
            ? (caster.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL
              ? 1.0
              : 0.85
            : 0.5;
        if (rng() < confChance) applyStatus(enemy, 'CONFUSION', 1, caster);
      }
      if (skill.id === 'reg_pocheon_gwanggak') {
        enemy.sp = Math.max(0, enemy.sp - 20);
      }
      if (enemy.hp > 0 && skill.id === 'reg_banseok_eungho') {
        applyStatus(enemy, 'SLOW', 2, caster);
      }
      if (enemy.hp > 0 && skill.id === 'reg_geumseong_tangji') {
        const stunChance =
          caster.specialRegimentId === 'hyeonmu_cheolong' && caster.specialRegimentHeirloomActive ? 0.75 : 0.45;
        if (rng() < stunChance) applyStatus(enemy, 'STUN', 1, caster);
      }
      if (enemy.hp > 0 && skill.id === 'reg_cheonroe_nakroe') {
        applyStatus(enemy, 'SLOW', 1);
      }
      if (enemy.hp > 0 && skill.id === 'reg_guixin_seal') {
        enemy.sp = Math.max(0, enemy.sp - 15);
      }
      if (enemy.hp > 0 && skill.id === 'reg_cheongi_pajin') {
        const spDrain = caster.specialRegimentId === 'wei_cheongi_corps' && caster.specialRegimentHeirloomActive ? 18 : 12;
        enemy.sp = Math.max(0, enemy.sp - spDrain);
        if (
          caster.specialRegimentId === 'wei_cheongi_corps' &&
          caster.specialRegimentHeirloomActive &&
          (caster.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL &&
          enemy.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type))
        ) {
          caster.sp = Math.min(caster.stats.maxSp, caster.sp + 8);
        }
      }
      if (enemy.hp > 0 && skill.id === GUOJIA_MASTER_SKILL_META.id) {
        const gRank = caster.heroId === 'guojia' ? getGongsunMasterRank(caster) : 0;
        enemy.statuses = enemy.statuses.filter((s) =>
          gRank >= 5 ? s.type !== 'DEF_UP' && s.type !== 'SHIELD' : s.type !== 'DEF_UP'
        );
        applyStatus(enemy, 'MORALE_DOWN', 2, caster);
        applyStatus(enemy, 'SLOW', 2, caster);
        const confChance = enemy.isBoss ? (gRank >= 8 ? 0.14 : 0.1) : gRank >= 8 ? 0.36 : 0.28;
        applyStatus(enemy, 'CONFUSION', 1, caster, confChance);
      }
      if (enemy.hp > 0 && skill.id === SUYEONHWA_MASTER_SKILL_META.id) {
        const syRank = caster.heroId === 'suyeonhwa' ? getGongsunMasterRank(caster) : 0;
        if (syRank >= 1) {
          enemy.statuses = enemy.statuses.filter((s) =>
            syRank >= 5 ? s.type !== 'ATK_UP' && s.type !== 'SHIELD' : s.type !== 'ATK_UP'
          );
        }
        applyStatus(enemy, 'BURN', 2, caster);
        applyStatus(enemy, 'MORALE_DOWN', 2, caster);
      }
      if (
        caster.team === 'ALLY' &&
        caster.specialRegimentId === 'wei_cheongi_corps' &&
        caster.specialRegimentHeirloomActive &&
        (caster.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL &&
        skill.type === 'STRATAGEM' &&
        enemy.hp > 0 &&
        enemy.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type))
      ) {
        applyStatus(enemy, 'MORALE_DOWN', 1, caster);
        if (!cheongiLv10SpGranted) {
          cheongiLv10SpGranted = true;
          caster.sp = Math.min(caster.stats.maxSp, caster.sp + 6);
        }
      }
      if (
        caster.team === 'ALLY' &&
        caster.specialRegimentId === 'wu_cheongyeon_corps' &&
        caster.specialRegimentHeirloomActive &&
        (caster.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL &&
        enemy.hp > 0 &&
        enemy.statuses.some((s) => s.type === 'BURN' || s.type === 'MORALE_DOWN')
      ) {
        applyStatus(enemy, 'BURN', 1, caster);
        if (!cheongiLv10SpGranted) {
          cheongiLv10SpGranted = true;
          caster.sp = Math.min(caster.stats.maxSp, caster.sp + 6);
        }
      }
      if (caster.team === 'ALLY' && isGuixinRegimentUnit(caster)) {
        applyGuixinPostHit(caster, enemy, prevHp);
      }
      if (caster.team === 'ALLY' && isCheonsimRegimentUnit(caster)) {
        applyCheonsimPostHit(caster, enemy, dmg);
      }
      if (caster.team === 'ALLY' && caster.specialRegimentId === 'wudang_flying' && caster.specialRegimentHeirloomActive) {
        if (enemy.hp > 0) {
          applyStatus(enemy, 'SLOW', 2);
          applyStatus(enemy, 'MORALE_DOWN', 2);
        }
        const spSteal = (caster.specialRegimentLevel ?? 1) >= 10 ? 25 : 18;
        const drain = Math.min(enemy.sp, spSteal);
        enemy.sp = Math.max(0, enemy.sp - drain);
        if (!wudangDrainedThisCast) {
          wudangDrainedThisCast = true;
          caster.sp = Math.min(caster.stats.maxSp, caster.sp + spSteal);
        }
      }
    }

    if (skill.id === 'reg_cheonsim_cataclysm' && caster.hp > 0) {
      for (const ally of affected.filter((u) => u.team === caster.team)) {
        const negIdx = ally.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
        if (negIdx >= 0) {
          const hadHardCcBefore = ally.statuses.some((s) => isHardCcStatus(s.type));
          ally.statuses = ally.statuses.filter((_, i) => i !== negIdx);
          syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
        }
        applyStatus(ally, 'ATK_UP', 2);
        applyStatus(ally, 'SHIELD', 2);
        ally.hp = Math.min(ally.stats.maxHp, ally.hp + Math.max(14, Math.round(ally.stats.maxHp * 0.14)));
      }
    }
    if (skill.id === 'reg_simgong_harmony' && caster.hp > 0) {
      for (const ally of units) {
        if (ally.team === caster.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, caster.x, caster.y) <= 2) {
          ally.hp = Math.min(ally.stats.maxHp, ally.hp + Math.max(10, Math.round(ally.stats.maxHp * 0.1)));
          ally.sp = Math.min(ally.stats.maxSp, ally.sp + 8);
        }
      }
    }

    if (caster.team === 'ALLY' && targets.length > 0) {
      const cheonroeDmg = getWangYuanjiCheonroeAoeDamage(caster);
      if (cheonroeDmg > 0) {
        const anchor = targets.find((e) => manhattanDist(e.x, e.y, tx, ty) <= 1) ?? targets[0];
        const sx = manhattanDist(anchor.x, anchor.y, tx, ty) <= 1 ? tx : anchor.x;
        const sy = manhattanDist(anchor.x, anchor.y, tx, ty) <= 1 ? ty : anchor.y;
        for (const lt of units) {
          if (lt.team === 'ENEMY' && lt.hp > 0 && manhattanDist(lt.x, lt.y, sx, sy) <= 1) {
            const pHp = lt.hp;
            lt.hp = Math.max(0, lt.hp - cheonroeDmg);
            if (pHp > 0 && lt.hp === 0) kills++;
          }
        }
      }
    }

    if (kills > 0 && caster.team === 'ALLY' && caster.hp > 0) {
      if (unitHasWeapon(caster, 'wpn_mythic_xuanyuan')) {
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.max(15, Math.round(caster.stats.maxHp * 0.12)));
        caster.sp = Math.min(caster.stats.maxSp, caster.sp + 15);
      } else if (unitHasWeapon(caster, 'wpn_mythic_pancheon_blade')) {
        caster.sp = Math.min(caster.stats.maxSp, caster.sp + 15);
      } else if (unitHasWeapon(caster, 'wpn_gongsun_baekma_spear')) {
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.max(12, Math.round(caster.stats.maxHp * 0.1)));
        caster.sp = Math.min(caster.stats.maxSp, caster.sp + 12);
      } else if (unitHasWeapon(caster, 'wpn_suyeonhwa_biryeon_spear')) {
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.max(12, Math.round(caster.stats.maxHp * 0.1)));
        caster.sp = Math.min(caster.stats.maxSp, caster.sp + 12);
      } else if (unitHasWeapon(caster, 'wpn_qinglong_guandao')) {
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.max(12, Math.round(caster.stats.maxHp * 0.1)));
        caster.sp = Math.min(caster.stats.maxSp, caster.sp + 10);
      }
    }
    if (caster.team === 'ALLY' && caster.hp > 0 && totalSkillDmg > 0) {
      if (unitHasTreasure(caster, 'gnt_mythic_qilin_gauntlet')) {
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.max(8, Math.round(totalSkillDmg * 0.06)));
      } else if (unitHasTreasure(caster, 'gnt_qinglong_bracer')) {
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.max(5, Math.round(totalSkillDmg * 0.05)));
      }
      if (rpgTotals.lifeStealPct > 0) {
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.max(4, Math.round(totalSkillDmg * (rpgTotals.lifeStealPct / 100))));
      }
    }

    applySkillOffensePostCastExtraEffects({
      caster,
      skill,
      tx,
      ty,
      affectedAllies: affected.filter((u) => u.team === caster.team),
      allUnits: units,
      hadCrit,
      kills,
      callbacks: offCallbacks,
    });
    if (skill.id === 'reg_jangpan_hohyo' && caster.hp > 0) {
      applyStatus(caster, 'DEF_UP', 2);
    }
    if (skill.id === 'reg_banseok_eungho' && caster.hp > 0) {
      caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.max(8, Math.round(caster.stats.maxHp * 0.14)));
    }
    if (
      skill.type === 'PHYSICAL' &&
      caster.team === 'ALLY' &&
      caster.hp > 0 &&
      unitHasWeapon(caster, 'wpn_dragon_spear') &&
      !nanchamUsedUids.has(caster.uid)
    ) {
      const adjEnemies = units.filter((u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(u.x, u.y, caster.x, caster.y) <= 1);
      if (adjEnemies.length > 0) {
        nanchamUsedUids.add(caster.uid);
        const nDmg = Math.max(10, Math.round(caster.stats.atk * 0.15));
        for (const adj of adjEnemies) {
          adj.hp = Math.max(0, adj.hp - nDmg);
        }
      }
    }
    // 합동기·연계 공격·지원 사격·원사 반응 사격 시스템 전면 제거됨
    if (
      caster.team === 'ALLY' &&
      caster.hp > 0 &&
      (skill.id === ZHANGLIANG_MASTER_SKILL_META.id ||
        skill.id === 'sig_zhangliang_taiping_edict' ||
        skill.id === 'reg_changcheon_pokryeol')
    ) {
      const rank = caster.heroId === 'zhangliang' ? getGongsunMasterRank(caster) : 0;
      if (skill.id === ZHANGLIANG_MASTER_SKILL_META.id && rank >= 3) {
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + Math.round(caster.stats.maxHp * 0.12));
        applyStatus(caster, 'SHIELD', 2);
      }
      triggerYellowTurbanPulse(caster, Math.round(caster.stats.maxHp * 0.22));
      if (skill.id === ZHANGLIANG_MASTER_SKILL_META.id && rank >= 8) {
        for (const ua of units) {
          if (ua.team === 'ALLY' && ua.hp > 0) {
            ua.hp = Math.min(ua.stats.maxHp, ua.hp + Math.max(15, Math.round(ua.stats.maxHp * 0.14)));
            applyStatus(ua, 'SHIELD', 2);
          }
        }
        triggerYellowTurbanPulse(caster, Math.round(caster.stats.maxHp * 0.28));
      }
    }
    if (caster.team === 'ALLY' && caster.hp > 0 && skill.id === GUOJIA_MASTER_SKILL_META.id) {
      const gRank = caster.heroId === 'guojia' ? getGongsunMasterRank(caster) : 0;
      if (gRank >= 3) {
        applyStatus(caster, 'SHIELD', 2);
        caster.sp = Math.min(caster.stats.maxSp, caster.sp + 12);
      }
      if (gRank >= 8) {
        const secondWaveTargets = units.filter(
          (u) =>
            u.team !== caster.team &&
            u.hp > 0 &&
            manhattanDist(u.x, u.y, tx, ty) <= 1 &&
            (u.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type)) || u.hp <= Math.round(u.stats.maxHp * 0.65))
        );
        for (const sw of secondWaveTargets) {
          const swPrev = previewAttackDamage({
            attacker: caster,
            defender: sw,
            allUnits: units,
            bonds,
            weather: currentWeather,
            targetTerrain: tiles[sw.y]?.[sw.x] ?? 'PLAIN',
            attackerTerrain: casterTerrain,
            skill,
            formationId: castForm,
            attackerFormationId: castForm,
            defenderFormationId: enemyFormationId,
            formationLevel: castForm === formationId ? preset.formationLevel : enemyFormationLv,
            formationLevels,
          });
          const swDmg = Math.max(8, Math.round(swPrev.estimatedDamage * 0.45));
          sw.hp = Math.max(0, sw.hp - swDmg);
        }
      }
    }
    if (caster.team === 'ALLY' && caster.hp > 0 && skill.id === SUYEONHWA_MASTER_SKILL_META.id) {
      const syRank = caster.heroId === 'suyeonhwa' ? getGongsunMasterRank(caster) : 0;
      if (syRank >= 3) {
        const lostHp = Math.max(0, caster.stats.maxHp - caster.hp);
        const healAmt = Math.max(12, Math.round(lostHp * 0.15));
        caster.hp = Math.min(caster.stats.maxHp, caster.hp + healAmt);
        applyStatus(caster, 'ATK_UP', 2);
        applyStatus(caster, 'SHIELD', 2);
      }
      if (syRank >= 8) {
        const secondWaveTargets = units.filter(
          (u) => u.team !== caster.team && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= 1
        );
        for (const sw of secondWaveTargets) {
          const swPrev = previewAttackDamage({
            attacker: caster,
            defender: sw,
            allUnits: units,
            bonds,
            weather: currentWeather,
            targetTerrain: tiles[sw.y]?.[sw.x] ?? 'PLAIN',
            attackerTerrain: casterTerrain,
            skill,
            formationId: castForm,
            attackerFormationId: castForm,
            defenderFormationId: enemyFormationId,
            formationLevel: castForm === formationId ? preset.formationLevel : enemyFormationLv,
            formationLevels,
          });
          const swDmg = Math.max(8, Math.round(swPrev.estimatedDamage * 0.45));
          sw.hp = Math.max(0, sw.hp - swDmg);
        }
        for (const ally of units) {
          if (ally.team === caster.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, caster.x, caster.y) <= 2) {
            applyStatus(ally, 'ATK_UP', 2);
            ally.sp = Math.min(ally.stats.maxSp, ally.sp + 10);
          }
        }
      }
    }
  };

  const runBasicAttack = (attacker: BattleUnit, defender: BattleUnit) => {
    const attForm: FormationId = attacker.team === 'ALLY' ? formationId : enemyFormationId;
    const defForm: FormationId = defender.team === 'ALLY' ? formationId : enemyFormationId;
    const targetTerrain = tiles[defender.y]?.[defender.x] ?? 'PLAIN';
    const attackerTerrain = tiles[attacker.y]?.[attacker.x] ?? 'PLAIN';
    const preview = previewAttackDamage({
      attacker,
      defender,
      allUnits: units,
      bonds,
      weather: currentWeather,
      targetTerrain,
      attackerTerrain,
      formationId: attForm,
      attackerFormationId: attForm,
      defenderFormationId: defForm,
      formationLevel: attForm === formationId ? preset.formationLevel : enemyFormationLv,
      formationLevels,
    });

    const evadeChance =
      defender.stats.evadeRate +
      TERRAIN_INFO[targetTerrain].evadeBonus +
      (currentWeather === 'FOG' ? 10 : currentWeather === 'SNOW' ? -5 : 0) +
      (defender.traits.includes('phantom_step') && targetTerrain === 'FOREST' ? 15 : 0);

    let dmg = preview.estimatedDamage;
    let isCrit = false;
    const evaded = rng() * 100 < Math.max(0, Math.min(45, evadeChance - 12));
    let simgongRes: ReturnType<typeof resolveSimgongConsecutiveStrikes> | null = null;
    if (attacker.team === 'ALLY' && isSimgongCampUnit(attacker)) {
      const baseHitDamage = evaded ? Math.round(preview.estimatedDamage * 0.45) : preview.estimatedDamage;
      const nearbyAlliesCount = units.filter(
        (u) =>
          u.team === attacker.team &&
          u.uid !== attacker.uid &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 2
      ).length;
      simgongRes = resolveSimgongConsecutiveStrikes({
        attacker,
        defender,
        baseHitDamage,
        critRate: evaded ? 0 : preview.estimatedCritRate,
        critDmgPct: attacker.stats.critDmgPct,
        nearbyAlliesCount,
        rng,
        isSkill: false,
      });
      dmg = simgongRes.totalDamage;
      isCrit = simgongRes.critCount > 0;
    } else if (evaded) {
      dmg = Math.round(dmg * 0.45);
    } else if (rng() * 100 < preview.estimatedCritRate) {
      isCrit = true;
      dmg = Math.round(dmg * getBingzhouCritMultiplier(attacker, attacker.team === 'ALLY' ? attForm : undefined, defender));
    }

    const prevDefenderHp = defender.hp;
    defender.hp = Math.max(0, defender.hp - dmg);
    attacker.hasActed = true;
    attacker.hasMoved = true;
    attacker.sp = Math.min(attacker.stats.maxSp, attacker.sp + 12);
    if (simgongRes) {
      if (simgongRes.totalHeal > 0 && attacker.hp > 0) {
        attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + simgongRes.totalHeal);
      }
      if (simgongRes.totalTianyuSpGain > 0) {
        attacker.sp = Math.min(attacker.stats.maxSp, attacker.sp + simgongRes.totalTianyuSpGain);
      }
      if (simgongRes.totalStolenSp > 0) {
        defender.sp = Math.max(0, defender.sp - simgongRes.totalStolenSp);
        const nearbyGrantEach = simgongRes.hits.reduce((sum, h) => sum + h.nearbyAllySpEach, 0);
        if (nearbyGrantEach > 0) {
          for (const ally of units) {
            if (
              ally.team === attacker.team &&
              ally.uid !== attacker.uid &&
              ally.hp > 0 &&
              manhattanDist(attacker.x, attacker.y, ally.x, ally.y) <= 2
            ) {
              ally.sp = Math.min(ally.stats.maxSp, ally.sp + nearbyGrantEach);
            }
          }
        }
      }
    }
    if (attacker.team === 'ALLY' && isGuixinRegimentUnit(attacker)) {
      applyGuixinPostHit(attacker, defender, prevDefenderHp);
    }
    if (attacker.team === 'ALLY' && isCheonsimRegimentUnit(attacker)) {
      applyCheonsimPostHit(attacker, defender, dmg);
    }

    if (defender.hp === 0 && attacker.team === 'ALLY' && attacker.hp > 0) {
      if (unitHasWeapon(attacker, 'wpn_mythic_xuanyuan')) {
        attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + Math.max(15, Math.round(attacker.stats.maxHp * 0.12)));
        attacker.sp = Math.min(attacker.stats.maxSp, attacker.sp + 15);
      } else if (unitHasWeapon(attacker, 'wpn_mythic_pancheon_blade')) {
        attacker.sp = Math.min(attacker.stats.maxSp, attacker.sp + 15);
      } else if (unitHasWeapon(attacker, 'wpn_gongsun_baekma_spear')) {
        attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + Math.max(12, Math.round(attacker.stats.maxHp * 0.1)));
        attacker.sp = Math.min(attacker.stats.maxSp, attacker.sp + 12);
      } else if (unitHasWeapon(attacker, 'wpn_suyeonhwa_biryeon_spear')) {
        attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + Math.max(12, Math.round(attacker.stats.maxHp * 0.1)));
        attacker.sp = Math.min(attacker.stats.maxSp, attacker.sp + 12);
      } else if (unitHasWeapon(attacker, 'wpn_qinglong_guandao')) {
        attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + Math.max(12, Math.round(attacker.stats.maxHp * 0.1)));
        attacker.sp = Math.min(attacker.stats.maxSp, attacker.sp + 10);
      }
    }

    if (attacker.traits.includes('fire_master') && attacker.element === 'FIRE' && defender.hp > 0) {
      applyStatus(defender, 'BURN', 2);
    }
    if (attacker.team === 'ALLY' && attacker.hp > 0 && dmg > 0) {
      if (unitHasTreasure(attacker, 'gnt_mythic_qilin_gauntlet')) {
        attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + Math.max(8, Math.round(dmg * 0.06)));
      } else if (unitHasTreasure(attacker, 'gnt_qinglong_bracer')) {
        attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + Math.max(5, Math.round(dmg * 0.05)));
      }
      if (rpgTotals.lifeStealPct > 0) {
        attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + Math.max(4, Math.round(dmg * (rpgTotals.lifeStealPct / 100))));
      }
    }
    if (attacker.team === 'ALLY' && attacker.specialRegimentId === 'wudang_flying' && attacker.specialRegimentHeirloomActive) {
      if (defender.hp > 0) {
        applyStatus(defender, 'SLOW', 2);
        applyStatus(defender, 'MORALE_DOWN', 2);
      }
      const spSteal = (attacker.specialRegimentLevel ?? 1) >= 10 ? 25 : 18;
      const drain = Math.min(defender.sp, spSteal);
      defender.sp = Math.max(0, defender.sp - drain);
      attacker.sp = Math.min(attacker.stats.maxSp, attacker.sp + spSteal);

      const cheonroeDmg = getWangYuanjiCheonroeAoeDamage(attacker);
      if (cheonroeDmg > 0) {
        for (const lt of units) {
          if (lt.team === 'ENEMY' && lt.hp > 0 && manhattanDist(lt.x, lt.y, defender.x, defender.y) <= 1) {
            lt.hp = Math.max(0, lt.hp - cheonroeDmg);
          }
        }
      }
    }
    if (attacker.team === 'ALLY' && (attacker.horseSkillIds?.length || attacker.horseUnlockedSkillIds?.length)) {
      const hb = getHeroHorseBonuses({
        grade: attacker.horseGrade ?? 'NORMAL',
        tier: attacker.horseTier,
        exclusiveHeroId: attacker.horseExclusiveHeroId,
        level: attacker.horseLevel ?? 1,
        hoofLevel: attacker.horseHoofLevel ?? 0,
        skillIds: attacker.horseSkillIds ?? [],
        unlockedSkillIds: attacker.horseUnlockedSkillIds,
        shinhaeng: attacker.horseShinhaeng,
        gwanhaeng: attacker.horseGwanhaeng,
      }, 0, attacker.heroId);
      if (hb.lifestealPct > 0) {
        attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + Math.round(attacker.stats.maxHp * (hb.lifestealPct / 100)));
      }
    }
    if (attacker.team === 'ALLY' && attacker.hasLubuCollectionAoe) {
      for (const adj of units.filter((u) => u.team === 'ENEMY' && u.uid !== defender.uid && u.hp > 0 && manhattanDist(u.x, u.y, defender.x, defender.y) <= 1)) {
        adj.hp = Math.max(0, adj.hp - Math.max(15, Math.round(dmg * 0.35)));
      }
    }
    if (isCrit && attacker.team === 'ALLY') {
      const bz = getBingzhouCritSplashProfile(attacker, attForm);
      if (bz.enabled) {
        for (const adj of units.filter((u) => u.team === 'ENEMY' && u.uid !== defender.uid && u.hp > 0 && manhattanDist(u.x, u.y, defender.x, defender.y) <= bz.radius)) {
          adj.hp = Math.max(0, adj.hp - Math.max(14, Math.round(dmg * bz.ratio)));
        }
      }
    }
    if (TROOP_CLASSES[attacker.troopClass].family === 'GUARDIAN' && attacker.team === 'ALLY') {
      const ratio = attacker.troopClass === 'blade_infantry' ? 0.35 : 0.22;
      for (const adj of units.filter((u) => u.team === 'ENEMY' && u.uid !== defender.uid && u.hp > 0 && manhattanDist(u.x, u.y, defender.x, defender.y) <= 1)) {
        adj.hp = Math.max(0, adj.hp - Math.max(10, Math.round(dmg * ratio)));
      }
    }
    // 신화 전선 진해창룡 [관란] & [열공]
    const isRangedAttackerUnit =
      TROOP_CLASSES[attacker.troopClass].family === 'ARCHER' ||
      getEffectiveAttackRange(attacker, attackerTerrain) >= 2;
    if (
      attacker.hp > 0 &&
      attackerTerrain === 'RIVER' &&
      isRangedAttackerUnit &&
      unitHasTreasure(attacker, 'shp_jinhae_changryong')
    ) {
      if (attacker.hp < attacker.stats.maxHp * 0.25 && !gwanlanTurnUsedUids.has(attacker.uid)) {
        gwanlanTurnUsedUids.add(attacker.uid);
        if (rng() < 0.8) {
          attacker.hp = Math.min(
            attacker.stats.maxHp,
            attacker.hp + Math.max(5, Math.round(attacker.stats.maxHp * 0.05))
          );
        }
      }
      if (attacker.jinhaeChangryongUpgraded) {
        const yUses = yeolgongTurnUses.get(attacker.uid) ?? 0;
        if (yUses < 2 && rng() < 0.7) {
          yeolgongTurnUses.set(attacker.uid, yUses + 1);
          const splashDmg = Math.max(12, Math.round(dmg * 0.4));
          for (const splashTarget of units) {
            if (
              splashTarget.team !== attacker.team &&
              splashTarget.hp > 0 &&
              manhattanDist(splashTarget.x, splashTarget.y, defender.x, defender.y) <= 1
            ) {
              splashTarget.hp = Math.max(0, splashTarget.hp - splashDmg);
            }
          }
        }
      }
    }
    if (attacker.team === 'ALLY' && attacker.equippedWeaponTemplateId === 'wpn_dragon_spear' && !nanchamUsedUids.has(attacker.uid)) {
      nanchamUsedUids.add(attacker.uid);
      const nanchamPct = getSkillStageDamagePct('stg_nancham', attacker.skillLevels['stg_nancham'] ?? 1);
      const nDmg = Math.max(10, Math.round(attacker.stats.atk * (nanchamPct / 100)));
      for (const adj of units.filter((u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1)) {
        adj.hp = Math.max(0, adj.hp - nDmg);
      }
    }
    // 합동기·연계 공격·지원 사격·원사 반응 사격 시스템 전면 제거됨

    const defEffRange = getEffectiveAttackRange(defender, tiles[defender.y]?.[defender.x] ?? 'PLAIN');
    if (
      defender.hp > 0 &&
      !attacker.traits.includes('phantom_step') &&
      !defender.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
      manhattanDist(attacker.x, attacker.y, defender.x, defender.y) <= defEffRange
    ) {
      const blockCh = attacker.team === 'ALLY' ? getBaekmaCounterBlockChance(attacker) : 0;
      if (!(blockCh > 0 && rng() < blockCh)) {
        const counterPrev = previewAttackDamage({
          attacker: defender,
          defender: attacker,
          allUnits: units,
          bonds,
          weather: currentWeather,
          targetTerrain: attackerTerrain,
          attackerTerrain: targetTerrain,
          formationId: defForm,
          attackerFormationId: defForm,
          defenderFormationId: attForm,
          formationLevel: defForm === formationId ? preset.formationLevel : enemyFormationLv,
          formationLevels,
        });
        const defIsSpearVsCav =
          TROOP_CLASSES[defender.troopClass].family === 'SPEAR' && TROOP_CLASSES[attacker.troopClass].family === 'CAVALRY';
        const counterMult = defIsSpearVsCav
          ? defender.troopClass === 'halberdier'
            ? 1.15
            : 1.0
          : defender.traits.includes('unstoppable_might')
          ? 0.65
          : 0.5;
        const defCounterBonusMult =
          defender.team === 'ALLY'
            ? 1 +
              ((defender.stats.counterDmgPct ?? 0) +
                (unitHasTreasure(defender, 'gnt_mythic_qilin_gauntlet') ? 28 : 0) +
                (unitHasTreasure(defender, 'gnt_bawang_gauntlet') ? 22 : 0) +
                (unitHasTreasure(defender, 'gnt_qinglong_bracer') ? 25 : 0)) /
                100
            : 1;
        applyDamageWithCover(attacker, Math.max(8, Math.round(counterPrev.estimatedDamage * counterMult * defCounterBonusMult)), defEffRange === 1, defender);
      }
    }
  };

  let turn = 1;
  let currentWeather: WeatherType = mission.weather;
  const simWeathers = Object.keys(WEATHER_INFO) as WeatherType[];
  const MAX_TURNS = 30;
  let winner: 'ALLY' | 'ENEMY' | 'DRAW' = 'DRAW';

  while (turn <= MAX_TURNS) {
    if (turn > 1 && rng() >= 0.42) {
      const others = simWeathers.filter((w) => w !== currentWeather);
      currentWeather = others[Math.floor(rng() * others.length)] ?? currentWeather;
    }
    nanchamUsedUids.clear();
    yeolgongTurnUses.clear();
    gwanlanTurnUsedUids.clear();
    josaengTurnUsedUids.clear();

    for (const ytUnit of units) {
      if (ytUnit.team === 'ALLY' && ytUnit.hp > 0) {
        triggerYellowTurbanPulse(ytUnit);
      }
    }

    // 턴 개시 병종 오라: 현무철옹위 후방지원 치유/방어상승 · 귀심영 사기저하/기력 · 천심도사단 전장 원격 정화
    for (const regUnit of units) {
      if (regUnit.team !== 'ALLY' || regUnit.hp <= 0) continue;
      if (regUnit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) continue;
      if (regUnit.specialRegimentId === 'hyeonmu_cheolong') {
        const isHao = Boolean(regUnit.specialRegimentHeirloomActive);
        const radius = isHao ? 3 : 2;
        const healPct = isHao ? 0.12 : 0.06;
        for (const ally of units) {
          if (
            ally.team === 'ALLY' &&
            ally.hp > 0 &&
            ally.uid !== regUnit.uid &&
            isRearSupportAllyUnit(ally) &&
            manhattanDist(regUnit.x, regUnit.y, ally.x, ally.y) <= radius
          ) {
            ally.hp = Math.min(ally.stats.maxHp, ally.hp + Math.max(6, Math.round(ally.stats.maxHp * healPct)));
            if (isHao) applyStatus(ally, 'DEF_UP', 1);
          }
        }
      } else if (regUnit.specialRegimentId === 'simgong_guixin') {
        const isHeir = Boolean(regUnit.specialRegimentHeirloomActive);
        const spAura = isHeir ? 8 : 5;
        for (const u of units) {
          if (u.hp <= 0 || manhattanDist(regUnit.x, regUnit.y, u.x, u.y) > 2) continue;
          if (u.team === 'ALLY') {
            u.sp = Math.min(u.stats.maxSp, u.sp + spAura);
          } else if (isHeir || (regUnit.specialRegimentLevel ?? 1) >= 5) {
            applyStatus(u, 'MORALE_DOWN', 1, regUnit);
          }
        }
      } else if (regUnit.specialRegimentId === 'simgong_cheonsim' && regUnit.specialRegimentHeirloomActive) {
        const healPct = (regUnit.specialRegimentLevel ?? 1) >= 10 ? 0.14 : 0.1;
        const triageAllies = units
          .filter((u) => u.team === 'ALLY' && u.hp > 0)
          .sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp)
          .slice(0, 2);
        for (const ally of triageAllies) {
          ally.hp = Math.min(ally.stats.maxHp, ally.hp + Math.max(8, Math.round(ally.stats.maxHp * healPct)));
          const negIdx = ally.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
          if (negIdx >= 0) {
            const hadHardCcBefore = ally.statuses.some((s) => isHardCcStatus(s.type));
            ally.statuses = ally.statuses.filter((_, i) => i !== negIdx);
            syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
          }
          ally.sp = Math.min(ally.stats.maxSp, ally.sp + 6);
        }
      }
    }

    for (const u of units) {
      if (u.team !== 'ALLY' || u.hp <= 0 || !u.debuffMitigation) continue;
      if (
        u.statuses.some((s) => s.type === 'STUN') &&
        u.debuffMitigation.stunEarlyClearChance > 0 &&
        rng() < u.debuffMitigation.stunEarlyClearChance
      ) {
        const hadHardCcBefore = u.statuses.some((s) => isHardCcStatus(s.type));
        u.statuses = u.statuses.filter((s) => s.type !== 'STUN');
        syncPostHardCcImmunityOnStatusClear(u, hadHardCcBefore);
      }
      const negIdx = u.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
      if (
        negIdx >= 0 &&
        u.debuffMitigation.turnCleanseChance > 0 &&
        rng() < u.debuffMitigation.turnCleanseChance
      ) {
        const hadHardCcBefore = u.statuses.some((s) => isHardCcStatus(s.type));
        u.statuses = u.statuses.filter((_, idx) => idx !== negIdx);
        syncPostHardCcImmunityOnStatusClear(u, hadHardCcBefore);
        if (u.debuffMitigation.turnCleanseHealRatio > 0) {
          u.hp = Math.min(
            u.stats.maxHp,
            u.hp + Math.max(4, Math.round(u.stats.maxHp * u.debuffMitigation.turnCleanseHealRatio))
          );
        }
      }
    }

    const readyAllies = units.filter(
      (u) => u.team === 'ALLY' && u.hp > 0 && !u.hasActed && !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
    );
    for (const ally of readyAllies) {
      if (ally.hp <= 0) continue;
      const aliveEnemies = units.filter((u) => u.team === 'ENEMY' && u.hp > 0);
      if (aliveEnemies.length === 0) break;

      const allyAllSkillIds = [
        ...(isMasterEligibleHero(ally.heroId) ? [getMasterSkillMeta(ally.heroId).id] : []),
        ally.signatureSkillId,
        ...ally.equippedSkillIds,
        ...getHeroSpecialRegimentSkillIds(ally.specialRegimentId, ally.heroId),
        ...getHeroStrategicFlagSkillIds(ally.strategicFlagId),
        ...getUnitAllTreasureSkillIds(ally),
      ];

      const healSk = allyAllSkillIds
        .map((sid) => SKILLS[sid] ?? HORSE_COMBAT_SKILLS[sid])
        .find((sk): sk is SkillDef => {
          if (!sk || sk.isPassive || sk.type !== 'HEAL') return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          return (ally.cooldowns[sk.id] ?? 0) === 0 && ally.sp >= getSkillEffectiveSpCost(sk, lv);
        });
      if (healSk) {
        const isCleanseHeal = FULL_CLEANSE_SKILL_IDS.has(healSk.id) || SINGLE_CLEANSE_SKILL_IDS.has(healSk.id);
        const injured = units.find(
          (u) =>
            u.team === 'ALLY' &&
            u.hp > 0 &&
            (isHpAtOrBelowPct(u.hp, u.stats.maxHp, 58) ||
              (isCleanseHeal &&
                u.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type)) &&
                isHpAtOrBelowPct(u.hp, u.stats.maxHp, 90))) &&
            manhattanDist(ally.x, ally.y, u.x, u.y) <= healSk.range
        );
        if (injured) {
          runSkill(ally, healSk, injured.x, injured.y);
          continue;
        }
      }

      const armorSupportSk = allyAllSkillIds
        .map((sid) => SKILLS[sid] ?? HORSE_COMBAT_SKILLS[sid])
        .find((sk): sk is SkillDef => {
          if (!sk || sk.isPassive || sk.type !== 'SUPPORT') return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          return (ally.cooldowns[sk.id] ?? 0) === 0 && ally.sp >= getSkillEffectiveSpCost(sk, lv);
        });
      const isNegAllySupport = Boolean(armorSupportSk?.statusEffect && NEGATIVE_STATUS_TYPES.includes(armorSupportSk.statusEffect));
      const shouldCastAllySupport = Boolean(
        armorSupportSk &&
          (isNegAllySupport
            ? units.some(
                (e) =>
                  e.team === 'ENEMY' &&
                  e.hp > 0 &&
                  manhattanDist(ally.x, ally.y, e.x, e.y) <= Math.max(1, getEffectiveSkillAoeRadius(ally, armorSupportSk)) &&
                  !e.statuses.some((s) => s.type === armorSupportSk.statusEffect)
              )
            : (armorSupportSk.id === 'hlm_clear_mind' && ally.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type))) ||
              (ally.hp <= ally.stats.maxHp * 0.72 && !ally.statuses.some((s) => s.type === (armorSupportSk.statusEffect ?? 'SHIELD'))))
      );
      if (armorSupportSk && shouldCastAllySupport) {
        runSkill(ally, armorSupportSk, ally.x, ally.y);
        continue;
      }

      let bestTarget = aliveEnemies[0];
      let bestScore = -9999;
      for (const e of aliveEnemies) {
        const d = manhattanDist(ally.x, ally.y, e.x, e.y);
        const tm = getTroopMultiplier(ally.troopClass, e.troopClass).mult;
        const sc = tm * 45 - d * 10 + (1 - e.hp / e.stats.maxHp) * 30;
        if (sc > bestScore) {
          bestScore = sc;
          bestTarget = e;
        }
      }

      const curEffRange = getEffectiveAttackRange(ally, tiles[ally.y]?.[ally.x] ?? 'PLAIN');
      const curDist = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);
      if (curDist > curEffRange && !ally.hasMoved) {
        let bestPos = { x: ally.x, y: ally.y };
        let bestD = curDist;
        const reach = getReachableTiles({ unit: ally, units, tiles, cols, rows, weather: currentWeather });
        for (const key of reach) {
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
        }
      }

      const distAfterMove = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);

      const allySkills = allyAllSkillIds
        .map((sid) => SKILLS[sid] ?? HORSE_COMBAT_SKILLS[sid])
        .filter((sk): sk is SkillDef => {
          if (!sk || sk.isPassive || (sk.type !== 'PHYSICAL' && sk.type !== 'STRATAGEM')) return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          if ((ally.cooldowns[sk.id] ?? 0) !== 0 || ally.sp < getSkillEffectiveSpCost(sk, lv)) return false;
          const condCheck = canCastConditionalMasterSkill(ally, sk, units);
          if (!condCheck.ok) return false;
          if (sk.id === GUOJIA_MASTER_SKILL_META.id && condCheck.evaluation?.recommendedTarget) {
            return manhattanDist(ally.x, ally.y, condCheck.evaluation.recommendedTarget.x, condCheck.evaluation.recommendedTarget.y) <= sk.range;
          }
          return distAfterMove <= sk.range;
        });

      const newEffRange = getEffectiveAttackRange(ally, tiles[ally.y]?.[ally.x] ?? 'PLAIN');
      if (allySkills.length > 0) {
        const chosen = [...allySkills].sort((a, b) => (b.powerRatio * 100 + b.aoeRadius * 20) - (a.powerRatio * 100 + a.aoeRadius * 20))[0];
        let castTx = bestTarget.x;
        let castTy = bestTarget.y;
        if (chosen.id === GUOJIA_MASTER_SKILL_META.id) {
          const condEval = evaluateGuojiaMasterTacticCondition(ally, units, chosen.id);
          if (condEval.recommendedTarget) {
            castTx = condEval.recommendedTarget.x;
            castTy = condEval.recommendedTarget.y;
          }
        }
        runSkill(ally, chosen, castTx, castTy);
      } else if (distAfterMove <= newEffRange) {
        runBasicAttack(ally, bestTarget);
      } else {
        ally.hasActed = true;
        ally.hasMoved = true;
        ally.isGuarding = true;
        ally.sp = Math.min(ally.stats.maxSp, ally.sp + 20);
      }
    }

    if (!units.some((u) => u.team === 'ENEMY' && u.hp > 0)) {
      winner = 'ALLY';
      break;
    }

    const activeEnemies = units.filter((u) => u.team === 'ENEMY' && u.hp > 0);
    for (const enemy of activeEnemies) {
      if (enemy.hp <= 0) continue;
      if (enemy.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) continue;

      if (enemy.isBoss && mission.difficulty >= 3 && isHpAtOrBelowPct(enemy.hp, enemy.stats.maxHp, 58) && !enragedBossUids.has(enemy.uid)) {
        enragedBossUids.add(enemy.uid);
        applyStatus(enemy, 'ATK_UP', 2);
        if (mission.difficulty >= 5) applyStatus(enemy, 'SHIELD', 1);
        enemy.sp = mission.difficulty >= 7 ? enemy.stats.maxSp : Math.min(enemy.stats.maxSp, enemy.sp + 40);
      }

      if (enemy.isBoss && enemy.bossSkillMechanicId && turn % 2 === 0) {
        executeUnifiedBossMechanicTurn({
          boss: enemy,
          turn,
          units,
          tiles,
          applyStatus,
        });
      }

      // 적 보스 전용 [은위]: 특수/고난이도(악몽+)·시나리오 보스전에서 매 턴 자신 및 2칸 내 아군 병력 80% 회복 + 의심·혼란·함락·패주 해제
      if (bossSupremeActive && enemy.isBoss && enemy.hp > 0) {
        for (const comrade of units) {
          if (
            comrade.team === 'ENEMY' &&
            comrade.hp > 0 &&
            manhattanDist(enemy.x, enemy.y, comrade.x, comrade.y) <= 2
          ) {
            const healAmt = Math.max(10, Math.round(comrade.stats.maxHp * 0.8));
            comrade.hp = Math.min(comrade.stats.maxHp, comrade.hp + healAmt);
            comrade.statuses = comrade.statuses.filter(
              (s) =>
                s.type !== 'MORALE_DOWN' &&
                s.type !== 'CONFUSION' &&
                s.type !== 'STUN' &&
                s.type !== 'ROUT'
            );
          }
        }
        // 적 보스 전용 5턴 특수기: 주변 5칸 무작위 최대 3명 2000 모략 피해 + 패주 부여
        if (turn % 5 === 0) {
          const bossInt = enemy.int ?? 85;
          const nearbyAllies = units
            .filter(
              (a) =>
                a.team === 'ALLY' &&
                a.hp > 0 &&
                manhattanDist(enemy.x, enemy.y, a.x, a.y) <= 5
            )
            .sort(() => rng() - 0.5)
            .slice(0, 3);
          for (const victim of nearbyAllies) {
            const intDiff = Math.max(0, bossInt - (victim.int ?? 60));
            const baseStacks = Math.max(1, Math.min(3, 1 + Math.floor(intDiff / 20)));
            const isLowHp = victim.hp < victim.stats.maxHp * 0.5;
            const routTurns = isLowHp ? baseStacks * 2 : baseStacks;
            applyDamageWithCover(victim, 2000, false, enemy);
            if (victim.hp > 0) {
              applyStatus(victim, 'ROUT', routTurns, enemy, 1);
            }
          }
        }
      }

      const readyEnemySkills = [enemy.signatureSkillId, ...enemy.equippedSkillIds]
        .map((sid) => SKILLS[sid])
        .filter((sk): sk is SkillDef => {
          if (!sk || sk.isPassive) return false;
          const lv = enemy.skillLevels[sk.id] ?? 1;
          return (enemy.cooldowns[sk.id] ?? 0) === 0 && enemy.sp >= getSkillEffectiveSpCost(sk, lv);
        });

      const healSkill = readyEnemySkills.find((sk) => sk.type === 'HEAL');
      if (healSkill) {
        const isCleanseHeal = FULL_CLEANSE_SKILL_IDS.has(healSkill.id) || SINGLE_CLEANSE_SKILL_IDS.has(healSkill.id);
        const injuredComrade = units
          .filter(
            (u) =>
              u.team === 'ENEMY' &&
              u.hp > 0 &&
              (u.hp <= u.stats.maxHp * 0.72 || (isCleanseHeal && u.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type)))) &&
              manhattanDist(enemy.x, enemy.y, u.x, u.y) <= healSkill.range
          )
          .sort((a, b) => (a.isBoss ? -0.18 : 0) + a.hp / a.stats.maxHp - ((b.isBoss ? -0.18 : 0) + b.hp / b.stats.maxHp))[0];
        if (injuredComrade) {
          runSkill(enemy, healSkill, injuredComrade.x, injuredComrade.y);
          continue;
        }
      }

      const supportSkill = readyEnemySkills.find((sk) => sk.type === 'SUPPORT');
      if (supportSkill) {
        const isNegSupport = Boolean(supportSkill.statusEffect && NEGATIVE_STATUS_TYPES.includes(supportSkill.statusEffect));
        const supAoe = Math.max(1, getEffectiveSkillAoeRadius(enemy, supportSkill));
        const shouldCastEnemySupport = isNegSupport
          ? units.some(
              (a) =>
                a.team === 'ALLY' &&
                a.hp > 0 &&
                manhattanDist(enemy.x, enemy.y, a.x, a.y) <= supAoe &&
                !a.statuses.some((s) => s.type === supportSkill.statusEffect)
            )
          : !enemy.statuses.some((s) => s.type === (supportSkill.statusEffect ?? 'SHIELD'));
        if (shouldCastEnemySupport) {
          runSkill(enemy, supportSkill, enemy.x, enemy.y);
          continue;
        }
      }

      const aliveAllies = units.filter((u) => u.team === 'ALLY' && u.hp > 0);
      if (aliveAllies.length === 0) break;

      const enemyBaseEffRange = getEffectiveAttackRange(enemy, tiles[enemy.y]?.[enemy.x] ?? 'PLAIN');
      let bestAlly = aliveAllies[0];
      let bestScore = -99999;
      for (const a of aliveAllies) {
        const d = manhattanDist(enemy.x, enemy.y, a.x, a.y);
        const troopMult = getTroopMultiplier(enemy.troopClass, a.troopClass).mult;
        const elemMult = getElementMultiplier(enemy.element, a.element, currentWeather, tiles[a.y]?.[a.x] ?? 'PLAIN').mult;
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

      const offSkills = readyEnemySkills.filter((sk) => sk.type === 'PHYSICAL' || sk.type === 'STRATAGEM');
      const maxSkillRange = offSkills.length > 0 ? Math.max(...offSkills.map((s) => s.range)) : enemyBaseEffRange;
      const desiredRange = Math.max(enemyBaseEffRange, maxSkillRange);
      const curDist = manhattanDist(enemy.x, enemy.y, bestAlly.x, bestAlly.y);
      const isRangedEnemy = TROOP_CLASSES[enemy.troopClass].attackRange >= 2;
      const nearestMeleeThreatDist = Math.min(
        99,
        ...aliveAllies.filter((a) => TROOP_CLASSES[a.troopClass].attackRange === 1).map((a) => manhattanDist(enemy.x, enemy.y, a.x, a.y))
      );

      if (
        (isRangedEnemy && (curDist > desiredRange || nearestMeleeThreatDist <= 1)) ||
        (!isRangedEnemy && curDist > enemyBaseEffRange && (offSkills.length === 0 || curDist > desiredRange))
      ) {
        const terrainCoverScore = (t: TerrainType) =>
          t === 'FORTRESS'
            ? 24
            : t === 'MOUNTAIN'
            ? 18
            : t === 'FOREST'
            ? 14
            : t === 'WATERSIDE'
            ? enemy.element === 'WATER'
              ? 12
              : 6
            : t === 'SWAMP'
            ? TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY'
              ? -38
              : enemy.element === 'WATER'
              ? 2
              : -26
            : t === 'SCORCHED'
            ? enemy.hp / Math.max(1, enemy.stats.maxHp) < 0.5
              ? -42
              : -28
            : 0;
        const scorePos = (px: number, py: number) => {
          const dToTarget = manhattanDist(px, py, bestAlly.x, bestAlly.y);
          const minThreat = Math.min(
            99,
            ...aliveAllies.filter((a) => TROOP_CLASSES[a.troopClass].attackRange === 1).map((a) => manhattanDist(px, py, a.x, a.y))
          );
          if (isRangedEnemy) {
            const canHit = dToTarget <= desiredRange && dToTarget >= 1 ? 80 : 0;
            const optBonus = dToTarget === enemyBaseEffRange ? 26 : dToTarget >= 2 && dToTarget <= desiredRange ? 18 : 0;
            const safeDist = minThreat >= 2 ? 32 : -22;
            return canHit + optBonus + safeDist - Math.abs(dToTarget - enemyBaseEffRange) * 8 + terrainCoverScore(tiles[py]?.[px] ?? 'PLAIN');
          }
          const inHitRange = dToTarget <= enemyBaseEffRange ? 90 : 0;
          const cavBonus = TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY' ? Math.min(20, manhattanDist(enemy.x, enemy.y, px, py) * 5) : 0;
          return inHitRange - dToTarget * 22 + cavBonus + terrainCoverScore(tiles[py]?.[px] ?? 'PLAIN');
        };
        let bestPos = { x: enemy.x, y: enemy.y };
        let bestPosScore = scorePos(enemy.x, enemy.y);
        const reach = getReachableTiles({ unit: enemy, units, tiles, cols, rows, weather: currentWeather });
        for (const key of reach) {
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
        }
      }

      const newDist = manhattanDist(enemy.x, enemy.y, bestAlly.x, bestAlly.y);
      const castableOffSkill = offSkills.filter((sk) => newDist <= sk.range).sort((a, b) => b.powerRatio - a.powerRatio)[0];
      if (castableOffSkill) {
        runSkill(enemy, castableOffSkill, bestAlly.x, bestAlly.y);
      } else if (newDist <= getEffectiveAttackRange(enemy, tiles[enemy.y]?.[enemy.x] ?? 'PLAIN')) {
        const forecast = previewAttackDamage({
          attacker: enemy,
          defender: bestAlly,
          allUnits: units,
          bonds,
          weather: currentWeather,
          targetTerrain: tiles[bestAlly.y]?.[bestAlly.x] ?? 'PLAIN',
          attackerTerrain: tiles[enemy.y]?.[enemy.x] ?? 'PLAIN',
          formationId: enemyFormationId,
          attackerFormationId: enemyFormationId,
          defenderFormationId: formationId,
          formationLevel: enemyFormationLv,
          formationLevels,
        });
        let dmg = forecast.estimatedDamage;
        if (forecast.estimatedCritRate > 0 && rng() * 100 < forecast.estimatedCritRate) {
          dmg = Math.round(dmg * getBingzhouCritMultiplier(enemy, undefined, bestAlly));
        }
        const isEnemyMelee = TROOP_CLASSES[enemy.troopClass].attackRange === 1;
        applyDamageWithCover(bestAlly, dmg, isEnemyMelee, enemy);

        if (bestAlly.hp > 0 && enemy.hp > 0 && isEnemyMelee) {
          const armorReflectRatio = unitHasArmor(bestAlly, 'arm_rattan_bulwark')
            ? 0.35
            : unitHasArmor(bestAlly, 'arm_xuanhuang_sacred_plate')
            ? 0.28
            : unitHasArmor(bestAlly, 'arm_myeonggwang_plate')
            ? 0.25
            : 0;
          if (armorReflectRatio > 0) {
            const reflectDmg = Math.max(6, Math.round(bestAlly.stats.def * armorReflectRatio));
            enemy.hp = Math.max(0, enemy.hp - reflectDmg);
          }
        }

        const allyEffRange = getEffectiveAttackRange(bestAlly, tiles[bestAlly.y]?.[bestAlly.x] ?? 'PLAIN');
        if (
          enemy.hp > 0 &&
          bestAlly.hp > 0 &&
          !enemy.traits.includes('phantom_step') &&
          !bestAlly.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
          manhattanDist(bestAlly.x, bestAlly.y, enemy.x, enemy.y) <= allyEffRange
        ) {
          const counterForecast = previewAttackDamage({
            attacker: bestAlly,
            defender: enemy,
            allUnits: units,
            bonds,
            weather: currentWeather,
            targetTerrain: tiles[enemy.y]?.[enemy.x] ?? 'PLAIN',
            attackerTerrain: tiles[bestAlly.y]?.[bestAlly.x] ?? 'PLAIN',
            formationId,
            attackerFormationId: formationId,
            defenderFormationId: enemyFormationId,
            formationLevel: preset.formationLevel,
            formationLevels,
          });
          const isSpearVsCav = TROOP_CLASSES[bestAlly.troopClass].family === 'SPEAR' && TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY';
          const cMult = isSpearVsCav ? (bestAlly.troopClass === 'halberdier' ? 1.15 : 1.0) : 0.52;
          const hasAdjacentAllyForCounter = units.some(
            (u) => u.team === 'ALLY' && u.uid !== bestAlly.uid && u.hp > 0 && manhattanDist(u.x, u.y, bestAlly.x, bestAlly.y) <= 1
          );
          const twinSwordCounterBonusPct =
            unitHasWeapon(bestAlly, 'wpn_twin_swords') && hasAdjacentAllyForCounter ? 15 : 0;
          const treasureCounterBonus =
            1 +
            ((bestAlly.stats.counterDmgPct ?? 0) +
              twinSwordCounterBonusPct +
              (unitHasTreasure(bestAlly, 'gnt_mythic_qilin_gauntlet') ? 28 : 0) +
              (unitHasTreasure(bestAlly, 'gnt_bawang_gauntlet') ? 22 : 0) +
              (unitHasTreasure(bestAlly, 'gnt_qinglong_bracer') ? 25 : 0)) /
              100;
          const counterDmg = Math.max(10, Math.round(counterForecast.estimatedDamage * cMult * treasureCounterBonus));
          enemy.hp = Math.max(0, enemy.hp - counterDmg);
          if (bestAlly.hp > 0) {
            if (unitHasTreasure(bestAlly, 'gnt_mythic_qilin_gauntlet')) {
              bestAlly.hp = Math.min(bestAlly.stats.maxHp, bestAlly.hp + Math.max(8, Math.round(counterDmg * 0.06)));
            } else if (unitHasTreasure(bestAlly, 'gnt_qinglong_bracer')) {
              bestAlly.hp = Math.min(bestAlly.stats.maxHp, bestAlly.hp + Math.max(5, Math.round(counterDmg * 0.05)));
            }
          }
        }
      }
    }

    if (!units.some((u) => u.team === 'ALLY' && u.hp > 0)) {
      winner = 'ENEMY';
      break;
    }

    const talismanSpRegen = preset.specialTalismans
      ? Math.round(getArmySpecialTalismanTotals(preset.specialTalismans).spPerTurn)
      : 0;
    const relicSpRegen = preset.sacredRelics
      ? Math.round(getArmySacredRelicTotals(preset.sacredRelics).spPerTurn)
      : 0;
    const livingStrategists = units.filter(
      (u) =>
        u.team === 'ALLY' &&
        u.hp > 0 &&
        !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
        TROOP_CLASSES[u.troopClass].family === 'STRATEGIST'
    );
    units = units.map((u) => {
      if (u.hp <= 0) return u;
      let hp = u.hp;
      const tile = tiles[u.y]?.[u.x] ?? 'PLAIN';
      if (tile === 'FORTRESS') hp = Math.min(u.stats.maxHp, hp + Math.round(u.stats.maxHp * 0.06));
      else if (tile === 'WATERSIDE') {
        const isShip = Boolean(u.equippedShipTemplateId || u.specialRegimentId === 'geumbum');
        if (u.element === 'WATER' || isShip) {
          hp = Math.min(u.stats.maxHp, hp + Math.round(u.stats.maxHp * 0.03));
        }
      } else if (tile === 'SWAMP') {
        const isShip = Boolean(u.equippedShipTemplateId || u.specialRegimentId === 'geumbum');
        if (u.element !== 'WATER' && !isShip) {
          hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.03));
        }
      } else if (tile === 'SCORCHED') {
        const scorchScale = u.team === 'ALLY' ? (u.debuffMitigation?.scorchedDmgMult ?? 1) : 1;
        const wScale =
          currentWeather === 'WIND'
            ? 1.2
            : currentWeather === 'RAIN' || currentWeather === 'SNOW'
            ? 0.65
            : 1.0;
        const burnPct = Math.min(0.1, 0.06 * wScale * scorchScale);
        hp = Math.max(0, hp - Math.round(u.stats.maxHp * burnPct));
      }
      if (u.statuses.some((s) => s.type === 'BURN')) {
        const burnMult = currentWeather === 'WIND' ? 1.25 : currentWeather === 'RAIN' ? 0.65 : currentWeather === 'SNOW' ? 0.8 : 1.0;
        const techBurnScale = u.team === 'ALLY' ? (u.debuffMitigation?.burnDmgMult ?? 1) : 1;
        hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.08 * burnMult * techBurnScale));
      }
      if (u.statuses.some((s) => s.type === 'ROUT')) {
        const routScale = u.team === 'ALLY' ? (u.debuffMitigation?.routDmgMult ?? 1) : 1;
        hp = Math.max(0, hp - Math.max(4, Math.round(u.stats.maxHp * 0.08 * routScale)));
      }
      if (u.team === 'ALLY' && unitHasArmor(u, 'arm_mythic_xuanwu_mail') && hp > 0 && hp < u.stats.maxHp) {
        hp = Math.min(u.stats.maxHp, hp + Math.max(8, Math.round(u.stats.maxHp * 0.05)));
      }
      if (u.team === 'ALLY' && unitHasArmor(u, 'arm_mythic_zhuque_robe') && hp > 0 && hp < u.stats.maxHp) {
        hp = Math.min(u.stats.maxHp, hp + Math.max(8, Math.round(u.stats.maxHp * 0.04)));
      }
      if (u.team === 'ALLY' && unitHasTreasure(u, 'hrs_mythic_xuanwu_steed') && hp > 0 && hp < u.stats.maxHp) {
        hp = Math.min(u.stats.maxHp, hp + Math.max(8, Math.round(u.stats.maxHp * 0.04)));
      }
      if (u.team === 'ALLY' && unitHasArmor(u, 'arm_bagua_robe') && hp > 0 && hp < u.stats.maxHp) {
        hp = Math.min(u.stats.maxHp, hp + Math.max(6, Math.round(u.stats.maxHp * 0.06)));
      }
      if (u.team === 'ALLY' && unitHasTreasure(u, 'bk_qingnang_med') && hp > 0 && hp < u.stats.maxHp) {
        hp = Math.min(u.stats.maxHp, hp + Math.max(5, Math.round(u.stats.maxHp * 0.04)));
      }
      if (u.team === 'ALLY' && (castleBuffs.hpRegenPct ?? 0) > 0 && hp > 0 && hp < u.stats.maxHp) {
        hp = Math.min(u.stats.maxHp, hp + Math.max(4, Math.round(u.stats.maxHp * ((castleBuffs.hpRegenPct ?? 0) / 100))));
      }

      const nextCd: Record<string, number> = {};
      for (const [k, v] of Object.entries(u.cooldowns)) if (v > 1) nextCd[k] = v - 1;
      const prevStatuses = u.statuses;
      const nextStatuses = u.statuses.map((s) => ({ ...s, turns: s.turns - 1 })).filter((s) => s.turns > 0);
      if (
        tile === 'SWAMP' &&
        hp > 0 &&
        TROOP_CLASSES[u.troopClass].family === 'CAVALRY' &&
        !u.equippedShipTemplateId &&
        u.specialRegimentId !== 'geumbum' &&
        !nextStatuses.some((s) => s.type === 'SLOW')
      ) {
        nextStatuses.push({ type: 'SLOW', turns: 1 });
      }
      const ccTick = tickUnitCcStateOnTurnEnd({ unit: u, prevStatuses, nextStatuses });
      const baseRegen = TROOP_CLASSES[u.troopClass].family === 'STRATEGIST' ? 18 : 12;
      const formRegen = u.team === 'ALLY' ? getFormationRowBonus(formationId, u.row, preset.formationLevel).spPerTurn : 0;
      const regSp = u.team === 'ALLY' && u.specialRegimentId ? getSpecialRegimentBonusesForLevel(u.specialRegimentId, u.specialRegimentLevel ?? 1).totals.spPerTurn ?? 0 : 0;
      const flagSp = u.team === 'ALLY' && u.strategicFlagId ? getStrategicFlagBonusesForLevel(u.strategicFlagId, u.strategicFlagLevel ?? 1, Boolean(u.strategicFlagHeirloomActive)).totals.spPerTurn ?? 0 : 0;
      const artSp = u.team === 'ALLY' && u.warArtId ? getWarArtBonusesForLevel(u.warArtId, u.warArtLevel ?? 1, Boolean(u.warArtHeirloomActive)).totals.spPerTurn ?? 0 : 0;
      const sealSp = u.team === 'ALLY' && u.commandSealId ? getCommandSealBonusesForLevel(u.commandSealId, u.commandSealLevel ?? 1, Boolean(u.commandSealHeirloomActive)).totals.spPerTurn ?? 0 : 0;
      const emblemSp =
        u.team === 'ALLY' && u.masterEmblemIds?.length
          ? Math.round(
              u.masterEmblemIds.reduce(
                (acc, eid) =>
                  acc +
                  (getMasterEmblemBonusesForLevel(eid, u.masterEmblemLevels?.[eid] ?? 1).spPerTurn ?? 0),
                0
              )
            )
          : 0;
      const horseSpRegen =
        u.team === 'ALLY' && (u.horseSkillIds?.length || u.horseUnlockedSkillIds?.length)
          ? getHeroHorseBonuses({
              grade: u.horseGrade ?? 'NORMAL',
              tier: u.horseTier,
              exclusiveHeroId: u.horseExclusiveHeroId,
              level: u.horseLevel ?? 1,
              hoofLevel: u.horseHoofLevel ?? 0,
              skillIds: u.horseSkillIds ?? [],
              unlockedSkillIds: u.horseUnlockedSkillIds,
              shinhaeng: u.horseShinhaeng,
              gwanhaeng: u.horseGwanhaeng,
            }, 0, u.heroId).spPerTurn
          : 0;
      const weaponArmorSp =
        u.team === 'ALLY'
          ? (unitHasWeapon(u, 'wpn_feather_fan') ? 6 : 0) +
            (unitHasWeapon(u, 'wpn_taigong_tome') ? 5 : 0) +
            (unitHasWeapon(u, 'wpn_seven_star_staff') ? 4 : 0) +
            (unitHasArmor(u, 'arm_bagua_robe') ? 5 : 0) +
            (unitHasTreasure(u, 'bk_mythic_hetu_luoshu') ? 8 : 0) +
            (unitHasTreasure(u, 'bk_taiping_yao') ? 5 : 0) +
            (unitHasTreasure(u, 'bk_sunzi_bingfa') ? 4 : 0) +
            (unitHasTreasure(u, 'rng_mythic_taiji') ? 7 : 0) +
            (unitHasTreasure(u, 'rng_imperial_dragon_ring') ? 6 : 0) +
            (unitHasTreasure(u, 'rng_qilin_signet') ? 4 : 0)
          : 0;
      let conduitRegen = 0;
      if (u.team === 'ALLY') {
        const nearbyStrat = livingStrategists.find((st) => st.uid !== u.uid && manhattanDist(st.x, st.y, u.x, u.y) <= 2);
        if (nearbyStrat) conduitRegen = nearbyStrat.troopClass === 'siege' ? 12 : 10;
      }
      const passiveSpRegen = u.team === 'ALLY' ? getUnitPassiveSkillCombatEffects(u).spRegenPerTurn : 0;
      const debuffRallySpRegen = u.team === 'ALLY' ? (u.debuffMitigation?.moraleSpPerTurn ?? 0) : 0;
      const unifiedColSpRegen = u.team === 'ALLY' ? (preset.unifiedCollectionBonuses?.spPerTurn ?? 0) : 0;
      return {
        ...u,
        hp,
        sp: Math.min(u.stats.maxSp, u.sp + baseRegen + formRegen + regSp + flagSp + artSp + sealSp + emblemSp + (u.team === 'ALLY' ? talismanSpRegen + relicSpRegen : 0) + horseSpRegen + weaponArmorSp + conduitRegen + passiveSpRegen + debuffRallySpRegen + unifiedColSpRegen),
        movedDistThisTurn: 0,
        hasMoved: false,
        hasActed: false,
        isGuarding: false,
        cooldowns: nextCd,
        statuses: nextStatuses,
        ...ccTick,
      };
    });

    if (!units.some((u) => u.team === 'ENEMY' && u.hp > 0)) {
      winner = 'ALLY';
      break;
    }
    if (!units.some((u) => u.team === 'ALLY' && u.hp > 0)) {
      winner = 'ENEMY';
      break;
    }
    turn++;
  }

  const finalAllies = units.filter((u) => u.team === 'ALLY');
  const aliveAllies = finalAllies.filter((u) => u.hp > 0);
  const allyHpPct = finalAllies.reduce((s, u) => s + u.hp, 0) / Math.max(1, finalAllies.reduce((s, u) => s + u.stats.maxHp, 0));
  const boss = enemies.find((e) => e.isBoss);

  return {
    winner,
    turns: Math.min(turn, MAX_TURNS),
    aliveCount: aliveAllies.length,
    totalAllies: finalAllies.length,
    allyHpPct: Math.round(allyHpPct * 100),
    enemyCount: enemies.length,
    bossLv: boss?.level ?? 0,
    bossHp: boss?.stats.maxHp ?? 0,
    bossAtk: boss?.stats.atk ?? 0,
    allyAvgHp: Math.round(allies.reduce((s, u) => s + u.stats.maxHp, 0) / allies.length),
    allyAvgAtk: Math.round(allies.reduce((s, u) => s + u.stats.atk, 0) / allies.length),
  };
}
