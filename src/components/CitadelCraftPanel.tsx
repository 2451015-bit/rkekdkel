import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  ChevronDown,
  ChevronRight,
  Crown,
  Flame,
  Hammer,
  Info,
  Minus,
  Plus,
  Search,
  Sparkles,
  Star,
  Swords,
  X,
} from 'lucide-react';
import {
  CITADEL_WORKSHOP_MATERIALS,
  CITADEL_WORKSHOP_RECIPES,
  FORMATIONS,
  FORMATION_WEAPON_DEFS,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MASTER_TREASURE_MATERIALS,
  MASTER_TREASURE_PREVIEWS,
  MASTER_TREASURE_SLOT_DEFS,
  MILITARY_BOOK_DROPS,
  ORB_CITADEL_CRAFT_COST,
  ORB_DEFS,
  ORB_GRADES,
  SUPPLY_ART,
  WEAPON_CRAFT_MATERIAL_IDS,
  WEAPON_CRAFT_MATERIALS,
} from '../data/gameData';
import {
  BuildingId,
  CitadelWorkshopMaterialId,
  FormationId,
  FormationWeaponId,
  HorseItemBag,
  HorseItemType,
  InventoryItem,
  ItemTemplate,
  MasterTreasureInstance,
  MasterTreasureMaterialId,
  MasterTreasureSlotId,
  MilitaryBookGrade,
  OrbBag,
  OrbGrade,
  Rarity,
  WeaponCraftMaterialId,
} from '../types/game';
import {
  HORSE_ITEM_DEFS,
  MAX_CITADEL_MASTER_FORGE_INVESTMENT,
  MAX_MASTER_TREASURE_ENHANCE,
  computeMasterTreasureForgeStats,
  evaluateCitadelMasterForge,
  getArmyFormationWeaponBonuses,
  getCitadelOrbDropWeights,
  getCitadelTotalLevel,
  getDailyWorkshopMaterialYields,
  getFormationWeaponUpgradeCost,
  getMasterTreasureCraftCost,
  getMasterTreasureEffectiveStats,
  getMasterTreasureEnhanceCost,
  getMasterTreasureSublimateInfo,
  getMythicSpecialEnhanceBonuses,
  getMythicSpecialEnhanceConfig,
  isMythicSpecialEnhanceEligible,
  MAX_MYTHIC_SPECIAL_ENHANCE,
  normalizeOrbBag,
} from '../utils/combatMath';
import { ItemArt } from './ItemArt';
import { OrbArt } from './OrbArt';
import { SmartImg } from './SmartImg';
import { useDetailInspect } from '../context/DetailInspectContext';

const FAVORITES_STORAGE_KEY = 'gunwoong_citadel_craft_favorites_v1';

type TopCraftTab =
  | 'ALL'
  | 'MYTHIC'
  | 'MYTHIC_ENHANCE'
  | 'MASTER'
  | 'FORMATION_WEAPON'
  | 'ORB_BOOK'
  | 'SUPPLY_STABLE';

type TreeSubCategory =
  | 'ALL'
  | 'MELEE'
  | 'RANGED'
  | 'INTELLECT'
  | 'FORMATION_WEAPON'
  | 'ARMOR'
  | 'HELMET'
  | 'GAUNTLET'
  | 'RING'
  | 'BOOK'
  | 'SHIP'
  | 'MOUNT_FLAG'
  | 'MASTER_TREASURE'
  | 'REFINE_MAT'
  | 'ORB_BOOK'
  | 'MILITARY_SUPPLY'
  | 'STABLE_ITEM';

type RarityFilter = 'ALL' | Rarity;

interface MaterialRequirement {
  key: string;
  name: string;
  have: number;
  requiredPerUnit: number;
  iconSrc?: string;
  accentColor?: string;
  badgeText?: string;
}

interface UnifiedCraftRecipe {
  id: string;
  kind:
    | 'WORKSHOP_EQUIPMENT'
    | 'WORKSHOP_MATERIAL'
    | 'WEAPON_MAT'
    | 'FORMATION_WEAPON'
    | 'MASTER_TREASURE'
    | 'ORB_ALCHEMY'
    | 'BOOK_SCRIBE'
    | 'BOOK_SYNTH'
    | 'EXCHANGE'
    | 'BUY_SUPPLY'
    | 'BUY_HORSE_ITEM';
  topTab: Exclude<TopCraftTab, 'ALL'>;
  subCategory: Exclude<TreeSubCategory, 'ALL'>;
  name: string;
  subtitle: string;
  description: string;
  rarity: Rarity;
  ownedCountText: string;
  supportsQty: boolean;
  maxQtyCap: number;
  imageUrl?: string;
  template?: ItemTemplate;
  masterSlotId?: MasterTreasureSlotId;
  formationWeaponId?: FormationWeaponId;
  orbGradePreview?: OrbGrade;
  badgeIconText?: string;
  accentColor: string;
  requirements: MaterialRequirement[];
  gateOk: boolean;
  gateReason?: string;
  statChips: string[];
  actionLabel: string;
  refId: string;
}

const RARITY_COLOR: Record<Rarity, string> = {
  COMMON: '#B8B8C2',
  RARE: '#60A5FA',
  EPIC: '#C084FC',
  LEGENDARY: '#F59E0B',
  MYTHIC: '#F87171',
};

const RARITY_LABEL_KO: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
};

const STAT_LABEL_KO: Record<string, string> = {
  str: '무력',
  int: '지력',
  ldr: '통솔',
  agi: '민첩',
  atk: '공격',
  mag: '책략',
  def: '방어',
  hp: '병력',
  crit: '치명',
  move: '이동',
};

const TOP_TABS: { id: TopCraftTab; label: string }[] = [
  { id: 'ALL', label: '전체' },
  { id: 'MYTHIC', label: '신화 보물' },
  { id: 'MYTHIC_ENHANCE', label: '신화 강화' },
  { id: 'MASTER', label: '명장 보물' },
  { id: 'FORMATION_WEAPON', label: '진형·병기' },
  { id: 'ORB_BOOK', label: '보주·병서' },
  { id: 'SUPPLY_STABLE', label: '군수·마구간' },
];

const TREE_GROUPS: {
  id: string;
  label: string;
  children: { id: Exclude<TreeSubCategory, 'ALL'>; label: string }[];
}[] = [
  {
    id: 'WEAPON_GROUP',
    label: '무기',
    children: [
      { id: 'MELEE', label: '근접' },
      { id: 'RANGED', label: '원거리' },
      { id: 'INTELLECT', label: '지력' },
      { id: 'FORMATION_WEAPON', label: '진형병기' },
    ],
  },
  {
    id: 'ARMOR_GROUP',
    label: '방어구·장구',
    children: [
      { id: 'ARMOR', label: '갑옷' },
      { id: 'HELMET', label: '투구' },
      { id: 'GAUNTLET', label: '장갑' },
    ],
  },
  {
    id: 'ACC_GROUP',
    label: '장신구·기승',
    children: [
      { id: 'RING', label: '반지' },
      { id: 'BOOK', label: '서적' },
      { id: 'SHIP', label: '전선' },
      { id: 'MOUNT_FLAG', label: '전마·깃발' },
      { id: 'MASTER_TREASURE', label: '명장전용' },
    ],
  },
  {
    id: 'MAT_GROUP',
    label: '재료·소모품',
    children: [
      { id: 'REFINE_MAT', label: '재료정련' },
      { id: 'ORB_BOOK', label: '성혼보주·병서' },
      { id: 'MILITARY_SUPPLY', label: '군수·보급' },
      { id: 'STABLE_ITEM', label: '마구간물품' },
    ],
  },
];

export interface CitadelCraftPanelProps {
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  promotionSeals: number;
  masterBooks: number;
  warlordFactionTokens: number;
  refinementStones: number;
  classManuals: number;
  giftWine: number;
  buildings: Record<BuildingId, number>;
  inventory: InventoryItem[];
  citadelWorkshopMaterials: Partial<Record<CitadelWorkshopMaterialId, number>>;
  weaponCraftMaterials: Partial<Record<WeaponCraftMaterialId, number>>;
  formationWeaponLevels: Partial<Record<FormationWeaponId, number>>;
  formationWeaponGeuksal: Partial<Record<FormationWeaponId, boolean>>;
  formationId?: FormationId;
  orbBag?: OrbBag;
  droppedMilitaryBooks: Record<MilitaryBookGrade, number>;
  horseItems: HorseItemBag;
  citadelMasterForgeInvestment: number;
  masterTreasureMaterials: Partial<Record<MasterTreasureMaterialId, number>>;
  masterTreasures: MasterTreasureInstance[];
  equippedMasterTreasures: Partial<Record<MasterTreasureSlotId, string>>;
  onCraftWorkshopRecipe?: (recipeId: string, qty?: number) => string;
  onCraftWeaponMaterial?: (materialId: WeaponCraftMaterialId, qty?: number) => string;
  onUpgradeFormationWeapon?: (weaponId: FormationWeaponId) => string;
  onProduceOrbs?: (count: number) => { ok: boolean; rolledGrades: OrbGrade[]; reason?: string };
  onExchangeMaterial: (
    kind:
      | 'CRAFT_STONE'
      | 'CRAFT_MANUAL'
      | 'SELL_BUNDLE'
      | 'CRAFT_BOOK_LOW'
      | 'CRAFT_SEALS'
      | 'CRAFT_MASTER_BOOKS'
      | 'CRAFT_WARLORD_TOKEN',
    qty?: number
  ) => void;
  onSynthesizeMilitaryBook?: (fromGrade: 'LOW' | 'MID' | 'HIGH', qty?: number) => void;
  onBuySupply?: (type: 'MANUAL' | 'WINE' | 'STONES', qty?: number) => void;
  onBuyHorseItem?: (type: HorseItemType, qty?: number) => void;
  onInvestMasterForge?: () => string;
  onCraftMasterTreasure?: (slotId: MasterTreasureSlotId) => string;
  onEnhanceMasterTreasure?: (treasureId: string) => string;
  onSublimateMasterTreasure?: (treasureId: string) => string;
  onEquipMasterTreasure?: (slotId: MasterTreasureSlotId, treasureId: string | undefined) => string;
  onAutoEquipMasterTreasures?: () => string;
  jinhaeNamMokCount?: number;
  jinhaeChangryongUpgraded?: boolean;
  onUpgradeJinhaeChangryong?: () => string;
  onMythicEnhanceItem?: (instanceId: string) => { ok: boolean; success: boolean; message: string };
  onInspectTemplate: (template: ItemTemplate) => void;
}

export const CitadelCraftPanel: React.FC<CitadelCraftPanelProps> = ({
  gold,
  wood,
  iron,
  stone,
  promotionSeals,
  masterBooks,
  warlordFactionTokens,
  refinementStones,
  classManuals,
  giftWine,
  buildings,
  inventory,
  citadelWorkshopMaterials,
  weaponCraftMaterials,
  formationWeaponLevels,
  formationWeaponGeuksal,
  formationId,
  orbBag,
  droppedMilitaryBooks,
  horseItems,
  citadelMasterForgeInvestment,
  masterTreasureMaterials,
  masterTreasures,
  equippedMasterTreasures,
  onCraftWorkshopRecipe,
  onCraftWeaponMaterial,
  onUpgradeFormationWeapon,
  onProduceOrbs,
  onExchangeMaterial,
  onSynthesizeMilitaryBook,
  onBuySupply,
  onBuyHorseItem,
  onInvestMasterForge,
  onCraftMasterTreasure,
  onEnhanceMasterTreasure,
  onSublimateMasterTreasure,
  onEquipMasterTreasure,
  onAutoEquipMasterTreasures,
  jinhaeNamMokCount = 0,
  jinhaeChangryongUpgraded = false,
  onUpgradeJinhaeChangryong,
  onMythicEnhanceItem,
  onInspectTemplate,
}) => {
  const { inspectOrb, inspectFormationWeapon, inspectMasterTreasure, inspectGeneric } =
    useDetailInspect();

  const [topTab, setTopTab] = useState<TopCraftTab>('ALL');
  const [subCategory, setSubCategory] = useState<TreeSubCategory>('ALL');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    WEAPON_GROUP: true,
    ARMOR_GROUP: true,
    ACC_GROUP: true,
    MAT_GROUP: true,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('ALL');
  const [craftableOnly, setCraftableOnly] = useState(false);
  const [favorites, setFavorites] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Record<string, boolean>;
    } catch {
      // ignore storage errors
    }
    return {};
  });
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>('craft_wpn_seondeung_sinno');
  const [selectedMythicInstanceId, setSelectedMythicInstanceId] = useState<string>('');
  const [qtyInput, setQtyInput] = useState<number>(1);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showMasterVault, setShowMasterVault] = useState(false);

  const eligibleMythicItems = useMemo(
    () =>
      inventory
        .filter((it) => isMythicSpecialEnhanceEligible(it.templateId))
        .sort((a, b) => (b.mythicEnhanceLevel ?? 0) - (a.mythicEnhanceLevel ?? 0)),
    [inventory]
  );

  const selectedMythicItem = useMemo(
    () =>
      eligibleMythicItems.find((i) => i.instanceId === selectedMythicInstanceId) ??
      eligibleMythicItems[0] ??
      null,
    [eligibleMythicItems, selectedMythicInstanceId]
  );

  const citadelTotalLevel = useMemo(() => getCitadelTotalLevel(buildings), [buildings]);
  const dailyWorkshopYields = useMemo(() => getDailyWorkshopMaterialYields(buildings), [buildings]);
  const normalizedOrbBag = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);
  const orbDropTable = useMemo(() => getCitadelOrbDropWeights(buildings), [buildings]);
  const masterForgeEval = useMemo(
    () => evaluateCitadelMasterForge(buildings, citadelMasterForgeInvestment),
    [buildings, citadelMasterForgeInvestment]
  );
  const activeFormationWeaponBonuses = useMemo(
    () => getArmyFormationWeaponBonuses(formationWeaponLevels, formationId, formationWeaponGeuksal),
    [formationWeaponLevels, formationId, formationWeaponGeuksal]
  );

  const ownedTemplateCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of inventory) {
      map[item.templateId] = (map[item.templateId] ?? 0) + 1;
    }
    return map;
  }, [inventory]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Build unified recipe catalog from every Citadel crafting/refining/supply system
  const allRecipes = useMemo<UnifiedCraftRecipe[]>(() => {
    const list: UnifiedCraftRecipe[] = [];

    // 1. Mythic Equipment Recipes (CITADEL_WORKSHOP_RECIPES where kind === 'EQUIPMENT')
    for (const r of CITADEL_WORKSHOP_RECIPES) {
      if (r.kind !== 'EQUIPMENT' || !r.outputItemTemplateId) continue;
      const tpl = ITEM_TEMPLATES[r.outputItemTemplateId];
      if (!tpl) continue;

      let cat: Exclude<TreeSubCategory, 'ALL'> = 'MELEE';
      if (tpl.equipmentCategory === 'RANGED') cat = 'RANGED';
      else if (tpl.equipmentCategory === 'INTELLECT') cat = 'INTELLECT';
      else if (tpl.equipmentCategory === 'ARMOR' || tpl.slot === 'ARMOR') cat = 'ARMOR';
      else if (tpl.equipmentCategory === 'HELMET' || tpl.slot === 'HELMET') cat = 'HELMET';
      else if (tpl.equipmentCategory === 'GAUNTLET' || tpl.slot === 'GAUNTLET') cat = 'GAUNTLET';
      else if (tpl.equipmentCategory === 'RING' || tpl.slot === 'RING') cat = 'RING';
      else if (tpl.equipmentCategory === 'BOOK' || tpl.slot === 'BOOK') cat = 'BOOK';
      else if (tpl.equipmentCategory === 'SHIP' || tpl.slot === 'SHIP') cat = 'SHIP';
      else if (
        tpl.slot === 'HORSE' ||
        tpl.slot === 'FLAG' ||
        tpl.equipmentCategory === 'HORSE' ||
        tpl.equipmentCategory === 'FLAG'
      ) {
        cat = 'MOUNT_FLAG';
      }

      const reqs: MaterialRequirement[] = [];
      if (r.goldCost > 0) {
        reqs.push({
          key: 'gold',
          name: '은화',
          have: gold,
          requiredPerUnit: r.goldCost,
          iconSrc: SUPPLY_ART.jadeSeal,
          accentColor: '#F5D689',
        });
      }
      if ((r.refinementStonesCost ?? 0) > 0) {
        reqs.push({
          key: 'stones',
          name: '수련 제련석',
          have: refinementStones,
          requiredPerUnit: r.refinementStonesCost ?? 0,
          iconSrc: SUPPLY_ART.supply,
          accentColor: '#60A5FA',
        });
      }
      for (const mat of CITADEL_WORKSHOP_MATERIALS) {
        const q = r.requiredWorkshopMaterials?.[mat.id] ?? 0;
        if (q > 0) {
          reqs.push({
            key: `wmat_${mat.id}`,
            name: `${mat.name} (${mat.hanja})`,
            have: citadelWorkshopMaterials[mat.id] ?? 0,
            requiredPerUnit: q,
            accentColor: mat.accentColor,
            badgeText: mat.hanja.slice(0, 1),
          });
        }
      }

      const statChips = Object.entries(tpl.baseStats)
        .filter(([, v]) => typeof v === 'number' && v !== 0)
        .slice(0, 5)
        .map(([k, v]) => `${STAT_LABEL_KO[k] ?? k.toUpperCase()} +${v}${k === 'crit' ? '%' : ''}`);

      const owned = ownedTemplateCounts[tpl.id] ?? 0;
      const gateOk = citadelTotalLevel >= r.requiredCitadelLevel;

      list.push({
        id: r.id,
        kind: 'WORKSHOP_EQUIPMENT',
        topTab: 'MYTHIC',
        subCategory: cat,
        name: tpl.name,
        subtitle: r.subtitle,
        description: tpl.description,
        rarity: tpl.rarity,
        ownedCountText: `보유 ${owned}`,
        supportsQty: true,
        maxQtyCap: 10,
        imageUrl: tpl.imageUrl,
        template: tpl,
        accentColor: RARITY_COLOR[tpl.rarity],
        requirements: reqs,
        gateOk,
        gateReason: gateOk ? undefined : `치소 총 Lv.${r.requiredCitadelLevel} 필요 (현재 Lv.${citadelTotalLevel})`,
        statChips,
        actionLabel: '제작',
        refId: r.id,
      });
    }

    // 2. Master Treasures (명장 보물 3종: 명검 · 깃발 · 보무)
    for (const slotDef of Object.values(MASTER_TREASURE_SLOT_DEFS)) {
      const previewInfo = MASTER_TREASURE_PREVIEWS.find((p) => p.id === slotDef.slotId);
      const computed = computeMasterTreasureForgeStats(
        slotDef.slotId,
        buildings,
        citadelMasterForgeInvestment
      );
      const cost = getMasterTreasureCraftCost(
        slotDef.slotId,
        buildings,
        citadelMasterForgeInvestment
      );
      const reqs: MaterialRequirement[] = [
        { key: 'gold', name: '은화', have: gold, requiredPerUnit: cost.gold, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
        { key: 'wood', name: '목재', have: wood, requiredPerUnit: cost.wood, accentColor: '#86EFAC', badgeText: '木' },
        { key: 'iron', name: '철광', have: iron, requiredPerUnit: cost.iron, accentColor: '#93C5FD', badgeText: '鐵' },
        { key: 'stone', name: '석재', have: stone, requiredPerUnit: cost.stone, accentColor: '#FDBA74', badgeText: '石' },
      ];
      for (const [mid, qty] of Object.entries(cost.materials) as [MasterTreasureMaterialId, number][]) {
        if (qty <= 0) continue;
        const mDef = MASTER_TREASURE_MATERIALS[mid];
        reqs.push({
          key: `mmat_${mid}`,
          name: `${mDef?.name ?? mid} (${mDef?.hanja ?? ''})`,
          have: masterTreasureMaterials[mid] ?? 0,
          requiredPerUnit: qty,
          accentColor: '#F472B6',
          badgeText: mDef?.hanja?.slice(0, 1) ?? '寶',
        });
      }
      const s = computed.stats;
      const ownedCount = masterTreasures.filter((t) => t.slotId === slotDef.slotId).length;
      list.push({
        id: `master_craft_${slotDef.slotId}`,
        kind: 'MASTER_TREASURE',
        topTab: 'MASTER',
        subCategory: 'MASTER_TREASURE',
        name: `${slotDef.name} (${computed.name})`,
        subtitle: `명장 전용 보물 · 현재 품질 [${masterForgeEval.qualityLabel}]`,
        description: previewInfo?.description ?? slotDef.roleSummary,
        rarity: masterForgeEval.qualityTier >= 5 ? 'MYTHIC' : masterForgeEval.qualityTier >= 4 ? 'LEGENDARY' : 'EPIC',
        ownedCountText: `보유 ${ownedCount}점`,
        supportsQty: false,
        maxQtyCap: 1,
        imageUrl:
          slotDef.slotId === 'myeonggeom'
            ? SUPPLY_ART.jadeSeal
            : slotDef.slotId === 'gitteol'
            ? SUPPLY_ART.flagLightCav
            : slotDef.slotId === 'mokgeori'
            ? SUPPLY_ART.jadeSeal
            : SUPPLY_ART.scroll,
        masterSlotId: slotDef.slotId,
        badgeIconText: slotDef.hanja.slice(0, 1),
        accentColor: masterForgeEval.qualityColor,
        requirements: reqs,
        gateOk: Boolean(onCraftMasterTreasure),
        statChips: [
          ...(s.atk > 0 ? [`공격 +${s.atk}`] : []),
          ...(s.mag > 0 ? [`책략 +${s.mag}`] : []),
          ...(s.def > 0 ? [`방어 +${s.def}`] : []),
          ...((s.magDef ?? 0) > 0 ? [`마방 +${s.magDef}`] : []),
          ...(s.hp > 0 ? [`병력 +${s.hp}`] : []),
          `치명 +${s.crit}%`,
          ...((s.critDmgPct ?? 0) > 0 ? [`치피 +${s.critDmgPct}%`] : []),
          `비전 +${s.specialSkillPct}%`,
        ],
        actionLabel: '보물 단조',
        refId: slotDef.slotId,
      });
    }

    // 3. Formation Weapons (8대 진형 병기 강도 강화)
    const imperialForgeLv = buildings.imperial_forge ?? 0;
    for (const wDef of FORMATION_WEAPON_DEFS) {
      const lv = formationWeaponLevels[wDef.id] ?? 0;
      const isMax = lv >= wDef.maxLevel;
      const cost = getFormationWeaponUpgradeCost(wDef.id, lv);
      const pMat = WEAPON_CRAFT_MATERIALS[cost.primaryMatId];
      const sMat = WEAPON_CRAFT_MATERIALS[cost.secondaryMatId];
      const isResonating = Boolean(formationId && wDef.matchedFormations.includes(formationId));
      const isGeuksal = Boolean(formationWeaponGeuksal[wDef.id]);

      const reqs: MaterialRequirement[] = isMax
        ? []
        : [
            { key: 'gold', name: '은화', have: gold, requiredPerUnit: cost.gold, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
            {
              key: `wcraft_${cost.primaryMatId}`,
              name: pMat?.name ?? cost.primaryMatId,
              have: weaponCraftMaterials[cost.primaryMatId] ?? 0,
              requiredPerUnit: cost.primaryQty,
              accentColor: pMat?.accentColor ?? '#60A5FA',
              badgeText: pMat?.name?.slice(0, 1) ?? '鋼',
            },
            {
              key: `wcraft_${cost.secondaryMatId}`,
              name: sMat?.name ?? cost.secondaryMatId,
              have: weaponCraftMaterials[cost.secondaryMatId] ?? 0,
              requiredPerUnit: cost.secondaryQty,
              accentColor: sMat?.accentColor ?? '#5ED098',
              badgeText: sMat?.name?.slice(0, 1) ?? '材',
            },
          ];

      list.push({
        id: `fw_upgrade_${wDef.id}`,
        kind: 'FORMATION_WEAPON',
        topTab: 'FORMATION_WEAPON',
        subCategory: 'FORMATION_WEAPON',
        name: `${wDef.name}${isGeuksal ? ' [극살]' : ''}`,
        subtitle: `${wDef.categoryLabel} · ${wDef.matchedFormations.map((fid) => FORMATIONS[fid]?.name ?? fid).join('·')}`,
        description: wDef.description,
        rarity: isGeuksal ? 'MYTHIC' : lv >= 12 ? 'LEGENDARY' : lv >= 6 ? 'EPIC' : 'RARE',
        ownedCountText: `Lv.${lv}/${wDef.maxLevel}`,
        supportsQty: false,
        maxQtyCap: 1,
        formationWeaponId: wDef.id,
        badgeIconText: wDef.name.slice(0, 1),
        accentColor: wDef.accentColor,
        requirements: reqs,
        gateOk: !isMax && imperialForgeLv >= 1,
        gateReason: isMax
          ? `최고 강도(Lv.${wDef.maxLevel}) 도달`
          : imperialForgeLv < 1
          ? '천공병기감 Lv.1 축조 필요'
          : undefined,
        statChips: [
          `강도 Lv.${lv}/${wDef.maxLevel}`,
          isResonating ? '현재 진형 공명 ×1.5' : '전군 상시 적용',
          ...(isGeuksal ? ['극살류 변환 완료'] : []),
        ],
        actionLabel: isMax ? '최고 강도' : `강화 (Lv.${lv + 1})`,
        refId: wDef.id,
      });
    }

    // 4. Mythic Workshop Material Refining (4종)
    for (const r of CITADEL_WORKSHOP_RECIPES) {
      if (r.kind !== 'MATERIAL' || !r.outputMaterialId) continue;
      const mat = CITADEL_WORKSHOP_MATERIALS.find((m) => m.id === r.outputMaterialId);
      if (!mat) continue;
      const owned = citadelWorkshopMaterials[mat.id] ?? 0;
      const daily = dailyWorkshopYields[mat.id] ?? 0;
      const gateOk = citadelTotalLevel >= r.requiredCitadelLevel;
      const reqs: MaterialRequirement[] = [];
      if (r.goldCost > 0) reqs.push({ key: 'gold', name: '은화', have: gold, requiredPerUnit: r.goldCost, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' });
      if ((r.woodCost ?? 0) > 0) reqs.push({ key: 'wood', name: '목재', have: wood, requiredPerUnit: r.woodCost ?? 0, accentColor: '#86EFAC', badgeText: '木' });
      if ((r.ironCost ?? 0) > 0) reqs.push({ key: 'iron', name: '철광', have: iron, requiredPerUnit: r.ironCost ?? 0, accentColor: '#93C5FD', badgeText: '鐵' });
      if ((r.stoneCost ?? 0) > 0) reqs.push({ key: 'stone', name: '석재', have: stone, requiredPerUnit: r.stoneCost ?? 0, accentColor: '#FDBA74', badgeText: '石' });
      if ((r.refinementStonesCost ?? 0) > 0) {
        reqs.push({ key: 'stones', name: '수련 제련석', have: refinementStones, requiredPerUnit: r.refinementStonesCost ?? 0, iconSrc: SUPPLY_ART.supply, accentColor: '#60A5FA' });
      }
      list.push({
        id: r.id,
        kind: 'WORKSHOP_MATERIAL',
        topTab: 'MYTHIC',
        subCategory: 'REFINE_MAT',
        name: `${mat.name} 정제`,
        subtitle: `치소 전용 신화 재료 · 일일 +${daily}/일`,
        description: mat.description,
        rarity: 'MYTHIC',
        ownedCountText: `보유 ${owned}`,
        supportsQty: true,
        maxQtyCap: 200,
        badgeIconText: mat.hanja.slice(0, 1),
        accentColor: mat.accentColor,
        requirements: reqs,
        gateOk,
        gateReason: gateOk ? undefined : `치소 총 Lv.${r.requiredCitadelLevel} 필요 (현재 Lv.${citadelTotalLevel})`,
        statChips: [`치소 Lv.${r.requiredCitadelLevel} 해금`, `일일 자동수급 +${daily}`],
        actionLabel: '정제',
        refId: r.id,
      });
    }

    // 5. Formation Weapon Craft Materials Refining (5종)
    for (const mid of WEAPON_CRAFT_MATERIAL_IDS) {
      const mDef = WEAPON_CRAFT_MATERIALS[mid];
      const owned = weaponCraftMaterials[mid] ?? 0;
      const srcLv = buildings[mDef.sourceBuilding] ?? 0;
      const outPer = srcLv >= 4 ? 2 : 1;
      const reqs: MaterialRequirement[] = [];
      if ((mDef.craftCost.gold ?? 0) > 0) reqs.push({ key: 'gold', name: '은화', have: gold, requiredPerUnit: mDef.craftCost.gold ?? 0, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' });
      if ((mDef.craftCost.wood ?? 0) > 0) reqs.push({ key: 'wood', name: '목재', have: wood, requiredPerUnit: mDef.craftCost.wood ?? 0, accentColor: '#86EFAC', badgeText: '木' });
      if ((mDef.craftCost.iron ?? 0) > 0) reqs.push({ key: 'iron', name: '철광', have: iron, requiredPerUnit: mDef.craftCost.iron ?? 0, accentColor: '#93C5FD', badgeText: '鐵' });
      if ((mDef.craftCost.stone ?? 0) > 0) reqs.push({ key: 'stone', name: '석재', have: stone, requiredPerUnit: mDef.craftCost.stone ?? 0, accentColor: '#FDBA74', badgeText: '石' });

      list.push({
        id: `wmat_refine_${mid}`,
        kind: 'WEAPON_MAT',
        topTab: 'FORMATION_WEAPON',
        subCategory: 'REFINE_MAT',
        name: `${mDef.name} 정련 (+${outPer})`,
        subtitle: `진형 병기 강화 재료 · 시설 Lv.4↑ 2배 산출`,
        description: mDef.description,
        rarity: 'RARE',
        ownedCountText: `보유 ${owned}`,
        supportsQty: true,
        maxQtyCap: 200,
        badgeIconText: mDef.name.slice(0, 1),
        accentColor: mDef.accentColor,
        requirements: reqs,
        gateOk: true,
        statChips: [`1회 산출 +${outPer}개`, '진형 병기 8종 공용 재료'],
        actionLabel: '정련',
        refId: mid,
      });
    }

    // 6. Soul Orb Alchemy (성혼보주 연성)
    const totalOrbs = ORB_GRADES.reduce((s, g) => s + normalizedOrbBag[g], 0);
    list.push({
      id: 'citadel_orb_alchemy',
      kind: 'ORB_ALCHEMY',
      topTab: 'ORB_BOOK',
      subCategory: 'ORB_BOOK',
      name: '성혼보주 연성 (장수 능력치 구슬)',
      subtitle: `치소 Lv.${citadelTotalLevel} 확률 보정 · 일반~신화 랜덤 획득`,
      description:
        '장수 육성 화면 또는 군사시장에서 사용해 무력·지력·통솔·민첩을 영구 상승시키는 성혼보주를 연성합니다.',
      rarity: 'EPIC',
      ownedCountText: `보유 ${totalOrbs}개`,
      supportsQty: true,
      maxQtyCap: 50,
      orbGradePreview: 'MYTHIC',
      accentColor: '#C084FC',
      requirements: [
        { key: 'gold', name: '은화', have: gold, requiredPerUnit: ORB_CITADEL_CRAFT_COST.gold, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
        { key: 'wood', name: '목재', have: wood, requiredPerUnit: ORB_CITADEL_CRAFT_COST.wood, accentColor: '#86EFAC', badgeText: '木' },
        { key: 'iron', name: '철광', have: iron, requiredPerUnit: ORB_CITADEL_CRAFT_COST.iron, accentColor: '#93C5FD', badgeText: '鐵' },
        { key: 'stone', name: '석재', have: stone, requiredPerUnit: ORB_CITADEL_CRAFT_COST.stone, accentColor: '#FDBA74', badgeText: '石' },
      ],
      gateOk: Boolean(onProduceOrbs),
      statChips: ORB_GRADES.map(
        (g) => `${ORB_DEFS[g].name} ${orbDropTable[g].pct}% (보유 ${normalizedOrbBag[g]})`
      ),
      actionLabel: '보주 연성',
      refId: 'ORB_ALCHEMY',
    });

    // 7. Military Books (하급 필사 & 상위 합성 3종)
    list.push({
      id: 'craft_book_low',
      kind: 'BOOK_SCRIBE',
      topTab: 'ORB_BOOK',
      subCategory: 'ORB_BOOK',
      name: '하급 속성 병서 필사 (+1권)',
      subtitle: '장수 능력치·경험 전수 서적',
      description: '목재와 은화를 소비해 장수 육성에 쓰이는 하급 속성 병서를 필사합니다.',
      rarity: 'COMMON',
      ownedCountText: `보유 ${droppedMilitaryBooks.LOW ?? 0}`,
      supportsQty: true,
      maxQtyCap: 100,
      imageUrl: SUPPLY_ART.book,
      accentColor: '#9BD9A6',
      requirements: [
        { key: 'wood', name: '목재', have: wood, requiredPerUnit: 40, accentColor: '#86EFAC', badgeText: '木' },
        { key: 'gold', name: '은화', have: gold, requiredPerUnit: 120, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
      ],
      gateOk: true,
      statChips: ['보급 +1권', '상위 병서 합성 재료'],
      actionLabel: '필사',
      refId: 'CRAFT_BOOK_LOW',
    });

    const bookSynthDefs: { from: 'LOW' | 'MID' | 'HIGH'; to: 'MID' | 'HIGH' | 'LEGEND'; goldCost: number; rarity: Rarity }[] = [
      { from: 'LOW', to: 'MID', goldCost: 120, rarity: 'RARE' },
      { from: 'MID', to: 'HIGH', goldCost: 240, rarity: 'EPIC' },
      { from: 'HIGH', to: 'LEGEND', goldCost: 480, rarity: 'LEGENDARY' },
    ];
    for (const rec of bookSynthDefs) {
      const fromDef = MILITARY_BOOK_DROPS[rec.from];
      const toDef = MILITARY_BOOK_DROPS[rec.to];
      const haveFrom = droppedMilitaryBooks[rec.from] ?? 0;
      list.push({
        id: `synth_book_${rec.from}`,
        kind: 'BOOK_SYNTH',
        topTab: 'ORB_BOOK',
        subCategory: 'ORB_BOOK',
        name: `${toDef.name} 합성 (3→1)`,
        subtitle: `${fromDef.name} 3권 → ${toDef.name} 1권`,
        description: `하위 병서 3권을 엮어 상위 [${toDef.name}] 1권으로 편찬합니다.`,
        rarity: rec.rarity,
        ownedCountText: `보유 ${droppedMilitaryBooks[rec.to] ?? 0}`,
        supportsQty: true,
        maxQtyCap: 50,
        imageUrl: SUPPLY_ART.scroll,
        accentColor: RARITY_COLOR[rec.rarity],
        requirements: [
          {
            key: `book_${rec.from}`,
            name: fromDef.name,
            have: haveFrom,
            requiredPerUnit: 3,
            iconSrc: SUPPLY_ART.book,
            accentColor: '#C084FC',
          },
          { key: 'gold', name: '은화', have: gold, requiredPerUnit: rec.goldCost, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
        ],
        gateOk: Boolean(onSynthesizeMilitaryBook),
        statChips: [`${fromDef.name} 보유 ${haveFrom}권`],
        actionLabel: '합성',
        refId: rec.from,
      });
    }

    // 8. Military Supplies Crafting & Exchange + Former Armory Supplies Shop
    const exchangeRecipes: {
      id: string;
      kindKey: 'CRAFT_MASTER_BOOKS' | 'CRAFT_WARLORD_TOKEN' | 'CRAFT_STONE' | 'CRAFT_MANUAL' | 'CRAFT_SEALS' | 'SELL_BUNDLE';
      name: string;
      subtitle: string;
      desc: string;
      rarity: Rarity;
      ownedText: string;
      img: string;
      reqs: MaterialRequirement[];
      chips: string[];
      actionLabel: string;
    }[] = [
      {
        id: 'ex_master_books',
        kindKey: 'CRAFT_MASTER_BOOKS',
        name: '명장비결 편찬 (+320)',
        subtitle: '명장 비전 스킬 강화 핵심 서적',
        desc: '공손찬 등 명장 스킬 강화에 필요한 명장비결을 대량 필사합니다.',
        rarity: 'LEGENDARY',
        ownedText: `보유 ${masterBooks.toLocaleString()}`,
        img: SUPPLY_ART.book,
        reqs: [
          { key: 'gold', name: '은화', have: gold, requiredPerUnit: 160, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
          { key: 'wood', name: '목재', have: wood, requiredPerUnit: 20, accentColor: '#86EFAC', badgeText: '木' },
          { key: 'stone', name: '석재', have: stone, requiredPerUnit: 20, accentColor: '#FDBA74', badgeText: '石' },
        ],
        chips: ['1회 명장비결 +320'],
        actionLabel: '편찬',
      },
      {
        id: 'ex_warlord_token',
        kindKey: 'CRAFT_WARLORD_TOKEN',
        name: '동일 진영(군) 주조 (+1)',
        subtitle: '군웅 진영 명장 승급 인장',
        desc: '명장 등급 승급(동 2성·금 1성·적 2성)에 소모되는 군웅 진영 승급 인장을 주조합니다.',
        rarity: 'EPIC',
        ownedText: `보유 ${warlordFactionTokens}`,
        img: SUPPLY_ART.jadeSeal,
        reqs: [
          { key: 'gold', name: '은화', have: gold, requiredPerUnit: 300, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
          { key: 'seals', name: '공훈 인장', have: promotionSeals, requiredPerUnit: 4, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5B041' },
        ],
        chips: ['1회 동일 진영(군) +1'],
        actionLabel: '주조',
      },
      {
        id: 'ex_craft_seals',
        kindKey: 'CRAFT_SEALS',
        name: '공훈 인장 주조 (+2)',
        subtitle: '장수 등급 승급(D→S) 인장',
        desc: '장수 등급 승급과 진영 인장 제작에 쓰이는 공훈 인장을 주조합니다.',
        rarity: 'EPIC',
        ownedText: `보유 ${promotionSeals}`,
        img: SUPPLY_ART.jadeSeal,
        reqs: [
          { key: 'iron', name: '철광', have: iron, requiredPerUnit: 30, accentColor: '#93C5FD', badgeText: '鐵' },
          { key: 'stone', name: '석재', have: stone, requiredPerUnit: 30, accentColor: '#FDBA74', badgeText: '石' },
          { key: 'gold', name: '은화', have: gold, requiredPerUnit: 140, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
        ],
        chips: ['1회 공훈 인장 +2'],
        actionLabel: '주조',
      },
      {
        id: 'ex_craft_stone',
        kindKey: 'CRAFT_STONE',
        name: '수련 제련석 제련 (+2)',
        subtitle: '자원 제련 (철광·석재 → 제련석)',
        desc: '철광과 석재를 제련해 무기·스킬·오행 단련에 쓰이는 제련석을 생산합니다.',
        rarity: 'RARE',
        ownedText: `보유 ${refinementStones}`,
        img: SUPPLY_ART.supply,
        reqs: [
          { key: 'iron', name: '철광', have: iron, requiredPerUnit: 25, accentColor: '#93C5FD', badgeText: '鐵' },
          { key: 'stone', name: '석재', have: stone, requiredPerUnit: 20, accentColor: '#FDBA74', badgeText: '石' },
        ],
        chips: ['1회 수련 제련석 +2'],
        actionLabel: '제련',
      },
      {
        id: 'ex_craft_manual',
        kindKey: 'CRAFT_MANUAL',
        name: '병종 교본 편찬 (+1)',
        subtitle: '목재·은화 → 병종 전직 교본',
        desc: '장수의 병종 전직 및 상위 병종 해금에 필요한 병종 교본을 제작합니다.',
        rarity: 'RARE',
        ownedText: `보유 ${classManuals}`,
        img: SUPPLY_ART.scroll,
        reqs: [
          { key: 'wood', name: '목재', have: wood, requiredPerUnit: 35, accentColor: '#86EFAC', badgeText: '木' },
          { key: 'gold', name: '은화', have: gold, requiredPerUnit: 80, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
        ],
        chips: ['1회 병종 교본 +1'],
        actionLabel: '편찬',
      },
      {
        id: 'ex_sell_bundle',
        kindKey: 'SELL_BUNDLE',
        name: '군수 물자 매각 (+180 은화)',
        subtitle: '여유 목·철·석 군자금 환전',
        desc: '남는 목재·철광·석재를 군자금(은화)으로 환전합니다.',
        rarity: 'COMMON',
        ownedText: `은화 ${gold.toLocaleString()}`,
        img: SUPPLY_ART.supply,
        reqs: [
          { key: 'wood', name: '목재', have: wood, requiredPerUnit: 20, accentColor: '#86EFAC', badgeText: '木' },
          { key: 'iron', name: '철광', have: iron, requiredPerUnit: 15, accentColor: '#93C5FD', badgeText: '鐵' },
          { key: 'stone', name: '석재', have: stone, requiredPerUnit: 15, accentColor: '#FDBA74', badgeText: '石' },
        ],
        chips: ['1회 은화 +180 획득'],
        actionLabel: '환전',
      },
    ];

    for (const ex of exchangeRecipes) {
      list.push({
        id: ex.id,
        kind: 'EXCHANGE',
        topTab: 'SUPPLY_STABLE',
        subCategory: 'MILITARY_SUPPLY',
        name: ex.name,
        subtitle: ex.subtitle,
        description: ex.desc,
        rarity: ex.rarity,
        ownedCountText: ex.ownedText,
        supportsQty: true,
        maxQtyCap: 100,
        imageUrl: ex.img,
        accentColor: RARITY_COLOR[ex.rarity],
        requirements: ex.reqs,
        gateOk: true,
        statChips: ex.chips,
        actionLabel: ex.actionLabel,
        refId: ex.kindKey,
      });
    }

    // 9. Former Shop Supply Items moved to Citadel (병종 교본 / 명주 / 제련석 묶음)
    if (onBuySupply) {
      const supplyItems: {
        id: string;
        supplyType: 'MANUAL' | 'WINE' | 'STONES';
        name: string;
        subtitle: string;
        desc: string;
        price: number;
        owned: number;
        img: string;
        rarity: Rarity;
        chip: string;
      }[] = [
        {
          id: 'sup_buy_manual',
          supplyType: 'MANUAL',
          name: '병종 교본 보급 (+1)',
          subtitle: '치소 군수창 직구 · 병종 전직용',
          desc: '은화로 병종 전직 교본을 즉시 조달합니다.',
          price: 220,
          owned: classManuals,
          img: SUPPLY_ART.scroll,
          rarity: 'RARE',
          chip: '즉시 +1권 지급',
        },
        {
          id: 'sup_buy_wine',
          supplyType: 'WINE',
          name: '천하 명주 조달 (+1)',
          subtitle: '치소 연회장 · 장수 호감도 선물',
          desc: '인연 교류에서 장수에게 선물해 친밀도와 능력을 높이는 귀한 술입니다.',
          price: 180,
          owned: giftWine,
          img: SUPPLY_ART.jadeSeal,
          rarity: 'RARE',
          chip: '즉시 +1병 지급',
        },
        {
          id: 'sup_buy_stones',
          supplyType: 'STONES',
          name: '수련 제련석 묶음 (+3)',
          subtitle: '치소 군수창 · 제련석 대량 보급',
          desc: '무기·스킬·오행 단련에 쓰이는 제련석 3개를 은화로 조달합니다.',
          price: 240,
          owned: refinementStones,
          img: SUPPLY_ART.jadeSeal,
          rarity: 'EPIC',
          chip: '1회 제련석 +3개',
        },
      ];
      for (const s of supplyItems) {
        list.push({
          id: s.id,
          kind: 'BUY_SUPPLY',
          topTab: 'SUPPLY_STABLE',
          subCategory: 'MILITARY_SUPPLY',
          name: s.name,
          subtitle: s.subtitle,
          description: s.desc,
          rarity: s.rarity,
          ownedCountText: `보유 ${s.owned}`,
          supportsQty: true,
          maxQtyCap: 100,
          imageUrl: s.img,
          accentColor: RARITY_COLOR[s.rarity],
          requirements: [
            { key: 'gold', name: '은화', have: gold, requiredPerUnit: s.price, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
          ],
          gateOk: true,
          statChips: [s.chip],
          actionLabel: '보급 조달',
          refId: s.supplyType,
        });
      }
    }

    // 10. Former Shop Horse / Stable Items moved to Citadel (7종 마구간 물품)
    if (onBuyHorseItem) {
      const horseImgMap: Record<HorseItemType, string> = {
        HORSE_SUMMON: SUPPLY_ART.scroll,
        HORSE_FEED: SUPPLY_ART.supply,
        HORSE_HOOF: SUPPLY_ART.jadeSeal,
        HORSE_RETRAIN: SUPPLY_ART.book,
        HORSE_SEONCHO: SUPPLY_ART.supply,
        HORSE_CARROT: SUPPLY_ART.supply,
        HORSE_DAEBAK_COIN: SUPPLY_ART.jadeSeal,
      };
      for (const def of Object.values(HORSE_ITEM_DEFS)) {
        const owned = horseItems[def.bagKey] ?? 0;
        list.push({
          id: `stable_buy_${def.type}`,
          kind: 'BUY_HORSE_ITEM',
          topTab: 'SUPPLY_STABLE',
          subCategory: 'STABLE_ITEM',
          name: def.name,
          subtitle: def.summary,
          description: def.detail,
          rarity: def.type === 'HORSE_SUMMON' || def.type === 'HORSE_DAEBAK_COIN' ? 'EPIC' : 'RARE',
          ownedCountText: `보유 ${owned}`,
          supportsQty: true,
          maxQtyCap: 100,
          imageUrl: horseImgMap[def.type],
          accentColor: def.type === 'HORSE_SUMMON' || def.type === 'HORSE_DAEBAK_COIN' ? '#C084FC' : '#60A5FA',
          requirements: [
            { key: 'gold', name: '은화', have: gold, requiredPerUnit: def.price, iconSrc: SUPPLY_ART.jadeSeal, accentColor: '#F5D689' },
          ],
          gateOk: true,
          statChips: [def.summary],
          actionLabel: '마구간 입고',
          refId: def.type,
        });
      }
    }

    return list;
  }, [
    buildings,
    citadelMasterForgeInvestment,
    citadelTotalLevel,
    citadelWorkshopMaterials,
    classManuals,
    dailyWorkshopYields,
    droppedMilitaryBooks,
    formationId,
    formationWeaponGeuksal,
    formationWeaponLevels,
    giftWine,
    gold,
    horseItems,
    iron,
    masterBooks,
    masterForgeEval,
    masterTreasureMaterials,
    masterTreasures,
    normalizedOrbBag,
    onBuyHorseItem,
    onBuySupply,
    onCraftMasterTreasure,
    onProduceOrbs,
    onSynthesizeMilitaryBook,
    orbDropTable,
    ownedTemplateCounts,
    promotionSeals,
    refinementStones,
    stone,
    warlordFactionTokens,
    weaponCraftMaterials,
    wood,
  ]);

  const checkRecipeAffordable = (recipe: UnifiedCraftRecipe, qty: number): boolean => {
    if (!recipe.gateOk) return false;
    return recipe.requirements.every((req) => req.have >= req.requiredPerUnit * qty);
  };

  const getMaxAffordableQty = (recipe: UnifiedCraftRecipe): number => {
    if (!recipe.supportsQty || !recipe.gateOk || recipe.requirements.length === 0) return 1;
    let maxVal = recipe.maxQtyCap;
    for (const req of recipe.requirements) {
      if (req.requiredPerUnit <= 0) continue;
      maxVal = Math.min(maxVal, Math.floor(req.have / req.requiredPerUnit));
    }
    return Math.max(1, Math.min(recipe.maxQtyCap, maxVal));
  };

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRecipes
      .filter((r) => {
        if (topTab !== 'ALL' && r.topTab !== topTab) return false;
        if (subCategory !== 'ALL' && r.subCategory !== subCategory) return false;
        if (rarityFilter !== 'ALL' && r.rarity !== rarityFilter) return false;
        if (craftableOnly && !checkRecipeAffordable(r, 1)) return false;
        if (q) {
          const hay = `${r.name} ${r.subtitle} ${r.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const favA = favorites[a.id] ? 1 : 0;
        const favB = favorites[b.id] ? 1 : 0;
        if (favA !== favB) return favB - favA;
        return 0;
      });
  }, [allRecipes, craftableOnly, favorites, rarityFilter, searchQuery, subCategory, topTab]);

  const selectedRecipe = useMemo(
    () =>
      filteredRecipes.find((r) => r.id === selectedRecipeId) ??
      filteredRecipes[0] ??
      allRecipes[0] ??
      null,
    [allRecipes, filteredRecipes, selectedRecipeId]
  );

  useEffect(() => {
    if (selectedRecipe && selectedRecipe.id !== selectedRecipeId) {
      setSelectedRecipeId(selectedRecipe.id);
      setQtyInput(1);
    }
  }, [selectedRecipe, selectedRecipeId]);

  const effectiveQty = selectedRecipe?.supportsQty
    ? Math.max(1, Math.min(selectedRecipe.maxQtyCap, qtyInput))
    : 1;

  const canCraftSelected = selectedRecipe
    ? checkRecipeAffordable(selectedRecipe, effectiveQty)
    : false;

  const handleExecuteCraft = () => {
    if (!selectedRecipe || !canCraftSelected) return;
    const qty = effectiveQty;

    switch (selectedRecipe.kind) {
      case 'WORKSHOP_EQUIPMENT':
      case 'WORKSHOP_MATERIAL': {
        if (onCraftWorkshopRecipe) {
          setFeedback(onCraftWorkshopRecipe(selectedRecipe.refId, qty));
        }
        break;
      }
      case 'WEAPON_MAT': {
        if (onCraftWeaponMaterial) {
          setFeedback(onCraftWeaponMaterial(selectedRecipe.refId as WeaponCraftMaterialId, qty));
        }
        break;
      }
      case 'FORMATION_WEAPON': {
        if (onUpgradeFormationWeapon) {
          setFeedback(onUpgradeFormationWeapon(selectedRecipe.refId as FormationWeaponId));
        }
        break;
      }
      case 'MASTER_TREASURE': {
        if (onCraftMasterTreasure) {
          setFeedback(onCraftMasterTreasure(selectedRecipe.refId as MasterTreasureSlotId));
        }
        break;
      }
      case 'ORB_ALCHEMY': {
        if (onProduceOrbs) {
          const res = onProduceOrbs(qty);
          if (res.ok) {
            const counts: Partial<Record<OrbGrade, number>> = {};
            for (const g of res.rolledGrades) counts[g] = (counts[g] ?? 0) + 1;
            const summary = (Object.entries(counts) as [OrbGrade, number][])
              .map(([g, c]) => `${ORB_DEFS[g].name}×${c}`)
              .join(', ');
            setFeedback(`성혼보주 ${qty}개 연성 완료: ${summary}`);
          } else {
            setFeedback(res.reason ?? '성혼보주 연성 실패');
          }
        }
        break;
      }
      case 'BOOK_SCRIBE': {
        onExchangeMaterial('CRAFT_BOOK_LOW', qty);
        setFeedback(`하급 속성 병서 ${qty}권을 필사했습니다.`);
        break;
      }
      case 'BOOK_SYNTH': {
        if (onSynthesizeMilitaryBook) {
          onSynthesizeMilitaryBook(selectedRecipe.refId as 'LOW' | 'MID' | 'HIGH', qty);
          setFeedback(`${selectedRecipe.name} ×${qty} 합성 완료!`);
        }
        break;
      }
      case 'EXCHANGE': {
        onExchangeMaterial(
          selectedRecipe.refId as
            | 'CRAFT_STONE'
            | 'CRAFT_MANUAL'
            | 'SELL_BUNDLE'
            | 'CRAFT_BOOK_LOW'
            | 'CRAFT_SEALS'
            | 'CRAFT_MASTER_BOOKS'
            | 'CRAFT_WARLORD_TOKEN',
          qty
        );
        setFeedback(`[${selectedRecipe.name}] ×${qty} 완료!`);
        break;
      }
      case 'BUY_SUPPLY': {
        if (onBuySupply) {
          onBuySupply(selectedRecipe.refId as 'MANUAL' | 'WINE' | 'STONES', qty);
          setFeedback(`[${selectedRecipe.name}] ×${qty} 조달 완료!`);
        }
        break;
      }
      case 'BUY_HORSE_ITEM': {
        if (onBuyHorseItem) {
          onBuyHorseItem(selectedRecipe.refId as HorseItemType, qty);
          setFeedback(`[${selectedRecipe.name}] ×${qty} 마구간 입고 완료!`);
        }
        break;
      }
    }
  };

  const handleInspectSelected = () => {
    if (!selectedRecipe) return;
    if (selectedRecipe.template) {
      onInspectTemplate(selectedRecipe.template);
      return;
    }
    if (selectedRecipe.masterSlotId) {
      inspectMasterTreasure(undefined, selectedRecipe.masterSlotId);
      return;
    }
    if (selectedRecipe.formationWeaponId) {
      inspectFormationWeapon(selectedRecipe.formationWeaponId);
      return;
    }
    if (selectedRecipe.orbGradePreview) {
      inspectOrb(selectedRecipe.orbGradePreview);
      return;
    }
    inspectGeneric({
      title: selectedRecipe.name,
      badge: RARITY_LABEL_KO[selectedRecipe.rarity],
      imageUrl: selectedRecipe.imageUrl,
      accentColor: selectedRecipe.accentColor,
      summary: selectedRecipe.description,
      details: [
        selectedRecipe.ownedCountText,
        ...selectedRecipe.statChips,
        ...selectedRecipe.requirements.map((r) => `${r.name}: ${r.have}/${r.requiredPerUnit}`),
      ],
    });
  };

  return (
    <div
      data-testid="citadel-craft-workbench"
      className="rounded-xl border-2 border-[#6D5538] bg-[#141210] text-[#ECE4D5] shadow-[0_18px_42px_rgba(0,0,0,0.72)] overflow-hidden"
    >
      {/* Top Bar: Currencies & 제작 Title */}
      <div className="px-4 py-2.5 bg-gradient-to-r from-[#1A1612] via-[#221C16] to-[#1A1612] border-b border-[#4A3B28] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num tabular-nums">
          <span className="px-2 py-0.5 rounded bg-[#271F15] border border-[#735733] text-[#F5D689]">
            치소 총 Lv.{citadelTotalLevel}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#271F15] border border-[#735733] text-[#FFE4A0]">
            은화 {gold.toLocaleString()}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#18202B] border border-[#45638F] text-[#9BC4FF]">
            제련석 {refinementStones.toLocaleString()}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#19231C] border border-[#3E6E52] text-[#9EE8BF]">
            목 {wood} · 철 {iron} · 석 {stone}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#221928] border border-[#6E498A] text-[#DFB8FF]">
            신화재료 {CITADEL_WORKSHOP_MATERIALS.reduce((s, m) => s + (citadelWorkshopMaterials[m.id] ?? 0), 0)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Hammer className="w-4 h-4 text-[#D4A853]" />
          <span className="text-sm font-extrabold tracking-wide text-[#F7E8C8]">제작</span>
        </div>
      </div>

      {/* ① Top Horizontal Tab Strip (6 Tabs) + Search Bar (③) */}
      <div className="px-3 py-2 bg-[#181512] border-b border-[#3A3024] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist">
          {TOP_TABS.map((t) => {
            const active = topTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`craft-top-tab-${t.id}`}
                onClick={() => {
                  setTopTab(t.id);
                  setSubCategory('ALL');
                }}
                className={`px-3 py-1.5 rounded text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? 'bg-gradient-to-b from-[#493722] to-[#2B2014] border-[#D4A853] text-[#FFF1CF] shadow-[0_0_12px_rgba(212,168,83,0.22)]'
                    : 'bg-[#1D1916] border-[#352C22] text-[#9F9280] hover:text-[#EAE0CE] hover:border-[#624E36]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ③ Top-Right Search Input */}
        <div className="relative w-full sm:w-[240px]">
          <Search className="w-3.5 h-3.5 text-[#8D806E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="검색어를 입력해 주세요."
            className="w-full pl-8 pr-7 py-1.5 rounded bg-[#100E0C] border border-[#443829] focus:border-[#D4A853] focus:outline-none text-xs text-[#F3EAD8] placeholder-[#786D5E]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8D806E] hover:text-white cursor-pointer"
              aria-label="검색어 지우기"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className="px-4 py-2 bg-[#231B12] border-b border-[#A67F44]/60 flex items-center justify-between gap-2 text-xs font-semibold text-[#FFE8B3]">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] text-[#CBB896] hover:text-white cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {/* Main Workbench: Mythic Special Enhancement OR Standard 3-Zone Crafting */}
      {topTab === 'MYTHIC_ENHANCE' ? (
        <div
          data-testid="citadel-mythic-enhance-workbench"
          className="p-4 bg-[radial-gradient(ellipse_at_top,_#281414_0%,_#14100E_68%,_#100D0B_100%)] space-y-4 min-h-[500px]"
        >
          <div className="rounded-xl border border-[#B91C1C]/60 bg-[#251212]/90 p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="text-sm font-black text-[#FCA5A5] flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#F87171]" />
                <span>치소 신화 장비 극한 강화 (파괴 없음 · 다량 재료 · 저확률)</span>
              </div>
              <p className="text-[11px] text-[#E5C6C3]">
                적용 대상: <strong>원거리·지력 신화 무기</strong> 및 <strong>신화 갑옷·투구·장갑</strong> (근접 무기 및 반지·서적·전선·군기 제외) · 강화 실패 시 장비 파괴나 단계 하락이 없습니다.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono-num">
              {CITADEL_WORKSHOP_MATERIALS.map((m) => (
                <span key={m.id} className="px-2 py-0.5 rounded bg-[#140E0D] border border-[#5A3A3A] text-[#F5DFAD]">
                  {m.name} <strong>{citadelWorkshopMaterials[m.id] ?? 0}</strong>
                </span>
              ))}
            </div>
          </div>

          {eligibleMythicItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#6E443B] bg-[#181210] p-10 text-center space-y-2">
              <div className="text-sm font-bold text-[#F5D689]">강화 가능한 신화 장비가 없습니다.</div>
              <p className="text-xs text-[#BDA992]">
                [신화 보물] 탭에서 원거리·지력 신화 무기(선등사신노·곤륜태청선) 또는 신화 방어구(현무진갑·황제투구·기린건틀릿)를 제작한 뒤 이곳에서 극한 강화를 시도할 수 있습니다.
              </p>
              <button
                type="button"
                onClick={() => setTopTab('MYTHIC')}
                className="px-3.5 py-1.5 rounded border border-[#D4A853] bg-[#3B2A15] text-xs font-bold text-[#FFF1CF] cursor-pointer"
              >
                신화 보물 제작하러 가기 →
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-4">
              <div className="rounded-xl border border-[#4A322C] bg-[#14100E] p-2.5 space-y-1.5 max-h-[460px] overflow-y-auto">
                <div className="text-[11px] font-bold text-[#E6CE9E] px-1 pb-1 border-b border-[#33241F]">
                  강화 가능 신화 장비 ({eligibleMythicItems.length}점)
                </div>
                {eligibleMythicItems.map((inst) => {
                  const tpl = ITEM_TEMPLATES[inst.templateId];
                  if (!tpl) return null;
                  const mLv = inst.mythicEnhanceLevel ?? 0;
                  const isSel = selectedMythicItem?.instanceId === inst.instanceId;
                  return (
                    <button
                      key={inst.instanceId}
                      type="button"
                      data-testid={`mythic-enhance-item-${inst.instanceId}`}
                      onClick={() => setSelectedMythicInstanceId(inst.instanceId)}
                      className={`w-full p-2 rounded-lg border flex items-center gap-2.5 text-left cursor-pointer transition-all ${
                        isSel
                          ? 'bg-gradient-to-r from-[#3B1918] to-[#221412] border-[#F87171] shadow-[0_0_14px_rgba(248,113,113,0.22)]'
                          : 'bg-[#191412] border-[#382A24] hover:border-[#7B5248]'
                      }`}
                    >
                      <ItemArt
                        src={tpl.imageUrl}
                        name={tpl.name}
                        rarity={tpl.rarity}
                        slot={tpl.slot}
                        weaponType={tpl.weaponType}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold text-[#FCA5A5] truncate">
                          {tpl.name} {mLv > 0 ? `[극한 +${mLv}]` : ''}
                        </div>
                        <div className="text-[10px] font-mono-num text-[#BFA995] flex items-center justify-between">
                          <span>제련 +{inst.upgradeLevel ?? 0}</span>
                          <span>극한 +{mLv}/{MAX_MYTHIC_SPECIAL_ENHANCE}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedMythicItem &&
                (() => {
                  const tpl = ITEM_TEMPLATES[selectedMythicItem.templateId];
                  if (!tpl) return null;
                  const mLv = selectedMythicItem.mythicEnhanceLevel ?? 0;
                  const fails = selectedMythicItem.mythicEnhanceFails ?? 0;
                  const cfg = getMythicSpecialEnhanceConfig(tpl.id, mLv);
                  const curBonus = getMythicSpecialEnhanceBonuses(tpl.id, mLv);
                  const nextBonus = cfg ? getMythicSpecialEnhanceBonuses(tpl.id, mLv + 1) : null;
                  const canAfford = Boolean(
                    cfg &&
                      onMythicEnhanceItem &&
                      gold >= cfg.goldCost &&
                      refinementStones >= cfg.stonesCost &&
                      iron >= cfg.ironCost &&
                      (Object.entries(cfg.workshopMaterials) as [CitadelWorkshopMaterialId, number][]).every(
                        ([mid, qty]) => (citadelWorkshopMaterials[mid] ?? 0) >= qty
                      )
                  );
                  return (
                    <div className="rounded-xl border border-[#5A3933] bg-[#161110] p-4 flex flex-col justify-between gap-4">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#3A2823] pb-3">
                        <div className="flex items-center gap-3">
                          <ItemArt
                            src={tpl.imageUrl}
                            name={tpl.name}
                            rarity={tpl.rarity}
                            slot={tpl.slot}
                            weaponType={tpl.weaponType}
                            size="lg"
                          />
                          <div className="space-y-1">
                            <div className="text-base font-black text-[#FCA5A5]">
                              {tpl.name} · 극한 +{mLv}
                            </div>
                            <div className="text-[11px] text-[#D7C4B0]">
                              {tpl.slot === 'WEAPON'
                                ? `${tpl.equipmentCategory === 'RANGED' ? '원거리' : '지력'} 신화 무기 · 방관·치피·사격/책략 특화`
                                : '신화 방어구(갑옷·투구·장갑) · 마법방어·피해감소·스턴저항 특화'}
                            </div>
                            <div className="flex flex-wrap gap-1.5 text-[10.5px] font-mono-num">
                              <span className="px-2 py-0.5 rounded bg-[#14291E] border border-[#3B8258] text-[#86EFAC]">
                                파괴 없음 · 실패 시 단계 보존
                              </span>
                              <span className="px-2 py-0.5 rounded bg-[#271C19] border border-[#6E493E] text-[#F5CFA0]">
                                누적 실패 {fails}회
                              </span>
                            </div>
                          </div>
                        </div>
                        {cfg && (
                          <div className="px-3.5 py-2 rounded-lg border border-[#F59E0B]/60 bg-[#261A0E] text-center">
                            <div className="text-[10px] text-[#DFC592]">다음 단계 성공 확률</div>
                            <div className="text-xl font-black font-mono-num text-[#FCD34D]">
                              {cfg.successRatePct}%
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="rounded-lg border border-[#3D2D27] bg-[#120E0D] p-3 space-y-1.5">
                          <div className="font-bold text-[#F5D689]">현재 극한 +{mLv} 누적 보너스</div>
                          <div className="font-mono-num text-[11px] text-[#9CF2C1] space-y-0.5">
                            <div>통솔/무력/지력/민첩: +{curBonus.ldr}/+{curBonus.str}/+{curBonus.int}/+{curBonus.agi}</div>
                            <div>공격 +{curBonus.atk} · 책략 +{curBonus.mag} · 방어 +{curBonus.def} · 병력 +{curBonus.hp}</div>
                            <div>마법방어 +{curBonus.magDef} · 치명 +{curBonus.crit}% · 치피 +{curBonus.critDmgPct}%</div>
                            <div>방어관통 +{curBonus.defPiercePct}% · 피해감소 +{curBonus.dmgReductionPct}% · 스턴저항 +{curBonus.stunResistPct}%</div>
                          </div>
                        </div>
                        {nextBonus && cfg ? (
                          <div className="rounded-lg border border-[#7F1D1D] bg-[#1D1212] p-3 space-y-1.5">
                            <div className="font-bold text-[#FCA5A5]">성공 시 극한 +{mLv + 1} 강화 효과</div>
                            <div className="font-mono-num text-[11px] text-[#FDE68A] space-y-0.5">
                              <div>통솔/무력/지력/민첩: +{nextBonus.ldr}/+{nextBonus.str}/+{nextBonus.int}/+{nextBonus.agi}</div>
                              <div>공격 +{nextBonus.atk} · 책략 +{nextBonus.mag} · 방어 +{nextBonus.def} · 병력 +{nextBonus.hp}</div>
                              <div>마법방어 +{nextBonus.magDef} · 치명 +{nextBonus.crit}% · 치피 +{nextBonus.critDmgPct}%</div>
                              <div>방어관통 +{nextBonus.defPiercePct}% · 피해감소 +{nextBonus.dmgReductionPct}% · 스턴저항 +{nextBonus.stunResistPct}%</div>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-lg border border-[#D4A853] bg-[#241B10] p-3 flex items-center justify-center font-black text-[#F5D689]">
                            치소 신화 극한 강화 최고 단계(+{MAX_MYTHIC_SPECIAL_ENHANCE}) 도달!
                          </div>
                        )}
                      </div>

                      {cfg && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono-num">
                            <div className={`p-2 rounded border ${gold >= cfg.goldCost ? 'border-[#3E6E52] bg-[#121E16] text-[#9EE8BF]' : 'border-[#7F1D1D] bg-[#221212] text-[#FCA5A5]'}`}>
                              은화: {gold.toLocaleString()}/{cfg.goldCost.toLocaleString()}
                            </div>
                            <div className={`p-2 rounded border ${refinementStones >= cfg.stonesCost ? 'border-[#3E6E52] bg-[#121E16] text-[#9EE8BF]' : 'border-[#7F1D1D] bg-[#221212] text-[#FCA5A5]'}`}>
                              제련석: {refinementStones}/{cfg.stonesCost}
                            </div>
                            <div className={`p-2 rounded border ${iron >= cfg.ironCost ? 'border-[#3E6E52] bg-[#121E16] text-[#9EE8BF]' : 'border-[#7F1D1D] bg-[#221212] text-[#FCA5A5]'}`}>
                              철광: {iron}/{cfg.ironCost}
                            </div>
                            {(Object.entries(cfg.workshopMaterials) as [CitadelWorkshopMaterialId, number][]).map(([mid, qty]) => {
                              const mDef = CITADEL_WORKSHOP_MATERIALS.find((m) => m.id === mid);
                              const have = citadelWorkshopMaterials[mid] ?? 0;
                              return (
                                <div key={mid} className={`p-2 rounded border ${have >= qty ? 'border-[#3E6E52] bg-[#121E16] text-[#9EE8BF]' : 'border-[#7F1D1D] bg-[#221212] text-[#FCA5A5]'}`}>
                                  {mDef?.name ?? mid}: {have}/{qty}
                                </div>
                              );
                            })}
                          </div>
                          <button
                            type="button"
                            data-testid="citadel-mythic-enhance-execute-btn"
                            disabled={!canAfford}
                            onClick={() => {
                              if (!onMythicEnhanceItem) return;
                              const res = onMythicEnhanceItem(selectedMythicItem.instanceId);
                              setFeedback(res.message);
                            }}
                            className={`w-full py-2.5 px-4 rounded-lg border text-sm font-black transition-all ${
                              canAfford
                                ? 'bg-gradient-to-b from-[#B91C1C] to-[#7F1D1D] hover:brightness-110 border-[#FCA5A5] text-[#FFF1F2] shadow-lg cursor-pointer'
                                : 'bg-[#251E1C] border-[#443531] text-[#8A756E] cursor-not-allowed'
                            }`}
                          >
                            극한 +{mLv} → +{mLv + 1} 신화 강화 도전 (성공 {cfg.successRatePct}% · 파괴 없음)
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[170px_275px_1fr] min-h-[540px]">
        {/* Left Vertical Accordion Tree */}
        <aside className="bg-[#11100E] border-b lg:border-b-0 lg:border-r border-[#332A1F] p-2 space-y-1 overflow-y-auto max-h-[260px] lg:max-h-[600px]">
          <button
            type="button"
            onClick={() => setSubCategory('ALL')}
            className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-bold cursor-pointer transition-colors ${
              subCategory === 'ALL'
                ? 'bg-[#36291A] text-[#FFE8B6] border border-[#B08949]'
                : 'text-[#BDB09D] hover:bg-[#1C1814]'
            }`}
          >
            전체
          </button>

          {TREE_GROUPS.map((grp) => {
            const isOpen = expandedGroups[grp.id] ?? true;
            return (
              <div key={grp.id} className="space-y-0.5 pt-1">
                <button
                  type="button"
                  onClick={() => setExpandedGroups((p) => ({ ...p, [grp.id]: !isOpen }))}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-[#181512] hover:bg-[#211C17] text-xs font-extrabold text-[#DFCFAF] cursor-pointer"
                >
                  <span>{grp.label}</span>
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-[#9C8B74]" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-[#9C8B74]" />
                  )}
                </button>
                {isOpen && (
                  <div className="pl-2 space-y-0.5">
                    {grp.children.map((child) => {
                      const active = subCategory === child.id;
                      return (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => setSubCategory(child.id)}
                          className={`w-full flex items-center gap-1.5 px-2.5 py-1 rounded text-[11.5px] font-semibold cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#2C2216] text-[#FFE5A3] border border-[#D4A853]/70'
                              : 'text-[#9F9382] hover:text-[#EAE0CE] hover:bg-[#191612]'
                          }`}
                        >
                          <span className="text-[10px] opacity-80">{active ? '›' : '·'}</span>
                          <span className="truncate">{child.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </aside>

        {/* ② Middle-Left Recipe List + Bottom Filters */}
        <section className="bg-[#151310] border-b lg:border-b-0 lg:border-r border-[#332A1F] flex flex-col justify-between min-h-[280px] lg:max-h-[600px]">
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {filteredRecipes.length === 0 ? (
              <div className="py-12 px-3 text-center text-xs text-[#8E8170]">
                조건에 맞는 제작 품목이 없습니다.
              </div>
            ) : (
              filteredRecipes.map((recipe) => {
                const isSelected = selectedRecipe?.id === recipe.id;
                const isFav = Boolean(favorites[recipe.id]);
                const canSingle = checkRecipeAffordable(recipe, 1);
                return (
                  <div
                    key={recipe.id}
                    data-testid={`craft-row-${recipe.id}`}
                    className={`flex items-center gap-2 p-2 rounded border transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#332615] via-[#271E12] to-[#1D1710] border-[#E7B963] shadow-[0_0_14px_rgba(231,185,99,0.24)]'
                        : 'bg-[#191613] border-[#2E271E] hover:border-[#6A553A]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(recipe.id);
                      }}
                      title="즐겨찾기"
                      className={`shrink-0 p-0.5 cursor-pointer ${
                        isFav ? 'text-[#F5B041]' : 'text-[#554C40] hover:text-[#9C8B74]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-[#F5B041]' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRecipeId(recipe.id);
                        setQtyInput(1);
                      }}
                      className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer"
                    >
                      <div
                        className="w-10 h-10 rounded border bg-[#110F0C] flex items-center justify-center shrink-0 overflow-hidden"
                        style={{ borderColor: `${recipe.accentColor}88` }}
                      >
                        {recipe.template ? (
                          <ItemArt
                            src={recipe.template.imageUrl}
                            name={recipe.template.name}
                            rarity={recipe.template.rarity}
                            slot={recipe.template.slot}
                            weaponType={recipe.template.weaponType}
                            isFlag={recipe.template.slot === 'FLAG'}
                            size="sm"
                          />
                        ) : recipe.orbGradePreview ? (
                          <OrbArt grade={recipe.orbGradePreview} size="xs" />
                        ) : recipe.imageUrl ? (
                          <SmartImg src={recipe.imageUrl} alt={recipe.name} className="w-full h-full object-cover" />
                        ) : (
                          <span
                            className="text-sm font-black"
                            style={{ color: recipe.accentColor }}
                          >
                            {recipe.badgeIconText ?? '製'}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span
                            className="text-xs font-extrabold truncate"
                            style={{ color: RARITY_COLOR[recipe.rarity] }}
                          >
                            {recipe.name}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono-num mt-0.5">
                          <span className="text-[#9E9180] truncate">{recipe.ownedCountText}</span>
                          <span
                            className={`shrink-0 px-1 rounded ${
                              canSingle
                                ? 'bg-[#173021] text-[#84E8AF]'
                                : 'bg-[#2A1A18] text-[#B87D75]'
                            }`}
                          >
                            {canSingle ? '가능' : '부족'}
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* ② Bottom Filter Controls inside Middle List Pane */}
          <div className="p-2 border-t border-[#332A1F] bg-[#12100E] space-y-1.5">
            <label className="flex items-center gap-2 text-[11px] font-bold text-[#CFC3B0] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={craftableOnly}
                onChange={(e) => setCraftableOnly(e.target.checked)}
                className="accent-[#D4A853] cursor-pointer"
              />
              <span>제작 가능</span>
            </label>
            <select
              value={rarityFilter}
              onChange={(e) => setRarityFilter(e.target.value as RarityFilter)}
              aria-label="등급 필터"
              className="w-full px-2.5 py-1.5 rounded bg-[#1B1814] border border-[#453829] text-xs font-bold text-[#EDE3D2] cursor-pointer"
            >
              <option value="ALL">전체 등급</option>
              <option value="MYTHIC">신화</option>
              <option value="LEGENDARY">전설</option>
              <option value="EPIC">영웅</option>
              <option value="RARE">희귀</option>
              <option value="COMMON">일반</option>
            </select>
          </div>
        </section>

        {/* Right Workbench: Selected Item Stage + ⑤ Materials + ⑥ Stepper + ⑦ Craft CTA */}
        <section className="flex flex-col justify-between bg-[radial-gradient(ellipse_at_center,_#251F17_0%,_#15120E_68%,_#100E0C_100%)]">
          {selectedRecipe ? (
            <>
              {/* Top Title + ⑧ Detail Button */}
              <div className="px-4 py-2.5 border-b border-[#332A1F] flex flex-wrap items-center justify-between gap-2 bg-[#161310]/85">
                <div className="flex items-center gap-2 min-w-0">
                  <h3
                    className="text-sm sm:text-base font-extrabold truncate"
                    style={{ color: RARITY_COLOR[selectedRecipe.rarity] }}
                  >
                    {selectedRecipe.name}
                  </h3>
                  {/* ⑧ Detail Icon Button */}
                  <button
                    type="button"
                    data-testid="craft-selected-detail-btn"
                    onClick={handleInspectSelected}
                    title="상세 성능 및 정보 보기"
                    className="w-6 h-6 rounded border border-[#7A613E] bg-[#241D14] hover:border-[#E7B963] text-[#F5D689] flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 py-0.5 rounded bg-[#231C14] border border-[#54422C] text-[10.5px] font-mono-num text-[#E4CFA8]">
                    {selectedRecipe.ownedCountText}
                  </span>
                </div>
                <span className="text-[11px] text-[#B8A890] truncate">
                  {selectedRecipe.subtitle}
                </span>
              </div>

              {/* Center Stage & ⑤ Materials Split */}
              <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_270px]">
                {/* Center Mandala Stage */}
                <div className="p-4 flex flex-col items-center justify-between gap-3 relative overflow-hidden">
                  {/* Golden Mandala Halo */}
                  <div className="relative my-2 flex items-center justify-center w-52 h-52 sm:w-60 sm:h-60 shrink-0">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full opacity-80"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(212,168,83,0.34) 0%, rgba(168,122,48,0.16) 44%, rgba(20,17,13,0) 72%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-3 rounded-full border border-[#C69C53]/40"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-7 rounded-full border border-dashed border-[#E7BC66]/35"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full opacity-20"
                      style={{
                        background:
                          'conic-gradient(from 0deg, transparent 0deg, rgba(245,214,137,0.7) 12deg, transparent 24deg, transparent 60deg, rgba(245,214,137,0.7) 72deg, transparent 84deg, transparent 120deg, rgba(245,214,137,0.7) 132deg, transparent 144deg, transparent 180deg, rgba(245,214,137,0.7) 192deg, transparent 204deg, transparent 240deg, rgba(245,214,137,0.7) 252deg, transparent 264deg, transparent 300deg, rgba(245,214,137,0.7) 312deg, transparent 324deg)',
                      }}
                    />

                    <button
                      type="button"
                      onClick={handleInspectSelected}
                      className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 bg-[#1B150E]/95 shadow-[0_0_32px_rgba(212,168,83,0.38)] flex items-center justify-center overflow-hidden cursor-pointer transition-transform hover:scale-105"
                      style={{ borderColor: selectedRecipe.accentColor }}
                    >
                      {selectedRecipe.template ? (
                        <ItemArt
                          src={selectedRecipe.template.imageUrl}
                          name={selectedRecipe.template.name}
                          rarity={selectedRecipe.template.rarity}
                          slot={selectedRecipe.template.slot}
                          weaponType={selectedRecipe.template.weaponType}
                          isFlag={selectedRecipe.template.slot === 'FLAG'}
                          size="lg"
                        />
                      ) : selectedRecipe.orbGradePreview ? (
                        <OrbArt grade={selectedRecipe.orbGradePreview} size="lg" />
                      ) : selectedRecipe.imageUrl ? (
                        <SmartImg
                          src={selectedRecipe.imageUrl}
                          alt={selectedRecipe.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1">
                          <Swords className="w-9 h-9" style={{ color: selectedRecipe.accentColor }} />
                          <span className="text-xs font-black" style={{ color: selectedRecipe.accentColor }}>
                            {selectedRecipe.badgeIconText ?? '製'}
                          </span>
                        </div>
                      )}
                    </button>
                  </div>

                  {/* Description & Stat Chips */}
                  <div className="w-full max-w-xl space-y-2 text-center z-10">
                    <p className="text-xs text-[#D5C9B6] leading-relaxed">
                      {selectedRecipe.description}
                    </p>
                    {selectedRecipe.statChips.length > 0 && (
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        {selectedRecipe.statChips.map((chip) => (
                          <span
                            key={chip}
                            className="px-2 py-0.5 rounded bg-[#231C14] border border-[#4E3E2A] text-[10.5px] font-mono-num text-[#8EE6B4]"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Extra contextual actions for Formation Weapons */}
                    {selectedRecipe.kind === 'FORMATION_WEAPON' && (
                      <div className="rounded-lg bg-[#12161E]/90 border border-[#34445C] px-3 py-2 text-[11px] font-mono-num text-[#9CC5FF]">
                        전군 합산 보너스: 공격 +{activeFormationWeaponBonuses.atkPct}% · 책략 +{activeFormationWeaponBonuses.magPct}% · 방어 +{activeFormationWeaponBonuses.defPct}% · 병력 +{activeFormationWeaponBonuses.hpPct}% · 치명 +{activeFormationWeaponBonuses.critBonus}%
                      </div>
                    )}

                    {/* Extra contextual controls for Master Treasures (공방 투자 & 보유 보물 연마/승화/장착) */}
                    {selectedRecipe.kind === 'MASTER_TREASURE' && (
                      <div className="rounded-lg bg-[#1A140E]/95 border border-[#6E5332] p-2.5 space-y-2 text-left">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-[11px] font-bold text-[#F5D689] flex items-center gap-1.5">
                            <Crown className="w-3.5 h-3.5" />
                            <span>
                              명장 공방 Lv.{masterForgeEval.investmentLevel}/{MAX_CITADEL_MASTER_FORGE_INVESTMENT} · 품질 [{masterForgeEval.qualityLabel}] (×{masterForgeEval.statMultiplier.toFixed(2)})
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {masterForgeEval.investmentLevel < MAX_CITADEL_MASTER_FORGE_INVESTMENT &&
                              masterForgeEval.nextInvestCost &&
                              onInvestMasterForge && (
                                <button
                                  type="button"
                                  data-testid="citadel-master-forge-invest-btn"
                                  disabled={
                                    gold < masterForgeEval.nextInvestCost.gold ||
                                    wood < masterForgeEval.nextInvestCost.wood ||
                                    iron < masterForgeEval.nextInvestCost.iron ||
                                    stone < masterForgeEval.nextInvestCost.stone
                                  }
                                  onClick={() => setFeedback(onInvestMasterForge())}
                                  className="px-2.5 py-1 rounded border border-[#D4A853] bg-[#3E2C15] hover:brightness-110 disabled:opacity-45 text-[11px] font-bold text-[#FFF1CF] cursor-pointer"
                                  title={`은화 ${masterForgeEval.nextInvestCost.gold} · 목 ${masterForgeEval.nextInvestCost.wood} · 철 ${masterForgeEval.nextInvestCost.iron} · 석 ${masterForgeEval.nextInvestCost.stone}`}
                                >
                                  공방 투자 +1 ({masterForgeEval.nextInvestCost.gold}은)
                                </button>
                              )}
                            {onAutoEquipMasterTreasures && masterTreasures.length > 0 && (
                              <button
                                type="button"
                                data-testid="citadel-master-treasure-auto-equip-btn"
                                onClick={() => setFeedback(onAutoEquipMasterTreasures())}
                                className="px-2.5 py-1 rounded border border-[#54946B] bg-[#183121] hover:bg-[#224730] text-[11px] font-bold text-[#9CF2C1] cursor-pointer"
                              >
                                일괄 자동장착
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setShowMasterVault((v) => !v)}
                              className="px-2.5 py-1 rounded border border-[#5B4830] bg-[#241B12] hover:border-[#D4A853] text-[11px] font-bold text-[#EAD7B3] cursor-pointer"
                            >
                              보유 보물 ({masterTreasures.length}) {showMasterVault ? '접기' : '연마·장착'}
                            </button>
                          </div>
                        </div>

                        {showMasterVault && (
                          <div className="max-h-40 overflow-y-auto space-y-1.5 pt-1 border-t border-[#3E3020]">
                            {masterTreasures.length === 0 ? (
                              <div className="text-[11px] text-[#9E8B74] py-2 text-center">
                                아직 제작한 명장 보물이 없습니다.
                              </div>
                            ) : (
                              masterTreasures.map((item) => {
                                const isEq = equippedMasterTreasures[item.slotId] === item.instanceId;
                                const enhCost = getMasterTreasureEnhanceCost(item);
                                const sublimate = getMasterTreasureSublimateInfo(
                                  item,
                                  buildings,
                                  citadelMasterForgeInvestment
                                );
                                const effStats = getMasterTreasureEffectiveStats(item);
                                return (
                                  <div
                                    key={item.instanceId}
                                    className="rounded border border-[#4D3B26] bg-[#130F0B] p-2 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                                  >
                                    <div className="min-w-0">
                                      <div className="font-bold text-[#F5E6C8] truncate">
                                        [{item.qualityLabel}] {item.name}{' '}
                                        {item.enhancementLevel > 0 ? `+${item.enhancementLevel}` : ''}
                                        {isEq ? ' (장착중)' : ''}
                                      </div>
                                      <div className="text-[10px] font-mono-num text-[#8EE6B4]">
                                        공+{effStats.atk} 책+{effStats.mag} 방+{effStats.def} 마방+{effStats.magDef ?? 0} 병력+{effStats.hp} 치피+{effStats.critDmgPct ?? 0}%
                                      </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1">
                                      {onEquipMasterTreasure && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setFeedback(
                                              onEquipMasterTreasure(item.slotId, isEq ? undefined : item.instanceId)
                                            )
                                          }
                                          className="px-2 py-0.5 rounded bg-[#183121] border border-[#54946B] text-[#9CF2C1] font-bold cursor-pointer"
                                        >
                                          {isEq ? '해제' : '장착'}
                                        </button>
                                      )}
                                      {enhCost && onEnhanceMasterTreasure && (
                                        <button
                                          type="button"
                                          onClick={() => setFeedback(onEnhanceMasterTreasure(item.instanceId))}
                                          className="px-2 py-0.5 rounded bg-[#332413] border border-[#D4A853] text-[#F5D689] font-bold cursor-pointer"
                                        >
                                          연마 ({enhCost.gold}은)
                                        </button>
                                      )}
                                      {sublimate.canSublimate && onSublimateMasterTreasure && (
                                        <button
                                          type="button"
                                          onClick={() => setFeedback(onSublimateMasterTreasure(item.instanceId))}
                                          className="px-2 py-0.5 rounded bg-[#2B1C3D] border border-[#BA85E8] text-[#E6C7FF] font-bold cursor-pointer"
                                        >
                                          승화 ({sublimate.cost.gold}은)
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Extra contextual controls for 치소 선착장 (진해창룡 진해 남목 승급) */}
                    {(selectedRecipe.template?.id === 'shp_jinhae_changryong' || selectedRecipe.subCategory === 'SHIP') && (
                      <div
                        data-testid="citadel-shipyard-jinhae-panel"
                        className="rounded-lg bg-[#0F1B26]/95 border border-[#3B7FA8] p-2.5 space-y-2 text-left"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-[11px] font-bold text-[#7DD3FC]">
                            치소 선착장 · 「진해창룡」 진해 남목 승급
                          </div>
                          <span className="text-[10.5px] font-mono-num text-[#BAE6FD]">
                            보유 진해 남목: <strong>{jinhaeNamMokCount}</strong>개
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#C8DCEB] leading-snug">
                          대박 상점에서 교환한 『진해 남목』으로 승급 시 【열공】(강·하천 사거리 +2, 직접 명중 70% 확률 주변 1칸 40% 확산, 턴당 최대 2회)과 【병장+10】 효과가 영구 해금됩니다.
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-bold ${
                              jinhaeChangryongUpgraded ? 'text-[#86EFAC]' : 'text-[#FDE68A]'
                            }`}
                          >
                            {jinhaeChangryongUpgraded
                              ? '승급 완료 — 【열공 · 병장+10】 적용 중'
                              : (ownedTemplateCounts['shp_jinhae_changryong'] ?? 0) > 0
                                ? '진해창룡 보유 중 — 승급 가능'
                                : '먼저 진해창룡을 제작한 뒤 승급할 수 있습니다.'}
                          </span>
                          {onUpgradeJinhaeChangryong && (
                            <button
                              type="button"
                              data-testid="citadel-upgrade-jinhae-btn"
                              disabled={
                                jinhaeChangryongUpgraded ||
                                jinhaeNamMokCount < 1 ||
                                (ownedTemplateCounts['shp_jinhae_changryong'] ?? 0) < 1
                              }
                              onClick={() => setFeedback(onUpgradeJinhaeChangryong())}
                              className="px-3 py-1 rounded border border-[#38BDF8] bg-[#164E63] hover:brightness-110 disabled:opacity-45 text-[11px] font-bold text-[#E0F2FE] cursor-pointer"
                            >
                              {jinhaeChangryongUpgraded
                                ? '승급 완료'
                                : '진해 남목 ×1 소모 → 【열공 · 병장+10】 승급'}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ⑤ Right 제작 재료 Panel */}
                <aside className="bg-[#12100D]/90 border-t xl:border-t-0 xl:border-l border-[#332A1F] p-3 flex flex-col gap-2">
                  <div className="text-xs font-extrabold text-[#DFCFAF] pb-1.5 border-b border-[#332A1F] flex items-center justify-between">
                    <span>제작 재료</span>
                    {effectiveQty > 1 && (
                      <span className="text-[10.5px] font-mono-num text-[#F5D689]">×{effectiveQty}</span>
                    )}
                  </div>

                  {!selectedRecipe.gateOk && selectedRecipe.gateReason && (
                    <div className="p-2 rounded bg-[#3A1715] border border-[#B94A3E] text-[11px] font-bold text-[#FFD2CC]">
                      {selectedRecipe.gateReason}
                    </div>
                  )}

                  <div className="flex-1 space-y-1.5 overflow-y-auto max-h-[340px]">
                    {selectedRecipe.requirements.length === 0 ? (
                      <div className="text-xs text-[#8D806E] py-4 text-center">
                        추가 재료가 필요하지 않습니다.
                      </div>
                    ) : (
                      selectedRecipe.requirements.map((req) => {
                        const needTotal = req.requiredPerUnit * effectiveQty;
                        const enough = req.have >= needTotal;
                        return (
                          <div
                            key={req.key}
                            className="p-2 rounded bg-[#181511] border border-[#2F271D] flex items-center gap-2.5"
                          >
                            <div
                              className="w-9 h-9 rounded border bg-[#100E0C] flex items-center justify-center shrink-0 overflow-hidden"
                              style={{ borderColor: `${req.accentColor ?? '#D4A853'}66` }}
                            >
                              {req.iconSrc ? (
                                <SmartImg src={req.iconSrc} alt={req.name} className="w-full h-full object-cover" />
                              ) : (
                                <span
                                  className="text-xs font-black"
                                  style={{ color: req.accentColor ?? '#F5D689' }}
                                >
                                  {req.badgeText ?? req.name.slice(0, 1)}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#EDE4D3] truncate">{req.name}</div>
                              <div
                                className={`text-[11px] font-mono-num font-bold ${
                                  enough ? 'text-[#7CE4AF]' : 'text-[#F87171]'
                                }`}
                              >
                                {req.have.toLocaleString()}/{needTotal.toLocaleString()}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </aside>
              </div>

              {/* Bottom Control Bar: ⑥ Stepper (+10 / +100 / MAX / Reset / - qty +) + ⑦ Craft CTA */}
              <div className="px-3 py-2.5 bg-[#12100E] border-t border-[#3A3024] flex flex-wrap items-center justify-between gap-2.5">
                {/* ⑥ Quantity Stepper */}
                <div className="flex flex-wrap items-center gap-1 bg-[#1A1612] border border-[#3E3224] rounded px-1.5 py-1">
                  <button
                    type="button"
                    disabled={!selectedRecipe.supportsQty}
                    onClick={() =>
                      setQtyInput((q) => Math.min(selectedRecipe.maxQtyCap, q + 10))
                    }
                    className="px-2 py-1 rounded text-[11px] font-mono-num font-bold text-[#D9CCB7] hover:bg-[#2B2319] disabled:opacity-40 cursor-pointer"
                  >
                    +10
                  </button>
                  <button
                    type="button"
                    disabled={!selectedRecipe.supportsQty}
                    onClick={() =>
                      setQtyInput((q) => Math.min(selectedRecipe.maxQtyCap, q + 100))
                    }
                    className="px-2 py-1 rounded text-[11px] font-mono-num font-bold text-[#D9CCB7] hover:bg-[#2B2319] disabled:opacity-40 cursor-pointer"
                  >
                    +100
                  </button>
                  <button
                    type="button"
                    disabled={!selectedRecipe.supportsQty}
                    onClick={() => setQtyInput(getMaxAffordableQty(selectedRecipe))}
                    className="px-2 py-1 rounded text-[11px] font-mono-num font-bold text-[#F5D689] hover:bg-[#2B2319] disabled:opacity-40 cursor-pointer"
                  >
                    MAX
                  </button>
                  <span className="h-4 w-px bg-[#3A3024] mx-0.5" />
                  <button
                    type="button"
                    disabled={!selectedRecipe.supportsQty}
                    onClick={() => setQtyInput(1)}
                    title="수량 1로 초기화"
                    className="p-1 rounded text-[#C7B9A2] hover:bg-[#2B2319] disabled:opacity-40 cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={!selectedRecipe.supportsQty || effectiveQty <= 1}
                    onClick={() => setQtyInput((q) => Math.max(1, q - 1))}
                    className="p-1 rounded text-[#E8DBC4] hover:bg-[#2B2319] disabled:opacity-40 cursor-pointer"
                    aria-label="수량 감소"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="min-w-[36px] text-center font-mono-num text-xs font-extrabold text-[#F87171]">
                    {effectiveQty}
                  </span>
                  <button
                    type="button"
                    disabled={!selectedRecipe.supportsQty || effectiveQty >= selectedRecipe.maxQtyCap}
                    onClick={() =>
                      setQtyInput((q) => Math.min(selectedRecipe.maxQtyCap, q + 1))
                    }
                    className="p-1 rounded text-[#E8DBC4] hover:bg-[#2B2319] disabled:opacity-40 cursor-pointer"
                    aria-label="수량 증가"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* ⑦ Main 제작 CTA Button */}
                <button
                  type="button"
                  data-testid="citadel-craft-execute-btn"
                  disabled={!canCraftSelected}
                  onClick={handleExecuteCraft}
                  className={`flex-1 sm:flex-none min-w-[180px] px-6 py-2.5 rounded border text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all ${
                    canCraftSelected
                      ? 'bg-gradient-to-b from-[#9E2B20] to-[#681811] hover:brightness-110 border-[#E7BC66] text-[#FFF4D6] shadow-[0_4px_16px_rgba(185,28,28,0.45)] cursor-pointer'
                      : 'bg-[#26221E] border-[#3F372E] text-[#786E62] cursor-not-allowed'
                  }`}
                >
                  {selectedRecipe.actionLabel}
                  {effectiveQty > 1 ? ` (×${effectiveQty})` : ''}
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-[#9C8B74] p-8">
              좌측 목록에서 제작할 품목을 선택하세요.
            </div>
          )}
        </section>
      </div>
      )}
    </div>
  );
};
