import type {
  BattleLootDropEntry,
  ItemEconomySaveState,
  ItemOriginMeta,
} from '../systems/items/itemTypes';

export type ElementType = 'FIRE' | 'WATER' | 'WOOD' | 'METAL' | 'EARTH';

export type TroopFamily = 'SPEAR' | 'CAVALRY' | 'ARCHER' | 'STRATEGIST' | 'GUARDIAN';

export type TroopClassId =
  | 'spearman'
  | 'halberdier'
  | 'light_cavalry'
  | 'heavy_cavalry'
  | 'archer'
  | 'crossbowman'
  | 'shield_infantry'
  | 'blade_infantry'
  | 'strategist'
  | 'siege';

export type WeatherType = 'CLEAR' | 'WIND' | 'RAIN' | 'SNOW' | 'FOG';

export type TerrainType = 'PLAIN' | 'FOREST' | 'MOUNTAIN' | 'RIVER' | 'WATERSIDE' | 'SWAMP' | 'FORTRESS' | 'SCORCHED';

export type StatusEffectType =
  | 'BURN'
  | 'CONFUSION'
  | 'ROUT'
  | 'STUN'
  | 'SLOW'
  | 'MORALE_DOWN'
  | 'ATK_UP'
  | 'DEF_UP'
  | 'SHIELD';

export type ItemSlot =
  | 'TROOP'
  | 'WEAPON'
  | 'ARMOR'
  | 'HELMET'
  | 'GAUNTLET'
  | 'BOOK'
  | 'SHIP'
  | 'HORSE'
  | 'RING'
  | 'FLAG';

export type EquipmentCategory =
  | 'MELEE'
  | 'RANGED'
  | 'INTELLECT'
  | 'ARMOR'
  | 'BOOK'
  | 'HELMET'
  | 'GAUNTLET'
  | 'SHIP'
  | 'HORSE'
  | 'RING'
  | 'FLAG';

export type WeaponType =
  | 'BOW'
  | 'CROSSBOW'
  | 'THROWING_KNIFE'
  | 'HALBERD'
  | 'GUANDAO'
  | 'SPEAR'
  | 'TWIN_SWORD'
  | 'AXE'
  | 'SWORD'
  | 'FAN'
  | 'TOME'
  | 'STAFF'
  | 'HEAVY_ARMOR'
  | 'LIGHT_ARMOR'
  | 'ROBE'
  | 'SHIELD_ARMOR'
  | 'BOOK_RELIC'
  | 'HELMET'
  | 'GAUNTLET'
  | 'SHIP'
  | 'HORSE'
  | 'RING'
  | 'FLAG';

export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';

export type Faction = 'SHU' | 'WEI' | 'WU' | 'WARLORD';

export type SkillBookGrade = 'C' | 'B' | 'A' | 'S' | 'LEGEND';

export type SkillGrade =
  | 'C'
  | 'B'
  | 'A'
  | 'S'
  | '전설 Lv.1'
  | '전설 Lv.2'
  | '전설 Lv.3'
  | '전설 Lv.4'
  | '전설 Lv.5'
  | 'SS';

/**
 * Hero Grade Tier (All ally heroes start at D-grade = 0):
 * 0 = D등급 (모든 아군 영웅 초기 시작 등급)
 * 1 = C등급
 * 2 = B등급
 * 3 = A등급
 * 4 = S등급 (일반 장수 최대 등급)
 * 5 = 천명(EX) (천명 영웅 추가 승급)
 * 6 = 설화(UR) (설화 인연 영웅 전용 최상위 등급 — 동심연혼 계보)
 */
export type HeroPromotionTier = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type GachaBannerId = 'STANDARD';

export interface DestinySoulState {
  level: number; // 1..10 동심연혼(同心緣魂) 공명 레벨
  unlocked: boolean;
  upgradesCount: number;
  lastUpgradedDay?: number;
  forgedRingIds?: string[]; // 단조한 연혼 전용 반지 템플릿 ID 목록
}

export interface GachaHistoryEntry {
  id: string;
  day: number;
  bannerId: GachaBannerId;
  heroId: string;
  isMaster: boolean;
  isNew: boolean;
  materialGain: number;
  sealGain: number;
}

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
  // 신규 RPG 전투 특성 (연무장 전용 재화·보물·유니온 반영)
  magDef?: number; // 마법(책략) 방어력
  dmgReductionPct?: number; // 받는 피해 % 리덕션
  critDmgPct?: number; // 치명타 피해 배율 (%)
  stunAccuracyPct?: number; // 스턴/상태이상 적중 보정 (%)
  stunResistPct?: number; // 스턴/상태이상 저항 (%)
  masterEmblemWoundedReturnPct?: number; // 명장 증표 부상 환원 보정 (%)
  defPiercePct?: number; // 탈리스만·명장 증표 방어 관통 (%)
  counterDmgPct?: number; // 탈리스만·명장 증표 반격 피해 (%)
  bossDmgPct?: number; // 유니온 보스 몬스터 피해 증가 (%)
}

export type FormationId =
  | 'CRANE'
  | 'FISH'
  | 'SQUARE'
  | 'CRESCENT'
  | 'ARROW'
  | 'SNAKE'
  | 'ANHANG'
  | 'PURSUIT'
  | 'BAGUA'
  | 'BAISHUI'
  | 'HEXAGRAM'
  | 'IRON_BUCKET'
  | 'HWARYONG'
  | 'SAMJAE'
  | 'TAEGEUK';

export interface FormationDef {
  id: FormationId;
  name: string;
  subtitle: string;
  roleTag: '공격형' | '돌파형' | '방어형' | '기습형' | '돌격형' | '기동형' | '견제형' | '추격형' | '변칙형' | '결사형' | '균형형' | '철옹형' | '화공형' | '연계형' | '순환형';
  beats?: FormationId;
  weakTo?: FormationId;
  beatsList: FormationId[];
  weakToList: FormationId[];
  description: string;
  detailedDescription: string;
  frontBonusLabel: string;
  backBonusLabel: string;
  critBonusFront: number;
  critBonusBack: number;
  critRuleNote: string;
  isUnlockable?: boolean;
  unlockCostTokens?: number;
  unlockCostGold?: number;
}

export type HeroMasterCategory = 'NONE' | 'RANK_ONLY' | 'SKILL_AND_RANK';

export interface HeroCritTraitsState {
  normalCritPct?: number;
  rangedCritPct?: number;
  skillCritPct?: number;
  critHealTroopsChance?: number;
  critHealTroopsAmt?: number;
  critHealHpChance?: number;
  critHealHpAmt?: number;
}

export interface HeroAttrKeywordEntry {
  id: string;
  label: string;
  statKey: 'ldr' | 'str' | 'int' | 'agi';
  bonus: number;
}

export interface FormationDoctrineProgress {
  level: number;
  exp: number;
  variant?: 0 | 1;
}

export interface FormationDoctrineDef {
  formationId: FormationId;
  name: string;
  atkBase: number;
  atkPerTier: number;
  bowAtkBase: number;
  bowAtkPerTier: number;
  defBase: number;
  defPerTier: number;
  bowDefBase: number;
  bowDefPerTier: number;
  defenseTypeLabel: string;
  defenseTierStep: number;
  baseEffectPct: number;
  perLvEffectPct: number;
  lv3ScaleMult: number;
  primaryDesc: (pct: number, lv3Pct: number) => string;
  altDesc: (pct: number, lv3Pct: number) => string;
  combatTag:
    | 'BOW_RANGE_EXTRA'
    | 'CHARGE_ESCALATE'
    | 'FLANK_SURROUND'
    | 'WEDGE_PIERCE'
    | 'SHIELD_PHALANX'
    | 'CRESCENT_AMBUSH'
    | 'VIPER_DODGE'
    | 'PURSUIT_CHAIN'
    | 'BAGUA_WARD'
    | 'BAISHUI_FURY'
    | 'HEXAGRAM_BALANCE'
    | 'IRON_BASTION'
    | 'HWARYONG_INFERNO'
    | 'SAMJAE_HARMONY'
    | 'TAEGEUK_CYCLE';
}

export interface FormationSlot {
  heroId: string;
  row: 'FRONT' | 'BACK';
  lane: number; // 0..3
}

export interface TroopClassDef {
  id: TroopClassId;
  name: string;
  hanja: string;
  family: TroopFamily;
  tier: 1 | 2;
  exclusiveHeroId?: string;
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
  imageUrl?: string;
  visualAccent?: string;
  visualTag?: string;
}

export interface MilitaryBookDef {
  id: string;
  name: string;
  category: 'OFFENSE' | 'STRATAGEM' | 'DEFENSE' | 'AGILITY' | 'HYBRID';
  unlockGold: number;
  unlockStones: number;
  maxLevel: number;
  bonusesPerLevel: {
    atkPct?: number;
    magPct?: number;
    defPct?: number;
    hpPct?: number;
    critBonus?: number;
    evadeBonus?: number;
    spPerTurn?: number;
    statusDamagePct?: number;
  };
  summary: string;
  description: string;
}

export type MilitaryBookGrade = 'LOW' | 'MID' | 'HIGH' | 'LEGEND';

export interface MilitaryBookDropDef {
  grade: MilitaryBookGrade;
  name: string;
  rarity: Rarity;
  expGain: number;
  difficulty: number;
  color: string;
  description: string;
}

export type OrbGrade = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';

export interface OrbDef {
  grade: OrbGrade;
  name: string;
  hanja: string;
  statGain: number;
  citadelWeightBase: number;
  gachaWeight: number;
  accentColor: string;
  badgeColor: string;
  description: string;
}

export type OrbBag = Record<OrbGrade, number>;

export type MasterTreasureSlotId = 'myeonggeom' | 'gitteol' | 'bomu' | 'mokgeori';

export type MasterTreasureMaterialId =
  | 'celestial_meteor_iron'
  | 'crimson_cloud_silk'
  | 'taiji_spirit_core'
  | 'master_forge_jade';

export interface MasterTreasureMaterialDef {
  id: MasterTreasureMaterialId;
  name: string;
  hanja: string;
  rarity: Rarity;
  minDifficulty: number;
  minTowerFloor: number;
  sourceDesc: string;
  description: string;
}

export interface MasterTreasureStats {
  atk: number;
  mag: number;
  def: number;
  hp: number;
  str: number;
  int: number;
  ldr: number;
  agi: number;
  crit: number;
  evade: number;
  move: number;
  startSp: number;
  defPiercePct: number;
  dmgTakenReductionPct: number;
  counterDmgPct: number;
  lifestealPct: number;
  specialSkillPct: number;
  magDef: number;
  critDmgPct: number;
}

export interface MasterTreasureInstance {
  instanceId: string;
  slotId: MasterTreasureSlotId;
  name: string;
  qualityTier: 1 | 2 | 3 | 4 | 5;
  qualityLabel: string;
  craftScore: number;
  enhancementLevel: number; // 0..10
  craftedAtCitadelLevel: number;
  craftedForgeInvestment: number;
  stats: MasterTreasureStats;
}

export interface MasterTreasurePreview {
  id: MasterTreasureSlotId;
  name: string;
  hanja: string;
  categoryLabel: string;
  status: 'IMPLEMENTED' | 'UNIMPLEMENTED';
  description: string;
  plannedRole: string;
}

export interface GongsunMasterRankDef {
  rank: number; // 1..8 (승급 단계)
  badgeLabel: string; // e.g. '공손찬'
  starCount: 0 | 1 | 2;
  tierTone: 'COPPER' | 'GOLD' | 'RED'; // 동 -> 금 -> 적
  displayName: string; // e.g. '공손찬 ★ (동 1성)'
  costType: 'SHARD' | 'FACTION';
  costCount: number;
  prevSkillCap: number;
  nextSkillCap: number;
  traitTitle: string;
  traitDescription: string;
}

export interface GongsunMasterSkillLevelDef {
  level: number; // 1..90
  bookCost: number; // 명장비결 필요 수량 (레벨 1 -> 0)
  nonAdaptivePct: number; // 비적응 지형 피해율 (%)
  adaptivePct: number; // 적응 지형 피해율 (%)
  deltaNonAdaptivePct: number;
  deltaAdaptivePct: number;
  isMilestonePassive: boolean; // Lv.10, 20, ..., 90
  milestoneText?: string;
  effectText: string;
}

export type CitadelAffairId = 'HARVEST_SUPPLY' | 'TAX_PATROL' | 'MILITARY_DRILL';

export interface CitadelAffairDef {
  id: CitadelAffairId;
  name: string;
  subtitle: string;
  description: string;
  goldCost: number;
}

export type CitadelSeason = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';

export type CitadelPolicyId = 'BALANCED' | 'AGRARIAN' | 'INDUSTRIAL' | 'DEVOTION';

export interface CitadelPolicyDef {
  id: CitadelPolicyId;
  name: string;
  hanja: string;
  subtitle: string;
  effectLabel: string;
  tradeoffLabel: string;
}

export interface CitadelAdjacencyDef {
  id: string;
  pair: [BuildingId, BuildingId];
  name: string;
  effectLabel: string;
}

export type CitadelCouncilOrderId = 'PATROL_ORDER' | 'HOST_BANQUET' | 'SCOUT_TALENT';

export interface CitadelCouncilOrderDef {
  id: CitadelCouncilOrderId;
  name: string;
  hanja: string;
  subtitle: string;
  description: string;
  goldCost: number;
}

export interface CitadelBuildingGovernanceDef {
  hanja: string;
  primaryStat: keyof CoreStats;
  secondaryStat: keyof CoreStats;
  synergyTraits: string[];
  districtZone: 'CITADEL_CORE' | 'INNER' | 'OUTER';
  mapX: number;
  mapY: number;
  officerRoleTitle: string;
  officerBonusDesc: string;
}

export interface CitadelChronicleEntry {
  id: string;
  day: number;
  title: string;
  detail: string;
  tone: 'GOOD' | 'WARN' | 'INFO';
}

export interface CitadelCastleRankDef {
  rank: number;
  minTotalLevel: number;
  title: string;
  hanjaTitle: string;
  sealColor: string;
  subtitle: string;
}

export interface SkillGachaPullResult {
  skillId: string;
  skillName: string;
  baseGrade: SkillGrade;
  pulledGrade: SkillBookGrade;
  bookKey: string;
  addedCount: number;
  outcome: 'NEW' | 'LEVEL_UP' | 'CONVERTED' | 'STORED';
  newLevel: number;
  bonusStones: number;
  bonusGold: number;
}

export interface TraitDef {
  id: string;
  name: string;
  category: 'OFFENSE' | 'DEFENSE' | 'TACTIC' | 'SYNERGY';
  description: string;
  combatEffectLabel: string;
}

export type SkillLevelSystemMode = 'NONE' | 'GRADE' | 'STAGE';

export type SkillGradeTier = 'COMMON' | 'ADVANCED' | 'RARE';

export type GradeSkillSlots = Record<SkillGradeTier, number>;

export type SkillCategory =
  | 'NURTURE'
  | 'GACHA'
  | 'TRAINING'
  | 'SIGNATURE'
  | 'ITEM'
  | 'REGIMENT';

export interface SkillPassiveStatBonuses {
  str?: number;
  int?: number;
  ldr?: number;
  agi?: number;
  atkPct?: number;
  magPct?: number;
  defPct?: number;
  hpPct?: number;
  critBonus?: number;
  evadeBonus?: number;
  spRegenPerTurn?: number;
  dmgReductionPct?: number;
}

export type SkillEffectFamily =
  | 'FIRE_BURN'
  | 'FREEZE_SLOW'
  | 'LIGHTNING_STUN'
  | 'AOE_CONFUSION'
  | 'SINGLE_CONFUSION'
  | 'MORALE_DOWN'
  | 'ROUT'
  | 'AOE_PHYSICAL'
  | 'SINGLE_PHYSICAL'
  | 'RANGED_ATTACK'
  | 'HEAL'
  | 'CLEANSE'
  | 'SHIELD'
  | 'ATK_UP'
  | 'DEF_UP'
  | 'COUNTER'
  | 'EVADE'
  | 'SP_RESTORE'
  | 'DOT'
  | 'BONUS_DAMAGE'
  | 'PASSIVE_STAT';

export type SkillAcquisitionSource =
  | 'BASIC'
  | 'GACHA'
  | 'SIGNATURE'
  | 'NURTURE'
  | 'TRAINING'
  | 'EQUIPMENT'
  | 'MASTER'
  | 'REGIMENT';

export type SkillExtraEffect =
  | {
      kind: 'MULTI_HIT';
      fixedHits?: number;
      useYeonjuFormula?: boolean;
      shotLabel: string;
      postStatus?: StatusEffectType;
      postStatusTurns?: number;
    }
  | { kind: 'CLEANSE_ALLY'; mode: 'FULL' | 'ONE' }
  | { kind: 'DISPEL_ENEMY_BUFFS' }
  | {
      kind: 'ENEMY_STATUS';
      status: StatusEffectType;
      turns: number;
      chance?: number;
      replacesPrimaryStatus?: boolean;
      logLabel?: string;
    }
  | { kind: 'SCORCH_TILE'; preserveProtected?: boolean }
  | {
      kind: 'ALLY_HEAL_PCT';
      pct: number;
      minAmt?: number;
      radius?: number;
      targetScope?: 'AFFECTED' | 'AROUND_CASTER';
      popupLabel?: string;
    }
  | {
      kind: 'ALLY_HEAL_MAG';
      ratio: number;
      minAmt?: number;
      radius?: number;
      woundedOnly?: boolean;
      aroundTargetOrCaster?: boolean;
      popupLabel?: string;
    }
  | {
      kind: 'ALLY_SP';
      amount: number;
      radius?: number;
      targetScope?: 'AFFECTED' | 'AROUND_CASTER';
      popupLabel?: string;
    }
  | {
      kind: 'ALLY_STATUS';
      status: StatusEffectType;
      turns: number;
      radius?: number;
      targetScope?: 'AFFECTED' | 'AROUND_CASTER';
      popupLabel?: string;
    }
  | {
      kind: 'NEARBY_ENEMY_STATUS';
      status: StatusEffectType;
      turns: number;
      radius: number;
    }
  | {
      kind: 'SELF_STATUS';
      status: StatusEffectType;
      turns: number;
      condition?: 'ALWAYS' | 'ON_CRIT_OR_KILL';
      popupLabel?: string;
      logLabel?: string;
    }
  | {
      kind: 'SELF_HEAL_PCT';
      pct: number;
      minAmt?: number;
      popupLabel?: string;
    }
  | {
      kind: 'SELF_SP';
      amount: number;
      popupLabel?: string;
    }
  | { kind: 'SELF_CLEANSE_FULL' }
  | { kind: 'SELF_GUARD' }
  | { kind: 'ADJACENT_ALLY_HEAL_PCT'; pct: number; minAmt?: number }
  | { kind: 'SUPPORT_LEVEL_SP_BONUS'; perLevel: number; fixedAmount?: number; target: 'ALLY' | 'CASTER' };

export interface TrainingSkillChoiceOption {
  skillId: string;
  grade: SkillBookGrade;
  initialLevel: number;
}

export interface SkillDef {
  id: string;
  name: string;
  baseGrade: SkillGrade;
  skillGradeTier?: SkillGradeTier;
  gradeLabel?: string;
  levelSystem?: SkillLevelSystemMode;
  maxStage?: number;
  skillCategory?: SkillCategory;
  effectFamily?: SkillEffectFamily;
  acquisitionSource?: SkillAcquisitionSource;
  sharedEffectTemplateId?: string;
  extraEffects?: SkillExtraEffect[];
  critRateBonus?: number;
  isRangedAttackSkill?: boolean;
  exclusiveHeroId?: string;
  unlockLevel?: number;
  passiveStatBonuses?: SkillPassiveStatBonuses;
  isPassive?: boolean;
  isNewSkill?: boolean;
  consumesAllSp?: boolean;
  type: 'PHYSICAL' | 'STRATAGEM' | 'SUPPORT' | 'HEAL';
  element: ElementType;
  spCost: number;
  cooldown: number;
  range: number;
  aoeRadius: number; // 0 = single target, 1 = cross/diamond 1 tile
  powerRatio: number; // multiplier on ATK or MAG
  statusEffect?: StatusEffectType;
  statusDuration?: number;
  description: string;
  scalingDetail: string;
  learnableFamilies: TroopFamily[] | 'ALL';
}

export interface TreasureSkillDef {
  id: string;
  name: string;
  typeLabel?: '보물' | '아이템 전용' | '특수 조건' | '연무 호환';
  kind: 'ACTIVE' | 'PASSIVE';
  linkedSkillId?: string;
  hasLevelSystem?: boolean;
  maxStage?: number;
  description: string;
  maxPreviewDescription: string;
}

export interface ItemTemplate {
  id: string;
  name: string;
  slot: ItemSlot;
  rarity: Rarity;
  imageUrl: string;
  elementAffinity?: ElementType;
  grantsTroopClass?: TroopClassId;
  weaponType?: WeaponType;
  equipmentCategory?: EquipmentCategory;
  weaponFeatureTitle?: string;
  weaponFeatureDesc?: string;
  grantedSkillIds?: string[];
  treasureSkills?: TreasureSkillDef[];
  exclusiveHeroId?: string;
  baseStats: Partial<CoreStats> & {
    atk?: number;
    mag?: number;
    def?: number;
    hp?: number;
    crit?: number;
    move?: number;
  };
  price: number;
  craftOnly?: boolean;
  masterUiOnly?: boolean;
  rouletteOnly?: boolean;
  specialEffect?: string;
  description: string;
}

export type CitadelWorkshopMaterialId =
  | 'mythic_bow_wood'
  | 'heavenly_iron_ingot'
  | 'dragon_sinew'
  | 'imperial_jade_core';

export interface CitadelWorkshopMaterialDef {
  id: CitadelWorkshopMaterialId;
  name: string;
  hanja: string;
  requiredCitadelLevel: number;
  sourceDesc: string;
  description: string;
  accentColor: string;
}

export interface CitadelWorkshopCraftRecipeDef {
  id: string;
  kind: 'MATERIAL' | 'EQUIPMENT';
  title: string;
  subtitle: string;
  requiredCitadelLevel: number;
  outputMaterialId?: CitadelWorkshopMaterialId;
  outputMaterialCount?: number;
  outputItemTemplateId?: string;
  goldCost: number;
  woodCost?: number;
  ironCost?: number;
  stoneCost?: number;
  refinementStonesCost?: number;
  requiredWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>;
}

export type ItemInscriptionId = 'MIGHT' | 'WISDOM' | 'BASTION' | 'SWIFT' | 'LETHAL';

export interface InventoryItem {
  instanceId: string;
  templateId: string;
  upgradeLevel: number;
  mythicEnhanceLevel?: number; // 0..10 치소 신화 극한 강화 (파괴 없음)
  mythicEnhanceFails?: number;
  inscription?: ItemInscriptionId;
  origin?: ItemOriginMeta;
}

export interface HeroTemplate {
  id: string;
  name: string;
  courtesyName: string;
  title: string;
  faction: Faction;
  baseGrade: 'B' | 'A' | 'S' | 'EX' | 'UR';
  portraitUrl: string;
  element: ElementType;
  defaultClass: TroopClassId;
  aptitude: Record<TroopFamily, 'S' | 'A' | 'B'>;
  baseStats: CoreStats;
  growthPerLevel: CoreStats;
  affectionCap?: number;
  statCapBonus?: Partial<CoreStats>;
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
  equippedSkillIds: string[];
  quote: string;
}

export interface HeroInstance {
  id: string;
  level: number;
  exp: number;
  unspentPoints: number;
  allocatedStats: CoreStats;
  statBreakthroughBonus?: Partial<CoreStats>;
  promotionTier: HeroPromotionTier;
  gongsunMasterRank?: number; // 공손찬 전용 명장 등급 (0~8)
  gongsunMasterSkillLevel?: number; // 공손찬 전용 명장 스킬 '삭풍열진' 레벨 (1~90)
  elementLevel: number; // 1 to 5 (오행 속성 단련)
  affection: number; // 0 to 100 (호감도 Lv.1~Lv.5 MAX)
  legendAwakened: boolean; // 호감도/명장 각성 완료 여부
  troopClass: TroopClassId;
  unlockedClasses: TroopClassId[];
  equippedItems: Partial<Record<ItemSlot, string>>; // instanceId (군기 깃발)
  baseSkillIds?: string[]; // 장수 기본 스킬 6개 (장수 필수 2개 + 균형 랜덤 4개)
  gradeSkillSlots?: GradeSkillSlots; // 등급별 습득 슬롯 (초기 일반1/고급1/희귀1, 총합 최대 6)
  equippedSkillIds: string[]; // up to 6 gacha/roulette grade skills
  learnedSkillIds: string[];
  unlockedNurtureSkillIds?: string[]; // deprecated
  equippedNurtureSkillIds?: string[]; // deprecated
  learnedTrainingSkillIds?: string[]; // training ground skills learned from training gacha/books
  equippedTrainingSkillIds?: string[]; // up to 6 training ground skills equipped
  trainingGlobalUnlockedSkillIds?: string[]; // 연무장 스킬 중 추가 비용을 내어 모든 전장·시나리오에서 사용 가능하게 해금한 목록
  trainingFormationLevels?: Partial<Record<FormationId, number>>; // 연무장 전용 진형 육성 단계 (1..3)
  trainingGlobalUnlockedFormations?: FormationId[]; // 연무장 진형 중 추가 비용으로 전장·시나리오 전체 해금된 목록
  trainingAttrCounts?: Partial<Record<'ldr' | 'str' | 'int' | 'agi' | 'aff', number>>; // 연무장 속성 육성 횟수 (병서 육성 횟수와 합산 최대 3)
  trainingAttrBonusStats?: Partial<CoreStats> & { aff?: number; pol?: number }; // 연무장 속성 육성 누적 보너스
  trainingAttrGlobalUnlocked?: Partial<Record<'ldr' | 'str' | 'int' | 'agi' | 'aff' | 'fame' | 'exp', boolean>>; // 연무장 속성·명성·경험 전장 전체 해금 여부
  trainingFameLevel?: number; // 연무장 명성 육성 레벨 (제한 없음)
  trainingFameExp?: number; // 연무장 명성 경험치
  trainingExpBonus?: number; // 연무장 경험 서적 누적 경험치 (제한 없음)
  trainingTroopBoostCount?: number; // 연무장 군사시장 징집령 사용 횟수 (장수당 최대 6회, 회당 +1000 병력)
  skillLevels: Record<string, number>; // skillId -> 1..9 (C, B, A, S, 전설 Lv.1~5)
  activeTraits: string[];
  awakenedTraitUnlocked: boolean;
  battlesWon: number;
  kills: number;
  formationId?: FormationId;
  extraFormationId?: FormationId; // 추행진 외 뽑기·제작 진형 중 장수당 최대 1개 추가 장착 가능
  bookExp?: number; // 0~9999 (10,000 도달 시 랜덤 속성 +1~2 상승)
  bookBonusStats?: CoreStats; // 병서 경험치 10,000 달성으로 얻은 영구 속성
  orbBonusStats?: CoreStats; // 성혼보주 각인으로 얻은 영구 속성
  constellation?: HeroConstellationState; // 성좌 잠재 각성 (파군·천기·무곡)
  masterRankOnlyLevel?: number; // 무스킬 명장(보라 등급 S/EX 장수) 승급 단계 (0..6)
  attrKeywords?: HeroAttrKeywordEntry[]; // 장재·속성 키워드 습득 내역
  attrKeywordSpendGold?: number; // 장재·속성 습득에 소비한 은화(초기화 환급용)
  critTraits?: HeroCritTraitsState; // 군쟁·치명타 습득 효과
  critSpendGold?: number; // 군쟁·치명타 습득에 소비한 은화(초기화 환급용)
  formationAcquisitionSlots?: [FormationId | null, FormationId | null, FormationId | null]; // 진형 습득 3슬롯 (초기 빈칸)
  transcendentAwakening?: HeroTranscendentAwakeningState; // 최상위 난이도 조건부 해금 명장 이상 초월 각성
  domesticProfile?: HeroDomesticProfile; // 삼국지 내정 직무·숙련도·정치/매력 성장 프로필
  loyalty?: number; // 장수 충성도 (0..100)
  officialOfficeId?: NationalOfficerRoleId | null; // 국가 관직
  equippedClothingId?: string; // 생활 의복 착용 ID
  equippedFurnishingId?: string; // 거처 가구 배치 ID
  lifestyleBuff?: {
    label: string;
    atkPct?: number;
    defPct?: number;
    hpPct?: number;
    magPct?: number;
    expiresDay: number;
  };
  /** 장수별 현재 보유 병력 (실제 전투 진입 병력과 동기화 — 생존 및 출전 가능 병력 기준) */
  currentTroops?: number;
  /** 장수별 최대 편제 병력 */
  maxTroops?: number;
  /** 전투 후 치료 가능한 부상 병력 */
  woundedTroops?: number;
  /** 누적 전투 전사 병력 (치료 불가 실제 손실) */
  battleDeadTroops?: number;
  /** 전투 중 장수 쓰러짐(사망 이벤트) 대기 상태 — 영구 삭제 없이 복귀/장례 분리 관리 */
  isFallenInBattle?: boolean;
  /** 사망 비용이 이미 청구된 battleRunId (중복 청구 방지) */
  fallenBattleRunId?: string;
  /** 마지막으로 병력 손실/부상 분류가 반영된 battleRunId */
  lastCasualtyBattleRunId?: string;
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

export type MissionCategory = 'STANDARD' | 'HERO_PATH' | 'PEOPLES_REBELLION' | 'HUNTING_GROUND';

export type MissionDifficulty = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export type BuildingId =
  | 'grand_citadel'
  | 'war_academy'
  | 'imperial_forge'
  | 'granary_mill'
  | 'iron_mine'
  | 'stone_quarry'
  | 'book_hall'
  | 'war_shrine'
  | 'cathedral'
  | 'windmill'
  | 'royal_stable'
  | 'apothecary_hall'
  | 'shadow_pavilion'
  | 'merchant_guild';

export type FormationWeaponId =
  | 'chain_spear_spikes'
  | 'iron_heavy_mace'
  | 'caltrop_iron'
  | 'repeating_crossbow_rack'
  | 'chariot_ram'
  | 'fire_oil_projector'
  | 'pavise_iron_wall'
  | 'thunder_catapult';

export type WeaponCraftMaterialId =
  | 'refined_steel'
  | 'caltrop_shards'
  | 'granite_blocks'
  | 'black_obsidian'
  | 'tempering_flux';

export type ExpeditionRationMode = 'FRUGAL' | 'STANDARD' | 'ABUNDANT';

export type TaehakCurriculumId =
  | 'MARTIAL_DRILL'
  | 'CLASSICS_STUDY'
  | 'COMMAND_SCHOOL'
  | 'SCOUT_AGILITY';

export interface WeaponCraftMaterialDef {
  id: WeaponCraftMaterialId;
  name: string;
  hanja: string;
  sourceBuilding: 'iron_mine' | 'stone_quarry' | 'granary_mill';
  accentColor: string;
  description: string;
  craftCost: {
    gold: number;
    iron?: number;
    stone?: number;
    wood?: number;
  };
}

export interface FormationWeaponDef {
  id: FormationWeaponId;
  name: string;
  hanja: string;
  categoryLabel: string;
  maxLevel: number;
  matchedFormations: FormationId[];
  accentColor: string;
  description: string;
  perLevelBonuses: {
    atkPct?: number;
    magPct?: number;
    defPct?: number;
    hpPct?: number;
    critBonus?: number;
    armorPiercePct?: number;
    dmgReductionPct?: number;
    speedBonus?: number;
  };
  primaryMatId: WeaponCraftMaterialId;
  secondaryMatId: WeaponCraftMaterialId;
}

export interface TaehakCurriculumDef {
  id: TaehakCurriculumId;
  name: string;
  hanja: string;
  specialtyBonusLabel: string;
  description: string;
  statWeights: Partial<CoreStats>;
  goldCost: number;
  foodCost: number;
}

export interface CitadelIncidentChoice {
  label: string;
  effectSummary: string;
  goldDelta?: number;
  foodDelta?: number;
  woodDelta?: number;
  ironDelta?: number;
  stoneDelta?: number;
  orderDelta?: number;
  supportDelta?: number;
  fameDelta?: number;
  stonesDelta?: number;
  herbsDelta?: number;
}

export interface CitadelIncidentDef {
  id: string;
  title: string;
  categoryLabel: string;
  description: string;
  optionA: CitadelIncidentChoice;
  optionB: CitadelIncidentChoice;
}

export interface MerchantTradeOffer {
  id: string;
  title: string;
  description: string;
  giveLabel: string;
  getLabel: string;
  cost: { gold?: number; food?: number; wood?: number; iron?: number; stone?: number; herbs?: number };
  reward: {
    gold?: number;
    food?: number;
    wood?: number;
    iron?: number;
    stone?: number;
    stones?: number;
    herbs?: number;
    horseFeed?: number;
    seals?: number;
  };
}

export type CitadelEdictId = 'WAR_FURY' | 'IRON_GUARD' | 'SPOILS_HUNTER' | 'SWIFT_MARCH';

export interface CitadelEdictDef {
  id: CitadelEdictId;
  name: string;
  goldCost: number;
  summary: string;
  effectLabel: string;
}

export interface CastleBuildingDef {
  id: BuildingId;
  name: string;
  category: 'SUPPLY' | 'MILITARY';
  isCivilizationFacility?: boolean;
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
  critBonus: number;
  skillDmgPct: number;
  lootBonusPct: number;
  dailyWood: number;
  dailyIron: number;
  dailyStone: number;
  dailyGold: number;
  dailyBooks: number;
  dailyFood?: number;
  dailyHerbs?: number;
  horsePowerPct?: number;
  shopDiscountPct?: number;
  armorPiercePct?: number;
  hpRegenPct?: number;
  healBonusPct?: number;
  startSpBonus?: number;
  buildCostDiscountPct?: number;
  hpPct?: number;
  expBonusPct?: number;
  activeSynergyCount?: number;
  activeSynergyLabels?: string[];
}

export interface StrategyDebuffMitigation {
  burnDmgMult: number;
  scorchedDmgMult: number;
  burnApplyReduction: number;
  stunEarlyClearChance: number;
  confusionResistPct: number;
  debuffDurationReduceChance: number;
  routResistPct: number;
  routDmgMult: number;
  routDmgReductionBonusPct: number;
  slowPenaltyIgnore: boolean;
  slowApplyReduction: number;
  moraleApplyReduction: number;
  moralePenaltyReductionRatio: number;
  moraleSpPerTurn: number;
  weatherPenaltyReductionRatio: number;
  roughTerrainCostDiscount: number;
  terrainDefBonusPct: number;
  bossMechanicMitigationRatio: number;
  turnCleanseChance: number;
  turnCleanseHealRatio: number;
  isActive: boolean;
  enemyDebuffReversalChance?: number;
  reversalSpGain?: number;
  reversalBuffType?: 'ATK_UP' | 'DEF_UP' | 'SHIELD';
  suppressionSourceLabels?: string[];
}

export type TrainingSupplyId =
  | 'SUP_WAR_RATIONS'
  | 'SUP_ELIXIR_FOCUS'
  | 'SUP_WARD_TALISMAN'
  | 'SUP_TACTICAL_SCROLL';

export type TrainingBattlefieldBuffId =
  | 'BUFF_BLITZ_VANGUARD'
  | 'BUFF_ARCANE_CONDUIT'
  | 'BUFF_IRON_CITADEL'
  | 'BUFF_THUNDER_STRIKE';

export type TrainingDrillId =
  | 'drill_dummy'
  | 'drill_sim'
  | 'drill_battle'
  | 'drill_upgrade';

export type TrainingDummyTierId = 'WOOD' | 'IRON' | 'STRATEGIST' | 'HEGEMON';

export interface DailyTrainingDrillState {
  dummyHits: number;
  simRuns: number;
  trainingWins: number;
  upgradesDone: number;
  claimed: Partial<Record<TrainingDrillId, boolean>>;
}

export interface TrainingDummyRecordState {
  totalHits: number;
  bestSingleHit: number;
  totalKnockdowns: number;
}

export type BossSkillMechanicId =
  | 'HEGEMON_BARRIER'
  | 'INFERNO_DOMAIN'
  | 'PHANTOM_DOPPEL'
  | 'THUNDER_JUDGMENT'
  | 'BLOOD_BERSERK'
  | 'FROST_SHACKLE';

export type RpgTraitId =
  | 'EVADE'
  | 'CRIT_RATE'
  | 'CRIT_DMG'
  | 'MAG_DEF'
  | 'DMG_REDUCTION'
  | 'STUN_ACCURACY'
  | 'STUN_RESIST'
  | 'LIFE_STEAL';

export type HeroStatShopKey = 'STR' | 'INT' | 'LDR' | 'AGI' | 'HP' | 'ATK' | 'MAG' | 'DEF';

export type UnionSectorId =
  | 'ATK'
  | 'MAG'
  | 'DEF'
  | 'HP'
  | 'CRIT'
  | 'EVADE'
  | 'MAG_DEF'
  | 'DMG_RED';

export interface FamilyChildState {
  lineageId: string;
  unlocked: boolean;
  name: string;
  stage: 0 | 1 | 2 | 3; // 0:유년기 1:소년기 2:청년기 3:성인전승
  level: number; // 1..30
  exp: number;
  potentialStats: CoreStats;
  specialty: 'VANGUARD' | 'STRATEGIST' | 'GUARDIAN' | 'RANGER';
  trainingSessionsCount: number;
  curriculumId?: TaehakCurriculumId;
  scholarRank?: number; // 0..5 태학 품계
  citadelStudyExp?: number;
}

export type TrainingBattlefieldId =
  | 'tb_baekma_blitz'
  | 'tb_bagua_arcane'
  | 'tb_iron_bastion'
  | 'tb_hegemon_thunder'
  | string;

export type UnionRaiderGrade = 'B' | 'A' | 'S' | 'SS' | 'SSS';

export type UnionInnerStatId = 'ATK' | 'MAG' | 'DEF' | 'HP';

export type UnionOuterSectorId =
  | 'CRIT_RATE'
  | 'CRIT_DMG'
  | 'DEF_PIERCE'
  | 'BOSS_DMG'
  | 'EVADE'
  | 'MAG_DEF'
  | 'DMG_RED'
  | 'EXP_GOLD';

export type UnionGridZoneId = UnionInnerStatId | UnionOuterSectorId;

export interface UnionGridPlacement {
  memberId: string;
  row: number;
  col: number;
  rotation: 0 | 1 | 2 | 3;
}

export interface UnionPresetState {
  id: string;
  name: string;
  innerOrder: [UnionInnerStatId, UnionInnerStatId, UnionInnerStatId, UnionInnerStatId];
  placements: UnionGridPlacement[];
}

export type UnionArtifactStatId =
  | 'ATK_MAG_PCT'
  | 'CRIT_RATE'
  | 'CRIT_DMG'
  | 'DEF_PIERCE'
  | 'BOSS_DMG'
  | 'MAG_DEF'
  | 'DMG_RED'
  | 'GOLD_EXP';

export interface UnionArtifactCrystalState {
  id: string;
  name: string;
  level: number; // 1..5
  stats: [UnionArtifactStatId, UnionArtifactStatId, UnionArtifactStatId];
}

export interface UnionArtifactState {
  level: number;
  exp: number;
  crystals: UnionArtifactCrystalState[];
}

export interface UnionChampionSlotState {
  slotIndex: number; // 0..5
  heroId: string | null;
  badgeLevel: number; // 0..5
}

export interface FamilyUnionBonuses {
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
  goldBonusPct: number;
  defPiercePct: number;
  bossDmgPct: number;
  expBonusPct: number;
}

export interface FamilyChronicleState {
  children: Record<string, FamilyChildState>;
  unionBoardAssignments: Partial<Record<UnionSectorId, string[]>>;
  unionCoins: number;
  lastUnionSettleDay?: number;
  activePresetId?: string;
  presets?: Record<string, UnionPresetState>;
  pendingRaidCoins?: number;
  totalRaidCoinsClaimed?: number;
  promotedRank?: number;
  artifact?: UnionArtifactState;
  champions?: UnionChampionSlotState[];
  unionShopPurchases?: Record<string, number>;
}

export interface MissionDef {
  id: string;
  title: string;
  region: string;
  category: MissionCategory;
  type: MissionType;
  difficulty: MissionDifficulty;
  recommendedLevel: number;
  weather: WeatherType;
  terrainFocus: TerrainType;
  towerFloor?: number;
  towerDifficulty?: TowerDifficultyId;
  towerModifierId?: TowerModifierId;
  provinceId?: string;
  raidBossId?: string;
  isCitadelDefense?: boolean;
  isTrainingBattlefield?: boolean;
  trainingBattlefieldId?: string;
  trainingBattlefieldBuffId?: TrainingBattlefieldBuffId;
  trainingTokenReward?: number;
  hegemonyBossMechanicId?: BossSkillMechanicId;
  hegemonySpecialEnemyLabel?: string;
  enemyFormationId?: FormationId;
  tacticalDoctrine?: string;
  tacticalDoctrineDesc?: string;
  bonusDropHint?: string;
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
    portraitUrl?: string;
    troopClass: TroopClassId;
    roleTag?: '선봉' | '돌격' | '궁수' | '책사' | '총수';
    element: ElementType;
    level: number;
    isBoss?: boolean;
    specialEnemyArchetypeId?: string;
    bossSkillMechanicId?: BossSkillMechanicId;
    equippedSkillIds?: string[];
    skillGradeLevel?: number;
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
  formationId?: FormationId;
  formationRowApplied?: boolean;
  isBoss?: boolean;
  level: number;
  promotionTier?: HeroPromotionTier;
  gongsunMasterRank?: number;
  gongsunMasterSkillLevel?: number;
  sakpungBuffThisTurn?: boolean;
  legendAwakened?: boolean;
  hasLubuCollectionAoe?: boolean;
  equippedItemNames?: string[];
  equippedTroopTemplateId?: string;
  equippedWeaponTemplateId?: string;
  equippedArmorTemplateId?: string;
  equippedHelmetTemplateId?: string;
  equippedGauntletTemplateId?: string;
  equippedBookTemplateId?: string;
  equippedShipTemplateId?: string;
  jinhaeChangryongUpgraded?: boolean;
  equippedHorseTemplateId?: string;
  equippedRingTemplateId?: string;
  equippedFlagTemplateId?: string;
  equippedTemplateIds?: string[];
  specialRegimentId?: string;
  specialRegimentLevel?: number;
  specialRegimentHeirloomActive?: boolean;
  specialRegimentExtraActionUsed?: boolean;
  strategicFlagId?: StrategicFlagId;
  strategicFlagLevel?: number;
  strategicFlagHeirloomActive?: boolean;
  warArtId?: WarArtId;
  warArtLevel?: number;
  warArtHeirloomActive?: boolean;
  commandSealId?: CommandSealId;
  commandSealLevel?: number;
  commandSealHeirloomActive?: boolean;
  masterEmblemIds?: MasterEmblemId[];
  masterEmblemLevels?: Record<string, number>;
  legionResonanceTier?: 0 | 1 | 2 | 3;
  readinessStanceId?: CitadelReadinessStanceId;
  lubuBingzhouExtraActionUsed?: boolean;
  baekmaTempRangeBonus?: boolean;
  horseId?: string;
  horseName?: string;
  horseTier?: HorseTier;
  horseGrade?: HorseGrade;
  horseLevel?: number;
  horseHoofLevel?: number;
  horseSkillIds?: string[];
  horseExclusiveHeroId?: string;
  horseShinhaeng?: number;
  horseGwanhaeng?: number;
  horseUnlockedSkillIds?: string[];
  horseCombatSkillIds?: string[];
  affection?: number;
  str?: number;
  int?: number;
  ldr?: number;
  troopClass: TroopClassId;
  element: ElementType;
  elementLevel?: number;
  /** 전투 시작 시 실제 진입 병력(HP 상한 — 회복이 시작 병력을 초과하지 않도록 보장) */
  battleStartHp?: number;
  /** 전투 중 실제 회복된 누적 병력 */
  inBattleHealedTotal?: number;
  /** 동일 턴 중복 자체 회복 방지용 마지막 발동 턴 */
  lastSelfHealTurn?: number;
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
    type: StatusEffectType;
    turns: number;
  }[];
  equippedSkillIds: string[];
  equippedNurtureSkillIds?: string[];
  equippedTrainingSkillIds?: string[];
  signatureSkillId: string;
  skillLevels: Record<string, number>;
  castleArmorPiercePct?: number;
  debuffMitigation?: StrategyDebuffMitigation;
  specialEnemyArchetypeId?: string;
  bossSkillMechanicId?: BossSkillMechanicId;
  enemyMilitiaHp?: number;
  enemyMilitiaLabel?: string;
  /** Independent Enemy System metadata (decoupled from player regiments/items) */
  enemyCorpsId?: string;
  enemyCorpsName?: string;
  enemyCorpsHanja?: string;
  enemyCorpsTier?: 'MILITIA' | 'REGULAR' | 'ELITE' | 'IMPERIAL' | 'MYTHIC';
  enemyCorpsTierLabel?: string;
  enemyCorpsColor?: string;
  enemyCorpsDarkColor?: string;
  enemyCorpsLightColor?: string;
  enemyCorpsTrimColor?: string;
  enemyCorpsTextColor?: string;
  enemyCorpsCrest?: string;
  enemyDoctrineTag?: string;
  enemyDoctrineSummary?: string;
  enemyDoctrineTraits?: { name: string; desc: string }[];
  enemyFormationTierLabel?: string;
  enemySpecialFormation?: boolean;
  enemyFormationNote?: string;
  hardCcChainCount?: number;
  hardCcImmunityTurns?: number;
  hardCcDrResetTurns?: number;
  masterTreasureIds?: MasterTreasureSlotId[];
  masterTreasureBonuses?: {
    defPiercePct: number;
    dmgTakenReductionPct: number;
    counterDmgPct: number;
    lifestealPct: number;
    specialSkillPct: number;
    resonanceTier: 0 | 2 | 3 | 4;
  };
  transcendentTier?: 0 | 1 | 2 | 3;
  paladinVowId?: PaladinVowId;
  paladinSanctuaryLevel?: number;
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
  sealsEarned: number;
  trainingTokensEarned?: number;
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
  droppedBookGrade?: MilitaryBookGrade;
  droppedBookCount?: number;
  masterBooksEarned?: number;
  masterTreasureMaterials?: Partial<Record<MasterTreasureMaterialId, number>>;
  heroDamageStats?: {
    heroId: string;
    damageDealt: number;
    healingDone: number;
    kills: number;
  }[];
  commanderTacticsUsed?: number;
  battleRunId?: string;
  defeatedEnemyIds?: string[];
  battleLootRewards?: BattleLootDropEntry[];
  /** 전투 종료 시 장수별 잔존 병력 비율 (0..1) — 실제 장수 병력 손실/회복 반영용 */
  heroEndTroopRatios?: Record<string, number>;
  /** 전투 시 소모된 출정 보급 군량 */
  supplyFoodConsumed?: number;
  /** 전투 승리 전리품 군자금·군수품 */
  militaryFundEarned?: number;
  munitionsEarned?: number;
  /** 4차 통합 개선: 전투 종료 후 병력 분류 · 회복 · 무료 치료 · 장수 사망 비용 요약 */
  recoveryReport?: BattleRecoveryReport;
}

export interface BattleHeroTroopReport {
  heroId: string;
  heroName: string;
  startTroops: number;
  inBattleHealed: number;
  survivingTroops: number;
  woundedTroops: number;
  deadTroops: number;
  element: ElementType;
  elementAffinityScore: number;
  elementAffinityMult: number;
  healSkillNames: string[];
  freeHealCoveredTroops: number;
  estimatedTreatmentGold: number;
  estimatedTreatmentFood: number;
  estimatedTreatmentMunitions: number;
  treatmentDiscountReasons: string[];
  isFallen: boolean;
}

export interface BattleHeroDeathCostEntry {
  heroId: string;
  heroName: string;
  baseGrade: 'B' | 'A' | 'S' | 'EX' | 'UR';
  officeTitle: string | null;
  funeralCost: number;
  condolenceCost: number;
  commandReplacementCost: number;
  regimentReorgCost: number;
  totalGoldCost: number;
  totalFoodCost: number;
  totalMunitionsCost: number;
  basisSummary: string;
  revivalFeeGold: number;
  revivalFeeFood: number;
  revivalFeeMunitions: number;
}

export interface BattleRecoveryReport {
  battleRunId: string;
  heroReports: BattleHeroTroopReport[];
  deathCosts: BattleHeroDeathCostEntry[];
  totalStartTroops: number;
  totalInBattleHealed: number;
  totalSurvivingTroops: number;
  totalWoundedTroops: number;
  totalDeadTroops: number;
  totalDeathGoldCost: number;
  totalDeathFoodCost: number;
  totalDeathMunitionsCost: number;
}

export interface CollectionDef {
  id: string;
  title: string;
  category: 'HERO_SET' | 'RELIC_SET' | 'LUBU_MASTER' | 'TROOP_MASTERY';
  description: string;
  rewardLabel: string;
  requiredHeroIds?: string[];
  requiredItemIds?: string[];
  requiredTroopClassCount?: number;
  bonuses: {
    atkPct?: number;
    magPct?: number;
    defPct?: number;
    hpPct?: number;
    critBonus?: number;
    startSp?: number;
  };
}

export interface SpecialRegimentScalingStats {
  atkPct?: number;
  magPct?: number;
  defPct?: number;
  hpPct?: number;
  critBonus?: number;
  evadeBonus?: number;
  defPiercePct?: number;
  counterDmgPct?: number;
  dmgTakenReductionPct?: number;
  antiCavPct?: number;
  siegeDmgPct?: number;
  fireDmgPct?: number;
  spPerTurn?: number;
  startSp?: number;
  moveBonus?: number;
  coreLdr?: number;
  coreStr?: number;
  coreInt?: number;
  coreAgi?: number;
}

export interface SpecialRegimentMilestone {
  level: number;
  title: string;
  description: string;
  bonuses: SpecialRegimentScalingStats;
}

export interface SpecialRegimentDef {
  id: string;
  campId: string;
  name: string;
  hanja: string;
  commanderHint: string;
  imageUrl: string;
  suitability: string;
  troopFamilyLabel: string;
  systemRole: string;
  description: string;
  bonusSummary: string;
  defaultUnlocked: boolean;
  defaultLevel: number;
  requiredRegimentId?: string;
  requiredRegimentLevel?: number;
  unlockGold: number;
  unlockManuals: number;
  trainGold: number;
  baseStatsLv1: SpecialRegimentScalingStats;
  perLevelGain: SpecialRegimentScalingStats;
  trainingMilestones: SpecialRegimentMilestone[];
  heirloomHeroIds: string[];
  heirloomReason?: string;
  heirloomFeatureName: string;
  heirloomFeatureDesc: string;
  heirloomStatBonuses?: SpecialRegimentScalingStats;
  grantedSkillIds?: string[];
  grantedSkillHeroRestrictions?: Record<string, string[]>;
  skillEffects?: { label: string; text: string }[];
  maxLevelTrainingEffects?: string[];
  isVariant?: boolean;
}

export interface SpecialCampDef {
  id: string;
  name: string;
  hanja: string;
  subtitle: string;
  systemOverview: string;
  regiments: SpecialRegimentDef[];
}

export interface SpecialRegimentState {
  unlocked: boolean;
  level: number;
  progress: number;
  assignedHeroId?: string;
}

export type StrategicFlagId =
  | 'flag_baekma'
  | 'flag_hopyo'
  | 'flag_xiliang_wolf'
  | 'flag_cheongyeon_flame'
  | 'flag_qingfeng_strategy'
  | 'flag_chibi_fire'
  | 'flag_eight_trigrams'
  | 'flag_taepyeong_wind'
  | 'flag_imperial_guard'
  | 'flag_han_imperial'
  | 'flag_mythic_dragon'
  | 'flag_hwageuk_dragon';

export type StrategicFlagCampId =
  | 'vanguard_banners'
  | 'strategy_banners'
  | 'imperial_banners'
  | 'shingi_banners';

export type StrategicFlagScalingStats = SpecialRegimentScalingStats;
export type StrategicFlagMilestone = SpecialRegimentMilestone;

export interface StrategicFlagDef {
  id: StrategicFlagId;
  campId: StrategicFlagCampId;
  name: string;
  hanja: string;
  commanderHint: string;
  imageUrl: string;
  suitability: string;
  flagRoleLabel: string;
  description: string;
  bonusSummary: string;
  auraRadius: 1 | 2;
  auraSummary: string;
  auraAtkPctBase: number;
  auraAtkPctLv10: number;
  auraDmgReducePctBase: number;
  auraDmgReducePctLv10: number;
  defaultUnlocked: boolean;
  defaultLevel: number;
  requiredFlagId?: StrategicFlagId;
  requiredFlagLevel?: number;
  unlockGold: number;
  unlockManuals: number;
  trainGold: number;
  baseStatsLv1: SpecialRegimentScalingStats;
  perLevelGain: SpecialRegimentScalingStats;
  trainingMilestones: SpecialRegimentMilestone[];
  heirloomHeroIds: string[];
  heirloomFeatureName: string;
  heirloomFeatureDesc: string;
  heirloomStatBonuses?: SpecialRegimentScalingStats;
  grantedSkillIds?: string[];
  skillEffects?: { label: string; text: string }[];
  maxLevelTrainingEffects?: string[];
}

export interface StrategicFlagCampDef {
  id: StrategicFlagCampId;
  name: string;
  hanja: string;
  subtitle: string;
  systemOverview: string;
  flags: StrategicFlagDef[];
}

export interface StrategicFlagState {
  unlocked: boolean;
  level: number;
  progress: number;
  assignedHeroId?: string;
  randomAffixes?: DebuffSuppressionAffix[];
  affixRerollCount?: number;
  extremeAwakened?: boolean;
}

export type WarArtId =
  | 'art_wuzi_discipline'
  | 'art_taigong_six_secret'
  | 'art_weiliao_fury'
  | 'art_diaochan_martial_scroll'
  | 'art_sunzi_deception'
  | 'art_huangshi_three_strat'
  | 'art_dunjia_heaven'
  | 'art_taepyeong_canon'
  | 'art_sima_benevolence'
  | 'art_zhuge_eight_arrays'
  | 'art_tianxia_unification'
  | 'art_lyujun_eight_gates';

export type WarArtCampId = 'vanguard_arts' | 'stratagem_arts' | 'sovereign_arts' | 'shingi_arts';

export interface WarArtDef {
  id: WarArtId;
  campId: WarArtCampId;
  name: string;
  hanja: string;
  commanderHint: string;
  imageUrl: string;
  suitability: string;
  artRoleLabel: string;
  description: string;
  bonusSummary: string;
  tacticalEffectSummary: string;
  defaultUnlocked: boolean;
  defaultLevel: number;
  requiredArtId?: WarArtId;
  requiredArtLevel?: number;
  unlockGold: number;
  unlockManuals: number;
  trainGold: number;
  baseStatsLv1: SpecialRegimentScalingStats;
  perLevelGain: SpecialRegimentScalingStats;
  trainingMilestones: SpecialRegimentMilestone[];
  heirloomHeroIds: string[];
  heirloomFeatureName: string;
  heirloomFeatureDesc: string;
  heirloomStatBonuses?: SpecialRegimentScalingStats;
  skillEffects?: { label: string; text: string }[];
  maxLevelTrainingEffects?: string[];
}

export interface WarArtCampDef {
  id: WarArtCampId;
  name: string;
  hanja: string;
  subtitle: string;
  systemOverview: string;
  arts: WarArtDef[];
}

export interface WarArtState {
  unlocked: boolean;
  level: number;
  progress: number;
  assignedHeroId?: string;
}

export type CommandSealId =
  | 'seal_bronze_tiger'
  | 'seal_imperial_general'
  | 'seal_dragon_tiger'
  | 'seal_crimson_halberd'
  | 'seal_chancellor_jade'
  | 'seal_han_regent'
  | 'seal_imperial_heshi'
  | 'seal_moon_blade'
  | 'seal_azure_dragon'
  | 'seal_vermilion_bird'
  | 'seal_taiyi_xuanwu'
  | 'seal_huangtian_mandate';

export type CommandSealCampId = 'tiger_seals' | 'jade_seals' | 'mythic_seals' | 'shingi_seals';

export interface CommandSealDef {
  id: CommandSealId;
  campId: CommandSealCampId;
  name: string;
  hanja: string;
  commanderHint: string;
  imageUrl: string;
  suitability: string;
  sealRoleLabel: string;
  description: string;
  bonusSummary: string;
  commandAuraSummary: string;
  defaultUnlocked: boolean;
  defaultLevel: number;
  requiredSealId?: CommandSealId;
  requiredSealLevel?: number;
  unlockGold: number;
  unlockManuals: number;
  trainGold: number;
  baseStatsLv1: SpecialRegimentScalingStats;
  perLevelGain: SpecialRegimentScalingStats;
  trainingMilestones: SpecialRegimentMilestone[];
  heirloomHeroIds: string[];
  heirloomFeatureName: string;
  heirloomFeatureDesc: string;
  heirloomStatBonuses?: SpecialRegimentScalingStats;
  skillEffects?: { label: string; text: string }[];
  maxLevelTrainingEffects?: string[];
}

export interface CommandSealCampDef {
  id: CommandSealCampId;
  name: string;
  hanja: string;
  subtitle: string;
  systemOverview: string;
  seals: CommandSealDef[];
}

export interface CommandSealState {
  unlocked: boolean;
  level: number;
  progress: number;
  assignedHeroId?: string;
  randomAffixes?: DebuffSuppressionAffix[];
  affixRerollCount?: number;
  extremeAwakened?: boolean;
}

export type HeroConstellationPath = 'POJUN' | 'TIANJI' | 'WUQU';

export interface HeroConstellationState {
  path: HeroConstellationPath;
  rank: number; // 0..5
}

export type CitadelReadinessStanceId =
  | 'NORMAL_GARRISON'
  | 'FORCED_MARCH'
  | 'TOTAL_MOBILIZATION'
  | 'IRON_PHALANX';

export type CitadelStratagemOpId =
  | 'DISCORD_SCHEME'
  | 'FIRE_AMBUSH'
  | 'SUPPLY_RAID'
  | 'COUNTER_INTEL';

export type CitadelDiplomacyActionId =
  | 'ALLIANCE_TRIBUTE'
  | 'RECRUIT_DEFECTORS'
  | 'IMPERIAL_CHARTER';

export interface CitadelReadinessStanceDef {
  id: CitadelReadinessStanceId;
  name: string;
  hanja: string;
  subtitle: string;
  effectLabel: string;
  tradeoffLabel: string;
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  moveBonus: number;
  startSp: number;
  dmgTakenReductionPct: number;
  dailyOrderDelta: number;
  dailySupportDelta: number;
  dailyGoldCost: number;
}

export interface CitadelStratagemOpDef {
  id: CitadelStratagemOpId;
  name: string;
  hanja: string;
  subtitle: string;
  goldCost: number;
  woodCost?: number;
  ironCost?: number;
  effectDesc: string;
  strategistScalingDesc: string;
}

export interface CitadelDiplomacyActionDef {
  id: CitadelDiplomacyActionId;
  name: string;
  hanja: string;
  subtitle: string;
  goldCost: number;
  woodCost?: number;
  rewardSummary: string;
}

export type HorseTier = 'ILMA' | 'MYEONGMA' | 'CHEONMA';

export type HorseGrade = 'NORMAL' | 'FINE' | 'RARE' | 'HEROIC' | 'LEGENDARY';

export type HorseItemType =
  | 'HORSE_SUMMON'
  | 'HORSE_FEED'
  | 'HORSE_HOOF'
  | 'HORSE_RETRAIN'
  | 'HORSE_SEONCHO'
  | 'HORSE_CARROT'
  | 'HORSE_DAEBAK_COIN';

export interface HorseSkillDef {
  id: string;
  name: string;
  hanja: string;
  originHorse: string;
  category: 'OFFENSE' | 'MOBILITY' | 'DEFENSE' | 'TACTIC';
  summary: string;
  bonuses: {
    coreStr?: number;
    coreInt?: number;
    coreLdr?: number;
    coreAgi?: number;
    atkPct?: number;
    magPct?: number;
    defPct?: number;
    hpPct?: number;
    critBonus?: number;
    critDmgPct?: number;
    evadeBonus?: number;
    defPiercePct?: number;
    counterDmgPct?: number;
    dmgTakenReductionPct?: number;
    plainAtkPct?: number;
    lifestealPct?: number;
    spPerTurn?: number;
    startSp?: number;
    moveBonus?: number;
    ignoreRoughTerrainMove?: boolean;
  };
}

export interface HorseInstance {
  id: string;
  name: string;
  breedName: string;
  tier?: HorseTier;
  templateId?: string;
  exclusiveHeroId?: string;
  grade: HorseGrade;
  level: number; // 1..10
  exp: number;
  hoofLevel: number; // 0..5 (말굽/편자 강화)
  skillIds: string[]; // 기본 4스킬
  unlockedSkillIds?: string[]; // 특훈/진화로 추가 해금된 마필 스킬 (비연·질행·돌위·답파·치사·강궁·분사 등)
  unlockedCombatSkillIds?: string[]; // 천마·전용말 사용/호감도 보상으로 개방된 장수 전투 스킬
  assignedHeroId?: string;
  stamina?: number; // 0..100
  mood?: number; // 0..100
  affinity?: number; // 호감도 (특훈·진화·호감도 보상 게이지)
  evolutionStage?: number; // 특훈 진화 단계 (0..4)
  shinhaeng?: number; // 신행(迅行) 특훈 수치
  gwanhaeng?: number; // 관행(貫行) 특훈 수치
  battleUses?: number; // 전용 장수 기승 전투 사용 횟수
  claimedAffinityRewards?: string[]; // 수령 완료한 호감도 보상 ID 목록
  drillBonuses?: { atk?: number; def?: number; spd?: number };
  tack?: {
    saddleLv: number; // 안장 (공격·명중)
    bardingLv: number; // 마갑 (방어·병력)
    stirrupLv: number; // 등자 (기동·치명)
  };
}

export interface HorseItemBag {
  feed: number;
  hoof: number;
  summonTicket: number;
  retrainScroll: number;
  seoncho?: number;
  carrot?: number;
  daebakCoin?: number;
}

export type DailyQuestId = 'daily_battle' | 'daily_citadel' | 'daily_growth' | 'daily_bond' | 'daily_all';

export interface DailyQuestState {
  progress: Record<DailyQuestId, number>;
  claimed: Record<DailyQuestId, boolean>;
}

export interface ProgressionRewardBundle {
  gold?: number;
  fame?: number;
  stones?: number;
  tickets?: number;
  seals?: number;
  masterBooks?: number;
  giftWine?: number;
  classManuals?: number;
  lowBooks?: number;
  midBooks?: number;
  highBooks?: number;
  legendBooks?: number;
  horseSummon?: number;
  horseFeed?: number;
  fragments?: number;
  wood?: number;
  iron?: number;
  stoneMat?: number;
  trainingTokens?: number;
  masterTreasureMaterials?: Partial<Record<MasterTreasureMaterialId, number>>;
}

export type StrategyTechBranch = 'MILITARY' | 'GOVERNANCE' | 'STRATAGEM' | 'DEBUFF_CURE';

export interface StrategyTechDef {
  id: string;
  branch: StrategyTechBranch;
  gukgiGroup: 'GUKGI1' | 'GUKGI2' | 'GUKGI3';
  tier: number;
  title: string;
  hanja: string;
  portraitUrl?: string;
  statAttribute?: string;
  debuffCategory?:
    | 'BURN'
    | 'STUN'
    | 'CONFUSION'
    | 'ROUT'
    | 'SLOW'
    | 'MORALE'
    | 'WEATHER'
    | 'TERRAIN'
    | 'BOSS_AURA'
    | 'CLEANSE';
  description: string;
  effectPerLevelLabel: string;
  maxLevel: number;
  fameCostBase: number;
  goldCostBase: number;
  prerequisiteId?: string;
}

export interface ProvinceDef {
  id: string;
  name: string;
  hanja: string;
  tier: 1 | 2 | 3;
  regionLabel: string;
  factionName: string;
  governorBossId: string;
  escortIds: string[];
  difficulty: MissionDifficulty;
  recommendedLevel: number;
  mapX: number;
  mapY: number;
  neighbors: string[];
  weather: WeatherType;
  terrainFocus: TerrainType;
  enemyFormationId: FormationId;
  captureReward: ProgressionRewardBundle;
  dailyTributeLabel: string;
  dailyTribute: {
    gold?: number;
    wood?: number;
    iron?: number;
    stoneMat?: number;
    fame?: number;
    seals?: number;
    masterBooks?: number;
  };
}

export interface ImperialRankDef {
  rank: number;
  title: string;
  hanja: string;
  requiredProvinces: number;
  dailyGoldBonus: number;
  allStatsPct: number;
}

export interface WorldBossDef {
  id: string;
  name: string;
  title: string;
  bossTemplateId: string;
  escortIds: string[];
  weather: WeatherType;
  terrainFocus: TerrainType;
  enemyFormationId: FormationId;
  description: string;
  loreQuote: string;
}

export interface WorldBossMilestoneDef {
  id: string;
  pointsRequired: number;
  label: string;
  reward: ProgressionRewardBundle;
}

export interface ImperialEventOption {
  label: string;
  summary: string;
  costGold?: number;
  reward: ProgressionRewardBundle;
  orderDelta?: number;
  supportDelta?: number;
}

export interface ImperialEventDef {
  id: string;
  title: string;
  categoryLabel: string;
  description: string;
  optionA: ImperialEventOption;
  optionB: ImperialEventOption;
}

export interface DailyQuestDef {
  id: DailyQuestId;
  title: string;
  description: string;
  target: number;
  reward: ProgressionRewardBundle;
}

export type AchievementCategory = 'COMBAT' | 'GROWTH' | 'CITADEL' | 'COLLECTION';

export interface AchievementDef {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  target: number;
  reward: ProgressionRewardBundle;
}

export type CitadelCivicActionId = 'TAX_LEVY' | 'GRAIN_RELIEF';

export interface CitadelMilestoneDef {
  id: string;
  title: string;
  description: string;
  metric: 'TOTAL_LEVEL' | 'ASSIGNED_OFFICERS' | 'ACTIVE_SYNERGY' | 'WALL_DEFENSE';
  target: number;
  reward: ProgressionRewardBundle;
}

export interface BattleHistoryRecord {
  id: string;
  day: number;
  missionId: string;
  missionTitle: string;
  difficulty: MissionDifficulty;
  victory: boolean;
  turnsTaken: number;
  mvpHeroId?: string;
  mvpKills: number;
  goldEarned: number;
  towerFloor?: number;
}

export type TowerDifficultyId = 'NORMAL' | 'HARD' | 'EXTREME' | 'SUPREME';

export type TowerModifierId =
  | 'BLAZING_DUEL'
  | 'IRON_WALL'
  | 'SWIFT_WIND'
  | 'ARCANE_TIDE'
  | 'BLOOD_OATH'
  | 'FOG_AMBUSH'
  | 'TITAN_BOSS'
  | 'HARMONY_TRIAL';

export interface TowerFloorSpec {
  floor: number;
  title: string;
  subtitle: string;
  region: string;
  difficulty: MissionDifficulty;
  recommendedLevel: number;
  weather: WeatherType;
  terrainFocus: TerrainType;
  enemyFormationId: FormationId;
  bossId: string;
  escortIds: string[];
  bossCustomName?: string;
  bossCustomTitle?: string;
  bossCustomPortraitUrl?: string;
  bossCustomQuote?: string;
  bossCustomClass?: TroopClassId;
  bossCustomElement?: ElementType;
  bossSkillMechanicId?: BossSkillMechanicId;
  escortOverrides?: {
    name?: string;
    title?: string;
    portraitUrl?: string;
    troopClass?: TroopClassId;
    element?: ElementType;
  }[];
  modifierId?: TowerModifierId;
  firstClearReward: ProgressionRewardBundle;
}

export type HistoricalBondCategory = 'HISTORICAL' | 'IF' | 'FACTION' | 'RIVAL' | 'GROUP';

export type ModernUnionCategory = 'FACTION' | 'ERA' | 'EVENT' | 'ROLE' | 'RIVAL';

export interface UnifiedBonusPayload {
  coreStr?: number;
  coreInt?: number;
  coreLdr?: number;
  coreAgi?: number;
  atkPct?: number;
  magPct?: number;
  defPct?: number;
  hpPct?: number;
  critBonus?: number;
  critDmgPct?: number;
  evadeBonus?: number;
  magDef?: number;
  spPerTurn?: number;
  armorPiercePct?: number;
  dmgReductionPct?: number;
}

export interface UnifiedCollectionState {
  /** 최초 획득 기록(중복 조각 소모나 재편성으로 절대 삭제되지 않음) */
  acquiredHeroIds: string[];
  /** 역사적 인연 슬롯별 중복 장수 등록 기록 (bondId -> registered heroIds[]) */
  registeredBondSlots: Record<string, string[]>;
  /** 모든 슬롯 등록 완료된 인연 ID 목록 */
  completedBondIds: string[];
  /** 보상 수령 완료한 장수 조합 컬렉션 ID 목록 */
  claimedCollectionIds: string[];
  /** 보상 수령 완료한 현대화 유니온 그룹 ID 목록 */
  claimedUnionIds: string[];
  /** 구버전 인연 데이터 마이그레이션 완료 여부 */
  migratedLegacyBonds?: boolean;
}

export interface UnifiedBonusSummary {
  coreStr: number;
  coreInt: number;
  coreLdr: number;
  coreAgi: number;
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  critDmgPct: number;
  evadeBonus: number;
  magDef: number;
  spPerTurn: number;
  armorPiercePct: number;
  dmgReductionPct: number;
  completedBondPairs: string[];
  sourceCounts: {
    heroCollection: number;
    comboCollection: number;
    historicalBonds: number;
    unionGroups: number;
  };
}

export type MoonlightBondChoiceKey = 'A' | 'B';
export type MoonlightBondEndingId = 'flame_twin_stars' | 'moonlit_confidants' | 'blade_and_bow_comrades';

export interface MoonlightBondEventState {
  clearedChapterIds: string[];
  choicesByChapter: Record<string, MoonlightBondChoiceKey>;
  unlockedEndingIds: MoonlightBondEndingId[];
  activeEndingId?: MoonlightBondEndingId;
  storyAffinity: number;
  grandRewardClaimed: boolean;
  readLetterIds: string[];
  lastPlayedChapterId?: string;
}

export interface GameSaveState {
  started: boolean;
  day: number;
  canAdvanceDay: boolean;
  gold: number;
  fame: number;
  wood: number;
  iron: number;
  stone: number;
  refinementStones: number;
  classManuals: number;
  giftWine: number;
  recruitTickets: number;
  promotionSeals: number;
  masterBooks: number; // 명장비결 (공손찬 명장 스킬 강화 재료)
  warlordFactionTokens: number; // 동일 진영(군) 인장 (공손찬 명장 등급 승급 재료)
  citadelWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>; // 성채 공방 전용 신화 제작 재료 (성채에서만 수급)
  citadelMasterForgeInvestment?: number; // 성채 독보 보물 공방 투자 단계 (0~20)
  masterTreasureMaterials?: Partial<Record<MasterTreasureMaterialId, number>>; // 고난이도 전장 전용 명장 보물 재료
  masterTreasures?: MasterTreasureInstance[]; // 성채 공방 제작 명장 보물 (명검·깃발·보무)
  equippedMasterTreasures?: Partial<Record<MasterTreasureSlotId, string>>; // 슬롯별 장착 instanceId
  citadelAffairsUsed?: Record<string, boolean>; // 성채 일일 내정 집무 완료 여부
  citadelCouncilUsed?: Record<string, boolean>; // 정청 특별 군의(연회/순찰/인재탐색) 완료 여부
  citadelAssignments?: Partial<Record<BuildingId, string>>; // 성채 시설별 담당 관원 heroId (1:1)
  citadelCouncilStrategistId?: string; // 정청 군사(책사) heroId
  citadelPublicOrder?: number; // 성내 치안 (0..100)
  citadelPopularSupport?: number; // 성내 민심 (0..100)
  citadelChronicle?: CitadelChronicleEntry[]; // 성채 관청 동향 기록
  lastSupplyCheckDate: string; // YYYY-MM-DD
  lastSupplyClaimDate: string | null;
  accumulatedSupplyDays: number;
  heroMaterials: Record<string, number>; // duplicate hero materials for D->C->B->A->S & 명장각
  gachaPityCount?: number; // 명장 확정 천장 카운트 (0..60)
  gachaHighPityCount?: number; // 정예 장수 5회 보장 카운트 (0..5)
  gachaHistory?: GachaHistoryEntry[]; // 명장 모집 기록
  buildings: Record<BuildingId, number>;
  citadelPolicy?: CitadelPolicyId;
  activeCitadelEdicts?: CitadelEdictId[];
  formationLevels: Record<FormationId, number>;
  roster: Record<string, HeroInstance>;
  deployedIds: string[];
  formationId: FormationId;
  formationSlots: FormationSlot[];
  inventory: InventoryItem[];
  bonds: Record<string, BondState>;
  unlockedSkillBooks: string[];
  storedSkillBooks?: Record<string, number>; // `${skillId}__${SkillBookGrade}` -> count
  gradeSlotItems?: Record<SkillGradeTier, number>; // 등급 슬롯 확장권 (일반/고급/희귀, 상점 뽑기 획득)
  storedTrainingSkillBooks?: Record<string, number>; // 연무장 전용 스킬 비서 보관소
  dismantledSkillFragments?: number; // 분해된 서적 [병서 잔편] (10개로 랜덤 스킬 비서 1개 변환)
  rouletteFeaturedItemIds?: [string, string]; // 상점 랜덤 룰렛 전용 2개 아이템 (돌릴 때마다 변경)
  trainingGachaPullCount?: number;
  droppedMilitaryBooks?: Record<MilitaryBookGrade, number>;
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
  masterEmblems?: Record<string, MasterEmblemState>;
  specialTalismans?: Record<string, SpecialTalismanState>;
  sacredRelics?: Partial<Record<SacredRelicId, SacredRelicState>>;
  seasonalEvents?: SeasonalEventsState;
  horses?: HorseInstance[];
  horseItems?: HorseItemBag;
  orbBag?: OrbBag;
  citadelReadinessStance?: CitadelReadinessStanceId;
  activeCitadelStratagemOp?: CitadelStratagemOpId | null;
  citadelDiplomacyUsedToday?: boolean;
  highestTowerFloor?: number;
  towerClaimedFloors?: number[];
  dailySweepsUsed?: number;
  clearedDifficulties?: number[];
  totalBattles?: number;
  totalVictories?: number;
  totalKills?: number;
  highestDifficultyCleared?: number;
  battleHistory?: BattleHistoryRecord[];
  dailyQuests?: DailyQuestState;
  claimedAchievementIds?: string[];
  strategyTechLevels?: Record<string, number>;
  strategyTechOfficers?: [string | null, string | null];
  conqueredProvinceIds?: string[];
  provinceStates?: Record<string, ProvinceControlState>;
  rebelliousProvinceIds?: string[];
  castleStates?: Record<string, CastleManagementState>;
  castleBattleHistory?: CastleDefenseSimResult[];
  claimedCastleMilestoneIds?: string[];
  regionalTrendHistory?: RegionalTrendSnapshot[];
  worldBossPoints?: number;
  worldBossWins?: number;
  claimedWorldBossMilestones?: string[];
  worldBossAttemptsToday?: number;
  pendingImperialEventId?: string | null;
  imperialEventsResolved?: number;
  claimedCitadelMilestones?: string[];
  citadelTaxLevyUsedToday?: boolean;
  citadelReliefUsedToday?: boolean;
  citadelDefenseDoneToday?: boolean;
  formationPresets?: Record<number, FormationPreset>;
  citadelDispatches?: CitadelDispatchSlot[];
  lastArenaRewardDay?: number;
  claimedAffectionRewardKeys?: string[];
  lastJointTrainingDay?: number;
  // 연무장 전면 개편: 전용 재화 · 보급품 · RPG 특성 · 추가 진형 해금 · 능력 강화 상점 · 가족 연대기/유니온
  trainingTokens?: number; // 연무장 전장에서만 획득 가능한 전용 재화 (연무 증표)
  trainingSupplies?: Partial<Record<TrainingSupplyId, number>>; // 연무장 전용 보급품 보유량
  activeTrainingSupplyId?: TrainingSupplyId | null; // 출정/연무전 투입 대기 중인 보급품
  trainingBattlefieldClears?: Record<string, number>; // 연무장 전장별 클리어 횟수
  trainingMasteryClaims?: string[]; // 연무장 전장 초회/제패 및 총사범 단위 포상 수령 키
  dailyTrainingDrills?: DailyTrainingDrillState; // 일일 연무 교련 임무 진행도
  trainingDummyRecords?: TrainingDummyRecordState; // 목인장 무예 시연 누적 기록
  rpgTraitLevels?: Partial<Record<RpgTraitId, number>>; // 회피·치명타·마방·리덕션·스턴저항·스턴적중 등 (오직 trainingTokens로만 강화)
  unlockedFormations?: FormationId[]; // 해금된 진형 목록 (기본 8종 + 연무장 해금 4종)
  heroStatShopLevels?: Partial<Record<HeroStatShopKey, number>>; // 장수 능력 강화 상점 누적 단계
  familyChronicle?: FamilyChronicleState; // 가족 연대기 · 2세 아이 육성 · 가문 유니온
  /** 통합 역사 인연 · 최초 획득 컬렉션 · 조합 컬렉션 · 현대화 유니온 상태 */
  collectionState?: UnifiedCollectionState;
  // 성채 RPG 개편: 군량·약초 · 출정 식량 배급 · 무기 재료 & 진형 무기 강도 · 시설 일일 가동/숙련 · 돌발 사건
  food?: number;
  herbs?: number;
  expeditionRationMode?: ExpeditionRationMode;
  weaponCraftMaterials?: Partial<Record<WeaponCraftMaterialId, number>>;
  formationWeaponLevels?: Partial<Record<FormationWeaponId, number>>;
  citadelFacilityOpsUsed?: Partial<Record<BuildingId, boolean>>;
  citadelFacilityMastery?: Partial<Record<BuildingId, number>>;
  citadelActiveIncidentId?: string | null;
  citadelIncidentResolvedToday?: boolean;
  duelClearedStages?: string[];
  duelDailyWinsToday?: number;
  duelTotalWins?: number;
  // 진형 뽑기 · 진형 등급(진/극) · 진형 조각 · 극살류 무기 · 주변 세력 일일 외교 & 동맹
  formationFragments?: number;
  formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
  geukUnlockedFormations?: FormationId[];
  formationWeaponGeuksal?: Partial<Record<FormationWeaponId, boolean>>;
  diplomacy?: DiplomacyState;
  threeExcellencies?: ThreeExcellenciesState;
  warChronicle?: WarChronicleEntry[];
  commanderTacticUsageCount?: number;
  formationDoctrineBooks?: number; // 진법 학습용 진법서
  formationDoctrineStates?: Partial<Record<FormationId, FormationDoctrineProgress>>; // 진형별 진법 학습 레벨/경험치
  trainingSeasonState?: TrainingSeasonState; // 연무장 주간 시즌·군비 편대·화수분·커스텀 분류·방안 저장 상태
  trainingNurtureInventory?: TrainingNurtureInventory; // 연무장 진형서·속성/명성/경험 서적 보유고
  trainingGlobalUnlocks?: TrainingGlobalUnlocks; // 연무장 전역 특성·능력 상점의 전장·시나리오 해금 상태
  // 삼국지 11~14 국가경영 + RPG 통합 + 최상위 각성 확장 상태
  saveSchemaVersion?: number;
  nationalPolicyId?: NationalPolicyId;
  nationalPolicyCooldownDays?: number;
  nationalPolicyEnactedDay?: number;
  taxRateTier?: NationalTaxRateTier;
  nationalMilitary?: NationalMilitaryState;
  monarchHeroId?: string | null;
  chancellorHeroId?: string | null;
  nationalPopulation?: number;
  transcendentTrialsCleared?: string[];
  lastDailyLedger?: NationalDailyLedger;
  itemEconomy?: ItemEconomySaveState;
  paladinSanctuary?: PaladinSanctuaryState;
  destinySoul?: DestinySoulState; // 동심연혼(同心緣魂) · 낙랑공주 & 호동왕자 쌍성 인연 공명
  moonlightBondEvent?: MoonlightBondEventState; // 홍염과 백봉 · 손상향 × 여준 월하 인연전 특별 이벤트
  legendarySecretArts?: Partial<Record<LegendarySecretArtId, LegendarySecretArtState>>;
  pets?: PetSystemState;
  jinhaeNamMokCount?: number;
  jinhaeChangryongUpgraded?: boolean;
  rouletteSpinCount?: number;
  // 국기(國器) 군정 혜택 옵션 · 상단 세금 정산소 · 마구간 저장소 사료 시스템
  gukgiBenefitLevels?: Partial<Record<GukgiBenefitOptionId, number>>;
  caravanGuild?: CaravanGuildState;
  stableFeedStorage?: StableFeedStorageState;
  // 치소 체계화 생산·채집(농업/축산/어류/광산/벌목)·요리·보석세공·가구 배치 시스템
  chisoIndustry?: ChisoIndustryState;
  // 치소 생활권 축산(새끼 육성·번식)·요리·생존 시스템
  homestead?: HomesteadSurvivalState;
  // 통합 군주 재정 및 군대 유지 시스템 (기존 gold=은전, food=군량 재사용)
  /** 군자금: 병종 개발, 특수 병종 해금, 군영·연무장 시설 투자 */
  militaryFund?: number;
  /** 군수품: 특수 병종 개발·유지, 고급·특화 훈련, 군사 장비 비용 */
  munitions?: number;
  /** 마지막 정기 재정 정산이 완료된 게임 날짜 (중복 정산 방지) */
  lastFinanceSettleDay?: number;
  /** 최근 수입 및 지출 통합 원장 내역 */
  financeLedger?: FinanceTransactionRecord[];
  lastAppliedBattleRunId?: string;
  /** 사망 비용 중복 차감 방지용 battleRunId 이력 (최대 30건 보관) */
  appliedDeathFeeBattleRunIds?: string[];
  /** 가장 최근 전투의 병력 분류 · 회복 · 사망 비용 보고서 */
  lastBattleRecoveryReport?: BattleRecoveryReport;
  /** 재정 부족 경고 및 누적 상태 (장수 영구 이탈 없음) */
  financeShortageState?: FinanceShortageState;
  soundMuted: boolean;
  missionsSeed: number;
}

export type ChisoPrimaryFieldId =
  | 'AGRICULTURE'
  | 'LIVESTOCK'
  | 'FISHING'
  | 'MINING'
  | 'FORESTRY';

export type ChisoWorkshopId = 'COOKING' | 'JEWELRY' | 'FURNITURE';

export type ChisoMaterialRarity = 'COMMON' | 'FINE' | 'RARE';

export interface ChisoIndustryState {
  /** 체계화된 기초 재료 및 가공품 보유량 */
  materials: Record<string, number>;
  /** 5대 채집 분야 숙련 레벨 (1~10) */
  fieldLevels: Record<ChisoPrimaryFieldId, number>;
  /** 5대 채집 분야 숙련 경험치 */
  fieldExp: Record<ChisoPrimaryFieldId, number>;
  /** 5대 채집 분야 일일 작업 실행 횟수 */
  dailyGatherUsed: Record<ChisoPrimaryFieldId, number>;
  /** 5대 채집 분야 배치 담당 장수 ID */
  assignedOfficers: Partial<Record<ChisoPrimaryFieldId, string | null>>;
  /** 3대 가공 공방(요리/보석세공/가구제작) 숙련 레벨 (1~10) */
  workshopLevels: Record<ChisoWorkshopId, number>;
  /** 3대 가공 공방 숙련 경험치 */
  workshopExp: Record<ChisoWorkshopId, number>;
  /** 치소 관저에 실제 배치되어 버프를 주는 가구·보석 장식 ID 목록 */
  placedFurnitureIds: string[];
  /** 최근 일일 작업 초기화 날짜 */
  lastResetDay: number;
  /** 누적 채집/제작 횟수 */
  totalGatherCount: number;
  totalCraftCount: number;
  /** 최근 작업 로그 */
  recentLogs: string[];
}

export type GukgiBenefitPillar = 'UPKEEP' | 'CULINARY' | 'HORSE';

export type GukgiBenefitOptionId =
  | 'gb_tax_relief'
  | 'gb_ration_save'
  | 'gb_horse_feed_save'
  | 'gb_culinary_yield'
  | 'gb_culinary_morale'
  | 'gb_culinary_reserve'
  | 'gb_horse_nutrition'
  | 'gb_horse_auto_bonus'
  | 'gb_horse_cavalry_might';

export interface TaxSettlementRecord {
  id: string;
  day: number;
  activeTroops: number;
  taxRateTier: NationalTaxRateTier;
  cycleDays: number;
  goldTaxDue: number;
  goldTaxPaid: number;
  foodRationDue: number;
  foodRationPaid: number;
  mode: 'AUTO' | 'FULL' | 'PREPAY' | 'DEFER' | 'PARTIAL';
  note: string;
}

export interface CaravanGuildState {
  isOpen: boolean;
  guildName: string;
  /** 현재 상단 주인 (초기값 null = 공석, 추후 임명 가능) */
  ownerHeroId: string | null;
  pendingGoldTax: number;
  pendingFoodTax: number;
  prepaidGoldCredit: number;
  prepaidFoodCredit: number;
  settlementCycleDays: 1 | 3 | 7;
  lastSettlementDay: number;
  totalGoldSettled: number;
  totalFoodSettled: number;
  autoSettleOnDay: boolean;
  settlementHistory: TaxSettlementRecord[];
}

export type StableFeedType = 'HAY' | 'OAT' | 'PREMIUM';

export type StableFeedPriority = 'HAY_FIRST' | 'OAT_FIRST' | 'PREMIUM_FIRST';

export interface StableFeedStorageState {
  hayStock: number;
  oatStock: number;
  premiumFodderStock: number;
  autoFeedEnabled: boolean;
  autoFeedIntervalDays: 1 | 2 | 3;
  feedPriority: StableFeedPriority;
  lastAutoFeedDay: number;
  totalFeedsSupplied: number;
  shortageAlert: boolean;
  lastFeedLog: string;
}

export type PetId = 'jade_rabbit' | 'xuanwu_tortoise' | 'zhuque_phoenix' | 'qinglong_dragon';

export interface PetInstanceState {
  unlocked: boolean;
  affinity: number;
  level: number;
  comboStreak: number;
  lastNurtureDay: number;
  claimedMilestoneTiers: number[];
}

export interface PetSystemState {
  activePetId: PetId;
  herbFeedCount: number;
  treatFeedCount: number;
  lastSupplyClaimDay: number;
  dailyRemainingActions: number;
  pets: Record<PetId, PetInstanceState>;
}

export type PaladinVowId = 'OATH_GUARDIAN' | 'OATH_RETRIBUTION' | 'OATH_BULWARK';

export interface PaladinVowDef {
  id: PaladinVowId;
  name: string;
  hanja: string;
  subtitle: string;
  doctrineSummary: string;
  battlePassiveNote: string;
  accentColor: string;
  atkPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  dmgReductionPct: number;
  counterDmgPct: number;
  defPiercePct: number;
  startSp: number;
}

export interface PaladinSanctuaryState {
  unlocked: boolean;
  consecrationLevel: number; // 1..5
  activeVowId: PaladinVowId;
  forgedRelicIds: string[]; // e.g. 'wpn_paladin_oath_hammer', 'arm_paladin_crusade_plate'
  oathExp: number;
}

export type LegendarySecretArtId = 'yuji' | 'zuoci' | 'nanhua' | 'zixu';

export interface LegendarySecretArtState {
  id: LegendarySecretArtId;
  unlocked: boolean;
  level: number; // 1..5
  totalActivations?: number;
}

export type TrainingAttrStatKey = 'ldr' | 'str' | 'int' | 'agi' | 'aff';
export type TrainingAttrUnlockKey = TrainingAttrStatKey | 'fame' | 'exp';
export type TrainingAttrBookId =
  | 'attr_ldr_low'
  | 'attr_ldr_mid'
  | 'attr_ldr_high'
  | 'attr_str_low'
  | 'attr_str_mid'
  | 'attr_str_high'
  | 'attr_int_low'
  | 'attr_int_mid'
  | 'attr_int_high'
  | 'attr_agi_low'
  | 'attr_agi_mid'
  | 'attr_agi_high'
  | 'attr_aff_low'
  | 'attr_aff_mid'
  | 'attr_aff_high'
  | 'attr_fame_low'
  | 'attr_fame_high'
  | 'attr_exp_low'
  | 'attr_exp_high';

export type TrainingSkillCategoryTag = 'ALL' | 'ATTACK_BUFF' | 'STRATAGEM_CONTROL' | 'DEFENSE_AID';

export interface TrainingCustomSkillCategory {
  id: string;
  name: string;
  skillIds: string[];
}

export interface TrainingNurturePlanHeroConfig {
  equippedTrainingSkillIds: string[];
  formationId?: FormationId;
  trainingFormationLevels?: Partial<Record<FormationId, number>>;
}

export interface TrainingNurturePlan {
  id: string;
  name: string;
  createdDay: number;
  squadHeroIds?: string[];
  heroConfigs: Record<string, TrainingNurturePlanHeroConfig>;
}

export interface TrainingNurtureInventory {
  formationScrolls: Partial<Record<FormationId, number>>;
  attrBooks: Partial<Record<TrainingAttrBookId, number>>;
}

export interface TrainingSeasonState {
  weekIndex: number;
  activeWeekTab: 'CURRENT' | 'LAST';
  activeSquadTab: 1 | 2 | 3 | 4;
  squads: Record<1 | 2 | 3 | 4, string[]>;
  seasonBuffIds: TrainingBattlefieldBuffId[];
  lastResetDay: number;
  treasuryClaimCount: number;
  treasuryCap: number;
  customSkillCategories: TrainingCustomSkillCategory[];
  savedPlans: TrainingNurturePlan[];
}

export interface TrainingGlobalUnlocks {
  rpgTraitsGlobal?: boolean;
  statShopGlobal?: boolean;
}

export type RouletteRewardKind =
  | 'EXCLUSIVE_ITEM'
  | 'SKILL_BOOK'
  | 'GRADE_SLOT_ITEM'
  | 'ORB'
  | 'MILITARY_BOOK';

export interface RouletteSpinResult {
  kind: RouletteRewardKind;
  title: string;
  subtitle: string;
  rarityLabel: string;
  accentColor: string;
  isHighlight?: boolean;
  itemTemplateId?: string;
  skillId?: string;
  skillGrade?: SkillBookGrade;
  slotTier?: SkillGradeTier;
  orbGrade?: OrbGrade;
  militaryBookGrade?: MilitaryBookGrade;
}

export interface TrainingSkillGachaResult {
  skillId: string;
  skillName: string;
  baseGrade: SkillGrade;
  pulledGrade: SkillBookGrade;
  bookKey: string;
  addedCount: number;
  newLevel: number;
}

export type AutoBattleDoctrine = 'BALANCED' | 'AGGRESSIVE' | 'DEFENSIVE';

export type CommanderTacticId =
  | 'CMD_WAR_DRUM'
  | 'CMD_CHAIN_FIRE'
  | 'CMD_IRON_WALL'
  | 'CMD_AMBUSH_CHAOS'
  | 'CMD_SWIFT_MARCH'
  | 'CMD_TACTICAL_RAIN'
  | 'CMD_THUNDER_STRIKE'
  | 'CMD_MORALE_SHATTER';

export type DuelStance = 'POWER' | 'GUARD' | 'FEINT';

export interface FormationPreset {
  name: string;
  formationId: FormationId;
  slots: FormationSlot[];
  heroFormations: Record<string, FormationId>;
}

export type CitadelDispatchMissionId =
  | 'RECLAIM_LAND'
  | 'ESCORT_CARAVAN'
  | 'BANDIT_PURGE'
  | 'SCROLL_SEARCH';

export interface CitadelDispatchSlot {
  missionId: CitadelDispatchMissionId;
  heroId: string;
  assignedDay: number;
}

export type MasterEmblemId =
  | 'emblem_huangtian'
  | 'emblem_baekma_sky'
  | 'emblem_ren_gong'
  | 'emblem_taiping_seal'
  | 'emblem_northern_vanguard'
  | 'emblem_three_lords';

export interface MasterEmblemDef {
  id: MasterEmblemId;
  name: string;
  hanja: string;
  rarityLabel: '명장' | '신화';
  accentColor: string;
  roleTag: string;
  recommendedMasterId: 'gongsunzan' | 'zhangliang' | 'guojia' | 'suyeonhwa';
  unlockGold: number;
  unlockManuals: number;
  upgradeGoldBase: number;
  maxLevel: number;
  description: string;
  effectSummary: string;
  woundedReturnBonusPct?: number;
  baseBonuses: SpecialRegimentScalingStats;
  perLevelBonuses: SpecialRegimentScalingStats;
}

export interface MasterEmblemState {
  unlocked: boolean;
  level: number;
  assignedHeroId?: string;
}

export type SpecialTalismanId =
  | 'tal_taiping_heaven'
  | 'tal_qinglong_breaker'
  | 'tal_xuanwu_guardian';

export interface SpecialTalismanBonusSet {
  atkPct?: number;
  magPct?: number;
  defPct?: number;
  hpPct?: number;
  critBonus?: number;
  critDmgPct?: number;
  evadeBonus?: number;
  defPiercePct?: number;
  dmgTakenReductionPct?: number;
  counterDmgPct?: number;
  magDef?: number;
  stunResistPct?: number;
  startSp?: number;
  spPerTurn?: number;
}

export interface SpecialTalismanMilestone {
  level: number;
  title: string;
  summary: string;
  bonuses: SpecialTalismanBonusSet;
}

export interface SpecialTalismanDef {
  id: SpecialTalismanId;
  name: string;
  hanja: string;
  subtitle: string;
  imageUrl: string;
  accentColor: string;
  maxLevel: number;
  unlockGold: number;
  unlockManuals: number;
  baseGoldCost: number;
  goldCostStep: number;
  description: string;
  perLevelBonuses: SpecialTalismanBonusSet;
  milestones: SpecialTalismanMilestone[];
}

export interface SpecialTalismanState {
  unlocked: boolean;
  level: number;
  failBonusPct?: number;
  isPrimary?: boolean;
}

export type SacredRelicId =
  | 'relic_talisman'
  | 'relic_mystic_eye'
  | 'relic_soulstone'
  | 'relic_insignia'
  | 'relic_token';

export type SacredRelicGrade = 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export type SacredRelicStatKey =
  | 'atkPct'
  | 'magPct'
  | 'defPct'
  | 'hpPct'
  | 'critBonus'
  | 'critDmgPct'
  | 'evadeBonus'
  | 'defPiercePct'
  | 'dmgTakenReductionPct'
  | 'counterDmgPct'
  | 'magDef'
  | 'stunResistPct'
  | 'startSp'
  | 'spPerTurn'
  | 'coreStr'
  | 'coreInt'
  | 'coreLdr'
  | 'coreAgi';

export type SacredRelicBonusSet = Partial<Record<SacredRelicStatKey, number>>;

export interface SacredRelicCost {
  gold: number;
  refinementStones: number;
  iron: number;
  wood: number;
  stone: number;
  classManuals: number;
}

export interface SacredRelicEngravingOptionDef {
  statKey: SacredRelicStatKey;
  baseValue: number;
}

export interface SacredRelicDef {
  id: SacredRelicId;
  name: string;
  hanja: string;
  categoryLabel: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  accentColor: string;
  accentSecondary: string;
  baseBonuses: SacredRelicBonusSet;
  perLevelBonuses: SacredRelicBonusSet;
  engravingPool: SacredRelicEngravingOptionDef[];
  primaryMaterial: 'iron' | 'wood' | 'stone' | 'classManuals';
  secondaryMaterial: 'iron' | 'wood' | 'stone' | 'classManuals';
  baseUpgradeGold: number;
  upgradeGoldStep: number;
  basePromoteGold: number;
}

export interface SacredRelicEngravingSlot {
  statKey: SacredRelicStatKey;
  tier: 1 | 2 | 3 | 4;
  locked: boolean;
}

export interface SacredRelicState {
  grade: SacredRelicGrade;
  level: number;
  engravingUnlocked: boolean;
  engravingSlots: (SacredRelicEngravingSlot | null)[];
  totalRerolls: number;
}

export type SeasonalEventId =
  | 'christmas'
  | 'newyear'
  | 'special_troop'
  | 'winter_fever'
  | 'gold_chariot'
  | 'star_festival'
  | 'imperial_banquet';

export type SeasonalEventCurrencyKey =
  | 'bells'
  | 'luckyBags'
  | 'drillMedals'
  | 'feverCores'
  | 'goldenCoins'
  | 'starShards'
  | 'banquetSeals';

export interface SeasonalEventRewardBundle {
  gold?: number;
  refinementStones?: number;
  recruitTickets?: number;
  promotionSeals?: number;
  masterBooks?: number;
  classManuals?: number;
  trainingTokens?: number;
  formationFragments?: number;
  iron?: number;
  wood?: number;
  stone?: number;
  food?: number;
  bells?: number;
  luckyBags?: number;
  drillMedals?: number;
  feverCores?: number;
  goldenCoins?: number;
  starShards?: number;
  banquetSeals?: number;
}

export type SeasonalEventFortuneId = 'DAEGIL' | 'SANGGIL' | 'JUNGGIL' | 'SOGIL' | 'PYEONGGIL';

export interface SeasonalEventsState {
  welcomeClaimed: boolean;
  currencies: Record<SeasonalEventCurrencyKey, number>;
  checkinsClaimed: Record<SeasonalEventId, number[]>; // day indices 1..7
  lastCheckinDayByEvent: Partial<Record<SeasonalEventId, number>>; // save.day
  claimedMissionIds: string[];
  shopPurchases: Record<string, number>;
  christmasDrawCount: number;
  newYearLastFortuneDay: number;
  newYearLastFortuneId?: SeasonalEventFortuneId;
  newYearLastSebaeDay: number;
  newYearFortuneCount: number;
  troopDrawCount: number;
  claimedTroopMilestones: number[];
  winterFeverDrawCount: number;
  winterFeverLastBoostDay: number;
  claimedFeverMilestones: number[];
  goldChariotSpinCount: number;
  goldChariotLastStampDay: number;
  goldChariotStampCount: number;
  starFestivalDrawCount: number;
  starFestivalLastWishDay: number;
  imperialBanquetFeastCount: number;
  imperialBanquetLastToastDay: number;
  claimedBanquetMilestones: number[];
}

export type DuelStanceId = 'POWER' | 'STRATAGEM' | 'COUNTER' | 'ULTIMATE';

export interface DuelStageDef {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  enemyTemplateId: string;
  enemyLevel: number;
  isBoss: boolean;
  difficultyWeight: number;
  loreQuote: string;
  firstClearReward: ProgressionRewardBundle;
  dailyRepeatReward: ProgressionRewardBundle;
}

export interface DuelPrestigeRank {
  minCleared: number;
  title: string;
  hanja: string;
  accentColor: string;
  bonusDesc: string;
  statPctBonus: number;
}

export interface DuelRewardPayload {
  stageId: string;
  stageTitle: string;
  heroId: string;
  victory: boolean;
  isFirstClear: boolean;
  turnsTaken: number;
  reward: ProgressionRewardBundle;
  heroExp: number;
  bookExp: number;
}

export type FormationGradeTier = 'JIN' | 'GEUK';

export interface FormationGachaPullEntry {
  index: number;
  formationId: FormationId;
  formationName: string;
  isNewUnlock: boolean;
  fragmentsGained: number;
  bonusFragments: number;
  rarityLabel: '비전 진형' | '정예 진형' | '조각 입수';
}

export interface FormationGachaResult {
  ok: boolean;
  message: string;
  pullCount: number;
  totalFragmentsGained: number;
  newlyUnlockedFormations: FormationId[];
  entries: FormationGachaPullEntry[];
}

export type DiplomacyFactionId =
  | 'wei_cao'
  | 'wu_sun'
  | 'xiliang_ma'
  | 'youzhou_gongsun'
  | 'jingzhou_liu'
  | 'nanman_meng';

export type TreatyType = 'NONE' | 'NON_AGGRESSION' | 'TRADE_PACT' | 'MILITARY_ALLIANCE';

export type DiplomacyActionId = 'ENVOY_LETTER' | 'GIFT_TRIBUTE' | 'JOINT_DRILL_PACT';

export interface DiplomacyFactionDef {
  id: DiplomacyFactionId;
  name: string;
  leaderName: string;
  regionLabel: string;
  accentColor: string;
  doctrineTag: string;
  description: string;
  dailyTributeLabel: string;
  combatBonusLabel: string;
  dailyGold: number;
  dailyFood: number;
  dailyWood: number;
  combatAtkPct: number;
  combatDefPct: number;
  combatMagPct: number;
  combatStartSp: number;
}

export interface DiplomacyTreatyDef {
  id: Exclude<TreatyType, 'NONE'>;
  name: string;
  hanja: string;
  minRelation: number;
  goldCost: number;
  fameCost: number;
  durationDays: number;
  summary: string;
  tributeMultiplier: number;
  combatMultiplier: number;
}

export interface DiplomacyActionDef {
  id: DiplomacyActionId;
  name: string;
  goldCost: number;
  foodCost: number;
  relationGain: number;
  fameGain: number;
  description: string;
}

export interface DiplomacyFactionState {
  factionId: DiplomacyFactionId;
  relation: number; // 0..100
  treaty: TreatyType;
  treatyRemainingDays: number;
  negotiatedToday: boolean;
}

export interface DiplomacyLogEntry {
  id: string;
  day: number;
  factionId: DiplomacyFactionId;
  text: string;
  tone: 'GOOD' | 'INFO' | 'WARN';
}

export interface DiplomacyActiveBonuses {
  dailyGold: number;
  dailyFood: number;
  dailyWood: number;
  atkPct: number;
  defPct: number;
  magPct: number;
  startSp: number;
  activeTreatiesCount: number;
  allianceCount: number;
}

export interface DiplomacyState {
  factions: Record<DiplomacyFactionId, DiplomacyFactionState>;
  dailyActionsUsed: number;
  maxDailyActions: number;
  lastResetDay: number;
  logs: DiplomacyLogEntry[];
}

export type EquipmentSetId =
  | 'set_oath_peach'
  | 'set_celestial_strategist'
  | 'set_unrivaled_vanguard'
  | 'set_xuanwu_bastion'
  | 'set_jiangdong_phoenix'
  | 'set_imperial_mandate';

export interface EquipmentSetBonus {
  atkPct?: number;
  magPct?: number;
  defPct?: number;
  hpPct?: number;
  critBonus?: number;
  critDmgPct?: number;
  evadeBonus?: number;
  spdBonus?: number;
  magDef?: number;
  dmgReductionPct?: number;
  defPiercePct?: number;
  counterDmgPct?: number;
  stunAccuracyPct?: number;
  stunResistPct?: number;
  startSp?: number;
}

export interface EquipmentSetTierDef {
  piecesRequired: 2 | 3 | 4;
  label: string;
  bonuses: EquipmentSetBonus;
}

export interface EquipmentSetDef {
  id: EquipmentSetId;
  name: string;
  hanja: string;
  subtitle: string;
  accentColor: string;
  itemIds: string[];
  tiers: EquipmentSetTierDef[];
}

export interface EquipmentSetActiveEntry {
  def: EquipmentSetDef;
  equippedItemIds: string[];
  equippedCount: number;
  activeTiers: EquipmentSetTierDef[];
  nextTier: EquipmentSetTierDef | null;
}

export interface EquipmentSetEvaluation {
  entries: EquipmentSetActiveEntry[];
  activeSets: EquipmentSetActiveEntry[];
  totalActivePieces: number;
  maxActiveTierPieces: number;
  bonuses: Required<EquipmentSetBonus>;
}

export type ThreeExcellencySeatId = 'TAIWEI' | 'SITU' | 'SIKONG';

export interface ThreeExcellencySeatDef {
  id: ThreeExcellencySeatId;
  title: string;
  hanja: string;
  subtitle: string;
  primaryStat: 'str' | 'int' | 'ldr';
  secondaryStat: 'str' | 'int' | 'ldr';
  accentColor: string;
  armySummary: string;
  civicSummary: string;
}

export interface ThreeExcellencySeatState {
  seatId: ThreeExcellencySeatId;
  heroId?: string | null;
  rank: number; // 1..5품
}

export interface ThreeExcellenciesState {
  seats: Record<ThreeExcellencySeatId, ThreeExcellencySeatState>;
}

export type WarChronicleCategory =
  | 'RECRUIT'
  | 'PROMOTE'
  | 'CONQUEST'
  | 'TOWER'
  | 'BOSS'
  | 'GOVERNANCE'
  | 'DIPLOMACY'
  | 'MILESTONE';

export interface WarChronicleEntry {
  id: string;
  day: number;
  category: WarChronicleCategory;
  title: string;
  detail: string;
  eraBadge?: string;
  milestoneKey?: string;
}

export interface ProvinceControlState {
  order: number; // 0..100 치안/민심 안정도
  domesticLv: number; // 1..5 내정 등급
  patrolledToday?: boolean;
  pacifiedToday?: boolean;
  developedToday?: boolean;
  population?: number; // 지역 인구
  agricultureLv?: number; // 1..10 지역 농업 개발도
  commerceLv?: number; // 1..10 지역 상업 개발도
  popularSupport?: number; // 0..100 지역 민심
  regionalFood?: number; // 지역 비축 군량
  garrisonTroops?: number; // 지역 주둔 병력
  governorHeroId?: string | null; // 임명 태수
  specialtyType?: ProvinceSpecialtyType;
  subDistricts?: ProvinceSubDistrict[];
}

export type DebuffSuppressionAffixType =
  | 'BURN_WARD'
  | 'CC_SUPPRESS'
  | 'ROUT_MORALE_WARD'
  | 'SLOW_PURGE'
  | 'AURA_WEATHER_WARD'
  | 'STATUS_REVERSAL';

export type DebuffSuppressionTier = 'COMMON' | 'RARE' | 'EPIC' | 'MYTHIC';

export interface DebuffSuppressionAffix {
  id: string;
  source: 'FLAG' | 'SEAL';
  type: DebuffSuppressionAffixType;
  tier: DebuffSuppressionTier;
  title: string;
  description: string;
  suppressionPct: number;
  reversalPowerPct: number;
}

export interface HeroTranscendentAwakeningState {
  awakened: boolean;
  tier: 1 | 2 | 3;
  pathLabel: string;
  unlockedDay?: number;
  resolvedTrialIds: string[];
}

export interface HeroDomesticStats {
  str: number;
  int: number;
  ldr: number;
  agi: number;
  pol: number;
  chr: number;
}

export type HeroJobId =
  | 'FARMING'
  | 'COMMERCE'
  | 'MILITARY'
  | 'ADMIN'
  | 'SCHOLAR'
  | 'DIPLOMACY'
  | 'CONSTRUCTION'
  | 'LOGISTICS';

export interface HeroDomesticProfile {
  jobId?: HeroJobId | null;
  jobExp: number;
  jobLevel: number;
  proficiency: number; // 0..100
  tenureDays: number;
  unlockedDomesticTraits: string[];
  totalDomesticContribution: number;
  polBonus: number;
  chrBonus: number;
  assignedDay?: number;
}

export type NationalOfficerRoleId =
  | 'MONARCH'
  | 'CHANCELLOR'
  | 'GRAND_COMMANDANT'
  | 'MINISTER_FINANCE'
  | 'MINISTER_WORKS'
  | 'GOVERNOR'
  | 'FACILITY_OFFICER';

export type NationalTaxRateTier = 'LOW' | 'NORMAL' | 'HIGH' | 'HEAVY';

export type NationalPolicyId =
  | 'ENCOURAGE_FARMING'
  | 'PROMOTE_COMMERCE'
  | 'AGRI_FIRST'
  | 'MILITARY_FIRST'
  | 'TALENT_PATRONAGE'
  | 'PEOPLE_STABILITY'
  | 'NATIONAL_DEFENSE'
  | 'TECH_FOCUS'
  | 'FRUGAL_TREASURY'
  | 'ACTIVE_CONSCRIPTION';

export interface NationalMilitaryState {
  manpowerPool: number; // 가용 장정(인구 기반 징병 가능 풀)
  activeTroops: number; // 현역 총 병력
  maxTroopCapacity: number; // 병력 수용량
  troopProficiency: number; // 0..100 병력 훈련 숙련도
  morale: number; // 0..100 전군 사기
  supplyReadinessPct: number; // 0..120 보급 충족률 (%)
  conscriptedToday?: boolean;
  trainedToday?: boolean;
}

export type ProvinceSpecialtyType = 'GRAIN' | 'SILK' | 'IRON' | 'TIMBER' | 'HERBS' | 'HORSES';

export interface ProvinceSubDistrict {
  commanderyName: string; // 군(郡)
  countyNames: string[]; // 현(縣)
  developmentLv: number;
}

export interface NationalDailyLedger {
  day: number;
  goldIncome: number;
  goldExpense: number;
  netGold: number;
  foodProduced: number;
  foodConsumed: number;
  netFood: number;
  woodProduced: number;
  ironProduced: number;
  stoneProduced: number;
  herbsProduced: number;
  /** 통합 군주 재정 확장 필드 (구버전 세이브 호환 optional) */
  militaryFundProduced?: number;
  militaryFundExpense?: number;
  netMilitaryFund?: number;
  munitionsProduced?: number;
  munitionsConsumed?: number;
  netMunitions?: number;
  heroStipendTotal?: number;
  troopGoldUpkeep?: number;
  troopFoodUpkeep?: number;
  specialRegimentMunitionsUpkeep?: number;
  facilityUpkeepGold?: number;
  facilityUpkeepFund?: number;
  territoryAdminGold?: number;
  territoryAdminFund?: number;
  shortageWarnings: string[];
  rebelledProvinces: string[];
  jobGrowthEvents: string[];
}

export type FinanceResourceKey = 'gold' | 'militaryFund' | 'food' | 'munitions';

export type FinanceCategoryId =
  | 'CITADEL_INCOME'
  | 'HERO_STIPEND'
  | 'TROOP_UPKEEP'
  | 'TROOP_REPLENISH'
  | 'TROOP_DEVELOPMENT'
  | 'TRAINING'
  | 'EXPEDITION_SUPPLY'
  | 'BATTLE_REWARD'
  | 'MUNITIONS_CRAFT'
  | 'WOUNDED_TREATMENT'
  | 'HERO_DEATH_COST'
  | 'HERO_REVIVAL'
  | 'SETTLEMENT';

export interface FinanceTransactionRecord {
  id: string;
  day: number;
  category: FinanceCategoryId;
  label: string;
  goldDelta?: number;
  militaryFundDelta?: number;
  foodDelta?: number;
  munitionsDelta?: number;
  detail?: string;
}

export interface FinanceShortageState {
  stipendShortageDays: number;
  supplyShortageDays: number;
  lastWarning?: string;
  lastEmergencySupplyDay?: number;
  emergencySupplyCountToday?: number;
}

export type CastleRoleId =
  | 'GOVERNOR'
  | 'STRATEGIST'
  | 'COMMANDER'
  | 'QUARTERMASTER'
  | 'INSPECTOR'
  | 'ENGINEER';

export type CastleFacilityKey =
  | 'wall'
  | 'tower'
  | 'catapult'
  | 'barracks'
  | 'warehouse'
  | 'market'
  | 'moat'
  | 'beacon'
  | 'armory'
  | 'academy'
  | 'granary'
  | 'clinic';

export type CastleDecreeId =
  | 'IRON_DEFENSE'
  | 'GOLDEN_MARKET'
  | 'HEAVY_TRAIN'
  | 'LIGHT_TAX'
  | 'NIGHT_PATROL'
  | 'EMERGENCY_GRAIN'
  | 'SCHOLAR_GRANT'
  | 'ENGINEER_CORPS'
  | 'TRAP_NETWORK'
  | 'MERCHANT_CONVOY'
  | 'BOUNTY_HUNT'
  | 'FESTIVAL_PEACE';

export type CastleTrapId =
  | 'BOILING_OIL'
  | 'CALTROP_FIELD'
  | 'FIRE_ARROWS'
  | 'ROLLING_LOGS'
  | 'ROCK_SLIDE'
  | 'CHAIN_HOOK'
  | 'CROSSBOW_VOLLEY'
  | 'SMOKE_SCREEN'
  | 'HIDDEN_TRENCH'
  | 'THUNDER_BOMB';

export interface CastlePendingEventState {
  eventId: string;
  triggeredDay: number;
}

export interface CastleWarehouseStock {
  gold: number;
  food: number;
  wood: number;
  iron: number;
  stone: number;
}

export interface CastleThreatWave {
  id: string;
  name: string;
  commanderName: string;
  troops: number;
  attack: number;
  siege: number;
  defense: number;
  threatLevel: 'LOW' | 'MID' | 'HIGH' | 'BOSS';
  rewardGold: number;
  rewardFame: number;
  rewardFood: number;
  rewardWood: number;
  rewardIron: number;
  generatedDay: number;
}

export interface CastleBattleRoundLog {
  round: number;
  phase: string;
  text: string;
  allyDamage: number;
  enemyDamage: number;
  allyTroopsLeft: number;
  enemyTroopsLeft: number;
  tone: 'INFO' | 'ALLY' | 'ENEMY' | 'STRATAGEM' | 'VICTORY' | 'DEFEAT';
}

export interface CastleDefenseSimResult {
  provinceId: string;
  castleName: string;
  day: number;
  victory: boolean;
  allyPower: number;
  enemyPower: number;
  winRatePct: number;
  allyStartTroops: number;
  allyEndTroops: number;
  allyLosses: number;
  enemyStartTroops: number;
  enemyEndTroops: number;
  enemyLosses: number;
  wallDamage: number;
  lootedGold: number;
  lootedFood: number;
  rewardGold: number;
  rewardFame: number;
  rewardFood: number;
  rewardWood: number;
  rewardIron: number;
  heroGrowthNotes: string[];
  rounds: CastleBattleRoundLog[];
  summary: string;
}

export interface CastleManagementState {
  provinceId: string;
  castleName: string;
  roles: Partial<Record<CastleRoleId, string>>;
  facilities: Record<CastleFacilityKey, number>;
  garrisonTroops: number;
  trainingLevel: number;
  morale: number;
  wallIntegrity: number;
  warehouse: CastleWarehouseStock;
  autoDefend: boolean;
  dutyUsedToday: boolean;
  lastBattleResult?: CastleDefenseSimResult | null;
  activeThreat?: CastleThreatWave | null;
  totalDefensesWon: number;
  totalDefensesLost: number;
  landmarkLevel?: number;
  activeDecreeId?: CastleDecreeId;
  unlockedTraps?: Partial<Record<CastleTrapId, number>>;
  pendingEvent?: CastlePendingEventState | null;
  eventsResolvedCount?: number;
}

export interface RegionalTrendSnapshot {
  day: number;
  conqueredCount: number;
  avgOrder: number;
  avgWallIntegrity: number;
  avgMorale: number;
  avgTraining: number;
  totalGarrison: number;
  totalMaxGarrison: number;
  totalThreatTroops: number;
  tributeGold: number;
  castleTaxGold: number;
  castleUpkeepGold: number;
  castleNetGold: number;
  foodYield: number;
  netFood: number;
  avgWinRatePct: number;
}

/* ============================================================================
 * 치소 생활권 목장 · 축산(새끼 육성) · 요리 · 생존 시스템 타입
 * ============================================================================ */
export type LivestockSpeciesId =
  | 'chicken'
  | 'duck'
  | 'pig'
  | 'goat'
  | 'sheep'
  | 'cow'
  | 'deer'
  | 'bee';

export type AnimalGrowthStage = 'BABY' | 'JUVENILE' | 'ADULT' | 'PRIME';

export type HomesteadFeedKind = 'forage' | 'grain' | 'milkFormula' | 'medicine';

export type HomesteadFacilityId =
  | 'coop'
  | 'barn'
  | 'cellar'
  | 'hearth'
  | 'kitchen'
  | 'well';

export interface LivestockAnimalState {
  id: string;
  speciesId: LivestockSpeciesId;
  name: string;
  stage: AnimalGrowthStage;
  ageDays: number;
  growthExp: number;
  hunger: number; // 0..100 (100 = 배부름)
  thirst: number; // 0..100 (100 = 촉촉함)
  health: number; // 0..100
  hygiene: number; // 0..100
  affection: number; // 0..100
  fedToday: boolean;
  wateredToday: boolean;
  pettedToday: boolean;
  readyProduce: number;
  sick: boolean;
  breedCooldownDays: number;
  totalHarvests: number;
}

export interface HomesteadDishBatch {
  batchId: string;
  dishId: string;
  qty: number;
  freshDaysLeft: number;
  maxFreshDays: number;
}

export interface HomesteadMealBuff {
  dishId: string;
  dishName: string;
  atkPct: number;
  defPct: number;
  moraleBonus: number;
  expiresDay: number;
}

export interface HomesteadSurvivalLogEntry {
  day: number;
  text: string;
  tone: 'GOOD' | 'WARN' | 'INFO';
}

export interface HomesteadSurvivalState {
  playerSatiety: number; // 0..100 포만도
  playerHydration: number; // 0..100 수분
  playerStamina: number; // 0..100 기력
  playerWarmth: number; // 0..100 체온
  hearthFire: number; // 0..100 화덕 불씨·장작 잔량
  waterWell: number; // 우물 식수 비축
  penCleanliness: number; // 0..100 축사 청결도
  feedStock: Record<HomesteadFeedKind, number>;
  facilities: Record<HomesteadFacilityId, number>;
  animals: LivestockAnimalState[];
  ingredients: Record<string, number>;
  dishes: HomesteadDishBatch[];
  activeMealBuff: HomesteadMealBuff | null;
  survivalLog: HomesteadSurvivalLogEntry[];
  totalDishesCooked: number;
  totalHarvests: number;
  totalBabiesBorn: number;
  totalAnimalsRaised: number;
  daysSurvived: number;
  lastTickDay: number;
  seqCounter: number;
}

