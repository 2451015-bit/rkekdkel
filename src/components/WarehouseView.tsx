import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  BookOpen,
  Check,
  Coins,
  Compass,
  Crown,
  Dices,
  Flag,
  Medal,
  Package,
  Shield,
  Sparkles,
  Ticket,
  Trash2,
  UserCheck,
  Wine,
  X,
} from 'lucide-react';
import {
  BACKDROP_BARRACKS_ARMORY,
  ELEMENT_INFO,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MILITARY_BOOK_DROPS,
  SKILLS,
  SUPPLY_ART,
  TROOP_CLASSES,
  isMasterEligibleHero,
} from '../data/gameData';
import {
  CommandSealState,
  Faction,
  GameSaveState,
  HeroInstance,
  HeroPromotionTier,
  InventoryItem,
  ItemInscriptionId,
  ItemSlot,
  ItemTemplate,
  MilitaryBookGrade,
  Rarity,
  SkillBookGrade,
  SkillGradeTier,
  SpecialRegimentState,
  StrategicFlagState,
  WarArtState,
} from '../types/game';
import { isProtectedNonSalvageableItem } from '../utils/itemIntegrity';
import {
  ACQUISITION_PATH_LABELS,
  CATALOG_CATEGORY_LABELS,
  LOOT_GRADE_LABELS,
} from '../systems/items/itemCatalog';
import { getUnifiedBagEntries } from '../systems/items/itemInventorySystem';
import {
  INITIAL_MILITARY_FUND,
  INITIAL_MUNITIONS,
} from '../systems/domestic/lordFinanceSystem';
import { AcquisitionPath, CatalogItemCategory } from '../systems/items/itemTypes';
import {
  BOOK_EXP_PER_GAIN,
  GRADE_SLOT_ITEM_LABELS,
  ITEM_INSCRIPTION_DEFS,
  MAX_ITEM_UPGRADE_LEVEL,
  MAX_SKILL_LEVEL,
  SKILL_BOOK_GRADE_ORDER,
  SKILL_FRAGMENTS_PER_RANDOM_BOOK,
  SKILL_FRAGMENT_NAME,
  calculateHeroCoreAndDerived,
  canHeroUseExclusiveItem,
  getGongsunMasterRank,
  getHeroActiveTroopClass,
  getHeroBorderMeta,
  getItemInscriptionBonuses,
  getItemInscriptionCost,
  getItemSalvageYield,
  getItemStatsWithUpgrade,
  getItemUpgradeCost,
  getNextPromotionCost,
  getPromotionLabel,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillBookInitialLevel,
  getSkillDismantleYield,
  getSkillGradeBadgeLabel,
  normalizeGradeSlotItems,
  parseSkillBookKey,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { PromotionTierBadge } from './PromotionTierBadge';
import { SmartImg } from './SmartImg';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';
import { useDetailInspect } from '../context/DetailInspectContext';

interface WarehouseViewProps {
  inventory: InventoryItem[];
  roster: Record<string, HeroInstance>;
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  stones: number;
  classManuals: number;
  giftWine: number;
  recruitTickets: number;
  promotionSeals: number;
  masterBooks?: number;
  warlordFactionTokens?: number;
  trainingTokens?: number;
  heroMaterials: Record<string, number>;
  droppedMilitaryBooks: Record<MilitaryBookGrade, number>;
  storedSkillBooks: Record<string, number>;
  gradeSlotItems?: Partial<Record<SkillGradeTier, number>>;
  dismantledSkillFragments: number;
  initialSubTab?: 'EQUIPMENT' | 'SKILL_BOOKS';
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onConsumeMilitaryBook: (heroId: string, grade: MilitaryBookGrade) => string;
  onUseStoredSkillBook: (skillId: string, grade: SkillBookGrade, targetHeroId: string) => string;
  onDismantleSkillBook: (skillId: string, grade: SkillBookGrade, count?: number) => string;
  onDismantleAllNonLegendBooks: () => string;
  onConvertSkillFragments: () => {
    ok: boolean;
    message: string;
    skillId?: string;
    grade?: SkillBookGrade;
  };
  onPromoteHero?: (heroId: string, useSeals?: boolean) => void;
  onUpgradeItem?: (instanceId: string) => { ok: boolean; message: string };
  onEtchInscription?: (
    instanceId: string,
    inscription: ItemInscriptionId
  ) => { ok: boolean; message: string };
  onSalvageItem?: (instanceId: string) => { ok: boolean; message: string };
  onSalvageBulkRare?: () => { ok: boolean; count: number; message: string };
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
  fullSave?: GameSaveState;
  onUseBagItem?: (itemId: string, targetHeroId?: string) => string;
  compact?: boolean;
}

type LeftCategory = 'SUPPLIES' | 'GENERALS' | 'TREASURE' | 'LIFE_GOODS';
type GeneralFilter = 'ALL' | 'MASTER' | 'NORMAL';
type SupplyFilter = 'ALL' | 'RESOURCES' | 'EXP_BOOKS' | 'SKILL_BOOKS';
type TreasureFilter = 'ALL' | 'EQUIPMENT' | 'ACCESSORY' | 'MOUNT' | 'RELIC';

const FACTION_EMBLEM: Record<Faction, { short: string; bg: string; border: string; text: string }> = {
  WEI: { short: '위', bg: '#1D4476', border: '#6DB0FF', text: '#EAF4FF' },
  SHU: { short: '촉', bg: '#1E5B3B', border: '#5FD397', text: '#E9FFF2' },
  WU: { short: '오', bg: '#7D2420', border: '#F07C67', text: '#FFEDE9' },
  WARLORD: { short: '군', bg: '#5B451B', border: '#E5BC66', text: '#FFF5D6' },
};

const RARITY_ORDER: Record<Rarity, number> = {
  MYTHIC: 0,
  LEGENDARY: 1,
  EPIC: 2,
  RARE: 3,
  COMMON: 4,
};

const RARITY_COLORS: Record<Rarity, string> = {
  COMMON: '#9EA4B0',
  RARE: '#4F94D4',
  EPIC: '#B277E0',
  LEGENDARY: '#D4A853',
  MYTHIC: '#FF5E3A',
};

const RARITY_KO: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
};

const SLOT_KO: Record<ItemSlot, string> = {
  WEAPON: '무기',
  ARMOR: '방어구',
  BOOK: '서적',
  HELMET: '투구',
  GAUNTLET: '장갑',
  RING: '반지',
  FLAG: '깃발',
  SHIP: '함선',
  HORSE: '전마',
  TROOP: '군기',
};

export const WarehouseView: React.FC<WarehouseViewProps> = ({
  inventory,
  roster,
  gold,
  wood,
  iron,
  stone,
  stones,
  classManuals,
  giftWine,
  recruitTickets,
  promotionSeals,
  masterBooks = 0,
  warlordFactionTokens = 0,
  trainingTokens = 0,
  heroMaterials,
  droppedMilitaryBooks,
  storedSkillBooks,
  gradeSlotItems,
  dismantledSkillFragments,
  initialSubTab = 'EQUIPMENT',
  onEquipItem,
  onConsumeMilitaryBook,
  onUseStoredSkillBook,
  onDismantleSkillBook,
  onDismantleAllNonLegendBooks,
  onConvertSkillFragments,
  onPromoteHero,
  onUpgradeItem,
  onEtchInscription,
  onSalvageItem,
  onSalvageBulkRare,
  specialRegiments,
  strategicFlags,
  warArts,
  commandSeals,
  fullSave,
  onUseBagItem,
  compact = false,
}) => {
  const { inspectHero, inspectSkill, inspectGeneric } = useDetailInspect();
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [leftTab, setLeftTab] = useState<LeftCategory>(() =>
    initialSubTab === 'SKILL_BOOKS' ? 'SUPPLIES' : 'GENERALS'
  );
  const [generalFilter, setGeneralFilter] = useState<GeneralFilter>('ALL');
  const [supplyFilter, setSupplyFilter] = useState<SupplyFilter>(() =>
    initialSubTab === 'SKILL_BOOKS' ? 'SKILL_BOOKS' : 'ALL'
  );
  const [treasureFilter, setTreasureFilter] = useState<TreasureFilter>('ALL');
  const [bagCategoryFilter, setBagCategoryFilter] = useState<CatalogItemCategory | 'ALL'>('ALL');
  const [bagPathFilter, setBagPathFilter] = useState<AcquisitionPath | 'ALL'>('ALL');
  const [bagSearch, setBagSearch] = useState('');
  const [bagTargetHeroId, setBagTargetHeroId] = useState<string>(() => Object.keys(roster)[0] ?? '');
  const [bagFeedback, setBagFeedback] = useState<string | null>(null);

  const [inspectHeroId, setInspectHeroId] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const [bookTargetModal, setBookTargetModal] = useState<MilitaryBookGrade | null>(null);
  const [skillBookTargetModal, setSkillBookTargetModal] = useState<{
    skillId: string;
    grade: SkillBookGrade;
  } | null>(null);
  const [supplyFeedback, setSupplyFeedback] = useState<string | null>(null);
  const [treasureFeedback, setTreasureFeedback] = useState<string | null>(null);

  const [equipModalItem, setEquipModalItem] = useState<InventoryItem | null>(null);
  const [detailTemplate, setDetailTemplate] = useState<ItemTemplate | null>(null);
  const [skillModalState, setSkillModalState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);

  useEffect(() => {
    if (initialSubTab === 'SKILL_BOOKS') {
      setLeftTab('SUPPLIES');
      setSupplyFilter('SKILL_BOOKS');
    }
  }, [initialSubTab]);

  const unifiedBagEntries = useMemo(() => {
    if (!fullSave) return [];
    const list = getUnifiedBagEntries(fullSave, bagCategoryFilter);
    return list.filter((entry) => {
      if (bagPathFilter !== 'ALL' && entry.origin?.acquisitionPath !== bagPathFilter) return false;
      if (bagSearch.trim()) {
        const q = bagSearch.trim().toLowerCase();
        return (
          entry.def.name.toLowerCase().includes(q) ||
          (entry.origin?.sourceLabel ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [fullSave, bagCategoryFilter, bagPathFilter, bagSearch]);

  const masterHeroes = useMemo(
    () =>
      heroList
        .filter((h) => isMasterEligibleHero(h.id))
        .sort((a, b) => getGongsunMasterRank(b) - getGongsunMasterRank(a) || b.level - a.level),
    [heroList]
  );

  const normalHeroes = useMemo(
    () =>
      heroList
        .filter((h) => !isMasterEligibleHero(h.id))
        .sort((a, b) => {
          const ta = Math.min(5, a.promotionTier ?? 0);
          const tb = Math.min(5, b.promotionTier ?? 0);
          if (tb !== ta) return tb - ta;
          if (b.level !== a.level) return b.level - a.level;
          return (HERO_TEMPLATES[a.id]?.name ?? a.id).localeCompare(
            HERO_TEMPLATES[b.id]?.name ?? b.id
          );
        }),
    [heroList]
  );

  const unrecruitedShards = useMemo(
    () =>
      Object.entries(heroMaterials)
        .filter(([hid, cnt]) => cnt > 0 && !roster[hid] && Boolean(HERO_TEMPLATES[hid]))
        .sort((a, b) => b[1] - a[1]),
    [heroMaterials, roster]
  );

  const storedSkillBookEntries = useMemo(() => {
    const entries: {
      key: string;
      skillId: string;
      grade: SkillBookGrade;
      count: number;
    }[] = [];
    for (const [key, count] of Object.entries(storedSkillBooks ?? {})) {
      if (!count || count <= 0) continue;
      const parsed = parseSkillBookKey(key);
      if (!parsed) continue;
      entries.push({ key, skillId: parsed.skillId, grade: parsed.grade, count });
    }
    return entries.sort((a, b) => {
      const ga = SKILL_BOOK_GRADE_ORDER.indexOf(b.grade) - SKILL_BOOK_GRADE_ORDER.indexOf(a.grade);
      if (ga !== 0) return ga;
      return (SKILLS[a.skillId]?.name ?? '').localeCompare(SKILLS[b.skillId]?.name ?? '');
    });
  }, [storedSkillBooks]);

  const totalSkillBooks = useMemo(
    () => storedSkillBookEntries.reduce((sum, e) => sum + e.count, 0),
    [storedSkillBookEntries]
  );

  const nonLegendSkillBooksCount = useMemo(
    () =>
      storedSkillBookEntries
        .filter((e) => e.grade !== 'LEGEND')
        .reduce((sum, e) => sum + e.count, 0),
    [storedSkillBookEntries]
  );

  const normalizedSlotItems = useMemo(
    () => normalizeGradeSlotItems(gradeSlotItems),
    [gradeSlotItems]
  );

  const totalBooks =
    (droppedMilitaryBooks.LOW ?? 0) +
    (droppedMilitaryBooks.MID ?? 0) +
    (droppedMilitaryBooks.HIGH ?? 0) +
    (droppedMilitaryBooks.LEGEND ?? 0);

  const { ownerIdMap, ownerNameMap } = useMemo(() => {
    const idMap = new Map<string, string>();
    const nameMap = new Map<string, string>();
    for (const h of heroList) {
      for (const instId of Object.values(h.equippedItems)) {
        if (instId) {
          idMap.set(instId, h.id);
          nameMap.set(instId, HERO_TEMPLATES[h.id]?.name ?? h.id);
        }
      }
    }
    return { ownerIdMap: idMap, ownerNameMap: nameMap };
  }, [heroList]);

  const filteredTreasures = useMemo(() => {
    return [...inventory]
      .filter((item) => {
        const tpl = ITEM_TEMPLATES[item.templateId];
        if (!tpl) return false;
        if (treasureFilter === 'EQUIPMENT') {
          return (
            tpl.slot === 'WEAPON' ||
            tpl.slot === 'HELMET' ||
            tpl.slot === 'ARMOR' ||
            tpl.slot === 'GAUNTLET'
          );
        }
        if (treasureFilter === 'ACCESSORY') {
          return tpl.slot === 'RING' || tpl.slot === 'BOOK';
        }
        if (treasureFilter === 'MOUNT') {
          return tpl.slot === 'HORSE' || tpl.slot === 'SHIP';
        }
        if (treasureFilter === 'RELIC') {
          return tpl.slot === 'FLAG' || tpl.slot === 'TROOP';
        }
        return true;
      })
      .sort((a, b) => {
        const ta = ITEM_TEMPLATES[a.templateId];
        const tb = ITEM_TEMPLATES[b.templateId];
        const ra = RARITY_ORDER[ta.rarity] ?? 9;
        const rb = RARITY_ORDER[tb.rarity] ?? 9;
        if (ra !== rb) return ra - rb;
        return ta.name.localeCompare(tb.name);
      });
  }, [inventory, treasureFilter]);

  const inspectedHero = inspectHeroId ? roster[inspectHeroId] : null;
  const inspectedTemplate = inspectedHero ? HERO_TEMPLATES[inspectedHero.id] : null;
  const inspectedDerived = useMemo(() => {
    if (!inspectedHero) return null;
    return calculateHeroCoreAndDerived(inspectedHero, inventory, undefined, {
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
    });
  }, [inspectedHero, inventory, specialRegiments, strategicFlags, warArts, commandSeals]);

  const renderGeneralCard = (hero: HeroInstance) => {
    const tpl = HERO_TEMPLATES[hero.id];
    if (!tpl) return null;
    const tier: HeroPromotionTier = hero.promotionTier ?? 0;
    const gRank = getGongsunMasterRank(hero);
    const borderMeta = getHeroBorderMeta(hero.id, tier, gRank);
    const factionMeta = FACTION_EMBLEM[tpl.faction];
    const mats = heroMaterials[hero.id] ?? 0;
    const nextCost = getNextPromotionCost(tier, tpl.baseGrade);
    const canPromoteNow =
      !borderMeta.isMaster &&
      nextCost !== null &&
      gold >= nextCost.goldCost &&
      (mats >= nextCost.materialCost || promotionSeals >= nextCost.sealCost);

    return (
      <button
        key={hero.id}
        type="button"
        data-testid={`warehouse-hero-card-${hero.id}`}
        onClick={() => {
          setInspectHeroId(hero.id);
          setPromoFeedback(null);
        }}
        className="group relative flex flex-col rounded-lg overflow-hidden bg-[#14110E] text-left transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
        style={{
          border: `2px solid ${borderMeta.borderColor}`,
          boxShadow: `0 4px 14px ${borderMeta.glowColor}`,
        }}
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#1B1510]">
          {(() => {
            const portraitSrc = resolveHeroPortraitUrl(hero, {
              inventory,
              specialRegiments,
              fallbackUrl: tpl.portraitUrl,
            });
            return (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,168,83,0.16)_0%,rgba(18,13,9,0.55)_72%,#0E0A07_100%)]"
                />
                <SmartImg
                  src={portraitSrc}
                  alt={tpl.name}
                  style={getPortraitImgStyle(portraitSrc, 'tall')}
                  className="relative z-0 w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </>
            );
          })()}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,8,6,0.22) 0%, transparent 38%, rgba(12,9,7,0.85) 100%)',
            }}
          />

          {/* Top-left Faction Emblem (like Reference Images 2 & 3) */}
          <span
            className="absolute top-1.5 left-1.5 w-6 h-6 rounded-xs flex items-center justify-center text-xs font-black shadow-md border"
            style={{
              backgroundColor: factionMeta.bg,
              borderColor: factionMeta.border,
              color: factionMeta.text,
            }}
          >
            {factionMeta.short}
          </span>

          {/* Top-right Grade Badge */}
          <span
            className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[11px] font-mono-num font-black border border-white/20 shadow"
            style={{
              background: borderMeta.badgeBg,
              color: borderMeta.badgeText,
            }}
          >
            {borderMeta.label}
          </span>

          {/* Promotion Ready Dot */}
          {canPromoteNow && (
            <span
              className="absolute bottom-2 right-1.5 px-1.5 py-0.5 rounded bg-[#2E8B6E] border border-[#7EE8B8] text-[10.5px] font-bold text-white shadow"
            >
              승급 가능
            </span>
          )}

          {/* Bottom-left Lv & Shards */}
          <div className="absolute bottom-1.5 left-1.5 text-[11px] font-mono-num text-[#EADBC2] leading-tight">
            <div>Lv.{hero.level}</div>
            <div className="text-[#F5D689] font-bold">조각 {mats}개</div>
          </div>
        </div>

        {/* Nameplate Strip matching Reference Images 2 & 3 */}
        <div
          className="px-2 py-1.5 text-center border-t bg-[#1B1510]"
          style={{ borderColor: `${borderMeta.borderColor}66` }}
        >
          <div
            className="text-[13px] @sm:text-sm font-extrabold truncate"
            style={{ color: borderMeta.isMaster ? '#F7D27A' : '#F4ECE0' }}
          >
            {tpl.name}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div
      data-testid="warehouse-view"
      className="flex-1 min-h-0 h-full rounded-xl bg-[#19140F] border-2 border-[#6B5338] shadow-2xl overflow-hidden flex flex-col"
    >
      {/* Illustrated Top Window Title Bar */}
      <div
        className={`shrink-0 relative overflow-hidden flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#6B4E2D] bg-[#18100A] ${
          compact ? 'px-3 py-1.5' : 'px-5 py-2.5'
        }`}
      >
        <SmartImg
          src={BACKDROP_BARRACKS_ARMORY}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A120B]/95 via-[#281B10]/80 to-[#1A120B]/95" />
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md border border-[#C89B4F]/80 bg-gradient-to-b from-[#4B3219] to-[#23160A] flex items-center justify-center shadow">
            <span className="font-display text-xs font-black text-[#F5D689]">庫</span>
          </div>
          <h1 className={`${compact ? 'text-sm' : 'text-base @sm:text-lg'} font-extrabold text-[#FFF1D2] drop-shadow whitespace-nowrap`}>
            군수 창고
          </h1>
        </div>
        <div className="relative z-10 flex flex-wrap items-center gap-2 text-[11px] @sm:text-xs font-mono-num tabular-nums text-[#E8D7BC]">
          <span className="px-2 py-0.5 rounded bg-[#140E09]/85 border border-[#5D4428]">
            은화 <strong className="text-[#E5BC66]">{gold.toLocaleString()}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-[#140E09]/85 border border-[#5D4428]">
            등용패 <strong className="text-[#6EB5FF]">{recruitTickets}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-[#140E09]/85 border border-[#5D4428]">
            공훈 인장 <strong className="text-[#F5B041]">{promotionSeals}</strong>
          </span>
        </div>
      </div>

      {/* Two-Pane Body Matching Sketch Image 1: Left (보급품 / 장수 / 보물) + Right Filtered Content */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Vertical Sidebar */}
        <aside
          aria-label="창고 분류"
          className={`${
            compact ? 'w-20' : 'w-28 @sm:w-36'
          } shrink-0 border-r border-[#4D3B28] bg-[#14100C] flex flex-col py-3 gap-1.5 px-2 overflow-y-auto overscroll-contain`}
        >
          {(
            [
              { id: 'SUPPLIES', label: '보급품', icon: Package },
              { id: 'GENERALS', label: '장수', icon: UserCheck },
              { id: 'TREASURE', label: '보물', icon: Sparkles },
              { id: 'LIFE_GOODS', label: '전리품·특산', icon: Coins },
            ] as const
          ).map((nav) => {
            const Icon = nav.icon;
            const active = leftTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                data-testid={`warehouse-nav-${nav.id}`}
                onClick={() => setLeftTab(nav.id)}
                className={`flex items-center justify-center @sm:justify-start gap-2 px-2 @sm:px-3.5 py-3 rounded-lg border text-xs @sm:text-sm font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#5D411E] to-[#3B2913] border-[#E5BC66] text-[#FFF4D6] shadow-md'
                    : 'bg-[#1B1611] border-[#34281C] text-[#A8967D] hover:text-[#EFE4D1] hover:border-[#6A5236]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E5BC66]' : 'text-[#8C7A63]'}`} />
                <span>{nav.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Right Main Content */}
        <section className="flex-1 min-w-0 min-h-0 overflow-hidden flex flex-col bg-[#1A140F]">
          {/* Top Filter Bar matching Sketch Image 1 */}
          <div className="border-b border-[#4D3B28] bg-[#16110D] px-3 @sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            {leftTab === 'GENERALS' && (
              <>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'ALL', label: '전체' },
                      { id: 'MASTER', label: '명장' },
                      { id: 'NORMAL', label: '일반' },
                    ] as { id: GeneralFilter; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={`warehouse-general-filter-${tab.id}`}
                      onClick={() => setGeneralFilter(tab.id)}
                      className={`px-3.5 py-1.5 rounded-md text-xs @sm:text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        generalFilter === tab.id
                          ? 'bg-[#D4A853] border-[#F6D889] text-[#17110A]'
                          : 'bg-[#211A13] border-[#3F3123] text-[#BBA98E] hover:text-[#F6EBDA]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="text-[11px] font-mono-num text-[#B7A68E]">
                  명장 <strong className="text-[#E5BC66]">{masterHeroes.length}</strong> · 일반{' '}
                  <strong className="text-[#F4ECE0]">{normalHeroes.length}</strong>
                </div>
              </>
            )}

            {leftTab === 'SUPPLIES' && (
              <>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'ALL', label: '전체' },
                      { id: 'RESOURCES', label: '보급 재화' },
                      { id: 'EXP_BOOKS', label: `병서 (${totalBooks})` },
                      { id: 'SKILL_BOOKS', label: `스킬 비서 (${totalSkillBooks})` },
                    ] as { id: SupplyFilter; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSupplyFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        supplyFilter === tab.id
                          ? 'bg-[#D4A853] border-[#F6D889] text-[#17110A]'
                          : 'bg-[#211A13] border-[#3F3123] text-[#BBA98E] hover:text-[#F6EBDA]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="text-[11px] font-mono-num text-[#B7A68E]">
                  {SKILL_FRAGMENT_NAME} <strong className="text-[#BA85E8]">{dismantledSkillFragments}개</strong>
                </div>
              </>
            )}

            {leftTab === 'TREASURE' && (
              <>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'ALL', label: `전체 (${inventory.length})` },
                      { id: 'EQUIPMENT', label: '장비 (투구·무기·방어구)' },
                      { id: 'ACCESSORY', label: '악세사리 (반지·서적)' },
                      { id: 'MOUNT', label: '탈것 (전마·배)' },
                      { id: 'RELIC', label: '신기 (병종·깃발)' },
                    ] as { id: TreasureFilter; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTreasureFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        treasureFilter === tab.id
                          ? 'bg-[#D4A853] border-[#F6D889] text-[#17110A]'
                          : 'bg-[#211A13] border-[#3F3123] text-[#BBA98E] hover:text-[#F6EBDA]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono-num text-[#B7A68E]">
                    수련석 <strong className="text-[#6EB5FF]">{stones}</strong> · 철광{' '}
                    <strong className="text-[#D4A853]">{iron}</strong>
                  </span>
                  {onSalvageBulkRare && (
                    <button
                      type="button"
                      data-testid="warehouse-bulk-salvage-btn"
                      onClick={() => {
                        const res = onSalvageBulkRare();
                        setTreasureFeedback(res.message);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#8E4B46] bg-[#2D1816] hover:bg-[#3E201E] text-[11px] font-bold text-[#F5B0A8] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>일반·희귀(+0) 일괄 분해</span>
                    </button>
                  )}
                </div>
              </>
            )}
            {leftTab === 'LIFE_GOODS' && (
              <div className="flex flex-wrap items-center gap-2 w-full justify-between text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    value={bagCategoryFilter}
                    onChange={(e) => setBagCategoryFilter(e.target.value as CatalogItemCategory | 'ALL')}
                    className="bg-[#211A13] border border-[#433322] rounded px-2 py-1 text-xs text-[#F5EFE6]"
                  >
                    <option value="ALL">전체 분류</option>
                    {(['BATTLE_LOOT', 'RARE_RELIC', 'SPECIALTY', 'FOOD', 'LIQUOR', 'CLOTHING', 'FURNITURE', 'CRAFT_ART', 'MILITARY_SUPPLY', 'INGREDIENT', 'MATERIAL'] as CatalogItemCategory[]).map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {CATALOG_CATEGORY_LABELS[cat]}
                        </option>
                      )
                    )}
                  </select>
                  <select
                    value={bagPathFilter}
                    onChange={(e) => setBagPathFilter(e.target.value as AcquisitionPath | 'ALL')}
                    className="bg-[#211A13] border border-[#433322] rounded px-2 py-1 text-xs text-[#F5EFE6]"
                  >
                    <option value="ALL">전체 획득 경로</option>
                    {(['BATTLE_DROP', 'CHISO_EXCLUSIVE', 'CRAFTED', 'TRADE_PURCHASE', 'AUCTION_PURCHASE'] as AcquisitionPath[]).map(
                      (p) => (
                        <option key={p} value={p}>
                          {ACQUISITION_PATH_LABELS[p].label}
                        </option>
                      )
                    )}
                  </select>
                  <input
                    type="text"
                    value={bagSearch}
                    onChange={(e) => setBagSearch(e.target.value)}
                    placeholder="품목명 · 출처 검색..."
                    className="bg-[#211A13] border border-[#433322] rounded px-2.5 py-1 text-xs text-[#F5EFE6] w-36"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#9E8B74]">대상 장수:</span>
                  <select
                    value={bagTargetHeroId}
                    onChange={(e) => setBagTargetHeroId(e.target.value)}
                    className="bg-[#211A13] border border-[#433322] rounded px-2 py-1 text-xs text-[#F5EFE6]"
                  >
                    {heroList.map((h) => (
                      <option key={h.id} value={h.id}>
                        {HERO_TEMPLATES[h.id]?.name ?? h.id} (Lv.{h.level})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Right Pane Content Body */}
          <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${compact ? 'p-3 space-y-4' : 'p-4 @sm:p-5 space-y-5'}`}>
            {/* === TAB 1: 장수 (Images 1, 2, 3) === */}
            {leftTab === 'GENERALS' && (
              <>
                {(generalFilter === 'ALL' || generalFilter === 'MASTER') && (
                  <div data-testid="warehouse-section-master" className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#4A3826]">
                      <div className="flex items-center gap-2">
                        <Crown className="w-4 h-4 text-[#E5BC66]" />
                        <h2 className="text-sm font-extrabold text-[#F7D27A]">명장</h2>
                        <span className="text-[11px] font-mono-num text-[#BFA882]">
                          금색 테두리 · {masterHeroes.length}명
                        </span>
                      </div>
                      <span className="text-[11px] text-[#9D8B72]">명장각 전용 승급 가능</span>
                    </div>

                    {masterHeroes.length === 0 ? (
                      <div className="py-7 px-4 rounded-lg border border-dashed border-[#5E4931] bg-[#14100C]/80 text-center text-xs text-[#9D8B72]">
                        보유 중인 명장이 없습니다. [명장 모집]에서 공손찬 등 명장을 영입하면 금색 테두리로 표시됩니다.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 @sm:grid-cols-4 @2xl:grid-cols-6 gap-2.5 @sm:gap-3">
                        {masterHeroes.map(renderGeneralCard)}
                      </div>
                    )}
                  </div>
                )}

                {(generalFilter === 'ALL' || generalFilter === 'NORMAL') && (
                  <div data-testid="warehouse-section-normal" className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#4A3826]">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-[#4F94D4]" />
                        <h2 className="text-sm font-extrabold text-[#F4ECE0]">일반</h2>
                        <span className="text-[11px] font-mono-num text-[#BFA882]">
                          {normalHeroes.length}명
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono-num">
                        <span style={{ color: '#FF6B4A' }}>■ S급</span>
                        <span style={{ color: '#A97BE6' }}>■ A급</span>
                        <span style={{ color: '#4F94D4' }}>■ B급</span>
                        <span style={{ color: '#4CA97E' }}>■ C급</span>
                        <span style={{ color: '#8E96A4' }}>■ D급</span>
                      </div>
                    </div>

                    {normalHeroes.length === 0 ? (
                      <div className="py-7 px-4 rounded-lg border border-dashed border-[#4D3B28] bg-[#14100C]/80 text-center text-xs text-[#9D8B72]">
                        보유 중인 일반 장수가 없습니다.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 @sm:grid-cols-4 @2xl:grid-cols-6 gap-2.5 @sm:gap-3">
                        {normalHeroes.map(renderGeneralCard)}
                      </div>
                    )}
                  </div>
                )}

                {unrecruitedShards.length > 0 && (
                  <div className="pt-3 border-t border-[#4A3826] space-y-2.5">
                    <div className="text-xs font-extrabold text-[#E8D2AA] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#D4A853]" />
                      미보유 장수 조각 ({unrecruitedShards.length}명)
                    </div>
                    <div className="grid grid-cols-2 @sm:grid-cols-4 @2xl:grid-cols-6 gap-2">
                      {unrecruitedShards.map(([hid, cnt]) => {
                        const tpl = HERO_TEMPLATES[hid];
                        if (!tpl) return null;
                        return (
                          <button
                            key={hid}
                            type="button"
                            onClick={() => inspectHero(hid)}
                            title={`${tpl.name} 무장 상세 정보 보기`}
                            className="p-2 rounded-lg bg-gradient-to-b from-[#1B140E] to-[#120D09] border border-[#5B452C] hover:border-[#D4A853] flex items-center gap-2 text-xs text-left shadow-sm cursor-pointer transition-colors"
                          >
                            <div className="relative opacity-80 grayscale-[25%] shrink-0">
                              <HeroPortrait
                                src={tpl.portraitUrl}
                                name={tpl.name}
                                element={tpl.element}
                                size="xs"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[11.5px] font-bold text-[#EFE4D0] truncate">{tpl.name}</div>
                              <div className="font-mono-num text-[11px] font-black text-[#E5BC66] tabular-nums">
                                조각 {cnt}개
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* === TAB 2: 보급품 === */}
            {leftTab === 'SUPPLIES' && (
              <>
                {supplyFeedback && (
                  <div
                    data-testid="warehouse-supply-feedback"
                    className="px-3.5 py-2 rounded-lg border border-[#E5BC66]/70 bg-[#271D13] text-xs font-semibold text-[#F6E4BA] flex items-center justify-between gap-2"
                  >
                    <span>{supplyFeedback}</span>
                    <button
                      type="button"
                      onClick={() => setSupplyFeedback(null)}
                      className="text-[#CBB89A] hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {(supplyFilter === 'ALL' || supplyFilter === 'RESOURCES') && (
                  <div className="space-y-2.5">
                    <h2 className="text-sm font-extrabold text-[#F5EAD6] pb-1.5 border-b border-[#4A3826] flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-[#E5BC66]" />
                      보급 자원 · 등용 · 승급 재료
                    </h2>
                    <div className="grid grid-cols-2 @sm:grid-cols-4 @2xl:grid-cols-5 gap-2.5 text-xs">
                      {[
                        { label: '은전 (은화)', hanja: '銀', val: gold.toLocaleString(), art: SUPPLY_ART.jadeSeal, color: '#E5BC66', ribbon: 'from-[#4A3416] to-[#261A0A]', summary: '장수 봉록·병력 유지·훈련·장비·치소 건설에 통용되는 기본 화폐입니다.', source: '전역 승리, 치소 세수, 상업, 일일 임무' },
                        { label: '군자금', hanja: '資', val: (fullSave?.militaryFund ?? INITIAL_MILITARY_FUND).toLocaleString(), art: SUPPLY_ART.jadeSeal, color: '#8AC4FF', ribbon: 'from-[#1B334E] to-[#101C2B]', summary: '병종·특수 병종 개발과 연무장 고급 훈련·군영 투자에 쓰이는 전략 군자금입니다.', source: '치소 군사 시설, 영토 조공, 전투 전리품' },
                        { label: '군량', hanja: '糧', val: (fullSave?.food ?? 0).toLocaleString(), art: SUPPLY_ART.supply, color: '#7AE0AC', ribbon: 'from-[#193A2B] to-[#0D1E17]', summary: '장수별 병력 유지비와 출정·원정 보급에 소비되는 핵심 군량입니다.', source: '치소 농업 시설, 영토 농지, 정무 집행' },
                        { label: '군수품', hanja: '需', val: (fullSave?.munitions ?? INITIAL_MUNITIONS).toLocaleString(), art: SUPPLY_ART.supply, color: '#F5B041', ribbon: 'from-[#4D2E14] to-[#26160A]', summary: '특수 병종 개발·유지, 장수 특화 훈련, 고급 군사 장비 제작에 소비됩니다.', source: '치소 대장간·광산, 자재 가공 제작, 전투 노획' },
                        { label: '등용패', hanja: '召', val: `${recruitTickets}장`, art: SUPPLY_ART.scroll, color: '#6EB5FF', ribbon: 'from-[#1B334E] to-[#101C2B]', summary: '영웅 모집(가챠)에서 신규 무장과 무혼 조각을 소환하는 등용 인장패입니다.', source: '임무 보상, 공훈 교환, 일일 출석 및 전역 보상' },
                        { label: '공훈 인장', hanja: '勳', val: `${promotionSeals}개`, art: SUPPLY_ART.jadeSeal, color: '#F5B041', ribbon: 'from-[#4D2E14] to-[#26160A]', summary: '장수의 등급 승급(C→B→A→S→SS→SSS) 시 무혼 조각을 대신해 사용할 수 있는 공훈 인장입니다.', source: '천하 쟁패, 일기토, 위명 공훈 교환소' },
                        { label: '명장비결', hanja: '秘', val: `${masterBooks.toLocaleString()}권`, art: SUPPLY_ART.book, color: '#F5D689', ribbon: 'from-[#523916] to-[#291C0B]', summary: '명장 자질 장수의 각성·전용 신기·명장 보물 제작 등에 쓰이는 비전 병법서입니다.', source: '명장 연무, 세계 보스, 공훈 교환소' },
                        { label: '동일 진영(군)', hanja: '軍', val: `${warlordFactionTokens}개`, art: SUPPLY_ART.flagBlade, color: '#FF7A59', ribbon: 'from-[#4A2018] to-[#25100C]', summary: '군웅(WARLORD) 세력 장수의 진영 돌파 및 전용 육성에 쓰이는 징표입니다.', source: '전역 정예 보스, 상점 및 업적 보상' },
                        { label: '연무 증표', hanja: '武', val: `${trainingTokens}개`, art: SUPPLY_ART.jadeSeal, color: '#5ED098', ribbon: 'from-[#1A3E2D] to-[#0E2219]', summary: '연무장의 RPG 특성 강화(회피·치명·마방·리덕션 등)와 전군 능력 해금에 사용합니다.', source: '연무장 전장 토벌 및 연무 임무' },
                        { label: '수련석', hanja: '石', val: `${stones}개`, art: SUPPLY_ART.supply, color: '#4F94D4', ribbon: 'from-[#1A2F47] to-[#0E1926]', summary: '장비 제련 강화와 오행 단련, S/SS 전술 스킬 승급 및 2세 훈육에 사용하는 핵심 재화입니다.', source: '전역 드롭, 상점 구매, 장비 분해' },
                        { label: '병종 교본', hanja: '兵', val: `${classManuals}권`, art: SUPPLY_ART.book, color: '#5ED098', ribbon: 'from-[#193A2B] to-[#0D1E17]', summary: '장수의 상위 병종(극병·중기병·노병·공성병 등) 전직과 특수 병종 해금에 필요합니다.', source: '군사 시장, 상점 보급, 병종 전당 임무' },
                        { label: '두강주', hanja: '酒', val: `${giftWine}병`, art: SUPPLY_ART.supply, color: '#BA85E8', ribbon: 'from-[#35204D] to-[#1B1028]', summary: '인연 교류 막사에서 장수에게 헌주해 친화도와 인연 결속을 크게 높이는 명주입니다.', source: '상점 보급, 치소 행사, 일일 업적' },
                        { label: '목재', hanja: '木', val: `${wood}`, art: SUPPLY_ART.supply, color: '#75D488', ribbon: 'from-[#1B3723] to-[#0E1E13]', summary: '치소 건물 증축 및 성혼보주·진형 병기 제작에 쓰이는 기본 목재입니다.', source: '치소 벌목장, 천하 거점 징세, 정무 집행' },
                        { label: '철광', hanja: '鐵', val: `${iron}`, art: SUPPLY_ART.supply, color: '#B8C2D1', ribbon: 'from-[#2A313D] to-[#161A21]', summary: '장비 단조, 공방 신화 보물 제작 및 성혼보주 연성에 쓰이는 철광 자원입니다.', source: '치소 대장간, 공훈 철강 팩, 전역 노획' },
                        { label: '석재', hanja: '巖', val: `${stone}`, art: SUPPLY_ART.supply, color: '#C6A278', ribbon: 'from-[#3B2E20] to-[#1E1710]', summary: '치소 성벽 증축 및 중추 시설 건축에 사용되는 화강 석재입니다.', source: '치소 채석장, 천하 영토 조공' },
                        { label: SKILL_FRAGMENT_NAME, hanja: '片', val: `${dismantledSkillFragments}개`, art: SUPPLY_ART.scroll, color: '#BA85E8', ribbon: 'from-[#35204D] to-[#1B1028]', summary: `전술 비서를 분해해 얻는 잔편입니다. ${SKILL_FRAGMENTS_PER_RANDOM_BOOK}개를 모으면 랜덤 전술 비서 1권으로 변환됩니다.`, source: '창고 전술 스킬 비서 분해' },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() =>
                            inspectGeneric({
                              title: item.label,
                              hanja: item.hanja,
                              subtitle: `현재 보유: ${item.val}`,
                              badge: '보급 자원',
                              accentColor: item.color,
                              imageUrl: item.art,
                              summary: item.summary,
                              sourceText: item.source,
                            })
                          }
                          title={`${item.label} 상세 정보 보기`}
                          className="rounded-lg border-2 bg-[#140F0B] hover:brightness-110 overflow-hidden shadow-md flex flex-col text-left cursor-pointer transition-all"
                          style={{ borderColor: `${item.color}66` }}
                        >
                          <div className={`w-full px-2.5 py-1 bg-gradient-to-r ${item.ribbon} border-b border-black/40 flex items-center justify-between gap-1`}>
                            <span className="text-[10.5px] font-extrabold text-[#F5ECD9] truncate">{item.label}</span>
                            <span
                              className="font-display text-[10px] font-black px-1 rounded bg-black/45 border border-white/15 shrink-0"
                              style={{ color: item.color }}
                            >
                              {item.hanja}
                            </span>
                          </div>
                          <div className="p-2 flex items-center gap-2">
                            <div
                              className="w-9 h-9 rounded-md border bg-[#0D0906] overflow-hidden shrink-0"
                              style={{ borderColor: `${item.color}88` }}
                            >
                              <SmartImg src={item.art} alt={item.label} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-mono-num text-sm font-black tabular-nums truncate" style={{ color: item.color }}>
                                {item.val}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                    {fullSave?.financeLedger && fullSave.financeLedger.length > 0 && (
                      <div className="rounded-lg border border-[#4E3A26] bg-[#140F0A] p-2.5 space-y-1.5 text-[11px]">
                        <div className="font-bold text-[#9CF2C1]">최근 군주 재정 정산 · 소비 내역</div>
                        <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                          {fullSave.financeLedger.slice(0, 6).map((entry) => (
                            <div
                              key={entry.id}
                              className="flex flex-wrap items-center justify-between gap-1 px-2 py-1 rounded bg-[#100C08] border border-[#2F2418]"
                            >
                              <span className="text-[#DFCAA2]">
                                <span className="text-[#9D8B72] mr-1.5 font-mono-num">D{entry.day}</span>
                                {entry.label}
                              </span>
                              <span className="font-mono-num flex flex-wrap gap-2 text-[10px]">
                                {entry.goldDelta ? (
                                  <span className={entry.goldDelta >= 0 ? 'text-[#FFE08A]' : 'text-[#FCA5A5]'}>
                                    은 {entry.goldDelta >= 0 ? `+${entry.goldDelta}` : entry.goldDelta}
                                  </span>
                                ) : null}
                                {entry.militaryFundDelta ? (
                                  <span className={entry.militaryFundDelta >= 0 ? 'text-[#8AC4FF]' : 'text-[#FCA5A5]'}>
                                    자금 {entry.militaryFundDelta >= 0 ? `+${entry.militaryFundDelta}` : entry.militaryFundDelta}
                                  </span>
                                ) : null}
                                {entry.foodDelta ? (
                                  <span className={entry.foodDelta >= 0 ? 'text-[#7AE0AC]' : 'text-[#FCA5A5]'}>
                                    식 {entry.foodDelta >= 0 ? `+${entry.foodDelta}` : entry.foodDelta}
                                  </span>
                                ) : null}
                                {entry.munitionsDelta ? (
                                  <span className={entry.munitionsDelta >= 0 ? 'text-[#F5B041]' : 'text-[#FCA5A5]'}>
                                    군수 {entry.munitionsDelta >= 0 ? `+${entry.munitionsDelta}` : entry.munitionsDelta}
                                  </span>
                                ) : null}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {(supplyFilter === 'ALL' || supplyFilter === 'EXP_BOOKS') && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between pb-1.5 border-b border-[#4A3826]">
                      <h2 className="text-sm font-extrabold text-[#F5EAD6] flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-[#E5BC66]" />
                        경험치 병서 ({totalBooks}권)
                      </h2>
                      <span className="text-[11px] text-[#9D8B72]">병서 클릭 시 대상 장수 수련 · 그림 클릭 시 상세 보기</span>
                    </div>
                    <div className="grid grid-cols-2 @2xl:grid-cols-4 gap-2.5">
                      {(['LOW', 'MID', 'HIGH', 'LEGEND'] as MilitaryBookGrade[]).map((grade) => {
                        const def = MILITARY_BOOK_DROPS[grade];
                        const count = droppedMilitaryBooks[grade] ?? 0;
                        const bookRarity =
                          grade === 'LEGEND'
                            ? 'LEGENDARY'
                            : grade === 'HIGH'
                            ? 'EPIC'
                            : grade === 'MID'
                            ? 'RARE'
                            : 'COMMON';
                        const openBookInspect = () =>
                          inspectGeneric({
                            title: def.name,
                            subtitle: `능력치 수련 병서 · 보유 ${count}권`,
                            badge: `+${def.expGain.toLocaleString()} EXP`,
                            accentColor: def.color,
                            imageUrl: SUPPLY_ART.book,
                            summary: def.description,
                            details: [
                              `장수 1명에게 사용 시 병서 경험치 +${def.expGain.toLocaleString()} EXP를 부여합니다.`,
                              `병서 경험치가 ${BOOK_EXP_PER_GAIN.toLocaleString()} 누적될 때마다 영구 핵심 능력치가 상승합니다.`,
                            ],
                            sourceText: '전역 승리 드롭, 군웅 통합 랜덤 룰렛, 위명 공훈 교환소',
                          });
                        return (
                          <div
                            key={grade}
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              if (count > 0 && heroList.length > 0) {
                                setBookTargetModal(grade);
                              } else {
                                openBookInspect();
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                if (count > 0 && heroList.length > 0) setBookTargetModal(grade);
                                else openBookInspect();
                              }
                            }}
                            className={`rounded-lg border-2 text-left transition-all flex flex-col justify-between overflow-hidden cursor-pointer ${
                              count > 0
                                ? 'bg-[#17110C] hover:brightness-110 shadow-md'
                                : 'bg-[#120E0B] opacity-75 hover:opacity-95'
                            }`}
                            style={{ borderColor: count > 0 ? `${def.color}88` : '#2C231A' }}
                          >
                            <div
                              className="w-full px-2.5 py-1.5 border-b border-black/45 flex items-center justify-between gap-2"
                              style={{
                                background: `linear-gradient(135deg, ${def.color}2A 0%, #1C140E 100%)`,
                              }}
                            >
                              <span className="text-xs font-extrabold truncate" style={{ color: def.color }}>
                                {def.name}
                              </span>
                              <span className="text-xs font-mono-num font-black text-[#FFF1D0] tabular-nums shrink-0">
                                x{count}
                              </span>
                            </div>
                            <div className="p-2.5 flex items-start gap-2.5">
                              <ItemArt
                                src={SUPPLY_ART.book}
                                name={def.name}
                                rarity={bookRarity}
                                size="xs"
                                title={`${def.name} 상세 보기`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openBookInspect();
                                }}
                              />
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="text-xs font-mono-num font-extrabold text-[#65D16E] tabular-nums">
                                  +{def.expGain.toLocaleString()} EXP
                                </div>
                                <p className="text-[10.5px] text-[#B8A68B] line-clamp-2 leading-snug">{def.description}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(supplyFilter === 'ALL' || supplyFilter === 'SKILL_BOOKS') && (
                  <div data-testid="warehouse-skill-books" className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#4A3826]">
                      <h2 className="text-sm font-extrabold text-[#F5EAD6]">
                        전술 스킬 비서 ({totalSkillBooks}권)
                      </h2>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={dismantledSkillFragments < SKILL_FRAGMENTS_PER_RANDOM_BOOK}
                          onClick={() => setSupplyFeedback(onConvertSkillFragments().message)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                            dismantledSkillFragments >= SKILL_FRAGMENTS_PER_RANDOM_BOOK
                              ? 'bg-[#7A51B5] hover:brightness-110 text-white cursor-pointer'
                              : 'bg-[#221C16] text-[#665949] cursor-not-allowed'
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          잔편 {SKILL_FRAGMENTS_PER_RANDOM_BOOK}개 변환
                        </button>
                        <button
                          type="button"
                          disabled={nonLegendSkillBooksCount <= 0}
                          onClick={() => setSupplyFeedback(onDismantleAllNonLegendBooks())}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                            nonLegendSkillBooksCount > 0
                              ? 'bg-[#362020] hover:bg-[#4B2929] border border-[#E05A47]/50 text-[#F5B0A4] cursor-pointer'
                              : 'bg-[#221C16] text-[#665949] cursor-not-allowed'
                          }`}
                        >
                          <Trash2 className="w-3 h-3" />
                          전설 미만 일괄 분해 ({nonLegendSkillBooksCount})
                        </button>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#32526B] bg-[#0E1822]/90 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-bold text-[#78C2FF]">등급 슬롯 확장권 (상점 뽑기 획득)</span>
                        <span className="font-mono-num text-[#CFE9FF]">
                          {GRADE_SLOT_ITEM_LABELS.COMMON} <strong>{normalizedSlotItems.COMMON}</strong>개
                        </span>
                        <span className="font-mono-num text-[#D8B4FE]">
                          {GRADE_SLOT_ITEM_LABELS.ADVANCED} <strong>{normalizedSlotItems.ADVANCED}</strong>개
                        </span>
                        <span className="font-mono-num text-[#F5D689]">
                          {GRADE_SLOT_ITEM_LABELS.RARE} <strong>{normalizedSlotItems.RARE}</strong>개
                        </span>
                      </div>
                      <span className="text-[11px] text-[#9BB4C9]">
                        장수 육성 → 스킬 탭에서 등급 슬롯(최대 총 6칸) 확장에 사용
                      </span>
                    </div>

                    {storedSkillBookEntries.length === 0 ? (
                      <div className="py-8 rounded-lg border border-dashed border-[#4A3826] bg-[#14100C]/80 text-center text-xs text-[#9D8B72]">
                        보관 중인 전술 스킬 비서가 없습니다.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-3 gap-2.5">
                        {storedSkillBookEntries.map(({ key, skillId, grade, count }) => {
                          const sk = SKILLS[skillId];
                          if (!sk) return null;
                          const gradeColor = getSkillBookGradeColor(grade);
                          const isLegend = grade === 'LEGEND';
                          const dismantleYield = getSkillDismantleYield(grade);
                          return (
                            <div
                              key={key}
                              className="rounded-lg bg-[#16100C] border-2 flex flex-col justify-between overflow-hidden shadow-md"
                              style={{ borderColor: `${gradeColor}88` }}
                            >
                              <div
                                className="px-3 py-1.5 border-b border-black/45 flex items-center justify-between gap-2"
                                style={{
                                  background: `linear-gradient(135deg, ${gradeColor}2B 0%, #1C140E 100%)`,
                                }}
                              >
                                <span className="text-xs font-extrabold truncate" style={{ color: gradeColor }}>
                                  {getSkillBookGradeLabel(grade)} · {(ELEMENT_INFO[sk.element] ?? ELEMENT_INFO.FIRE).name}
                                </span>
                                <span className="text-xs font-mono-num font-black text-[#F5D689] tabular-nums shrink-0">
                                  x{count}
                                </span>
                              </div>
                              <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                                <div className="flex items-start gap-2.5">
                                  <ItemArt
                                    src={SUPPLY_ART.scroll}
                                    name={sk.name}
                                    rarity={isLegend ? 'LEGENDARY' : grade === 'S' ? 'EPIC' : 'RARE'}
                                    size="xs"
                                    title={`${sk.name} 스킬 상세 보기`}
                                    onClick={() => inspectSkill(skillId, getSkillBookInitialLevel(grade))}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => inspectSkill(skillId, getSkillBookInitialLevel(grade))}
                                    className="min-w-0 flex-1 text-left cursor-pointer hover:opacity-90"
                                  >
                                    <div className="text-sm font-extrabold text-[#FFF1D6] truncate hover:underline">{sk.name}</div>
                                    <p className="text-[11px] text-[#A89A84] mt-0.5 line-clamp-2">{sk.description}</p>
                                  </button>
                                </div>
                                <div className="pt-2 border-t border-[#2E251B] flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={heroList.length === 0}
                                    onClick={() => setSkillBookTargetModal({ skillId, grade })}
                                    className="flex-1 py-1.5 px-2 rounded bg-[#2E8B6E] hover:bg-[#38A381] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                                  >
                                    장수 전수
                                  </button>
                                  {!isLegend && (
                                    <button
                                      type="button"
                                      onClick={() => setSupplyFeedback(onDismantleSkillBook(skillId, grade, 1))}
                                      className="px-2.5 py-1.5 rounded bg-[#29201B] hover:bg-[#3D2525] text-[11px] font-bold text-[#E8C5C0] cursor-pointer whitespace-nowrap"
                                    >
                                      분해 (+{dismantleYield})
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* === TAB 3: 보물 === */}
            {leftTab === 'TREASURE' && (
              <div className="space-y-3">
                {treasureFeedback && (
                  <div className="px-3 py-2 rounded-lg border border-[#D4A853]/70 bg-[#251C12] text-xs font-semibold text-[#F6E4BA] flex items-center justify-between gap-2">
                    <span>{treasureFeedback}</span>
                    <button
                      type="button"
                      onClick={() => setTreasureFeedback(null)}
                      className="text-[#B7A68E] hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {filteredTreasures.length === 0 ? (
                  <div className="py-12 rounded-lg border border-dashed border-[#4D3B28] bg-[#14100C]/80 text-center text-xs text-[#9D8B72]">
                    보유 중인 보물·장비가 없습니다.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-3 gap-2.5 @sm:gap-3">
                    {filteredTreasures.map((item) => {
                      const tpl = ITEM_TEMPLATES[item.templateId];
                      if (!tpl) return null;
                      const upLv = item.upgradeLevel ?? 0;
                      const stats = getItemStatsWithUpgrade(item.templateId, upLv);
                      const ownerId = ownerIdMap.get(item.instanceId);
                      const ownerName = ownerNameMap.get(item.instanceId);
                      const upgradeCost = tpl.slot !== 'TROOP' ? getItemUpgradeCost(tpl.rarity, upLv) : null;
                      const canAffordUpgrade = Boolean(
                        upgradeCost &&
                          onUpgradeItem &&
                          gold >= upgradeCost.gold &&
                          stones >= upgradeCost.stones &&
                          iron >= upgradeCost.iron
                      );
                      const salvageYield = getItemSalvageYield(tpl.rarity, upLv);
                      const isProtectedItem = isProtectedNonSalvageableItem(tpl.id);
                      const canSalvage = Boolean(
                        onSalvageItem && !ownerId && !isProtectedItem
                      );
                      const rarityColor = RARITY_COLORS[tpl.rarity] ?? '#D4A853';
                      return (
                        <div
                          key={item.instanceId}
                          className="cv-auto-lg rounded-lg bg-[#16100C] border-2 flex flex-col justify-between overflow-hidden shadow-md"
                          style={{
                            borderColor: ownerId ? '#E5BC66' : `${rarityColor}88`,
                          }}
                        >
                          <div
                            className="px-3 py-1.5 border-b border-black/45 flex items-center justify-between gap-2"
                            style={{
                              background: `linear-gradient(135deg, ${rarityColor}2C 0%, #1C140E 100%)`,
                            }}
                          >
                            <span className="text-[11px] font-extrabold" style={{ color: rarityColor }}>
                              {RARITY_KO[tpl.rarity]} · {SLOT_KO[tpl.slot]}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {tpl.rouletteOnly && (
                                <span className="px-1.5 py-0.5 rounded bg-[#3A2714] border border-[#E6B85C]/50 text-[9.5px] font-bold text-[#F7D78C]">
                                  룰렛 한정
                                </span>
                              )}
                              {ownerName && (
                                <span className="text-[10.5px] font-bold text-[#F5D689]">
                                  {ownerName}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="p-3 flex flex-col justify-between gap-2.5 flex-1">
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => setDetailTemplate(tpl)}
                              className="shrink-0 cursor-pointer hover:scale-[1.04] transition-transform relative"
                            >
                              <ItemArt
                                src={tpl.imageUrl}
                                slot={tpl.slot}
                                weaponType={tpl.weaponType}
                                isFlag={tpl.slot === 'FLAG' || tpl.slot === 'TROOP'}
                                name={tpl.name}
                                rarity={tpl.rarity}
                                size="sm"
                              />
                              {upLv > 0 && (
                                <span className="absolute -top-1 -right-1 px-1 py-0.5 rounded bg-[#9E2B20] border border-[#F2C96B] text-[9.5px] font-mono-num font-black text-[#FFF3D4] leading-none shadow">
                                  +{upLv}
                                </span>
                              )}
                              {(item.mythicEnhanceLevel ?? 0) > 0 && (
                                <span className="absolute -bottom-1 -right-1 px-1 py-0.5 rounded bg-[#581C87] border border-[#F9A8D4] text-[9px] font-mono-num font-black text-[#FCE7F3] leading-none shadow">
                                  극{item.mythicEnhanceLevel}
                                </span>
                              )}
                            </button>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => setDetailTemplate(tpl)}
                                  className="text-sm font-extrabold truncate hover:underline cursor-pointer text-left"
                                  style={{ color: rarityColor }}
                                >
                                  {tpl.name}{upLv > 0 ? ` +${upLv}` : ''}
                                </button>
                              </div>
                              <div className="text-[11px] font-mono-num text-[#E8DFD1] mt-1 flex flex-wrap gap-2">
                                {Object.entries(stats).map(([k, v]) => (
                                  <span key={k}>
                                    {k.toUpperCase()} +{v}
                                  </span>
                                ))}
                              </div>
                              {item.inscription && (
                                <div className="mt-1 text-[10.5px] font-semibold text-[#7AE0AC]">
                                  명문 [{ITEM_INSCRIPTION_DEFS[item.inscription].label}] ·{' '}
                                  {ITEM_INSCRIPTION_DEFS[item.inscription].summary}
                                </div>
                              )}
                              {tpl.treasureSkills && tpl.treasureSkills.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                  {tpl.treasureSkills.map((sk) => (
                                    <button
                                      key={sk.id}
                                      type="button"
                                      onClick={() => setSkillModalState({ template: tpl, skillId: sk.id })}
                                      className="px-2 py-0.5 rounded text-[10px] font-bold text-[#F5FFF7] border border-[#4FA872] bg-[#1E5938] hover:brightness-110 cursor-pointer"
                                    >
                                      {sk.name}
                                    </button>
                                  ))}
                                </div>
                              )}
                              {ownerName && (
                                <div className="text-[11px] text-[#E5BC66] font-semibold mt-1">
                                  {ownerName} 장착 중
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[#2E251B] space-y-1.5">
                            {onEtchInscription && tpl.slot !== 'TROOP' && (() => {
                              const inscCost = getItemInscriptionCost(tpl.rarity);
                              const canAffordInsc = gold >= inscCost.gold && stones >= inscCost.stones;
                              return (
                                <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] pb-1 border-b border-[#251E16]">
                                  <span className="text-[#B8A58C] font-semibold">
                                    명문 각인 ({inscCost.gold}은·{inscCost.stones}석):
                                  </span>
                                  <div className="flex flex-wrap items-center gap-1">
                                    {(Object.keys(ITEM_INSCRIPTION_DEFS) as ItemInscriptionId[]).map(
                                      (ik) => {
                                        const idef = ITEM_INSCRIPTION_DEFS[ik];
                                        const active = item.inscription === ik;
                                        return (
                                          <button
                                            key={ik}
                                            type="button"
                                            data-testid={`etch-${item.instanceId}-${ik}`}
                                            disabled={!active && !canAffordInsc}
                                            title={`${idef.label}: ${idef.summary}`}
                                            onClick={() => {
                                              if (active) return;
                                              const res = onEtchInscription(item.instanceId, ik);
                                              setTreasureFeedback(res.message);
                                            }}
                                            className={`px-1.5 py-0.5 rounded border font-bold transition-colors ${
                                              active
                                                ? 'border-[#6AD19E] bg-[#143022] text-[#9CF2C1]'
                                                : canAffordInsc
                                                ? 'border-[#4B392A] bg-[#1B150F] text-[#D7C4A2] hover:border-[#D4A853] cursor-pointer'
                                                : 'border-[#2D241C] bg-[#14100C] text-[#66594A] cursor-not-allowed'
                                            }`}
                                          >
                                            {idef.label.replace(' 명문', '')}
                                          </button>
                                        );
                                      }
                                    )}
                                  </div>
                                </div>
                              );
                            })()}
                            <div className="flex items-center justify-between gap-1.5">
                              {upgradeCost && onUpgradeItem ? (
                                <button
                                  type="button"
                                  data-testid={`warehouse-forge-${item.instanceId}`}
                                  disabled={!canAffordUpgrade}
                                  onClick={() => {
                                    const res = onUpgradeItem(item.instanceId);
                                    setTreasureFeedback(res.message);
                                  }}
                                  title={`제련 +${upLv + 1}: 은화 ${upgradeCost.gold} · 수련석 ${upgradeCost.stones} · 철광 ${upgradeCost.iron}`}
                                  className={`flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded text-[10.5px] font-bold whitespace-nowrap ${
                                    canAffordUpgrade
                                      ? 'bg-[#1D352A] hover:bg-[#274738] border border-[#4CA97E]/80 text-[#9AF0C4] cursor-pointer'
                                      : 'bg-[#1D1813] border border-[#322920] text-[#736454] cursor-not-allowed'
                                  }`}
                                >
                                  <ArrowUpCircle className="w-3 h-3 shrink-0" />
                                  <span>
                                    제련 +{upLv + 1} ({upgradeCost.gold}은·{upgradeCost.stones}석·{upgradeCost.iron}철)
                                  </span>
                                </button>
                              ) : tpl.slot !== 'TROOP' && upLv >= MAX_ITEM_UPGRADE_LEVEL ? (
                                <span className="text-[10.5px] font-bold text-[#F5B041]">+10 극강 완료</span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setDetailTemplate(tpl)}
                                  className="px-2.5 py-1 rounded text-[10.5px] font-bold bg-[#241D15] hover:bg-[#31271C] border border-[#54422E] text-[#E6DFD2] cursor-pointer"
                                >
                                  보물 정보
                                </button>
                              )}
                              {onSalvageItem && !isProtectedItem && (
                                <button
                                  type="button"
                                  disabled={!canSalvage}
                                  onClick={() => {
                                    const res = onSalvageItem(item.instanceId);
                                    setTreasureFeedback(res.message);
                                  }}
                                  title={
                                    ownerId
                                      ? '장착 해제 후 분해 가능'
                                      : `분해 회수: 은화 +${salvageYield.gold} · 수련석 +${salvageYield.stones} · 철광 +${salvageYield.iron}`
                                  }
                                  className={`px-2 py-1 rounded text-[10.5px] font-bold whitespace-nowrap shrink-0 ${
                                    canSalvage
                                      ? 'bg-[#2C1716] hover:bg-[#3E201E] border border-[#8E4B46] text-[#F5ACA3] cursor-pointer'
                                      : 'bg-[#1A1511] border border-[#2C231B] text-[#66594A] cursor-not-allowed'
                                  }`}
                                >
                                  분해
                                </button>
                              )}
                              {isProtectedItem && tpl.slot !== 'TROOP' && tpl.rarity !== 'MYTHIC' && (
                                <span
                                  title="고유 성유물·연혼 가락지는 분해할 수 없습니다"
                                  className="px-1.5 py-1 rounded text-[9.5px] font-bold bg-[#221912] border border-[#5C462F] text-[#C8AE82] whitespace-nowrap shrink-0"
                                >
                                  고유 보호
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => setEquipModalItem(item)}
                                className="px-2.5 py-1 rounded text-[10.5px] font-extrabold bg-[#D4A853] hover:bg-[#E4BB6B] text-[#17110A] cursor-pointer whitespace-nowrap shrink-0"
                              >
                                {ownerName ? '변경/해제' : '장착'}
                              </button>
                            </div>
                          </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {leftTab === 'LIFE_GOODS' && (
              <div className="space-y-3">
                {bagFeedback && (
                  <div className="px-3 py-2 rounded-lg bg-[#16271F] border border-[#2E8B6E] text-xs text-[#8CE6BD]">
                    {bagFeedback}
                  </div>
                )}
                {unifiedBagEntries.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#9E8B74] rounded-xl bg-[#15100B] border border-[#322619]">
                    보유 중인 전리품 · 지역 특산품 · 치소 물품 · 생활 제작품이 없습니다. 전투 승리나 치소 [상점·생산·교역·경매] 탭에서 획득할 수 있습니다.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {unifiedBagEntries.map((entry) => {
                      const pathMeta = ACQUISITION_PATH_LABELS[entry.origin?.acquisitionPath ?? entry.def.primaryPath];
                      const gradeMeta = entry.def.lootGrade ? LOOT_GRADE_LABELS[entry.def.lootGrade] : null;
                      const canUse = Boolean(
                        onUseBagItem &&
                          entry.def.useEffect &&
                          entry.def.useEffect.kind !== 'PASSIVE_MATERIAL'
                      );
                      return (
                        <div
                          key={entry.itemId}
                          className="p-3 rounded-xl bg-[#17120D] border border-[#453523] flex flex-col justify-between gap-2"
                        >
                          <div className="flex items-start gap-2.5">
                            <SmartImg
                              src={entry.def.imageUrl}
                              alt={entry.def.name}
                              className="w-11 h-11 rounded-lg object-cover border border-[#5B452A] shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className="font-bold text-sm truncate"
                                  style={{ color: RARITY_COLORS[entry.def.rarity] ?? '#F5EFE6' }}
                                >
                                  {entry.def.name}
                                </span>
                                <span className="text-xs font-mono-num font-bold text-[#F5D689]">
                                  ×{entry.quantity}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] mt-0.5">
                                <span style={{ color: pathMeta.color }}>{pathMeta.label}</span>
                                <span className="text-[#9E8B74]">· {CATALOG_CATEGORY_LABELS[entry.def.category]}</span>
                                {gradeMeta && (
                                  <span style={{ color: gradeMeta.color }}>· [{gradeMeta.label}]</span>
                                )}
                              </div>
                              <div className="text-[10.5px] text-[#A8967D] mt-1">
                                출처: {entry.origin?.sourceLabel ?? entry.def.sourceLabel}
                                {entry.origin?.acquiredDay ? ` (${entry.origin.acquiredDay}일차)` : ''}
                                {entry.origin?.defeatedEnemyName ? ` · 적장 ${entry.origin.defeatedEnemyName}` : ''}
                                {entry.origin?.crafterName ? ` · 장인 ${entry.origin.crafterName}` : ''}
                              </div>
                              <p className="text-[11px] text-[#D7C7B2] mt-1">
                                {entry.def.useEffect?.summary ?? entry.def.description}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#2E2317] text-[11px]">
                            <span className="text-[#9E8B74] font-mono-num">
                              기준시세 {entry.def.basePrice.toLocaleString()}냥 ·{' '}
                              {entry.def.auctionable ? '경매 가능' : '경매 불가'}
                            </span>
                            {canUse && (
                              <button
                                type="button"
                                onClick={() => setBagFeedback(onUseBagItem!(entry.itemId, bagTargetHeroId))}
                                className="px-2.5 py-1 rounded bg-[#D4A853] hover:brightness-110 text-[#17110A] font-bold cursor-pointer"
                              >
                                {entry.def.useEffect?.kind === 'EQUIP_CLOTHING'
                                  ? '의복 착용'
                                  : entry.def.useEffect?.kind === 'EQUIP_FURNISHING'
                                  ? '거처 배치'
                                  : '사용'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* === General Inspector & Promotion Modal === */}
      {inspectedHero && inspectedTemplate && inspectedDerived && (
        <div
          className="fixed inset-0 z-[110] bg-black/84 flex items-center justify-center p-2 @sm:p-4"
          onClick={() => setInspectHeroId(null)}
        >
          <div
            data-testid="warehouse-general-modal"
            className="w-full max-w-lg max-h-[94%] flex flex-col rounded-xl bg-[#1A140F] border-2 border-[#8B6B43] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#4D3B28] bg-[#251B12] shrink-0">
              <h3 className="text-sm font-extrabold text-[#F6EBDA]">장수 상태 · 등급 · 조각 확인</h3>
              <button
                type="button"
                onClick={() => setInspectHeroId(null)}
                className="p-1 rounded text-[#BFA882] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 p-3.5 @sm:p-4 space-y-3 overflow-y-auto">
              {(() => {
                const tier: HeroPromotionTier = inspectedHero.promotionTier ?? 0;
                const gRank = getGongsunMasterRank(inspectedHero);
                const borderMeta = getHeroBorderMeta(inspectedHero.id, tier, gRank);
                const mats = heroMaterials[inspectedHero.id] ?? 0;
                const nextCost = borderMeta.isMaster ? null : getNextPromotionCost(tier, inspectedTemplate.baseGrade);
                const cls = TROOP_CLASSES[getHeroActiveTroopClass(inspectedHero, inventory)];
                const elem = ELEMENT_INFO[inspectedTemplate.element] ?? ELEMENT_INFO.FIRE;
                const canMat =
                  nextCost !== null && mats >= nextCost.materialCost && gold >= nextCost.goldCost;
                const canSeal =
                  nextCost !== null &&
                  promotionSeals >= nextCost.sealCost &&
                  gold >= nextCost.goldCost;

                return (
                  <>
                    <div className="flex items-start gap-3.5">
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(inspectedHero, {
                          inventory,
                          specialRegiments,
                          fallbackUrl: inspectedTemplate.portraitUrl,
                        })}
                        name={inspectedTemplate.name}
                        element={inspectedTemplate.element}
                        promotionTier={tier}
                        gongsunMasterRank={gRank}
                        isMaster={borderMeta.isMaster}
                        size="lg"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-lg font-black text-[#FAF0DC]">{inspectedTemplate.name}</span>
                          <span
                            className="px-2 py-0.5 rounded text-xs font-mono-num font-black border border-white/15"
                            style={{
                              background: borderMeta.badgeBg,
                              color: borderMeta.badgeText,
                            }}
                          >
                            {borderMeta.label}
                          </span>
                        </div>
                        <div className="text-xs text-[#C6B398]">
                          Lv.{inspectedHero.level} · {cls.name} ·{' '}
                          <span style={{ color: elem.color }}>
                            {elem.name}({elem.hanja})
                          </span>
                        </div>
                        <div className="text-xs font-mono-num text-[#E5BC66] pt-1">
                          보유 장수 조각: <strong>{mats}개</strong> · 공훈 인장{' '}
                          <strong>{promotionSeals}개</strong>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      {[
                        { label: '무력', val: inspectedDerived.core.str },
                        { label: '지력', val: inspectedDerived.core.int },
                        { label: '통솔', val: inspectedDerived.core.ldr },
                        { label: '민첩', val: inspectedDerived.core.agi },
                      ].map((s) => (
                        <div
                          key={s.label}
                          className="p-2 rounded-lg bg-[#14100C] border border-[#3C2E1F]"
                        >
                          <div className="text-[10.5px] text-[#A8967E]">{s.label}</div>
                          <div className="text-sm font-mono-num font-black text-[#F6EBDA]">{s.val}</div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-mono-num">
                      <div className="p-2 rounded bg-[#14100C] border border-[#34281C]">
                        <div className="text-[#9E927F]">병력</div>
                        <div className="font-bold text-[#65D16E]">{inspectedDerived.derived.maxHp}</div>
                      </div>
                      <div className="p-2 rounded bg-[#14100C] border border-[#34281C]">
                        <div className="text-[#9E927F]">공격</div>
                        <div className="font-bold text-[#F5B041]">{inspectedDerived.derived.atk}</div>
                      </div>
                      <div className="p-2 rounded bg-[#14100C] border border-[#34281C]">
                        <div className="text-[#9E927F]">방어</div>
                        <div className="font-bold text-[#6EB5FF]">{inspectedDerived.derived.def}</div>
                      </div>
                      <div className="p-2 rounded bg-[#14100C] border border-[#34281C]">
                        <div className="text-[#9E927F]">치명</div>
                        <div className="font-bold text-[#FF7D5F]">{inspectedDerived.derived.critRate}%</div>
                      </div>
                    </div>

                    {borderMeta.isMaster ? (
                      <div className="p-3 rounded-lg bg-[#271C0F] border border-[#E5BC66]/70 text-xs text-[#F7DFAA] space-y-1">
                        <div className="font-extrabold text-[#E5BC66]">명장 전용 등급 (금색 테두리)</div>
                        <div>
                          명장은 일반 D~S 승급이 아닌 [명장 모집 → 명장각]에서 조각 및 동일 진영(군) 인장으로 명장 성급을 승급합니다.
                        </div>
                      </div>
                    ) : (
                      <>
                        <PromotionTierBadge
                          tier={tier}
                          variant="ladder"
                          allowExTier={inspectedTemplate.baseGrade === 'EX' || inspectedTemplate.baseGrade === 'UR'}
                          allowUrTier={inspectedTemplate.baseGrade === 'UR'}
                          compact
                        />
                        {promoFeedback && (
                          <div className="px-3 py-1.5 rounded bg-[#231B12] border border-[#E5BC66]/60 text-xs text-[#F6E4BA]">
                            {promoFeedback}
                          </div>
                        )}
                        {onPromoteHero && (
                          <div className="pt-1 flex flex-wrap items-center gap-2">
                            {nextCost ? (
                              <>
                                <button
                                  type="button"
                                  disabled={!canMat}
                                  onClick={() => {
                                    onPromoteHero(inspectedHero.id, false);
                                    setPromoFeedback(
                                      `${inspectedTemplate.name} ${getPromotionLabel(nextCost.nextTier)} 승급 완료!`
                                    );
                                  }}
                                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                                    canMat
                                      ? 'bg-[#D4A853] hover:bg-[#E4BB6B] text-[#17110A] cursor-pointer'
                                      : 'bg-[#251E17] text-[#6A5A49] cursor-not-allowed'
                                  }`}
                                >
                                  <ArrowUpCircle className="w-3.5 h-3.5" />
                                  {getPromotionLabel(nextCost.nextTier)} 승급 (조각 {nextCost.materialCost} · {nextCost.goldCost}은)
                                </button>
                                <button
                                  type="button"
                                  disabled={!canSeal}
                                  onClick={() => {
                                    onPromoteHero(inspectedHero.id, true);
                                    setPromoFeedback(
                                      `${inspectedTemplate.name} ${getPromotionLabel(nextCost.nextTier)} 승급 완료!`
                                    );
                                  }}
                                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                                    canSeal
                                      ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                                      : 'bg-[#251E17] text-[#6A5A49] cursor-not-allowed'
                                  }`}
                                >
                                  <Medal className="w-3.5 h-3.5" />
                                  인장 승급 ({nextCost.sealCost}개 · {nextCost.goldCost}은)
                                </button>
                              </>
                            ) : (
                              <div
                                className="w-full text-center py-2 rounded-lg border text-xs font-extrabold"
                                style={{
                                  backgroundColor: tier >= 5 ? '#0B2B38' : '#2B1612',
                                  borderColor: tier >= 5 ? 'rgba(34,211,238,0.6)' : 'rgba(255,107,74,0.6)',
                                  color: tier >= 5 ? '#67E8F9' : '#FF8C73',
                                }}
                              >
                                {tier >= 5
                                  ? '천명(EX) 최고 등급 달성 완료'
                                  : '일반 장수 최고 등급 (S등급) 달성 완료'}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* === Military Book Target Hero Modal === */}
      {bookTargetModal && (
        <div
          className="fixed inset-0 z-[115] bg-black/84 flex items-center justify-center p-3"
          onClick={() => setBookTargetModal(null)}
        >
          <div
            className="w-full max-w-md max-h-[94%] flex flex-col rounded-xl bg-[#1A140F] border-2 border-[#8B6B43] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#4D3B28] bg-[#251B12] shrink-0">
              <h3 className="text-sm font-extrabold text-[#F6EBDA]">
                {MILITARY_BOOK_DROPS[bookTargetModal].name} 수련 대상 선택 (보유 {droppedMilitaryBooks[bookTargetModal] ?? 0}권)
              </h3>
              <button
                type="button"
                onClick={() => setBookTargetModal(null)}
                className="p-1 text-[#BFA882] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 p-3 overflow-y-auto space-y-2">
              {heroList.map((h) => {
                const tpl = HERO_TEMPLATES[h.id];
                const cnt = droppedMilitaryBooks[bookTargetModal] ?? 0;
                return (
                  <button
                    key={h.id}
                    type="button"
                    disabled={cnt <= 0}
                    onClick={() => {
                      const msg = onConsumeMilitaryBook(h.id, bookTargetModal);
                      setSupplyFeedback(msg);
                      if ((droppedMilitaryBooks[bookTargetModal] ?? 0) <= 1) {
                        setBookTargetModal(null);
                      }
                    }}
                    className="w-full p-2.5 rounded-lg bg-[#14100C] border border-[#3E3021] hover:border-[#E5BC66] flex items-center justify-between gap-2 cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(h, {
                          inventory,
                          specialRegiments,
                          fallbackUrl: tpl.portraitUrl,
                        })}
                        name={tpl.name}
                        element={tpl.element}
                        promotionTier={h.promotionTier ?? 0}
                        gongsunMasterRank={h.gongsunMasterRank}
                        isMaster={isMasterEligibleHero(h.id)}
                        size="xs"
                        title={`${tpl.name} 상세 보기`}
                        onClick={(e) => {
                          e.stopPropagation();
                          inspectHero(h.id);
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#F5EFE4] truncate">{tpl.name}</div>
                        <div className="text-[10.5px] font-mono-num text-[#65D16E]">
                          EXP {(h.bookExp ?? 0).toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-[#D4A853] text-[#17110A] text-[11px] font-bold shrink-0">
                      수련
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* === Skill Book Target Hero Modal === */}
      {skillBookTargetModal && (
        <div
          className="fixed inset-0 z-[115] bg-black/84 flex items-center justify-center p-3"
          onClick={() => setSkillBookTargetModal(null)}
        >
          <div
            className="w-full max-w-md max-h-[94%] flex flex-col rounded-xl bg-[#1A140F] border-2 border-[#8B6B43] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#4D3B28] bg-[#251B12] shrink-0">
              <h3 className="text-sm font-extrabold text-[#F6EBDA]">
                {SKILLS[skillBookTargetModal.skillId]?.name} 비서 전수 대상 선택
              </h3>
              <button
                type="button"
                onClick={() => setSkillBookTargetModal(null)}
                className="p-1 text-[#BFA882] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 p-3 overflow-y-auto space-y-2">
              {heroList.map((h) => {
                const tpl = HERO_TEMPLATES[h.id];
                const hasSkill = h.learnedSkillIds.includes(skillBookTargetModal.skillId);
                const curLv = h.skillLevels[skillBookTargetModal.skillId] ?? 1;
                const initLv = getSkillBookInitialLevel(skillBookTargetModal.grade);
                const nextLv = hasSkill ? Math.min(MAX_SKILL_LEVEL, Math.max(curLv + 1, initLv)) : initLv;
                const maxed = hasSkill && curLv >= MAX_SKILL_LEVEL;
                return (
                  <button
                    key={h.id}
                    type="button"
                    disabled={maxed}
                    onClick={() => {
                      const msg = onUseStoredSkillBook(
                        skillBookTargetModal.skillId,
                        skillBookTargetModal.grade,
                        h.id
                      );
                      setSupplyFeedback(msg);
                      setSkillBookTargetModal(null);
                    }}
                    className={`w-full p-2.5 rounded-lg border flex items-center justify-between gap-2 text-left ${
                      maxed
                        ? 'bg-[#120E0B] border-[#2C231A] opacity-50 cursor-not-allowed'
                        : 'bg-[#14100C] border-[#3E3021] hover:border-[#5ED098] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(h, {
                          inventory,
                          specialRegiments,
                          fallbackUrl: tpl.portraitUrl,
                        })}
                        name={tpl.name}
                        element={tpl.element}
                        promotionTier={h.promotionTier ?? 0}
                        gongsunMasterRank={h.gongsunMasterRank}
                        isMaster={isMasterEligibleHero(h.id)}
                        size="xs"
                        title={`${tpl.name} 상세 보기`}
                        onClick={(e) => {
                          e.stopPropagation();
                          inspectHero(h.id);
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#F5EFE4] truncate">{tpl.name}</div>
                        <div className="text-[10.5px] font-mono-num text-[#B7A68E]">
                          {maxed
                            ? '최고 등급 완료'
                            : hasSkill
                            ? `${getSkillGradeBadgeLabel(curLv)} → ${getSkillGradeBadgeLabel(nextLv)}`
                            : `신규 습득 (${getSkillGradeBadgeLabel(nextLv)})`}
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-[#2E8B6E] text-white text-[11px] font-bold shrink-0">
                      {maxed ? '완료' : hasSkill ? '승급' : '전수'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* === Treasure Equip Hero Picker Modal === */}
      {equipModalItem && (
        <div
          className="fixed inset-0 z-[115] bg-black/84 flex items-center justify-center p-3"
          onClick={() => setEquipModalItem(null)}
        >
          <div
            className="w-full max-w-md max-h-[94%] flex flex-col rounded-xl bg-[#1A140F] border-2 border-[#8B6B43] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const tpl = ITEM_TEMPLATES[equipModalItem.templateId];
              const ownerId = ownerIdMap.get(equipModalItem.instanceId);
              if (!tpl) return null;
              return (
                <>
                  <div className="flex items-center justify-between px-4 py-2 border-b border-[#4D3B28] bg-[#251B12] shrink-0">
                    <h3 className="text-sm font-extrabold text-[#F6EBDA]">
                      {tpl.name} 장착 장수 선택
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEquipModalItem(null)}
                      className="p-1 text-[#BFA882] hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex-1 min-h-0 p-3 overflow-y-auto space-y-2">
                    {heroList.map((h) => {
                      const hTpl = HERO_TEMPLATES[h.id];
                      const isEquippedHere = ownerId === h.id;
                      const allowed = !tpl.masterUiOnly && canHeroUseExclusiveItem(h.id, equipModalItem.templateId);
                      return (
                        <button
                          key={h.id}
                          type="button"
                          disabled={!isEquippedHere && !allowed}
                          onClick={() => {
                            onEquipItem(
                              h.id,
                              tpl.slot,
                              isEquippedHere ? undefined : equipModalItem.instanceId
                            );
                            setEquipModalItem(null);
                          }}
                          className={`w-full p-2.5 rounded-lg border flex items-center justify-between gap-2 text-left ${
                            isEquippedHere
                              ? 'bg-[#251E13] border-[#E5BC66] cursor-pointer'
                              : !allowed
                              ? 'bg-[#120E0B] border-[#2C231A] opacity-50 cursor-not-allowed'
                              : 'bg-[#14100C] border-[#3E3021] hover:border-[#D4A853] cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <HeroPortrait
                              src={resolveHeroPortraitUrl(h, {
                                inventory,
                                specialRegiments,
                                fallbackUrl: hTpl.portraitUrl,
                              })}
                              name={hTpl.name}
                              element={hTpl.element}
                              promotionTier={h.promotionTier ?? 0}
                              gongsunMasterRank={h.gongsunMasterRank}
                              isMaster={isMasterEligibleHero(h.id)}
                              size="xs"
                              title={`${hTpl.name} 상세 보기`}
                              onClick={(e) => {
                                e.stopPropagation();
                                inspectHero(h.id);
                              }}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#F5EFE4] truncate">
                                {hTpl.name}
                              </div>
                              <div className="text-[10.5px] text-[#B7A68E]">
                                {isEquippedHere
                                  ? '현재 장착 중 (클릭 시 해제)'
                                  : tpl.masterUiOnly
                                  ? '명장 UI > 전용무기에서만 장착 가능'
                                  : !allowed
                                  ? '전용 장비 조건 불일치'
                                  : getPromotionLabel(h.promotionTier ?? 0)}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold shrink-0 ${
                              isEquippedHere
                                ? 'bg-[#2E8B6E] text-white'
                                : 'bg-[#D4A853] text-[#17110A]'
                            }`}
                          >
                            {isEquippedHere ? (
                              <>
                                <Check className="w-3 h-3" />
                                해제
                              </>
                            ) : (
                              '장착'
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {detailTemplate && (
        <TreasureDetailModal
          template={detailTemplate}
          ownedCount={inventory.filter((i) => i.templateId === detailTemplate.id).length}
          onInspectSkill={(skillId) =>
            setSkillModalState({ template: detailTemplate, skillId })
          }
          onClose={() => setDetailTemplate(null)}
          compact={compact}
        />
      )}

      {skillModalState && (
        <TreasureSkillModal
          template={skillModalState.template}
          initialSkillId={skillModalState.skillId}
          onClose={() => setSkillModalState(null)}
          compact={compact}
        />
      )}
    </div>
  );
};
