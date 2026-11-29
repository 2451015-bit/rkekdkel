import {
  ENEMY_TEMPLATES,
  GONGSUNZAN_MASTER_SKILL_META,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  SKILLS,
  TERRAIN_INFO,
  TROOP_CLASSES,
  createInitialBonds,
  generateSandboxMissions,
  isMasterEligibleHero,
  scaleMissionToDifficulty,
} from '../src/data/gameData';
import {
  BattleUnit,
  BuildingId,
  CitadelEdictId,
  FormationId,
  FormationSlot,
  HeroInstance,
  HeroPromotionTier,
  HorseInstance,
  InventoryItem,
  MissionDef,
  MissionDifficulty,
  SkillDef,
  SpecialRegimentState,
  TerrainType,
  TroopClassId,
} from '../src/types/game';
import {
  MAX_EQUIPPED_SKILLS,
  MAX_REGIMENT_LEVEL,
  NEGATIVE_STATUS_TYPES,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  evaluateCollections,
  getBaekmaCounterBlockChance,
  getBingzhouCritMultiplier,
  getBingzhouCritSplashProfile,
  getCastleGlobalBuffs,
  getCoveringSpearman,
  getEffectiveAttackRange,
  getElementMultiplier,
  getFormationRowBonus,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getHeroActiveTroopClass,
  getHeroAssignedHorse,
  getHeroAssignedSpecialRegiment,
  getHeroHorseBonuses,
  getHeroSpecialRegimentSkillIds,
  getHeroWeaponSkillIds,
  getReachableTiles,
  getSkillEffectiveSpCost,
  getSkillPowerMultiplier,
  getSpecialRegimentBonusesForLevel,
  getSquadSynergySummary,
  getSupportingArchers,
  getTroopMultiplier,
  getWonsaMaxAssistsPerTurn,
  getYeonjuArrowCount,
  isLubuBingzhouFullConditionActive,
  manhattanDist,
  normalizeSpecialRegiments,
  previewAttackDamage,
} from '../src/utils/combatMath';

const COLS = 8;
const ROWS = 5;
const LANE_Y = [0, 1, 3, 4];

const DEFAULT_BUILDINGS: Record<BuildingId, number> = {
  lumber_mill: 1,
  iron_mine: 1,
  stone_quarry: 1,
  imperial_forge: 0,
  war_academy: 0,
  grand_citadel: 0,
  book_hall: 0,
  war_shrine: 0,
};

function makeHero(
  id: string,
  opts: {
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
  const skillIds = [...new Set([...tpl.startingSkills, ...(opts.extraSkills ?? [])])].slice(0, MAX_EQUIPPED_SKILLS);
  const skLv = opts.skillLv ?? 1;
  const skillLevels: Record<string, number> = { [tpl.signatureSkillId]: skLv };
  for (const s of skillIds) skillLevels[s] = skLv;
  const b = opts.bookEach ?? 0;

  return {
    id,
    level: 1,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    bookBonusStats: { str: b, int: b, ldr: b, agi: b },
    promotionTier: opts.promo ?? 0,
    gongsunMasterRank: id === 'gongsunzan' ? (opts.promo ?? 0) : undefined,
    gongsunMasterSkillLevel: id === 'gongsunzan' ? skLv : undefined,
    elementLevel: opts.elemLv ?? 1,
    affection: (opts.promo ?? 0) * 50,
    legendAwakened: (opts.promo ?? 0) >= 4,
    troopClass: cls,
    unlockedClasses: [tpl.defaultClass, cls],
    equippedItems: {},
    equippedSkillIds: skillIds,
    learnedSkillIds: skillIds,
    skillLevels,
    activeTraits: [...tpl.innateTraits, ...((opts.promo ?? 0) >= 3 && tpl.awakenedTrait ? [tpl.awakenedTrait] : [])],
    awakenedTraitUnlocked: (opts.promo ?? 0) >= 3,
    battlesWon: 0,
    kills: 0,
    formationId: 'CRANE',
  };
}

function makeInventoryItem(templateId: string, idx: number): InventoryItem {
  return { instanceId: `sim_item_${templateId}_${idx}`, templateId, upgradeLevel: 0 };
}

interface PartyPreset {
  name: string;
  roster: Record<string, HeroInstance>;
  slots: FormationSlot[];
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  formationId: FormationId;
  formationLevel: number;
  edicts: CitadelEdictId[];
  specialRegiments: Record<string, SpecialRegimentState>;
  horses: HorseInstance[];
  bondLevel: 0 | 1 | 2 | 3;
}

function buildPreset(
  tier: 'STARTER_SHU' | 'STARTER_WEI' | 'STARTER_WU' | 'EARLY_MID' | 'MID_LATE' | 'ENDGAME_MED_BOOK' | 'ENDGAME_HIGH_BOOK'
): PartyPreset {
  const roster: Record<string, HeroInstance> = {};
  const inventory: InventoryItem[] = [];
  let specialRegiments = normalizeSpecialRegiments({});
  const horses: HorseInstance[] = [];

  if (tier === 'STARTER_SHU' || tier === 'STARTER_WEI' || tier === 'STARTER_WU') {
    const ids =
      tier === 'STARTER_SHU'
        ? ['liubei', 'guanyu', 'zhangfei']
        : tier === 'STARTER_WEI'
        ? ['caocao', 'simayi', 'zhaoyun']
        : ['zhouyu', 'sunshangxiang', 'zhaoyun'];
    ids.forEach((id) => (roster[id] = makeHero(id)));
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
    ids.forEach((id) => {
      roster[id] = makeHero(id, { promo: 1, elemLv: 3, bookEach: 3, skillLv: 2 });
    });
    const slots: FormationSlot[] = [
      { heroId: 'guanyu', row: 'FRONT', lane: 0 },
      { heroId: 'zhangfei', row: 'FRONT', lane: 1 },
      { heroId: 'zhaoyun', row: 'FRONT', lane: 2 },
      { heroId: 'liubei', row: 'BACK', lane: 0 },
      { heroId: 'zhugeliang', row: 'BACK', lane: 1 },
    ];
    return {
      name: 'EARLY_MID (5인 B등급·병서+3·스킬Lv2)',
      roster,
      slots,
      inventory,
      buildings: {
        lumber_mill: 2,
        iron_mine: 2,
        stone_quarry: 2,
        imperial_forge: 1,
        war_academy: 2,
        grand_citadel: 1,
        book_hall: 1,
        war_shrine: 1,
      },
      formationId: 'CRANE',
      formationLevel: 2,
      edicts: [],
      specialRegiments,
      horses,
      bondLevel: 1,
    };
  }

  if (tier === 'MID_LATE') {
    const specs: Array<[string, TroopClassId, string?]> = [
      ['guanyu', 'heavy_cavalry', 'wpn_qinglong_guandao'],
      ['zhangfei', 'halberdier'],
      ['zhaoyun', 'heavy_cavalry', 'wpn_dragon_spear'],
      ['caocao', 'blade_infantry'],
      ['liubei', 'shield_infantry', 'wpn_twin_swords'],
      ['zhugeliang', 'siege', 'wpn_feather_fan'],
      ['sunshangxiang', 'crossbowman', 'wpn_yeonju_wonsa_bow'],
    ];
    specs.forEach(([id, cls, wpn], idx) => {
      const h = makeHero(id, {
        promo: idx < 3 ? 3 : 2,
        elemLv: 6,
        bookEach: 10,
        skillLv: 4,
        troopClass: cls,
        extraSkills: ['tac_iron_aegis', 'tac_battle_medic'],
      });
      if (wpn && ITEM_TEMPLATES[wpn]) {
        const inv = makeInventoryItem(wpn, idx);
        inventory.push(inv);
        h.equippedItems.WEAPON = inv.instanceId;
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
      name: 'MID_LATE (7인 A~S·2차병종·전속무기·병서+10)',
      roster,
      slots,
      inventory,
      buildings: {
        lumber_mill: 3,
        iron_mine: 3,
        stone_quarry: 3,
        imperial_forge: 3,
        war_academy: 3,
        grand_citadel: 3,
        book_hall: 3,
        war_shrine: 3,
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
  const specs: Array<[string, TroopClassId, string?, string?]> = [
    ['lubu', 'heavy_cavalry', 'wpn_fangtian_halberd', 'bingzhou_wolf'],
    ['guanyu', 'heavy_cavalry', 'wpn_qinglong_guandao', 'hamjin'],
    ['zhangfei', 'halberdier', undefined, 'yeonin_hohyo'],
    ['zhaoyun', 'heavy_cavalry', 'wpn_dragon_spear', 'baekma'],
    ['liubei', 'shield_infantry', 'wpn_twin_swords', 'baegibyeong'],
    ['zhugeliang', 'siege', 'wpn_feather_fan', 'haebeon'],
    ['sunshangxiang', 'crossbowman', 'wpn_yeonju_wonsa_bow', 'gongyaoji_guard'],
    ['caocao', 'blade_infantry', undefined, 'hopyogi'],
  ];
  specs.forEach(([id, cls, wpn, regId], idx) => {
    const h = makeHero(id, {
      promo: 5,
      elemLv: 10,
      bookEach,
      skillLv: 9,
      troopClass: cls,
      extraSkills: ['tac_iron_aegis', 'tac_battle_medic'],
    });
    if (wpn && ITEM_TEMPLATES[wpn]) {
      const inv = makeInventoryItem(wpn, idx);
      inventory.push(inv);
      h.equippedItems.WEAPON = inv.instanceId;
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
      grade: 'LEGEND',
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
    name: `${tier} (8인 S★★·Lv9전설스킬·만렙군마·만렙특수부대·성채Lv5)`,
    roster,
    slots,
    inventory,
    buildings: {
      lumber_mill: 5,
      iron_mine: 5,
      stone_quarry: 5,
      imperial_forge: 5,
      war_academy: 5,
      grand_citadel: 5,
      book_hall: 5,
      war_shrine: 5,
    },
    formationId: 'CRANE',
    formationLevel: 5,
    edicts: ['WAR_FURY', 'IRON_GUARD'],
    specialRegiments,
    horses,
    bondLevel: 3,
  };
}

function getAvgPartyLevel(roster: Record<string, HeroInstance>): number {
  const list = Object.values(roster);
  if (list.length === 0) return 1;
  const total = list.reduce((acc, h) => {
    const b = h.bookBonusStats;
    const bookSum = (b?.str ?? 0) + (b?.int ?? 0) + (b?.ldr ?? 0) + (b?.agi ?? 0);
    return acc + h.level + (h.promotionTier ?? 0) * 2 + Math.floor(bookSum / 4);
  }, 0);
  return total / list.length;
}

function simulateMission(preset: PartyPreset, mission: MissionDef) {
  const bonds = createInitialBonds();
  if (preset.bondLevel > 0) {
    const aff = preset.bondLevel === 3 ? 250 : preset.bondLevel === 2 ? 140 : 70;
    for (const k of Object.keys(bonds)) {
      bonds[k] = { ...bonds[k], affinity: aff, level: preset.bondLevel };
    }
  }

  const tiles: TerrainType[][] = mission.tiles.map((r) => [...r]);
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
  };
  const castleBuffs = getCastleGlobalBuffs(preset.buildings);
  const edictSet = new Set(preset.edicts);
  const activeHeroIds = preset.slots.map((s) => s.heroId);
  const squadSynergies = getSquadSynergySummary(activeHeroIds);
  const synAtkPct = squadSynergies.reduce((acc, s) => acc + s.atkPct, 0);
  const synMagPct = squadSynergies.reduce((acc, s) => acc + s.magPct, 0);
  const synDefPct = squadSynergies.reduce((acc, s) => acc + s.defPct, 0);
  const synHpPct = squadSynergies.reduce((acc, s) => acc + s.hpPct, 0);
  const synStartSp = squadSynergies.reduce((acc, s) => acc + s.startSp, 0);
  const synCrit = squadSynergies.reduce((acc, s) => acc + s.critBonus, 0);
  const colEval = evaluateCollections(preset.roster, preset.inventory);
  const hasAuraTeam = preset.slots.some((s) => preset.roster[s.heroId]?.activeTraits.includes('benevolent_aura'));

  const allies: BattleUnit[] = preset.slots.map((slot) => {
    const hero = preset.roster[slot.heroId];
    const tpl = HERO_TEMPLATES[slot.heroId];
    const activeTroopClass = getHeroActiveTroopClass(hero, preset.inventory);
    const assignedReg = getHeroAssignedSpecialRegiment(slot.heroId, preset.specialRegiments);
    const assignedHorse = getHeroAssignedHorse(slot.heroId, preset.horses);
    const horseBonuses = getHeroHorseBonuses(assignedHorse);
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
      horses: preset.horses,
    });
    const masterEligible = isMasterEligibleHero(slot.heroId);
    const startSp = Math.min(
      derived.maxSp,
      50 +
        (hasAuraTeam ? 15 : 0) +
        synStartSp +
        colEval.bonuses.startSp +
        (assignedReg?.bonuses.totals.startSp ?? 0) +
        horseBonuses.startSp +
        (edictSet.has('SWIFT_MARCH') ? 25 : 0)
    );
    const weaponInstId = hero.equippedItems?.WEAPON;
    const weaponInv = weaponInstId ? preset.inventory.find((i) => i.instanceId === weaponInstId) : undefined;
    const equippedWeaponTemplateId = weaponInv?.templateId;
    const regGrantedSkills = getHeroSpecialRegimentSkillIds(assignedReg?.def.id);
    const weaponGrantedSkills = getHeroWeaponSkillIds(equippedWeaponTemplateId);
    const mergedEquippedSkills = [
      ...new Set([
        ...hero.equippedSkillIds,
        ...(masterEligible ? [GONGSUNZAN_MASTER_SKILL_META.id] : []),
        ...regGrantedSkills,
        ...weaponGrantedSkills,
      ]),
    ];
    const heroSkillLevels = { ...hero.skillLevels };
    if (masterEligible) heroSkillLevels[GONGSUNZAN_MASTER_SKILL_META.id] = 1;
    for (const rsid of [...regGrantedSkills, ...weaponGrantedSkills]) {
      if (!heroSkillLevels[rsid]) heroSkillLevels[rsid] = 1;
    }

    return {
      uid: `ally_${slot.heroId}`,
      heroId: slot.heroId,
      name: tpl.name,
      title: tpl.title,
      portraitUrl: tpl.portraitUrl,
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
      equippedWeaponTemplateId,
      str: core.str,
      ldr: core.ldr,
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
      equippedSkillIds: mergedEquippedSkills,
      signatureSkillId: tpl.signatureSkillId,
      skillLevels: heroSkillLevels,
      specialRegimentId: assignedReg?.def.id,
      specialRegimentLevel: assignedReg?.bonuses.level,
      specialRegimentHeirloomActive: assignedReg?.isHeirloom,
      horseId: assignedHorse?.id,
      horseName: assignedHorse?.name,
      horseLevel: assignedHorse?.level,
      horseHoofLevel: assignedHorse?.hoofLevel,
      horseSkillIds: assignedHorse?.skillIds,
    };
  });

  const fallbackEnemy = Object.values(ENEMY_TEMPLATES)[0];
  const enemies: BattleUnit[] = mission.enemies.map((e, idx) => {
    const tpl = ENEMY_TEMPLATES[e.enemyTemplateId] ?? fallbackEnemy;
    const derived = calculateEnemyDerived(tpl.id, e.troopClass, e.level, e.isBoss, mission.difficulty);
    const eqSkills = e.equippedSkillIds ?? tpl.equippedSkillIds ?? [];
    const skLv = e.skillGradeLevel ?? (mission.difficulty >= 5 ? 5 : e.isBoss ? 3 : 2);
    const skillLevels: Record<string, number> = {};
    for (const sid of [tpl.signatureSkillId, ...eqSkills]) {
      if (sid) skillLevels[sid] = skLv;
    }
    const enemyTraits = e.isBoss ? [...tpl.innateTraits] : tpl.innateTraits.slice(0, 1);
    if (mission.difficulty >= 5 && !enemyTraits.includes('iron_bulwark')) enemyTraits.push('iron_bulwark');
    if (mission.difficulty >= 7 && e.isBoss && !enemyTraits.includes('one_vs_thousand')) enemyTraits.push('one_vs_thousand');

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

  let units: BattleUnit[] = [...allies, ...enemies];
  const enragedBossUids = new Set<string>();
  let wonsaTurnUses = 0;
  const nanchamUsedUids = new Set<string>();

  const applyStatus = (u: BattleUnit, type: BattleUnit['statuses'][number]['type'], turns: number) => {
    u.statuses = [...u.statuses.filter((s) => s.type !== type), { type, turns }];
  };

  const applyDamageWithCover = (targetRef: BattleUnit, rawDamage: number, isMelee: boolean) => {
    if (targetRef.team === 'ALLY') {
      const baegibyeong = units.find(
        (u) => u.team === 'ALLY' && u.uid !== targetRef.uid && u.hp > 0 && u.specialRegimentId === 'baegibyeong' && u.specialRegimentHeirloomActive && manhattanDist(u.x, u.y, targetRef.x, targetRef.y) <= 1
      );
      const spear = isMelee ? getCoveringSpearman(targetRef, units) : null;
      const guard = baegibyeong ?? spear;
      if (guard) {
        const absorbPct = baegibyeong ? 0.38 : spear!.troopClass === 'halberdier' ? 0.32 : 0.25;
        const absorbed = Math.max(4, Math.round(rawDamage * absorbPct));
        const net = Math.max(4, rawDamage - absorbed);
        targetRef.hp = Math.max(0, targetRef.hp - net);
        guard.hp = Math.max(0, guard.hp - absorbed);
        return;
      }
    }
    targetRef.hp = Math.max(0, targetRef.hp - rawDamage);
  };

  const runSkill = (caster: BattleUnit, skill: SkillDef, tx: number, ty: number) => {
    const skillLv = caster.skillLevels[skill.id] ?? 1;
    caster.sp = Math.max(0, caster.sp - getSkillEffectiveSpCost(skill, skillLv));
    caster.cooldowns = { ...caster.cooldowns, [skill.id]: skill.cooldown };
    caster.hasActed = true;
    caster.hasMoved = true;

    const affected = units.filter((u) => u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= skill.aoeRadius);

    if (skill.type === 'HEAL') {
      const scaleMult = getSkillPowerMultiplier(skillLv);
      for (const ally of affected.filter((u) => u.team === caster.team)) {
        const healAmt = Math.round(caster.stats.mag * skill.powerRatio * scaleMult * 0.9 + 45);
        ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
        if (skill.id === 'tac_calm') ally.statuses = ally.statuses.filter((s) => !NEGATIVE_STATUS_TYPES.includes(s.type));
        if (skill.statusEffect) applyStatus(ally, skill.statusEffect, skill.statusDuration ?? 2);
      }
      return;
    }

    if (skill.type === 'SUPPORT') {
      for (const ally of affected.filter((u) => u.team === caster.team)) {
        if (skill.statusEffect) applyStatus(ally, skill.statusEffect, skill.statusDuration ?? 2);
        if (skill.id === 'tac_iron_aegis') applyStatus(ally, 'DEF_UP', 2);
        if (skill.id === 'sig_hegemon_command' || skill.id === 'sig_minister_scheme') applyStatus(ally, 'SHIELD', 2);
      }
      return;
    }

    const castForm: FormationId = caster.team === 'ALLY' ? formationId : enemyFormationId;
    const casterTerrain = tiles[caster.y][caster.x];
    const targets = affected.filter((u) => u.team !== caster.team);

    if (skill.id === 'wpn_yeonju' && targets.length > 0) {
      const targetEnemy = targets[0];
      const arrowCount = getYeonjuArrowCount(caster.str ?? 18);
      for (let shot = 0; shot < arrowCount; shot++) {
        if (targetEnemy.hp <= 0) break;
        const preview = previewAttackDamage({
          attacker: caster,
          defender: targetEnemy,
          allUnits: units,
          bonds,
          weather: mission.weather,
          targetTerrain: tiles[targetEnemy.y][targetEnemy.x],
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
        if (preview.estimatedCritRate > 0 && Math.random() * 100 < preview.estimatedCritRate) {
          dmg = Math.round(dmg * getBingzhouCritMultiplier(caster, castForm));
        }
        targetEnemy.hp = Math.max(0, targetEnemy.hp - Math.max(8, dmg));
      }
      return;
    }

    for (const enemy of targets) {
      const defForm: FormationId = enemy.team === 'ALLY' ? formationId : enemyFormationId;
      const preview = previewAttackDamage({
        attacker: caster,
        defender: enemy,
        allUnits: units,
        bonds,
        weather: mission.weather,
        targetTerrain: tiles[enemy.y][enemy.x],
        attackerTerrain: casterTerrain,
        skill,
        formationId: castForm,
        attackerFormationId: castForm,
        defenderFormationId: defForm,
        formationLevel: castForm === formationId ? preset.formationLevel : enemyFormationLv,
        formationLevels,
      });
      let dmg =
        caster.team === 'ALLY' && castleBuffs.skillDmgPct > 0
          ? Math.round(preview.estimatedDamage * (1 + castleBuffs.skillDmgPct / 100))
          : preview.estimatedDamage;
      if (preview.estimatedCritRate > 0 && Math.random() * 100 < preview.estimatedCritRate) {
        dmg = Math.round(dmg * getBingzhouCritMultiplier(caster, caster.team === 'ALLY' ? castForm : undefined));
      }
      enemy.hp = Math.max(0, enemy.hp - dmg);
      if (enemy.hp > 0 && skill.statusEffect) applyStatus(enemy, skill.statusEffect, skill.statusDuration ?? 2);
    }
  };

  const runBasicAttack = (attacker: BattleUnit, defender: BattleUnit) => {
    const attForm: FormationId = attacker.team === 'ALLY' ? formationId : enemyFormationId;
    const defForm: FormationId = defender.team === 'ALLY' ? formationId : enemyFormationId;
    const targetTerrain = tiles[defender.y][defender.x];
    const attackerTerrain = tiles[attacker.y][attacker.x];
    const preview = previewAttackDamage({
      attacker,
      defender,
      allUnits: units,
      bonds,
      weather: mission.weather,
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
      (mission.weather === 'FOG' ? 10 : 0) +
      (defender.traits.includes('phantom_step') && targetTerrain === 'FOREST' ? 15 : 0);

    let dmg = preview.estimatedDamage;
    let isCrit = false;
    if (Math.random() * 100 < Math.max(0, Math.min(45, evadeChance - 12))) {
      dmg = Math.round(dmg * 0.45);
    } else if (Math.random() * 100 < preview.estimatedCritRate) {
      isCrit = true;
      dmg = Math.round(dmg * getBingzhouCritMultiplier(attacker, attacker.team === 'ALLY' ? attForm : undefined));
    }

    defender.hp = Math.max(0, defender.hp - dmg);
    attacker.hasActed = true;
    attacker.hasMoved = true;
    attacker.sp = Math.min(attacker.stats.maxSp, attacker.sp + 12);

    if (attacker.traits.includes('fire_master') && attacker.element === 'FIRE' && defender.hp > 0) {
      applyStatus(defender, 'BURN', 2);
    }
    if (attacker.team === 'ALLY' && attacker.horseSkillIds?.length) {
      const hb = getHeroHorseBonuses({
        grade: 'LEGEND',
        level: attacker.horseLevel ?? 10,
        hoofLevel: attacker.horseHoofLevel ?? 5,
        skillIds: attacker.horseSkillIds,
      });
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
    if (attacker.team === 'ALLY' && attacker.equippedWeaponTemplateId === 'wpn_dragon_spear' && !nanchamUsedUids.has(attacker.uid)) {
      nanchamUsedUids.add(attacker.uid);
      const nDmg = Math.max(10, Math.round(attacker.stats.atk * 0.15));
      for (const adj of units.filter((u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1)) {
        adj.hp = Math.max(0, adj.hp - nDmg);
      }
    }
    if (defender.hp > 0 && attacker.team === 'ALLY') {
      const archers = getSupportingArchers(attacker, defender, units, tiles);
      for (const archer of archers.slice(0, 2)) {
        if (defender.hp <= 0) break;
        const isGong = archer.specialRegimentId === 'gongyaoji_guard' && archer.specialRegimentHeirloomActive;
        const ratio = isGong ? 0.6 : archer.troopClass === 'crossbowman' ? 0.38 : 0.32;
        defender.hp = Math.max(0, defender.hp - Math.max(10, Math.round(archer.stats.atk * ratio)));
      }
      if (defender.hp > 0) {
        const bowHelper = units.find(
          (u) =>
            u.team === 'ALLY' &&
            u.uid !== attacker.uid &&
            u.hp > 0 &&
            u.equippedWeaponTemplateId === 'wpn_yeonju_wonsa_bow' &&
            manhattanDist(u.x, u.y, defender.x, defender.y) <= Math.max(3, getEffectiveAttackRange(u, tiles[u.y][u.x])) &&
            wonsaTurnUses < getWonsaMaxAssistsPerTurn(u.str ?? 18)
        );
        if (bowHelper) {
          wonsaTurnUses++;
          defender.hp = Math.max(0, defender.hp - Math.max(12, Math.round(bowHelper.stats.atk * 0.48)));
        }
      }
    }

    const defEffRange = getEffectiveAttackRange(defender, tiles[defender.y][defender.x]);
    if (
      defender.hp > 0 &&
      !attacker.traits.includes('phantom_step') &&
      !defender.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
      manhattanDist(attacker.x, attacker.y, defender.x, defender.y) <= defEffRange
    ) {
      const blockCh = attacker.team === 'ALLY' ? getBaekmaCounterBlockChance(attacker) : 0;
      if (!(blockCh > 0 && Math.random() < blockCh)) {
        const counterPrev = previewAttackDamage({
          attacker: defender,
          defender: attacker,
          allUnits: units,
          bonds,
          weather: mission.weather,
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
        applyDamageWithCover(attacker, Math.max(8, Math.round(counterPrev.estimatedDamage * counterMult)), defEffRange === 1);
      }
    }
  };

  let turn = 1;
  const MAX_TURNS = 30;
  let winner: 'ALLY' | 'ENEMY' | 'DRAW' = 'DRAW';

  while (turn <= MAX_TURNS) {
    wonsaTurnUses = 0;
    nanchamUsedUids.clear();

    const readyAllies = units.filter(
      (u) => u.team === 'ALLY' && u.hp > 0 && !u.hasActed && !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
    );
    for (const ally of readyAllies) {
      if (ally.hp <= 0) continue;
      const aliveEnemies = units.filter((u) => u.team === 'ENEMY' && u.hp > 0);
      if (aliveEnemies.length === 0) break;

      const allyAllSkillIds = [
        ...(isMasterEligibleHero(ally.heroId) ? [GONGSUNZAN_MASTER_SKILL_META.id] : []),
        ally.signatureSkillId,
        ...ally.equippedSkillIds,
        ...getHeroSpecialRegimentSkillIds(ally.specialRegimentId),
        ...getHeroWeaponSkillIds(ally.equippedWeaponTemplateId),
      ];

      const healSk = allyAllSkillIds
        .map((sid) => SKILLS[sid])
        .find((sk): sk is SkillDef => {
          if (!sk || sk.isPassive || sk.type !== 'HEAL') return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          return (ally.cooldowns[sk.id] ?? 0) === 0 && ally.sp >= getSkillEffectiveSpCost(sk, lv);
        });
      if (healSk) {
        const injured = units.find(
          (u) =>
            u.team === 'ALLY' &&
            u.hp > 0 &&
            u.hp <= u.stats.maxHp * 0.58 &&
            manhattanDist(ally.x, ally.y, u.x, u.y) <= healSk.range
        );
        if (injured) {
          runSkill(ally, healSk, injured.x, injured.y);
          continue;
        }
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

      const curEffRange = getEffectiveAttackRange(ally, tiles[ally.y][ally.x]);
      const curDist = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);
      if (curDist > curEffRange && !ally.hasMoved) {
        let bestPos = { x: ally.x, y: ally.y };
        let bestD = curDist;
        const reach = getReachableTiles({ unit: ally, units, tiles, cols: COLS, rows: ROWS });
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
        .map((sid) => SKILLS[sid])
        .filter((sk): sk is SkillDef => {
          if (!sk || sk.isPassive || (sk.type !== 'PHYSICAL' && sk.type !== 'STRATAGEM')) return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          return (ally.cooldowns[sk.id] ?? 0) === 0 && ally.sp >= getSkillEffectiveSpCost(sk, lv) && distAfterMove <= sk.range;
        });

      const newEffRange = getEffectiveAttackRange(ally, tiles[ally.y][ally.x]);
      if (allySkills.length > 0) {
        const chosen = [...allySkills].sort((a, b) => (b.powerRatio * 100 + b.aoeRadius * 20) - (a.powerRatio * 100 + a.aoeRadius * 20))[0];
        runSkill(ally, chosen, bestTarget.x, bestTarget.y);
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

      if (enemy.isBoss && mission.difficulty >= 3 && enemy.hp <= enemy.stats.maxHp * 0.58 && !enragedBossUids.has(enemy.uid)) {
        enragedBossUids.add(enemy.uid);
        applyStatus(enemy, 'ATK_UP', 2);
        if (mission.difficulty >= 5) applyStatus(enemy, 'SHIELD', 1);
        enemy.sp = mission.difficulty >= 7 ? enemy.stats.maxSp : Math.min(enemy.stats.maxSp, enemy.sp + 40);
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
        const injuredComrade = units
          .filter(
            (u) =>
              u.team === 'ENEMY' &&
              u.hp > 0 &&
              (u.hp <= u.stats.maxHp * 0.72 || (healSkill.id === 'tac_calm' && u.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type)))) &&
              manhattanDist(enemy.x, enemy.y, u.x, u.y) <= healSkill.range
          )
          .sort((a, b) => (a.isBoss ? -0.18 : 0) + a.hp / a.stats.maxHp - ((b.isBoss ? -0.18 : 0) + b.hp / b.stats.maxHp))[0];
        if (injuredComrade) {
          runSkill(enemy, healSkill, injuredComrade.x, injuredComrade.y);
          continue;
        }
      }

      const supportSkill = readyEnemySkills.find((sk) => sk.type === 'SUPPORT');
      if (supportSkill && !enemy.statuses.some((s) => s.type === supportSkill.statusEffect)) {
        runSkill(enemy, supportSkill, enemy.x, enemy.y);
        continue;
      }

      const aliveAllies = units.filter((u) => u.team === 'ALLY' && u.hp > 0);
      if (aliveAllies.length === 0) break;

      const enemyBaseEffRange = getEffectiveAttackRange(enemy, tiles[enemy.y][enemy.x]);
      let bestAlly = aliveAllies[0];
      let bestScore = -99999;
      for (const a of aliveAllies) {
        const d = manhattanDist(enemy.x, enemy.y, a.x, a.y);
        const troopMult = getTroopMultiplier(enemy.troopClass, a.troopClass).mult;
        const elemMult = getElementMultiplier(enemy.element, a.element, mission.weather, tiles[a.y][a.x]).mult;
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
          t === 'FORTRESS' ? 24 : t === 'MOUNTAIN' ? 18 : t === 'FOREST' ? 14 : t === 'SCORCHED' ? -20 : 0;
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
            return canHit + optBonus + safeDist - Math.abs(dToTarget - enemyBaseEffRange) * 8 + terrainCoverScore(tiles[py][px]);
          }
          const inHitRange = dToTarget <= enemyBaseEffRange ? 90 : 0;
          const cavBonus = TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY' ? Math.min(20, manhattanDist(enemy.x, enemy.y, px, py) * 5) : 0;
          return inHitRange - dToTarget * 22 + cavBonus + terrainCoverScore(tiles[py][px]);
        };
        let bestPos = { x: enemy.x, y: enemy.y };
        let bestPosScore = scorePos(enemy.x, enemy.y);
        const reach = getReachableTiles({ unit: enemy, units, tiles, cols: COLS, rows: ROWS });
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
      } else if (newDist <= getEffectiveAttackRange(enemy, tiles[enemy.y][enemy.x])) {
        const forecast = previewAttackDamage({
          attacker: enemy,
          defender: bestAlly,
          allUnits: units,
          bonds,
          weather: mission.weather,
          targetTerrain: tiles[bestAlly.y][bestAlly.x],
          attackerTerrain: tiles[enemy.y][enemy.x],
          formationId: enemyFormationId,
          attackerFormationId: enemyFormationId,
          defenderFormationId: formationId,
          formationLevel: enemyFormationLv,
          formationLevels,
        });
        let dmg = forecast.estimatedDamage;
        if (forecast.estimatedCritRate > 0 && Math.random() * 100 < forecast.estimatedCritRate) {
          dmg = Math.round(dmg * 1.55);
        }
        applyDamageWithCover(bestAlly, dmg, TROOP_CLASSES[enemy.troopClass].attackRange === 1);

        const allyEffRange = getEffectiveAttackRange(bestAlly, tiles[bestAlly.y][bestAlly.x]);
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
            weather: mission.weather,
            targetTerrain: tiles[enemy.y][enemy.x],
            attackerTerrain: tiles[bestAlly.y][bestAlly.x],
            formationId,
            attackerFormationId: formationId,
            defenderFormationId: enemyFormationId,
            formationLevel: preset.formationLevel,
            formationLevels,
          });
          const isSpearVsCav = TROOP_CLASSES[bestAlly.troopClass].family === 'SPEAR' && TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY';
          const cMult = isSpearVsCav ? (bestAlly.troopClass === 'halberdier' ? 1.15 : 1.0) : 0.52;
          enemy.hp = Math.max(0, enemy.hp - Math.max(10, Math.round(counterForecast.estimatedDamage * cMult)));
        }
      }
    }

    if (!units.some((u) => u.team === 'ALLY' && u.hp > 0)) {
      winner = 'ENEMY';
      break;
    }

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
      const tile = tiles[u.y][u.x];
      if (tile === 'FORTRESS') hp = Math.min(u.stats.maxHp, hp + Math.round(u.stats.maxHp * 0.06));
      else if (tile === 'SCORCHED') hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.07));
      if (u.statuses.some((s) => s.type === 'BURN')) {
        const burnMult = mission.weather === 'WIND' ? 1.25 : mission.weather === 'RAIN' ? 0.65 : 1.0;
        hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.08 * burnMult));
      }
      if (u.statuses.some((s) => s.type === 'ROUT')) {
        hp = Math.max(0, hp - Math.max(8, Math.round(u.stats.maxHp * 0.08)));
      }
      const nextCd: Record<string, number> = {};
      for (const [k, v] of Object.entries(u.cooldowns)) if (v > 1) nextCd[k] = v - 1;
      const nextStatuses = u.statuses.map((s) => ({ ...s, turns: s.turns - 1 })).filter((s) => s.turns > 0);
      const baseRegen = TROOP_CLASSES[u.troopClass].family === 'STRATEGIST' ? 18 : 12;
      const formRegen = u.team === 'ALLY' ? getFormationRowBonus(formationId, u.row, preset.formationLevel).spPerTurn : 0;
      const regSp = u.team === 'ALLY' && u.specialRegimentId ? getSpecialRegimentBonusesForLevel(u.specialRegimentId, u.specialRegimentLevel ?? 1).totals.spPerTurn ?? 0 : 0;
      const horseSp = u.team === 'ALLY' && u.horseSkillIds?.length ? 0 : 0;
      let conduitRegen = 0;
      if (u.team === 'ALLY') {
        const nearbyStrat = livingStrategists.find((st) => st.uid !== u.uid && manhattanDist(st.x, st.y, u.x, u.y) <= 2);
        if (nearbyStrat) conduitRegen = nearbyStrat.troopClass === 'siege' ? 12 : 10;
      }
      return {
        ...u,
        hp,
        sp: Math.min(u.stats.maxSp, u.sp + baseRegen + formRegen + regSp + horseSp + conduitRegen),
        movedDistThisTurn: 0,
        hasMoved: false,
        hasActed: false,
        isGuarding: false,
        cooldowns: nextCd,
        statuses: nextStatuses,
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

function runNativeAndScaledSuite() {
  console.log('=== PART A: NATIVE MISSIONS (generateSandboxMissions directly, avg across seeds 1..10) ===');
  const presets: Array<Parameters<typeof buildPreset>[0]> = [
    'STARTER_SHU',
    'EARLY_MID',
    'MID_LATE',
    'ENDGAME_MED_BOOK',
    'ENDGAME_HIGH_BOOK',
  ];

  for (const tier of presets) {
    const preset = buildPreset(tier);
    const avgLv = getAvgPartyLevel(preset.roster);
    console.log(`\n--- ${preset.name} (avgPartyLv=${avgLv.toFixed(1)}) ---`);
    console.log('Diff | NativeCount | WinRate | AvgTurns | Survivors | AllyHP% | EnemyCnt | BossLv | BossHP | BossATK | AllyHP | AllyATK');

    const byDiff = new Map<MissionDifficulty, ReturnType<typeof simulateMission>[]>();
    for (let seed = 1; seed <= 8; seed++) {
      const missions = generateSandboxMissions(avgLv, seed);
      for (const m of missions) {
        const res = simulateMission(preset, m);
        const list = byDiff.get(m.difficulty) ?? [];
        list.push(res);
        byDiff.set(m.difficulty, list);
      }
    }

    const sortedDiffs = [...byDiff.keys()].sort((a, b) => a - b);
    for (const d of sortedDiffs) {
      const list = byDiff.get(d)!;
      const wins = list.filter((r) => r.winner === 'ALLY').length;
      const wr = Math.round((wins / list.length) * 100);
      const at = (list.reduce((s, r) => s + r.turns, 0) / list.length).toFixed(1);
      const al = (list.reduce((s, r) => s + r.aliveCount, 0) / list.length).toFixed(1);
      const hp = Math.round(list.reduce((s, r) => s + r.allyHpPct, 0) / list.length);
      const s0 = list[0];
      console.log(
        `  D${String(d).padEnd(2)} | ${String(list.length).padStart(11)} | ${String(wr + '%').padStart(6)} | ${at.padStart(8)} | ${(al + '/' + s0.totalAllies).padStart(9)} | ${String(hp + '%').padStart(7)} | ${String(s0.enemyCount).padStart(8)} | ${String(s0.bossLv).padStart(6)} | ${String(s0.bossHp).padStart(6)} | ${String(s0.bossAtk).padStart(7)} | ${String(s0.allyAvgHp).padStart(6)} | ${String(s0.allyAvgAtk).padStart(7)}`
      );
    }
  }
}

runNativeAndScaledSuite();
