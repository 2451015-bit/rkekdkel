import {
  CASTLE_BUILDINGS,
  ELEMENT_INFO,
  FORMATIONS,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  TERRAIN_INFO,
  TROOP_CLASSES,
  WEATHER_INFO,
  makePairKey,
} from '../data/gameData';
import {
  BattleUnit,
  BondState,
  BuildingId,
  CoreStats,
  DerivedStats,
  ElementType,
  FormationId,
  GlobalCastleBuffs,
  HeroInstance,
  InventoryItem,
  SkillDef,
  TerrainType,
  TroopClassId,
  WeatherType,
} from '../types/game';

export interface FormationRowBonus {
  atkMult: number;
  magMult: number;
  defMult: number;
  hpMult: number;
  critBonus: number;
  dmgTakenMult: number;
  moveBonus: number;
  spPerTurn: number;
  skillMult: number;
}

export function getFormationRowBonus(
  formationId: FormationId | undefined,
  row: 'FRONT' | 'BACK'
): FormationRowBonus {
  const base: FormationRowBonus = {
    atkMult: 1,
    magMult: 1,
    defMult: 1,
    hpMult: 1,
    critBonus: 0,
    dmgTakenMult: 1,
    moveBonus: 0,
    spPerTurn: 0,
    skillMult: 1,
  };

  switch (formationId) {
    case 'CRANE':
      if (row === 'FRONT') {
        base.defMult = 1.08;
      } else {
        base.atkMult = 1.14;
        base.magMult = 1.14;
      }
      break;
    case 'FISH':
      if (row === 'FRONT') {
        base.atkMult = 1.14;
        base.critBonus = 6;
      } else {
        base.critBonus = 5;
      }
      break;
    case 'SQUARE':
      if (row === 'FRONT') {
        base.defMult = 1.16;
        base.hpMult = 1.08;
      } else {
        base.dmgTakenMult = 0.88;
        base.spPerTurn = 4;
      }
      break;
    case 'CRESCENT':
      if (row === 'FRONT') {
        base.moveBonus = 1;
        base.atkMult = 1.08;
      } else {
        base.skillMult = 1.12;
      }
      break;
    default:
      break;
  }

  return base;
}

export interface SquadSynergyBonus {
  id: string;
  name: string;
  desc: string;
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  startSp: number;
  critBonus: number;
}

export function getSquadSynergySummary(heroIds: string[]): SquadSynergyBonus[] {
  const set = new Set(heroIds);
  const active: SquadSynergyBonus[] = [];

  if (set.has('liubei') && set.has('guanyu') && set.has('zhangfei')) {
    active.push({
      id: 'syn_peach_oath',
      name: '도원삼결의',
      desc: '유비·관우·장비 동시 출정 — 전 아군 최대병력 +8% · 공격력 +8%',
      atkPct: 8,
      magPct: 0,
      defPct: 5,
      hpPct: 8,
      startSp: 6,
      critBonus: 3,
    });
  }

  const shuVanguardCount = ['guanyu', 'zhangfei', 'zhaoyun'].filter((id) => set.has(id)).length;
  if (shuVanguardCount >= 2) {
    active.push({
      id: 'syn_five_tigers',
      name: '오호대장군의 기개',
      desc: '관우·장비·조운 중 2인 이상 편성 — 전 아군 공격 +8% · 치명타 +5%',
      atkPct: 8,
      magPct: 0,
      defPct: 0,
      hpPct: 0,
      startSp: 0,
      critBonus: 5,
    });
  }

  if (set.has('caocao') && set.has('simayi')) {
    active.push({
      id: 'syn_wei_strategists',
      name: '위나라 패업군',
      desc: '조조·사마의 동시 출정 — 전 아군 책략 +10% · 방어 +8%',
      atkPct: 0,
      magPct: 10,
      defPct: 8,
      hpPct: 0,
      startSp: 6,
      critBonus: 0,
    });
  }

  if (set.has('zhouyu') && set.has('sunshangxiang')) {
    active.push({
      id: 'syn_wu_fire',
      name: '강동 적벽 화공단',
      desc: '주유·손상향 동시 출정 — 전 아군 책략 +8% · 치명타 +6%',
      atkPct: 4,
      magPct: 8,
      defPct: 0,
      hpPct: 0,
      startSp: 5,
      critBonus: 6,
    });
  }

  if (heroIds.length >= 6) {
    active.push({
      id: 'syn_grand_army',
      name: '팔진 대군단 사기',
      desc: '6인 이상 대편성 출정 — 전 아군 공·책·방 +6% · 개전 기력 +10',
      atkPct: 6,
      magPct: 6,
      defPct: 6,
      hpPct: 5,
      startSp: 10,
      critBonus: 0,
    });
  }

  return active;
}

export function getRequiredExpForNextLevel(level: number): number {
  return 100 + (level - 1) * 55;
}

export function getBuildingUpgradeCost(id: BuildingId, currentLevel: number) {
  const def = CASTLE_BUILDINGS[id];
  const factor = Math.pow(def.costScale, currentLevel);
  return {
    gold: Math.round(def.baseCost.gold * factor),
    wood: Math.round(def.baseCost.wood * factor),
    iron: Math.round(def.baseCost.iron * factor),
    stone: Math.round(def.baseCost.stone * factor),
  };
}

export function getCastleGlobalBuffs(buildings?: Record<BuildingId, number>): GlobalCastleBuffs {
  const b = buildings ?? {
    lumber_mill: 1,
    iron_mine: 1,
    stone_quarry: 1,
    imperial_forge: 0,
    war_academy: 0,
    grand_citadel: 0,
  };

  return {
    str: b.imperial_forge ?? 0,
    int: b.war_academy ?? 0,
    ldr: b.grand_citadel ?? 0,
    agi: b.grand_citadel ?? 0,
    hpFlat: (b.grand_citadel ?? 0) * 28,
    spFlat: (b.war_academy ?? 0) * 4,
    atkPct: (b.imperial_forge ?? 0) * 4,
    magPct: (b.war_academy ?? 0) * 4,
    defPct: (b.grand_citadel ?? 0) * 3,
    dailyWood: 12 + (b.lumber_mill ?? 0) * 14,
    dailyIron: 10 + (b.iron_mine ?? 0) * 12,
    dailyStone: 10 + (b.stone_quarry ?? 0) * 12,
    dailyGold: 60 + ((b.lumber_mill ?? 0) + (b.iron_mine ?? 0) + (b.stone_quarry ?? 0)) * 20,
  };
}

export function getItemStatsWithUpgrade(templateId: string, upgradeLevel: number) {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl) return {};
  const mult = 1 + upgradeLevel * 0.16;
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(tpl.baseStats)) {
    if (typeof v === 'number') {
      result[k] = k === 'move' ? v : Math.round(v * mult);
    }
  }
  return result;
}

export function calculateHeroCoreAndDerived(
  hero: HeroInstance,
  inventory: InventoryItem[],
  buildings?: Record<BuildingId, number>
): { core: CoreStats; derived: DerivedStats; castleBuffs: GlobalCastleBuffs } {
  const tpl = HERO_TEMPLATES[hero.id];
  const cls = TROOP_CLASSES[hero.troopClass];
  const castleBuffs = getCastleGlobalBuffs(buildings);

  const core: CoreStats = {
    str:
      tpl.baseStats.str +
      (hero.level - 1) * tpl.growthPerLevel.str +
      hero.allocatedStats.str +
      (cls.statBonuses.str ?? 0) +
      castleBuffs.str,
    int:
      tpl.baseStats.int +
      (hero.level - 1) * tpl.growthPerLevel.int +
      hero.allocatedStats.int +
      (cls.statBonuses.int ?? 0) +
      castleBuffs.int,
    ldr:
      tpl.baseStats.ldr +
      (hero.level - 1) * tpl.growthPerLevel.ldr +
      hero.allocatedStats.ldr +
      (cls.statBonuses.ldr ?? 0) +
      castleBuffs.ldr,
    agi:
      tpl.baseStats.agi +
      (hero.level - 1) * tpl.growthPerLevel.agi +
      hero.allocatedStats.agi +
      (cls.statBonuses.agi ?? 0) +
      castleBuffs.agi,
  };

  let bonusAtk = 0;
  let bonusMag = 0;
  let bonusDef = 0;
  let bonusHp = (cls.statBonuses.hpBonus ?? 0) + castleBuffs.hpFlat;
  let bonusCrit = 0;
  let bonusMove = 0;

  // Apply aptitude bonus (+2 core class synergy if S)
  const apt = tpl.aptitude[cls.family];
  if (apt === 'S') {
    core.str += 2;
    core.int += 2;
    core.ldr += 2;
  }

  for (const instId of Object.values(hero.equippedItems)) {
    if (!instId) continue;
    const item = inventory.find((i) => i.instanceId === instId);
    if (!item) continue;
    const st = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
    core.str += st.str ?? 0;
    core.int += st.int ?? 0;
    core.ldr += st.ldr ?? 0;
    core.agi += st.agi ?? 0;
    bonusAtk += st.atk ?? 0;
    bonusMag += st.mag ?? 0;
    bonusDef += st.def ?? 0;
    bonusHp += st.hp ?? 0;
    bonusCrit += st.crit ?? 0;
    bonusMove += st.move ?? 0;
  }

  const atkMult = (cls.statBonuses.atkMult ?? 1) * (1 + castleBuffs.atkPct / 100);
  const magMult = (cls.statBonuses.magMult ?? 1) * (1 + castleBuffs.magPct / 100);
  const defMult = (cls.statBonuses.defMult ?? 1) * (1 + castleBuffs.defPct / 100);

  const derived: DerivedStats = {
    maxHp: Math.round(150 + core.ldr * 11 + hero.level * 18 + bonusHp),
    maxSp: 80 + Math.round(core.int * 1.4) + castleBuffs.spFlat,
    atk: Math.round((core.str * 3.1 + bonusAtk) * atkMult),
    mag: Math.round((core.int * 3.2 + bonusMag) * magMult),
    def: Math.round((core.ldr * 1.85 + core.str * 0.35 + bonusDef) * defMult),
    spd: Math.round(core.agi * 1.8 + hero.level),
    critRate: Math.min(
      60,
      Math.round(6 + core.agi * 0.45 + bonusCrit + (hero.activeTraits.includes('unstoppable_might') ? 14 : 0))
    ),
    evadeRate: Math.min(45, Math.round(4 + core.agi * 0.4)),
    moveRange: cls.moveRange + bonusMove,
    attackRange: cls.attackRange,
  };

  return { core, derived, castleBuffs };
}

export function calculateEnemyDerived(
  templateHeroId: string,
  troopClass: TroopClassId,
  level: number,
  isBoss?: boolean
): DerivedStats {
  const tpl = HERO_TEMPLATES[templateHeroId];
  const cls = TROOP_CLASSES[troopClass];
  const str = tpl.baseStats.str + (level - 1) * tpl.growthPerLevel.str + (cls.statBonuses.str ?? 0);
  const int = tpl.baseStats.int + (level - 1) * tpl.growthPerLevel.int + (cls.statBonuses.int ?? 0);
  const ldr = tpl.baseStats.ldr + (level - 1) * tpl.growthPerLevel.ldr + (cls.statBonuses.ldr ?? 0);
  const agi = tpl.baseStats.agi + (level - 1) * tpl.growthPerLevel.agi + (cls.statBonuses.agi ?? 0);
  const bossScale = isBoss ? 1.28 : 0.9;

  return {
    maxHp: Math.round((130 + ldr * 9.5 + level * 16 + (cls.statBonuses.hpBonus ?? 0)) * bossScale),
    maxSp: 80 + Math.round(int * 1.2),
    atk: Math.round(str * 2.75 * (cls.statBonuses.atkMult ?? 1) * (isBoss ? 1.14 : 0.9)),
    mag: Math.round(int * 2.8 * (cls.statBonuses.magMult ?? 1) * (isBoss ? 1.14 : 0.9)),
    def: Math.round((ldr * 1.65 + str * 0.3) * (cls.statBonuses.defMult ?? 1) * (isBoss ? 1.1 : 0.9)),
    spd: Math.round(agi * 1.6 + level),
    critRate: Math.min(45, Math.round(5 + agi * 0.35)),
    evadeRate: Math.min(30, Math.round(3 + agi * 0.3)),
    moveRange: cls.moveRange,
    attackRange: cls.attackRange,
  };
}

export function getEffectiveAttackRange(unit: BattleUnit, terrain: TerrainType): number {
  const fam = TROOP_CLASSES[unit.troopClass].family;
  if (fam === 'ARCHER' && (terrain === 'FOREST' || terrain === 'FORTRESS')) {
    return unit.stats.attackRange + 1;
  }
  return unit.stats.attackRange;
}

export function getTroopMultiplier(attackerClass: TroopClassId, defenderClass: TroopClassId): {
  mult: number;
  relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
} {
  const atkDef = TROOP_CLASSES[attackerClass];
  const defDef = TROOP_CLASSES[defenderClass];
  if (atkDef.strongAgainst.includes(defDef.family)) {
    return { mult: atkDef.tier === 2 ? 1.35 : 1.3, relation: 'ADVANTAGE' };
  }
  if (atkDef.weakAgainst.includes(defDef.family)) {
    return { mult: 0.78, relation: 'DISADVANTAGE' };
  }
  return { mult: 1.0, relation: 'NEUTRAL' };
}

export function getElementMultiplier(
  attackElement: ElementType,
  defenderElement: ElementType,
  weather: WeatherType,
  targetTerrain: TerrainType
): { mult: number; relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL' } {
  const elem = ELEMENT_INFO[attackElement];
  let mult = 1.0;
  let relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL' = 'NEUTRAL';

  if (elem.beats === defenderElement) {
    mult *= 1.3;
    relation = 'ADVANTAGE';
  } else if (elem.weakTo === defenderElement) {
    mult *= 0.8;
    relation = 'DISADVANTAGE';
  }

  // Weather modifiers
  const w = WEATHER_INFO[weather];
  if (attackElement === 'FIRE') mult *= w.fireMod;
  if (attackElement === 'WATER') mult *= w.waterMod;

  // Terrain synergy
  if (attackElement === 'FIRE' && (targetTerrain === 'FOREST' || targetTerrain === 'SCORCHED')) {
    mult *= 1.15;
  }
  if (attackElement === 'WATER' && targetTerrain === 'RIVER') {
    mult *= 1.15;
  }

  return { mult, relation };
}

export function manhattanDist(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function getAdjacentBondedAllies(
  attacker: BattleUnit,
  target: BattleUnit,
  allUnits: BattleUnit[],
  bonds: Record<string, BondState>
): { ally: BattleUnit; bond: BondState }[] {
  const results: { ally: BattleUnit; bond: BondState }[] = [];
  for (const unit of allUnits) {
    if (unit.team !== attacker.team || unit.uid === attacker.uid || unit.hp <= 0) continue;
    if (unit.statuses.some((s) => s.type === 'STUN')) continue;
    const distToTarget = manhattanDist(unit.x, unit.y, target.x, target.y);
    if (distToTarget <= unit.stats.attackRange) {
      const key = makePairKey(attacker.heroId, unit.heroId);
      const bond = bonds[key];
      if (bond && bond.level >= 1) {
        results.push({ ally: unit, bond });
      }
    }
  }
  return results;
}

export function getSupportingArchers(
  attacker: BattleUnit,
  target: BattleUnit,
  allUnits: BattleUnit[],
  tiles: TerrainType[][]
): BattleUnit[] {
  return allUnits.filter((unit) => {
    if (unit.team !== attacker.team || unit.uid === attacker.uid || unit.hp <= 0) return false;
    if (unit.statuses.some((s) => s.type === 'STUN')) return false;
    if (TROOP_CLASSES[unit.troopClass].family !== 'ARCHER') return false;
    const effRange = getEffectiveAttackRange(unit, tiles[unit.y][unit.x]);
    return manhattanDist(unit.x, unit.y, target.x, target.y) <= effRange;
  });
}

export function getCoveringSpearman(
  defender: BattleUnit,
  allUnits: BattleUnit[]
): BattleUnit | null {
  const candidates = allUnits.filter((u) => {
    if (u.team !== defender.team || u.uid === defender.uid || u.hp <= 0) return false;
    if (u.statuses.some((s) => s.type === 'STUN')) return false;
    if (TROOP_CLASSES[u.troopClass].family !== 'SPEAR') return false;
    return manhattanDist(u.x, u.y, defender.x, defender.y) <= 1;
  });
  return candidates[0] ?? null;
}

export function previewAttackDamage(params: {
  attacker: BattleUnit;
  defender: BattleUnit;
  allUnits: BattleUnit[];
  bonds: Record<string, BondState>;
  weather: WeatherType;
  targetTerrain: TerrainType;
  skill?: SkillDef;
  formationId?: FormationId;
}): {
  estimatedDamage: number;
  troopRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  elementRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  assistAllyNames: string[];
  hasRivalryBonus: boolean;
  momentumPct: number;
  cavalryIntercepted: boolean;
} {
  const { attacker, defender, allUnits, bonds, weather, targetTerrain, skill, formationId } = params;

  const atkCls = TROOP_CLASSES[attacker.troopClass];
  const defCls = TROOP_CLASSES[defender.troopClass];

  const isMagic = skill ? skill.type === 'STRATAGEM' : atkCls.family === 'STRATEGIST';
  const attackElement = skill ? skill.element : attacker.element;
  const basePower = isMagic ? attacker.stats.mag : attacker.stats.atk;

  const skillLv = skill ? attacker.skillLevels[skill.id] ?? 1 : 1;
  const skillScale = skill ? skill.powerRatio * (1 + (skillLv - 1) * 0.12) : 1.0;

  let atkBonusMult = 1.0;
  if (attacker.statuses.some((s) => s.type === 'ATK_UP')) atkBonusMult += 0.22;

  // Formation bonuses (ally only)
  if (attacker.team === 'ALLY' && formationId) {
    const fAtk = getFormationRowBonus(formationId, attacker.row);
    atkBonusMult *= isMagic ? fAtk.magMult : fAtk.atkMult;
    if (skill) atkBonusMult *= fAtk.skillMult;
  }

  // Cavalry Momentum Charge (intercepted if target is SPEAR)
  let momentumPct = 0;
  let cavalryIntercepted = false;
  if (!skill && atkCls.family === 'CAVALRY' && attacker.movedDistThisTurn > 0) {
    if (defCls.family === 'SPEAR') {
      cavalryIntercepted = true;
    } else {
      const perTile = attacker.troopClass === 'tiger_cavalry' ? 8 : 7;
      momentumPct = Math.min(attacker.troopClass === 'tiger_cavalry' ? 32 : 28, attacker.movedDistThisTurn * perTile);
      atkBonusMult += momentumPct / 100;
    }
  }

  // Trait effects
  const nearbyEnemies = allUnits.filter(
    (u) => u.team !== attacker.team && u.hp > 0 && manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1
  ).length;
  if (attacker.traits.includes('one_vs_thousand') && nearbyEnemies >= 2) atkBonusMult += 0.18;
  if (attacker.traits.includes('divine_stratagem') && isMagic) atkBonusMult += 0.2;
  if (attacker.traits.includes('fire_master') && attackElement === 'FIRE') atkBonusMult += 0.25;
  if (attacker.traits.includes('cold_calculation') && defender.hp <= defender.stats.maxHp * 0.6) atkBonusMult += 0.22;
  if (attacker.traits.includes('sharp_eye') && attacker.stats.attackRange >= 2) atkBonusMult += 0.12;

  // Bond adjacent passive bonus
  for (const u of allUnits) {
    if (u.team === attacker.team && u.uid !== attacker.uid && u.hp > 0 && manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1) {
      const bond = bonds[makePairKey(attacker.heroId, u.heroId)];
      if (bond && bond.level >= 2) {
        atkBonusMult += 0.08;
      }
      if (attacker.traits.includes('loyal_guardian') && bond && bond.level >= 1) {
        atkBonusMult += 0.14;
      }
    }
  }

  // Rivalry clash
  const pairBond = bonds[makePairKey(attacker.heroId, defender.heroId)];
  const hasRivalryBonus = Boolean(pairBond?.isHistoricalRival);
  if (hasRivalryBonus) atkBonusMult += 0.15;

  // Weather fog archer penalty
  if (weather === 'FOG' && attacker.stats.attackRange >= 2 && !attacker.traits.includes('sharp_eye')) {
    atkBonusMult *= 0.9;
  }

  const troopCheck = getTroopMultiplier(attacker.troopClass, defender.troopClass);
  const elemCheck = getElementMultiplier(attackElement, defender.element, weather, targetTerrain);

  // Strategist amplifies elemental advantage slightly
  let elemMult = elemCheck.mult;
  if (atkCls.family === 'STRATEGIST' && elemCheck.relation === 'ADVANTAGE') {
    elemMult += attacker.troopClass === 'crouching_sage' ? 0.1 : 0.06;
  }

  const terrainDef = TERRAIN_INFO[targetTerrain].defBonus;
  let defReduction = defender.stats.def * (1 + terrainDef / 100);
  if (defender.team === 'ALLY' && formationId) {
    defReduction *= getFormationRowBonus(formationId, defender.row).defMult;
  }
  if (defender.statuses.some((s) => s.type === 'DEF_UP')) defReduction *= 1.25;
  if (defender.isGuarding) defReduction *= 1.35;

  let raw = Math.max(12, basePower * skillScale * atkBonusMult - defReduction * (isMagic ? 0.42 : 0.62));
  raw *= troopCheck.mult * elemMult;

  if (defender.team === 'ALLY' && formationId) {
    raw *= getFormationRowBonus(formationId, defender.row).dmgTakenMult;
  }
  if (defCls.family === 'SPEAR' && atkCls.family === 'CAVALRY') {
    raw *= 0.85;
  }
  if (defender.traits.includes('iron_bulwark') && (defender.isGuarding || targetTerrain === 'FOREST' || targetTerrain === 'FORTRESS')) {
    raw *= 0.78;
  }
  if (defender.traits.includes('fighting_spirit') && defender.hp <= defender.stats.maxHp * 0.5) {
    raw *= 0.85;
  }
  if (defender.statuses.some((s) => s.type === 'SHIELD')) {
    raw *= 0.75;
  }

  const assists = !skill ? getAdjacentBondedAllies(attacker, defender, allUnits, bonds) : [];
  const assistNames = assists.map((a) => a.ally.name);

  return {
    estimatedDamage: Math.max(10, Math.round(raw)),
    troopRelation: troopCheck.relation,
    elementRelation: elemCheck.relation,
    assistAllyNames: assistNames,
    hasRivalryBonus,
    momentumPct,
    cavalryIntercepted,
  };
}

export function getFormationName(id: FormationId): string {
  return FORMATIONS[id]?.name ?? '학익진';
}
