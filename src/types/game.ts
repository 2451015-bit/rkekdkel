export type ElementType = 'FIRE' | 'WATER' | 'WOOD' | 'METAL' | 'EARTH';

export type TroopFamily = 'SPEAR' | 'CAVALRY' | 'ARCHER' | 'STRATEGIST' | 'GUARDIAN';

export type TroopClassId =
  | 'spearman'
  | 'hamjin'
  | 'cavalry'
  | 'tiger_cavalry'
  | 'archer'
  | 'white_horse'
  | 'strategist'
  | 'crouching_sage'
  | 'guardian'
  | 'peerless_blade'
  // New 6 Variant / Elite Troop Classes
  | 'geuksalgeuk'
  | 'baekui_changbyeong'
  | 'cheongnyong_gisa'
  | 'shin_guno'
  | 'cheonsa_bokryong'
  | 'seondeung_sa';

export type WeatherType = 'CLEAR' | 'WIND' | 'RAIN' | 'FOG';

export type TerrainType = 'PLAIN' | 'FOREST' | 'RIVER' | 'FORTRESS' | 'SCORCHED';

export type ItemSlot = 'WEAPON' | 'ARMOR' | 'RELIC' | 'MOUNT';

export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export type Faction = 'SHU' | 'WEI' | 'WU' | 'WARLORD';

/**
 * Hero Grade & Star Awakening Tier:
 * 0 = B등급
 * 1 = A등급
 * 2 = S등급
 * 3 = S ★ (1별)
 * 4 = S ★★ (2별 최대)
 */
export type HeroPromotionTier = 0 | 1 | 2 | 3 | 4;

export interface CoreStats {
  str: number; // 무력: 물리 공격 및 치명타 피해
  int: number; // 지력: 책략 피해, 회복량, 상태이상 저항
  ldr: number; // 통솔: 최대 병력(HP), 방어력
  agi: number; // 민첩: 회피, 치명타 확률, 행동 속도
}

export interface DerivedStats {
  maxHp: number;
  maxSp: number;
  atk: number;
  mag: number;
  def: number;
  spd: number;
  critRate: number;
  rawCritRate: number;
  critCap: number;
  critRuleName: string;
  evadeRate: number;
  moveRange: number;
  attackRange: number;
}

export type FormationId = 'CRANE' | 'FISH' | 'SQUARE' | 'CRESCENT';

export interface FormationDef {
  id: FormationId;
  name: string;
  subtitle: string;
  description: string;
  detailedDescription: string;
  frontBonusLabel: string;
  backBonusLabel: string;
  critBonusFront: number;
  critBonusBack: number;
  critRuleNote: string;
}

export interface FormationSlot {
  heroId: string;
  row: 'FRONT' | 'BACK';
  lane: number; // 0..3
}

export interface TroopClassDef {
  id: TroopClassId;
  name: string;
  family: TroopFamily;
  tier: 1 | 2;
  isVariant?: boolean;
  promotedFrom?: TroopClassId;
  requiredLevel: number;
  manualCost: number;
  goldCost: number;
  moveRange: number;
  attackRange: number;
  statBonuses: Partial<CoreStats> & {
    hpBonus?: number;
    atkMult?: number;
    magMult?: number;
    defMult?: number;
    critBonus?: number;
  };
  strongAgainst: TroopFamily[];
  weakAgainst: TroopFamily[];
  recommendedRow: 'FRONT' | 'BACK';
  tacticalRole: string;
  uniqueMechanic: string;
  description: string;
  passiveNote: string;
}

export interface TraitDef {
  id: string;
  name: string;
  category: 'OFFENSE' | 'DEFENSE' | 'TACTIC' | 'SYNERGY';
  description: string;
  combatEffectLabel: string;
}

export interface SkillDef {
  id: string;
  name: string;
  type: 'PHYSICAL' | 'STRATAGEM' | 'SUPPORT' | 'HEAL';
  element: ElementType;
  spCost: number;
  cooldown: number;
  range: number;
  aoeRadius: number; // 0 = single target, 1 = cross/diamond 1 tile
  powerRatio: number; // multiplier on ATK or MAG
  statusEffect?: 'BURN' | 'STUN' | 'SLOW' | 'ATK_UP' | 'DEF_UP' | 'SHIELD';
  statusDuration?: number;
  description: string;
  scalingDetail: string;
  learnableFamilies: TroopFamily[] | 'ALL';
}

export interface ComboSkillDef {
  id: string;
  name: string;
  heroPair: [string, string];
  requiredBondLevel: number;
  element: ElementType;
  spCost: number;
  range: number;
  aoeRadius: number;
  powerRatio: number;
  description: string;
  battleCry: string;
}

export interface ItemTemplate {
  id: string;
  name: string;
  slot: ItemSlot;
  rarity: Rarity;
  imageUrl: string;
  elementAffinity?: ElementType;
  baseStats: Partial<CoreStats> & {
    atk?: number;
    mag?: number;
    def?: number;
    hp?: number;
    crit?: number;
    move?: number;
  };
  price: number;
  specialEffect?: string;
  description: string;
}

export interface InventoryItem {
  instanceId: string;
  templateId: string;
  upgradeLevel: number; // 0 to 5
}

export interface HeroTemplate {
  id: string;
  name: string;
  courtesyName: string;
  title: string;
  faction: Faction;
  baseGrade: 'B' | 'A' | 'S';
  portraitUrl: string;
  element: ElementType;
  defaultClass: TroopClassId;
  aptitude: Record<TroopFamily, 'S' | 'A' | 'B'>;
  baseStats: CoreStats;
  growthPerLevel: CoreStats;
  innateTraits: string[];
  awakenableTraits: string[];
  signatureSkillId: string;
  startingSkills: string[];
  recruitCostGold: number;
  recruitRequiredFame: number;
  quote: string;
  bio: string;
}

export interface EnemyTemplate {
  id: string;
  name: string;
  courtesyName: string;
  title: string;
  era: 'THREE_KINGDOMS' | 'ANCIENT_LEGEND';
  factionLabel: string;
  portraitUrl: string;
  element: ElementType;
  defaultClass: TroopClassId;
  baseStats: CoreStats;
  growthPerLevel: CoreStats;
  innateTraits: string[];
  signatureSkillId: string;
  quote: string;
}

export interface HeroInstance {
  id: string;
  level: number;
  exp: number;
  unspentPoints: number;
  allocatedStats: CoreStats;
  promotionTier: HeroPromotionTier;
  troopClass: TroopClassId;
  unlockedClasses: TroopClassId[];
  classVariantLevels: Partial<Record<TroopClassId, number>>; // 1 to 10 (만랩 10)
  equippedItems: Partial<Record<ItemSlot, string>>; // instanceId
  equippedSkillIds: string[]; // up to 2 tactical skills (besides signature)
  learnedSkillIds: string[];
  skillLevels: Record<string, number>; // skillId -> 1..5
  activeTraits: string[];
  awakenedTraitUnlocked: boolean;
  battlesWon: number;
  kills: number;
}

export type BondCategory = 'OATH' | 'TRUST' | 'MENTOR' | 'RIVAL' | 'COMRADE';

export interface BondState {
  pairKey: string; // sorted `${idA}::${idB}`
  heroes: [string, string];
  affinity: number; // 0 to 300
  level: 0 | 1 | 2 | 3; // 0: 서먹, 1: 전우, 2: 지음, 3: 결의/숙적각성
  category: BondCategory;
  title: string;
  bonusLabel: string;
  isHistoricalRival?: boolean;
}

export type MissionType = 'SKIRMISH' | 'CONVOY' | 'DUEL' | 'SIEGE';

export type BuildingId =
  | 'lumber_mill'
  | 'iron_mine'
  | 'stone_quarry'
  | 'imperial_forge'
  | 'war_academy'
  | 'grand_citadel';

export interface CastleBuildingDef {
  id: BuildingId;
  name: string;
  category: 'SUPPLY' | 'MILITARY';
  maxLevel: number;
  baseCost: {
    gold: number;
    wood: number;
    iron: number;
    stone: number;
  };
  costScale: number;
  summary: string;
  effectPerLevel: string;
}

export interface GlobalCastleBuffs {
  str: number;
  int: number;
  ldr: number;
  agi: number;
  hpFlat: number;
  spFlat: number;
  atkPct: number;
  magPct: number;
  defPct: number;
  dailyWood: number;
  dailyIron: number;
  dailyStone: number;
  dailyGold: number;
}

export interface MissionDef {
  id: string;
  title: string;
  region: string;
  type: MissionType;
  difficulty: 1 | 2 | 3 | 4;
  recommendedLevel: number;
  weather: WeatherType;
  terrainFocus: TerrainType;
  description: string;
  rewardsPreview: {
    gold: number;
    fame: number;
    stones: number;
    wood: number;
    iron: number;
    stoneMat: number;
    exp: number;
    lootTier: Rarity;
  };
  enemies: {
    enemyTemplateId: string;
    name: string;
    title?: string;
    era?: 'THREE_KINGDOMS' | 'ANCIENT_LEGEND';
    troopClass: TroopClassId;
    element: ElementType;
    level: number;
    isBoss?: boolean;
    x: number;
    y: number;
  }[];
  tiles: TerrainType[][]; // 5 rows x 8 cols
}

export interface BattleUnit {
  uid: string;
  heroId: string;
  name: string;
  title?: string;
  era?: 'THREE_KINGDOMS' | 'ANCIENT_LEGEND';
  portraitUrl: string;
  team: 'ALLY' | 'ENEMY';
  row: 'FRONT' | 'BACK';
  isBoss?: boolean;
  level: number;
  promotionTier?: HeroPromotionTier;
  classVariantLevel?: number;
  hasLubuCollectionAoe?: boolean;
  equippedItemNames?: string[];
  troopClass: TroopClassId;
  element: ElementType;
  traits: string[];
  stats: DerivedStats;
  hp: number;
  sp: number;
  x: number;
  y: number;
  movedDistThisTurn: number;
  hasMoved: boolean;
  hasActed: boolean;
  isGuarding: boolean;
  cooldowns: Record<string, number>;
  statuses: {
    type: 'BURN' | 'STUN' | 'SLOW' | 'ATK_UP' | 'DEF_UP' | 'SHIELD';
    turns: number;
  }[];
  equippedSkillIds: string[];
  signatureSkillId: string;
  skillLevels: Record<string, number>;
}

export interface CombatLogEntry {
  id: string;
  turn: number;
  text: string;
  tone: 'INFO' | 'DAMAGE' | 'CRIT' | 'SYNERGY' | 'HEAL' | 'WARN' | 'VICTORY';
}

export interface BattleResultSummary {
  victory: boolean;
  mission: MissionDef;
  turnsTaken: number;
  goldEarned: number;
  fameEarned: number;
  stonesEarned: number;
  woodEarned: number;
  ironEarned: number;
  stoneMatEarned: number;
  ticketsEarned: number;
  heroExpGains: {
    heroId: string;
    expGained: number;
    leveledUp: boolean;
    newLevel: number;
    kills: number;
  }[];
  bondGains: {
    pairKey: string;
    heroes: [string, string];
    delta: number;
    leveledUp: boolean;
  }[];
  droppedItems: InventoryItem[];
  droppedBookSkillId?: string;
}

export interface CollectionDef {
  id: string;
  title: string;
  category: 'HERO_SET' | 'RELIC_SET' | 'LUBU_MASTER' | 'TROOP_MASTERY';
  description: string;
  rewardLabel: string;
  requiredHeroIds?: string[];
  requiredItemIds?: string[];
  requiredVariantCount?: number;
  bonuses: {
    atkPct?: number;
    magPct?: number;
    defPct?: number;
    hpPct?: number;
    critBonus?: number;
    startSp?: number;
  };
}

export interface GameSaveState {
  started: boolean;
  day: number;
  gold: number;
  fame: number;
  wood: number;
  iron: number;
  stone: number;
  refinementStones: number;
  classManuals: number;
  giftWine: number;
  recruitTickets: number;
  lastSupplyCheckDate: string; // YYYY-MM-DD
  lastSupplyClaimDate: string | null;
  accumulatedSupplyDays: number;
  heroMaterials: Record<string, number>; // duplicate hero materials for B->A->S->S★->S★★
  buildings: Record<BuildingId, number>;
  roster: Record<string, HeroInstance>;
  deployedIds: string[];
  formationId: FormationId;
  formationSlots: FormationSlot[];
  inventory: InventoryItem[];
  bonds: Record<string, BondState>;
  unlockedSkillBooks: string[];
  soundMuted: boolean;
  missionsSeed: number;
}
