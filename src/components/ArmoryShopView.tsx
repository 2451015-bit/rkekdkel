import React, { useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Sparkles,
  ArrowRight,
  Package,
  Dices,
  Coins,
  Swords,
  Trophy,
  RefreshCw,
  BookOpen,
  Target,
  User,
  Compass,
  Layers,
} from 'lucide-react';
import {
  FORMATIONS,
  FORMATION_GACHA_POOL,
  FORMATION_GACHA_SINGLE_COST,
  FORMATION_GACHA_TEN_COST,
  ITEM_TEMPLATES,
  MILITARY_BOOK_DROPS,
  ORB_DEFS,
  ORB_GRADES,
  SKILLS,
  STARTER_UNLOCKED_FORMATIONS,
  SUPPLY_ART,
} from '../data/gameData';
import { ROULETTE_EXCLUSIVE_ITEM_IDS } from '../data/skillExpansionData';
import {
  EquipmentCategory,
  FormationGachaResult,
  FormationId,
  HorseItemBag,
  HorseItemType,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  MilitaryBookGrade,
  OrbBag,
  Rarity,
  RouletteSpinResult,
  SkillGradeTier,
  WeaponType,
} from '../types/game';
import {
  GRADE_SLOT_ITEM_LABELS,
  HORSE_ITEM_DEFS,
  ROULETTE_CATEGORY_WEIGHTS,
  ROULETTE_PRICES,
  getSkillGradeColor,
  normalizeGradeSlotItems,
  normalizeOrbBag,
  pickRouletteFeaturedItems,
} from '../utils/combatMath';
import { FormationShapeIcon } from './BattleFormationSprite';
import { ItemArt } from './ItemArt';
import { OrbArt } from './OrbArt';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';
import { useDetailInspect } from '../context/DetailInspectContext';

interface ArmoryShopViewProps {
  gold: number;
  stones: number;
  fame?: number;
  inventory?: InventoryItem[];
  storedSkillBooks?: Record<string, number>;
  gradeSlotItems?: Partial<Record<SkillGradeTier, number>>;
  horseItems?: HorseItemBag;
  orbBag?: OrbBag;
  rouletteFeaturedItemIds?: [string, string];
  droppedMilitaryBooks?: Partial<Record<MilitaryBookGrade, number>>;
  unlockedFormations?: FormationId[];
  formationFragments?: number;
  openSkillGachaNonce?: number;
  openTreasureShopNonce?: number;
  onBuyItem?: (templateId: string) => void;
  onBuySupply: (type: 'MANUAL' | 'WINE' | 'STONES') => void;
  onBuyHorseItem?: (type: HorseItemType) => void;
  onBuyHonorBundle?: (bundleId: string) => { ok: boolean; message: string };
  onSpinRoulette?: (count: 1 | 10) => {
    ok: boolean;
    reason?: string;
    results: RouletteSpinResult[];
    usedFeaturedItemIds: [string, string];
    nextRouletteFeaturedItemIds: [string, string];
  };
  onPullFormationGacha?: (count: 1 | 10) => FormationGachaResult;
  onOpenWarehouseSkillBooks?: () => void;
  onOpenHeroRoster?: () => void;
  onOpenTrainingGround?: () => void;
  compact?: boolean;
}

type ShopPortalId = 'WEAPONS' | 'SUPPLIES' | 'ROULETTE' | 'FORMATION_GACHA' | 'HONOR';
type WeaponRarityFilter = 'ALL' | 'MYTHIC' | 'LEGENDARY' | 'EPIC' | 'RARE';
type GearCategoryFilter = 'ALL' | Exclude<EquipmentCategory, 'FLAG'>;

const EQUIPMENT_CATEGORY_KO: Record<GearCategoryFilter, string> = {
  ALL: '전 분류',
  MELEE: '근접',
  RANGED: '원거리',
  INTELLECT: '지력',
  ARMOR: '방어구',
  BOOK: '서적',
  HELMET: '투구',
  GAUNTLET: '장갑',
  RING: '반지',
  SHIP: '배',
  HORSE: '전마',
};

const RARITY_COLORS: Record<Rarity, string> = {
  COMMON: '#B8C0CC',
  RARE: '#60A5FA',
  EPIC: '#C084FC',
  LEGENDARY: '#FBBF24',
  MYTHIC: '#FF6B4A',
};

const RARITY_RIBBON_BG: Record<Rarity, string> = {
  COMMON: 'linear-gradient(135deg, #525B69 0%, #313740 100%)',
  RARE: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
  EPIC: 'linear-gradient(135deg, #9333EA 0%, #581C87 100%)',
  LEGENDARY: 'linear-gradient(135deg, #F59E0B 0%, #B45309 100%)',
  MYTHIC: 'linear-gradient(135deg, #EF4444 0%, #7F1D1D 100%)',
};

const RARITY_CARD_THEME: Record<
  Rarity,
  {
    borderColor: string;
    headerBg: string;
    headerBorder: string;
    glowShadow: string;
    artFrameBorder: string;
    cardTint: string;
    ribbonBg: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  COMMON: {
    borderColor: '#7A8392',
    headerBg: 'linear-gradient(180deg, #565F6D 0%, #3C424D 100%)',
    headerBorder: '#697281',
    glowShadow: '0 8px 18px rgba(0, 0, 0, 0.45)',
    artFrameBorder: '#8D96A5',
    cardTint: 'linear-gradient(180deg, #ECEAE5 0%, #DCD8CF 100%)',
    ribbonBg: 'linear-gradient(180deg, #5C6675 0%, #363C46 100%)',
    badgeBg: '#374151',
    badgeText: '#E5E7EB',
  },
  RARE: {
    borderColor: '#3B82F6',
    headerBg: 'linear-gradient(180deg, #255AA3 0%, #173B6E 100%)',
    headerBorder: '#60A5FA',
    glowShadow: '0 8px 22px rgba(37, 99, 235, 0.34)',
    artFrameBorder: '#4D9EF0',
    cardTint: 'linear-gradient(180deg, #E8EFFA 0%, #D5E2F4 100%)',
    ribbonBg: 'linear-gradient(180deg, #2563EB 0%, #173E91 100%)',
    badgeBg: '#1D4ED8',
    badgeText: '#DBEAFE',
  },
  EPIC: {
    borderColor: '#A855F7',
    headerBg: 'linear-gradient(180deg, #742EB0 0%, #4C1B78 100%)',
    headerBorder: '#C084FC',
    glowShadow: '0 8px 24px rgba(147, 51, 234, 0.38)',
    artFrameBorder: '#B975F5',
    cardTint: 'linear-gradient(180deg, #F1E8FA 0%, #E1D1F2 100%)',
    ribbonBg: 'linear-gradient(180deg, #9333EA 0%, #581C87 100%)',
    badgeBg: '#7E22CE',
    badgeText: '#F3E8FF',
  },
  LEGENDARY: {
    borderColor: '#F59E0B',
    headerBg: 'linear-gradient(180deg, #C27B12 0%, #854E08 100%)',
    headerBorder: '#FCD34D',
    glowShadow: '0 8px 26px rgba(245, 158, 11, 0.42)',
    artFrameBorder: '#F5B841',
    cardTint: 'linear-gradient(180deg, #F7ECD3 0%, #EAD6AE 100%)',
    ribbonBg: 'linear-gradient(180deg, #D97706 0%, #92400E 100%)',
    badgeBg: '#B45309',
    badgeText: '#FEF3C7',
  },
  MYTHIC: {
    borderColor: '#EF4444',
    headerBg: 'linear-gradient(180deg, #BD1E1E 0%, #6E0F0F 100%)',
    headerBorder: '#FCA5A5',
    glowShadow: '0 10px 28px rgba(239, 68, 68, 0.5)',
    artFrameBorder: '#FF5E3A',
    cardTint: 'linear-gradient(180deg, #F8E2DD 0%, #ECC6BE 100%)',
    ribbonBg: 'linear-gradient(180deg, #DC2626 0%, #7F1D1D 100%)',
    badgeBg: '#991B1B',
    badgeText: '#FEE2E2',
  },
};

const RARITY_KO: Record<Rarity, string> = {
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

export const ArmoryShopView: React.FC<ArmoryShopViewProps> = ({
  gold,
  stones,
  fame = 0,
  inventory = [],
  storedSkillBooks = {},
  gradeSlotItems,
  horseItems = { feed: 0, hoof: 0, summonTicket: 0, retrainScroll: 0 },
  orbBag,
  rouletteFeaturedItemIds,
  droppedMilitaryBooks = {},
  unlockedFormations = STARTER_UNLOCKED_FORMATIONS,
  formationFragments = 0,
  openSkillGachaNonce = 0,
  openTreasureShopNonce = 0,
  onBuyItem,
  onBuySupply,
  onBuyHorseItem,
  onBuyHonorBundle,
  onSpinRoulette,
  onPullFormationGacha,
  onOpenWarehouseSkillBooks,
  onOpenHeroRoster,
  onOpenTrainingGround,
  compact = false,
}) => {
  const { inspectItem, inspectSkill, inspectOrb, inspectFormation, inspectGeneric } = useDetailInspect();
  const [shopPortal, setShopPortal] = useState<ShopPortalId>(() =>
    openSkillGachaNonce > 0 ? 'ROULETTE' : 'WEAPONS'
  );
  const [weaponRarityFilter, setWeaponRarityFilter] = useState<WeaponRarityFilter>('ALL');
  const [gearCategoryFilter, setGearCategoryFilter] = useState<GearCategoryFilter>('ALL');
  const [rouletteResults, setRouletteResults] = useState<RouletteSpinResult[]>([]);
  const [rouletteFeedback, setRouletteFeedback] = useState<string | null>(null);
  const [formationGachaResult, setFormationGachaResult] = useState<FormationGachaResult | null>(null);
  const [formationGachaFeedback, setFormationGachaFeedback] = useState<string | null>(null);
  const [honorFeedback, setHonorFeedback] = useState<string | null>(null);
  const [detailTemplate, setDetailTemplate] = useState<ItemTemplate | null>(null);
  const [skillModalState, setSkillModalState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);

  useEffect(() => {
    if (openSkillGachaNonce > 0) {
      setShopPortal('ROULETTE');
    }
  }, [openSkillGachaNonce]);

  useEffect(() => {
    if (openTreasureShopNonce > 0) {
      setShopPortal('WEAPONS');
    }
  }, [openTreasureShopNonce]);

  const normalizedOrbBag = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);
  const totalOrbsOwned = useMemo(
    () => ORB_GRADES.reduce((acc, g) => acc + normalizedOrbBag[g], 0),
    [normalizedOrbBag]
  );

  const totalMilitaryBooksOwned = useMemo(
    () =>
      (droppedMilitaryBooks.LOW ?? 0) +
      (droppedMilitaryBooks.MID ?? 0) +
      (droppedMilitaryBooks.HIGH ?? 0) +
      (droppedMilitaryBooks.LEGEND ?? 0),
    [droppedMilitaryBooks]
  );

  const totalStoredSkillBooks = useMemo(
    () => Object.values(storedSkillBooks).reduce((acc, n) => acc + (n || 0), 0),
    [storedSkillBooks]
  );

  const normalizedSlotItems = useMemo(
    () => normalizeGradeSlotItems(gradeSlotItems),
    [gradeSlotItems]
  );
  const totalSlotItemsOwned =
    normalizedSlotItems.COMMON + normalizedSlotItems.ADVANCED + normalizedSlotItems.RARE;

  const activeFeaturedIds = useMemo<[string, string]>(() => {
    if (
      rouletteFeaturedItemIds &&
      rouletteFeaturedItemIds.length === 2 &&
      ITEM_TEMPLATES[rouletteFeaturedItemIds[0]] &&
      ITEM_TEMPLATES[rouletteFeaturedItemIds[1]]
    ) {
      return rouletteFeaturedItemIds;
    }
    return pickRouletteFeaturedItems();
  }, [rouletteFeaturedItemIds]);

  const treasureTemplates = useMemo(
    () =>
      Object.values(ITEM_TEMPLATES).filter(
        (tpl) => tpl.slot !== 'TROOP' && tpl.slot !== 'FLAG' && !tpl.rouletteOnly
      ),
    []
  );

  const filteredWeaponTemplates = useMemo(() => {
    return treasureTemplates.filter((wpn) => {
      if (weaponRarityFilter !== 'ALL' && wpn.rarity !== weaponRarityFilter) return false;
      if (gearCategoryFilter !== 'ALL') {
        const cat: EquipmentCategory =
          wpn.equipmentCategory ??
          (wpn.slot === 'ARMOR'
            ? 'ARMOR'
            : wpn.slot === 'BOOK'
            ? 'BOOK'
            : wpn.slot === 'HELMET'
            ? 'HELMET'
            : wpn.slot === 'GAUNTLET'
            ? 'GAUNTLET'
            : wpn.slot === 'RING'
            ? 'RING'
            : wpn.slot === 'SHIP'
            ? 'SHIP'
            : wpn.slot === 'HORSE'
            ? 'HORSE'
            : 'MELEE');
        if (cat !== gearCategoryFilter) return false;
      }
      return true;
    });
  }, [treasureTemplates, weaponRarityFilter, gearCategoryFilter]);

  const weaponOwnedCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of inventory) {
      map[item.templateId] = (map[item.templateId] ?? 0) + 1;
    }
    return map;
  }, [inventory]);

  const basicSkills = useMemo(
    () =>
      Object.values(SKILLS)
        .filter((s) => s.id.startsWith('tac_'))
        .sort((a, b) => {
          const order: Record<string, number> = { S: 0, A: 1, B: 2, C: 3 };
          return (order[a.baseGrade] ?? 9) - (order[b.baseGrade] ?? 9);
        }),
    []
  );

  const sidebarPortals: {
    id: ShopPortalId;
    label: string;
    sub: string;
  }[] = [
    { id: 'WEAPONS', label: '보물 상점', sub: `상시 보물 ${treasureTemplates.length}종` },
    { id: 'SUPPLIES', label: '보급품 상점', sub: '교본 · 명주 · 수련석 · 마구간 물품' },
    {
      id: 'ROULETTE',
      label: '랜덤 룰렛',
      sub: `한정 보물 2종 · 전술 비서 · 성혼보주 · 병서`,
    },
    {
      id: 'FORMATION_GACHA',
      label: '진형 뽑기',
      sub: `해금 ${unlockedFormations.length}/12 · 조각 ${formationFragments}개`,
    },
    { id: 'HONOR', label: '위명 공훈 교환소', sub: `보유 위명 ${fame.toLocaleString()} 교환` },
  ];

  const renderEventShopCard = (params: {
    key: string;
    title: string;
    rarity: Rarity;
    imageUrl?: string;
    slot?: ItemSlot;
    weaponType?: WeaponType;
    badgeCountText?: string;
    statsChips?: string[];
    description: string;
    featureTitle?: string;
    featureDesc?: string;
    price: number;
    canBuy: boolean;
    onBuy: () => void;
    buyLabel?: string;
    onInspectArt?: () => void;
  }) => {
    const {
      key,
      title,
      rarity,
      imageUrl,
      slot,
      weaponType,
      badgeCountText,
      statsChips,
      description,
      featureTitle,
      featureDesc,
      price,
      canBuy,
      onBuy,
      buyLabel,
      onInspectArt,
    } = params;

    const cardTheme = RARITY_CARD_THEME[rarity];

    return (
      <div
        key={key}
        className="rounded-[8px] overflow-hidden border-2 flex flex-col justify-between transition-transform hover:-translate-y-0.5"
        style={{
          borderColor: cardTheme.borderColor,
          boxShadow: cardTheme.glowShadow,
          background: cardTheme.cardTint,
        }}
      >
        <div
          className="px-3 py-1.5 flex items-center justify-between gap-2 border-b"
          style={{
            background: cardTheme.headerBg,
            borderColor: cardTheme.headerBorder,
          }}
        >
          <span className="text-[13px] font-extrabold text-[#FFF7E2] truncate drop-shadow-sm">
            {title}
          </span>
          <span
            className="text-[10px] font-black px-1.5 py-0.5 rounded border shrink-0 shadow-xs"
            style={{
              backgroundColor: cardTheme.badgeBg,
              color: cardTheme.badgeText,
              borderColor: cardTheme.headerBorder,
            }}
          >
            {RARITY_KO[rarity]}
          </span>
        </div>

        <div className={`${compact ? 'px-2.5 pt-2 pb-1.5 gap-1.5' : 'px-3 pt-3 pb-2 gap-2'} flex flex-col items-center text-center flex-1`}>
          <div
            className="relative p-1 rounded-lg bg-[#2A1D12] border-2 shadow-inner"
            style={{ borderColor: cardTheme.artFrameBorder }}
          >
            <ItemArt
              src={imageUrl}
              name={title}
              rarity={rarity}
              slot={slot}
              weaponType={weaponType}
              size={compact ? 'md' : 'lg'}
              title={`${title} 상세 보기`}
              onClick={onInspectArt ? () => onInspectArt() : undefined}
            />
            <div
              className="absolute -top-1 -left-1 px-1 py-[1px] rounded-tl rounded-br text-[10px] font-black text-[#FFF5DC] border border-[#F5D27D]/60 shadow"
              style={{ background: RARITY_RIBBON_BG[rarity] }}
            >
              {RARITY_KO[rarity].slice(0, 1)}
            </div>
            {badgeCountText && (
              <span className="absolute bottom-0.5 right-1 px-1 rounded bg-black/75 text-[10px] font-mono-num font-black text-[#FFF1C7] leading-tight">
                {badgeCountText}
              </span>
            )}
          </div>

          {statsChips && statsChips.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1">
              {statsChips.map((chip) => (
                <span
                  key={chip}
                  className="px-1.5 py-0.5 rounded bg-[#D3C4A1] border border-[#A6926A] text-[10.5px] font-mono-num font-bold text-[#2D2114]"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          {featureTitle && featureDesc && (
            <div className="w-full rounded bg-[#2A1B12]/90 border border-[#7E5A35] px-2 py-1.5 text-left space-y-0.5">
              <div className="text-[10.5px] font-extrabold text-[#F6D37A]">{featureTitle}</div>
              <div className="text-[10px] text-[#EDE2CD] leading-snug">{featureDesc}</div>
            </div>
          )}

          <p className="text-[11px] text-[#453524] leading-snug line-clamp-2">{description}</p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            disabled={!canBuy}
            onClick={onBuy}
            className={`w-full px-3 py-2 flex items-center justify-between gap-2 border-t border-[#8D7B57] transition-all ${
              canBuy
                ? 'cursor-pointer hover:brightness-105 active:brightness-95'
                : 'opacity-65 cursor-not-allowed'
            }`}
            style={{
              background: canBuy
                ? 'linear-gradient(180deg, #C9B993 0%, #AD9A72 100%)'
                : 'linear-gradient(180deg, #B9B09E 0%, #99907E 100%)',
            }}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-mono-num font-black text-[#24180B]">
              <Coins className="w-3.5 h-3.5 text-[#9C5C08]" />
              {price.toLocaleString()}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded text-[11px] font-extrabold shadow-sm ${
                canBuy
                  ? 'bg-gradient-to-b from-[#9E2B20] to-[#6E1A12] border border-[#E7BC66] text-[#FFF3D4]'
                  : 'bg-[#5E574B] text-[#DDD6C8]'
              }`}
            >
              {buyLabel ?? '구입'}
            </span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className={`flex-1 min-h-0 h-full flex flex-col overflow-hidden ${compact ? 'gap-1.5' : 'gap-2.5'}`}>
      <div className={`shrink-0 flex flex-wrap @xl:flex-nowrap items-center justify-between ${compact ? 'gap-1.5 px-2.5 py-1.5' : 'gap-2.5 px-3 py-2'} rounded-xl bg-gradient-to-r from-[#2A1310] via-[#1C191F] to-[#1A1311] border border-[#6E492D]`}>
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <div className={`inline-flex items-center gap-1.5 ${compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3.5 py-1 text-xs'} rounded-md font-bold bg-gradient-to-b from-[#E5B85C] to-[#BC882E] text-[#1C1108] shadow whitespace-nowrap`}>
            <ShoppingBag className="w-3.5 h-3.5" />
            군웅 상점 · 보물 · 랜덤 룰렛
          </div>
          <span className="text-[11px] text-[#D7BFA0] hidden @lg:inline truncate">
            보물 장착품과 보급품, 그리고 전용 보물·비서·성혼보주·능력 병서가 등장하는 랜덤 룰렛을 이용하세요.
          </span>
        </div>

        <div className={`flex flex-wrap items-center ${compact ? 'gap-1.5 text-[11px]' : 'gap-2 text-xs'} font-mono-num text-[#DFD1BA] shrink-0`}>
          <span className="px-2 py-0.5 rounded bg-[#140E0C] border border-[#4E3824]">
            창고 비서 <strong className="text-[#FFF2D6]">{totalStoredSkillBooks}권</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-[#140E0C] border border-[#4E3824]">
            위명 <strong className="text-[#5ED098]">{fame.toLocaleString()}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-[#140E0C] border border-[#4E3824]">
            은화 <strong className="text-[#F2C15A]">{gold.toLocaleString()}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-[#140E0C] border border-[#4E3824]">
            수련석 <strong className="text-[#63B3ED]">{stones}</strong>
          </span>
        </div>
      </div>

      <div
        data-testid="armory-shop-portal-hub"
        className={`flex-1 min-h-0 flex flex-col relative rounded-2xl overflow-hidden border-2 border-[#7A522C] ${compact ? 'p-1.5' : 'p-2.5 @2xl:p-3.5'} shadow-[0_18px_48px_rgba(0,0,0,0.75)]`}
        style={{
          background:
            'radial-gradient(circle at 20% 10%, rgba(189,75,44,0.28), transparent 45%), radial-gradient(circle at 85% 20%, rgba(229,184,92,0.18), transparent 42%), linear-gradient(180deg, #27131A 0%, #190F14 55%, #120B0D 100%)',
        }}
      >
        <div className="relative flex-1 min-h-0 flex flex-col w-full mx-auto max-w-[1160px] overflow-hidden">
          <div
            className={`shrink-0 relative rounded-t-xl border-x-2 border-t-4 border-[#5E4124] ${compact ? 'px-2.5 py-1.5 gap-2' : 'px-4 py-2 gap-3'} flex flex-wrap items-center justify-between`}
            style={{
              background: 'linear-gradient(180deg, #3D2618 0%, #26150E 100%)',
              boxShadow: 'inset 0 2px 0 rgba(255,222,155,0.22)',
            }}
          >
            <div className="hidden @xl:flex items-center gap-2 text-[11px] font-semibold text-[#E8CFA1]">
              <Sparkles className="w-3.5 h-3.5 text-[#F5C469]" />
              <span>보물 상점 · 보급 · 랜덤 룰렛</span>
            </div>

            <div className="flex items-center gap-1.5 mx-auto @xl:mx-0">
              {['군', '웅', '상', '점'].map((ch) => (
                <div
                  key={ch}
                  className={`${compact ? 'w-7 h-7' : 'w-8 h-8 @xl:w-9 @xl:h-9'} rounded-full border-2 border-[#F3C86A] flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.65)]`}
                  style={{
                    background: 'radial-gradient(circle at 35% 30%, #D94126, #801912 78%)',
                  }}
                >
                  <span className={`font-display ${compact ? 'text-xs' : 'text-sm @xl:text-base'} font-black text-[#FFF2BE]`}>
                    {ch}
                  </span>
                </div>
              ))}
            </div>

            <div className={`flex items-center gap-2 ${compact ? 'text-[11px]' : 'text-xs'} font-mono-num`}>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#160D09] border border-[#805C33] text-[#F5D27B] font-bold">
                <Coins className="w-3 h-3 text-[#F5B041]" />
                {gold.toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#160D09] border border-[#3B5F88] text-[#93C5FD] font-bold">
                수련석 {stones}
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 grid-rows-[auto_1fr] @xl:grid-rows-1 rounded-b-xl overflow-hidden border-2 border-t-0 border-[#5E4124] shadow-2xl">
            <aside
              className="col-span-12 @xl:col-span-3 @xl:min-h-0 @xl:overflow-y-auto overscroll-contain p-2 @xl:p-3 flex @xl:flex-col justify-between gap-2 overflow-x-auto border-b @xl:border-b-0 @xl:border-r border-[#5C3A22]"
              style={{
                background: 'linear-gradient(180deg, #2B1211 0%, #1C0B0C 100%)',
              }}
            >
              <div className="flex @xl:flex-col gap-1.5 min-w-max @xl:min-w-0">
                {sidebarPortals.map((tab) => {
                  const active = shopPortal === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={`shop-portal-${tab.id}`}
                      onClick={() => {
                        setShopPortal(tab.id);
                        setRouletteResults([]);
                        setRouletteFeedback(null);
                      }}
                      className={`relative px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer flex items-center justify-between gap-2 whitespace-nowrap ${
                        active
                          ? 'border border-[#F5C469]/80 text-[#FFEEC8] shadow-md'
                          : 'border border-transparent text-[#C6AE94] hover:text-[#FFF0D4] hover:bg-white/5'
                      }`}
                      style={
                        active
                          ? {
                              background:
                                'linear-gradient(90deg, rgba(164,62,38,0.68) 0%, rgba(92,31,20,0.28) 75%, transparent 100%)',
                            }
                          : undefined
                      }
                    >
                      <div>
                        <div className="text-xs @xl:text-[13px] font-extrabold">{tab.label}</div>
                        <div className="text-[10px] text-[#C8B297] mt-0.5 hidden @xl:block">
                          {tab.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="hidden @xl:block mt-4 pt-3 border-t border-[#4B2C20] space-y-1.5 text-[11px] text-[#C8B297]">
                <div className="flex items-center justify-between">
                  <span>창고 비서</span>
                  <strong className="font-mono-num text-[#F5C469]">{totalStoredSkillBooks}권</strong>
                </div>
                {onOpenWarehouseSkillBooks && (
                  <button
                    type="button"
                    onClick={onOpenWarehouseSkillBooks}
                    className="w-full mt-1 py-1.5 rounded bg-[#3A1B14] hover:bg-[#4F251B] border border-[#966D3D] text-[11px] font-bold text-[#F5D999] cursor-pointer"
                  >
                    창고 비서실 열기
                  </button>
                )}
              </div>
            </aside>

            <div
              className={`col-span-12 @xl:col-span-9 min-h-0 overflow-y-auto overscroll-contain relative ${compact ? 'p-2.5' : 'p-3.5 @2xl:p-5'}`}
              style={{
                background:
                  'linear-gradient(180deg, #5A1916 0%, #411110 45%, #2D0B0A 100%)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-3 opacity-85"
                style={{
                  background:
                    'repeating-radial-gradient(circle at 48px -4px, #8F251B 0, #8F251B 36px, #4D120D 38px, transparent 42px)',
                }}
              />

              <div className="relative z-10 @3xl:px-3 pt-1">
                {shopPortal === 'WEAPONS' && (
                  <div data-testid="weapon-shop-panel" className={compact ? 'space-y-2.5' : 'space-y-4'}>
                    {/* Top Treasure Shelf Filter Bar */}
                    <div className="space-y-2 pb-2 border-b border-[#7D3A2A]/60">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                            <Swords className="w-4 h-4 text-[#F5C469]" />
                            보물 상점 · 무기 · 방어구 · 서적 · 투구 · 장갑 · 반지 · 배 · 전마 ({filteredWeaponTemplates.length}/{treasureTemplates.length}종)
                          </h3>
                          <p className="text-[11px] text-[#E6C7A3]">
                            전마를 포함한 보물 장착품을 구매할 수 있습니다(전장 군기 깃발은 [병종 → 깃발 UI]에서 해금·육성).
                          </p>
                        </div>

                        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
                          {(
                            [
                              { id: 'ALL', label: '전체', activeBg: '#6F2A22', border: '#F2C96B', text: '#FFF3D6' },
                              { id: 'MYTHIC', label: '신화', activeBg: '#8E1919', border: '#FF6B4A', text: '#FFE2DC' },
                              { id: 'LEGENDARY', label: '전설', activeBg: '#8F530B', border: '#FBBF24', text: '#FEF3C7' },
                              { id: 'EPIC', label: '영웅', activeBg: '#5C1F94', border: '#C084FC', text: '#F3E8FF' },
                              { id: 'RARE', label: '희귀', activeBg: '#1D4D8C', border: '#60A5FA', text: '#DBEAFE' },
                            ] as const
                          ).map((tab) => {
                            const active = weaponRarityFilter === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setWeaponRarityFilter(tab.id)}
                                style={
                                  active
                                    ? { backgroundColor: tab.activeBg, borderColor: tab.border, color: tab.text }
                                    : { borderColor: `${tab.border}66` }
                                }
                                className={`px-2.5 py-1 rounded text-[11px] font-extrabold border transition-colors whitespace-nowrap cursor-pointer ${
                                  active
                                    ? 'shadow-sm'
                                    : 'bg-[#28110F]/80 text-[#CFB69A] hover:text-[#FFF0D6]'
                                }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full pb-0.5">
                        {(
                          [
                            'ALL',
                            'MELEE',
                            'RANGED',
                            'INTELLECT',
                            'ARMOR',
                            'BOOK',
                            'HELMET',
                            'GAUNTLET',
                            'RING',
                            'SHIP',
                            'HORSE',
                          ] as GearCategoryFilter[]
                        ).map((cat) => {
                          const active = gearCategoryFilter === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              data-testid={`shop-gear-cat-${cat}`}
                              onClick={() => setGearCategoryFilter(cat)}
                              className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
                                active
                                  ? 'bg-[#462917] border-[#E5B85C] text-[#FFE8B3]'
                                  : 'bg-[#220E0C]/80 border-[#573928] text-[#BFA58B] hover:text-[#FFF0D6]'
                              }`}
                            >
                              {EQUIPMENT_CATEGORY_KO[cat]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Treasure Card Grid matching IMG_8600 */}
                    <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3.5">
                      {filteredWeaponTemplates.map((wpn) => {
                        const owned = weaponOwnedCounts[wpn.id] ?? 0;
                        const canBuy = Boolean(onBuyItem) && gold >= wpn.price;
                        const treasureSkills = wpn.treasureSkills ?? [];
                        const statChips = Object.entries(wpn.baseStats)
                          .filter(([, v]) => typeof v === 'number' && v !== 0)
                          .slice(0, 4)
                          .map(
                            ([k, v]) =>
                              `${STAT_LABEL_KO[k] ?? k.toUpperCase()}+${v}${k === 'crit' ? '%' : ''}`
                          );

                        const theme = RARITY_CARD_THEME[wpn.rarity];
                        const hasSharedTrainingSkill = treasureSkills.some((sk) =>
                          Boolean(sk.linkedSkillId?.startsWith('tg_'))
                        );
                        const hasItemExclusiveSkill = treasureSkills.some(
                          (sk) => !sk.linkedSkillId?.startsWith('tg_')
                        );

                        return (
                          <div
                            key={wpn.id}
                            data-testid={`treasure-card-${wpn.id}`}
                            className="relative rounded-[8px] overflow-hidden border-2 flex flex-col justify-between transition-transform hover:-translate-y-0.5"
                            style={{
                              borderColor: theme.borderColor,
                              boxShadow: theme.glowShadow,
                              background: theme.cardTint,
                            }}
                          >
                            {/* Top Rarity Header Bar + Hanging "보물" Ribbon */}
                            <div
                              className="relative px-3 py-1.5 flex items-center justify-between gap-2 border-b"
                              style={{
                                background: theme.headerBg,
                                borderColor: theme.headerBorder,
                              }}
                            >
                              <span
                                className="px-1.5 py-0.5 rounded text-[10px] font-black border shrink-0 shadow-xs"
                                style={{
                                  backgroundColor: theme.badgeBg,
                                  color: theme.badgeText,
                                  borderColor: theme.headerBorder,
                                }}
                              >
                                {RARITY_KO[wpn.rarity]}
                              </span>
                              <button
                                type="button"
                                onClick={() => setDetailTemplate(wpn)}
                                className="text-[13px] @sm:text-sm font-extrabold text-[#FFF8E6] tracking-wide truncate pr-7 hover:underline cursor-pointer text-center flex-1"
                              >
                                {wpn.name}
                              </button>

                              {/* Vertical "보물" corner ribbon colored unmistakably per rarity */}
                              <div
                                className="absolute top-0 right-1.5 px-1.5 pt-1 pb-1.5 text-[10px] leading-tight font-black text-[#FFF7E6] rounded-b-xs border-x border-b shadow-md flex flex-col items-center"
                                style={{
                                  background: theme.ribbonBg,
                                  borderColor: theme.headerBorder,
                                }}
                              >
                                <span>보</span>
                                <span>물</span>
                              </div>
                            </div>

                            {/* Card Body */}
                            <div className={`${compact ? 'px-2.5 pt-2.5 pb-2 gap-1.5' : 'px-3 pt-3.5 pb-2.5 gap-2'} flex flex-col items-center text-center flex-1`}>
                              {/* Clickable Weapon Artwork Frame */}
                              <button
                                type="button"
                                onClick={() => setDetailTemplate(wpn)}
                                title={`${wpn.name} 보물 상세 보기`}
                                className="relative group p-1 rounded-lg bg-[#27190E] border-2 shadow-[0_4px_12px_rgba(0,0,0,0.45)] cursor-pointer transition-transform hover:scale-[1.03] active:scale-95"
                                style={{ borderColor: theme.artFrameBorder }}
                              >
                                <ItemArt
                                  src={wpn.imageUrl}
                                  name={wpn.name}
                                  rarity={wpn.rarity}
                                  slot={wpn.slot}
                                  weaponType={wpn.weaponType}
                                  isFlag={wpn.slot === 'FLAG'}
                                  size={compact ? 'md' : 'lg'}
                                />
                                {/* Top-left Red User Equippable Badge */}
                                <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-xs bg-[#A82A22] border border-[#F2C96B]/70 flex items-center justify-center shadow">
                                  <User className="w-2.5 h-2.5 text-[#FFF2CE]" />
                                </span>
                                {/* Bottom-right Quantity Badge */}
                                <span className="absolute bottom-0.5 right-1 px-1 rounded bg-black/75 text-[10px] font-mono-num font-black text-[#FFF2CC] leading-tight">
                                  {owned > 0 ? owned : 1}
                                </span>
                              </button>

                              {/* Core Stat Chips */}
                              <div className="flex flex-wrap items-center justify-center gap-1">
                                <span
                                  className="px-1.5 py-0.5 rounded text-[10px] font-black border shadow-xs"
                                  style={{
                                    color: theme.badgeText,
                                    background: theme.ribbonBg,
                                    borderColor: theme.borderColor,
                                  }}
                                >
                                  {RARITY_KO[wpn.rarity]}
                                </span>
                                {statChips.map((chip) => (
                                  <span
                                    key={chip}
                                    className="px-1.5 py-0.5 rounded bg-[#D7C9AA] border border-[#B09D76] text-[10px] font-mono-num font-bold text-[#2D2114]"
                                  >
                                    {chip}
                                  </span>
                                ))}
                              </div>

                              {/* "스킬 정보" Divider + Green Clickable Skill Pills + Source Tags */}
                              <div className="w-full space-y-1.5 pt-0.5">
                                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#4A3B2B]">
                                  <span className="flex-1 h-px bg-[#C4B493]" />
                                  <span>스킬 정보 ({treasureSkills.length}종)</span>
                                  {hasItemExclusiveSkill && (
                                    <span className="px-1.5 py-[1px] rounded bg-[#5D1C14] text-[#FFE0B5] text-[9.5px] font-black">
                                      아이템 전용
                                    </span>
                                  )}
                                  {hasSharedTrainingSkill && (
                                    <span className="px-1.5 py-[1px] rounded bg-[#1E3A5F] text-[#DBEAFE] text-[9.5px] font-black">
                                      연무 호환
                                    </span>
                                  )}
                                  <span className="flex-1 h-px bg-[#C4B493]" />
                                </div>

                                <div className="w-full rounded bg-[#D6CAB0] border border-[#BEB091] px-2 py-2 flex flex-wrap items-center justify-center gap-1.5 min-h-[38px]">
                                  {treasureSkills.map((sk) => {
                                    const isTgSkill = Boolean(sk.linkedSkillId?.startsWith('tg_'));
                                    return (
                                      <button
                                        key={sk.id}
                                        type="button"
                                        data-testid={`treasure-skill-pill-${wpn.id}-${sk.id}`}
                                        onClick={() =>
                                          setSkillModalState({ template: wpn, skillId: sk.id })
                                        }
                                        className={`px-2 py-0.5 rounded text-[10.5px] font-extrabold shadow-xs hover:brightness-115 active:scale-95 cursor-pointer transition-all border ${
                                          isTgSkill
                                            ? 'text-[#EFF6FF] border-[#60A5FA]'
                                            : 'text-[#F5FFF7] border-[#4FA872]'
                                        }`}
                                        style={{
                                          background: isTgSkill
                                            ? 'linear-gradient(180deg, #1E4E8C 0%, #143561 100%)'
                                            : 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                        }}
                                      >
                                        {sk.name}
                                        {isTgSkill ? ' · 연무' : ''}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="flex items-center justify-between w-full text-[10.5px] text-[#564430] px-0.5">
                                <span>보유: <strong className="font-mono-num text-[#2A1D12]">{owned}개</strong></span>
                                <button
                                  type="button"
                                  onClick={() => setDetailTemplate(wpn)}
                                  className="font-bold text-[#7A2F22] hover:underline cursor-pointer"
                                >
                                  능력·열전 보기 &gt;
                                </button>
                              </div>
                            </div>

                            {/* Bottom Purchase Bar matching IMG_8600 */}
                            {wpn.craftOnly ? (
                              <div
                                className="w-full px-3 py-2 flex items-center justify-center gap-1.5 border-t border-[#EF4444]/70"
                                style={{
                                  background: 'linear-gradient(180deg, #7A1A16 0%, #420C0A 100%)',
                                }}
                              >
                                <span className="text-[11px] font-extrabold text-[#FFE2DA] whitespace-nowrap">
                                  신화 제작 전용 · 치소 공방 단조
                                </span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() => onBuyItem?.(wpn.id)}
                                className={`w-full px-3 py-2 flex items-center justify-center gap-2 border-t border-[#8D7B57] transition-all ${
                                  canBuy
                                    ? 'cursor-pointer hover:brightness-105 active:brightness-95'
                                    : 'opacity-70 cursor-not-allowed'
                                }`}
                                style={{
                                  background: canBuy
                                    ? 'linear-gradient(180deg, #C7B792 0%, #A9966E 100%)'
                                    : 'linear-gradient(180deg, #B8AF9D 0%, #968D7B 100%)',
                                }}
                              >
                                <span className="inline-flex items-center gap-1 text-xs font-mono-num font-black text-[#24180B]">
                                  <Coins className="w-3.5 h-3.5 text-[#9C5C08]" />
                                  {wpn.price.toLocaleString()}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded text-[11px] font-extrabold shadow-sm ${
                                    canBuy
                                      ? 'bg-gradient-to-b from-[#9E2B20] to-[#6E1A12] border border-[#E7BC66] text-[#FFF3D4]'
                                      : 'bg-[#5E574B] text-[#DDD6C8]'
                                  }`}
                                >
                                  구매
                                </span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {shopPortal === 'SUPPLIES' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#7D3A2A]/60">
                      <div>
                        <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4]">
                          전술 보급품 · 군수 상점
                        </h3>
                        <p className="text-[11px] text-[#E6C7A3]">
                          병종 훈련 교본, 두강주 명주, 백련 수련석 및 마구간 군마 물품을 상시 보급합니다.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 @sm:grid-cols-3 gap-2.5 @2xl:gap-3.5">
                      {renderEventShopCard({
                        key: 'supply_manual',
                        title: '병종 훈련 교본',
                        rarity: 'RARE',
                        imageUrl: SUPPLY_ART.scroll,
                        badgeCountText: '1권',
                        statsChips: ['병종 해금', '정예 편성'],
                        description: '장수의 상위 병종(극병·중기병·노병·도보병·공성병) 해금에 사용합니다.',
                        price: 220,
                        canBuy: gold >= 220,
                        onBuy: () => onBuySupply('MANUAL'),
                        onInspectArt: () =>
                          inspectGeneric({
                            title: '병종 훈련 교본',
                            hanja: '兵',
                            subtitle: '군수 보급품 · 은화 220',
                            badge: '상위 병종 해금',
                            accentColor: '#60A5FA',
                            imageUrl: SUPPLY_ART.scroll,
                            summary: '장수의 상위 병종(극병·중기병·노병·도보병·공성병) 전직 및 특수 병종 해금에 사용합니다.',
                            sourceText: '보물·군수 상점, 치소 시장, 공훈 교환소',
                          }),
                      })}

                      {renderEventShopCard({
                        key: 'supply_wine',
                        title: '두강주 명주',
                        rarity: 'EPIC',
                        imageUrl: SUPPLY_ART.supply,
                        badgeCountText: '1병',
                        statsChips: ['주연 개방', '친밀도 대폭↑'],
                        description: '인연 교류 화면에서 장수 간 주연을 열어 친밀도를 높입니다.',
                        price: 180,
                        canBuy: gold >= 180,
                        onBuy: () => onBuySupply('WINE'),
                        onInspectArt: () =>
                          inspectGeneric({
                            title: '두강주 명주',
                            hanja: '酒',
                            subtitle: '군수 보급품 · 은화 180',
                            badge: '친밀도·인연↑',
                            accentColor: '#C084FC',
                            imageUrl: SUPPLY_ART.supply,
                            summary: '인연 교류 화면에서 장수에게 헌주해 친화도와 인연 결속을 크게 높이는 명주입니다.',
                            sourceText: '보물·군수 상점, 치소 시장, 공훈 교환소',
                          }),
                      })}

                      {renderEventShopCard({
                        key: 'supply_stones',
                        title: '백련 수련석',
                        rarity: 'LEGENDARY',
                        imageUrl: SUPPLY_ART.jadeSeal,
                        badgeCountText: '3개',
                        statsChips: ['오행 단련', '스킬 승급'],
                        description: '오행 단련과 S/SS 전술 스킬 승급에 사용하는 핵심 수련 재화입니다.',
                        price: 240,
                        canBuy: gold >= 240,
                        onBuy: () => onBuySupply('STONES'),
                        onInspectArt: () =>
                          inspectGeneric({
                            title: '백련 수련석',
                            hanja: '石',
                            subtitle: '군수 보급품 · 은화 240 (3개)',
                            badge: '제련·승급 재화',
                            accentColor: '#F5B041',
                            imageUrl: SUPPLY_ART.jadeSeal,
                            summary: '장비 제련 강화, 오행 단련, 전술 스킬 승급 및 2세 훈육에 두루 사용되는 핵심 수련 재화입니다.',
                            sourceText: '보물·군수 상점, 치소 시장, 전역 노획',
                          }),
                      })}
                    </div>

                    {onBuyHorseItem && (
                      <div className="space-y-3 pt-2 border-t border-[#7D3A2A]/60">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs @xl:text-sm font-extrabold text-[#FFEBC4]">
                              치소 마구간 물품 · 먹이 · 발굽(편자) · 마패
                            </h4>
                            <p className="text-[11px] text-[#E6C7A3]">
                              구입한 물품은 [치소 경영 → 마구간]에서 군마 소환·레벨업·말굽 단련·스킬 재부여에 사용합니다.
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-4 gap-2.5 @2xl:gap-3">
                          {(
                            [
                              { type: 'HORSE_SUMMON' as const, rarity: 'EPIC' as Rarity, chips: ['일마·명마 소환', '마구간 소환'] },
                              { type: 'HORSE_FEED' as const, rarity: 'COMMON' as Rarity, chips: ['EXP +60', '호감도 +6'] },
                              { type: 'HORSE_SEONCHO' as const, rarity: 'RARE' as Rarity, chips: ['호감도 +15', 'EXP +50'] },
                              { type: 'HORSE_CARROT' as const, rarity: 'EPIC' as Rarity, chips: ['명마·옥토 +30', 'EXP +65'] },
                              { type: 'HORSE_DAEBAK_COIN' as const, rarity: 'LEGENDARY' as Rarity, chips: ['특훈 진화 주화', '등급 승급'] },
                              { type: 'HORSE_HOOF' as const, rarity: 'RARE' as Rarity, chips: ['편자 +1강', '회피·방어·이동'] },
                              { type: 'HORSE_RETRAIN' as const, rarity: 'LEGENDARY' as Rarity, chips: ['10종 스킬풀', '4스킬 재부여'] },
                            ]
                          ).map(({ type, rarity, chips }) => {
                            const def = HORSE_ITEM_DEFS[type];
                            const owned = horseItems[def.bagKey] ?? 0;
                            return renderEventShopCard({
                              key: `horse_${type}`,
                              title: def.name,
                              rarity,
                              badgeCountText: `보유 ${owned}`,
                              statsChips: chips,
                              description: def.summary,
                              price: def.price,
                              canBuy: gold >= def.price,
                              onBuy: () => onBuyHorseItem(type),
                              onInspectArt: () =>
                                inspectGeneric({
                                  title: def.name,
                                  hanja: '馬',
                                  subtitle: `치소 마구간 물품 · 보유 ${owned}개 · 은화 ${def.price}`,
                                  badge: chips[0],
                                  accentColor: '#F5C469',
                                  imageUrl: SUPPLY_ART.supply,
                                  summary: def.summary,
                                  details: chips,
                                  sourceText: '보물·군수 상점, 치소 시장',
                                }),
                            });
                          })}
                        </div>
                      </div>
                    )}
                    {onOpenTrainingGround && (
                      <div className="rounded-xl border border-[#7E5A2F] bg-[#1E150F]/95 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#F6D78A]">
                            연무장 전용 보급품 · 능력 강화 상점 · 특성강화
                          </div>
                          <div className="text-[11px] text-[#C8B89A]">
                            출정용 연무 보급품, 전군 스탯 상점 및 연무 증표 기반 회피·치명·마방·리덕션 특성은 연무장에서 이용할 수 있습니다.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={onOpenTrainingGround}
                          className="px-3 py-1.5 rounded-lg bg-[#8A2B20] hover:bg-[#A43427] border border-[#E5BC66]/70 text-xs font-bold text-[#FFF3D8] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          연무장으로 이동
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {shopPortal === 'ROULETTE' && (
                  <div data-testid="roulette-panel" className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#7D3A2A]/60">
                      <div>
                        <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                          <Dices className="w-4 h-4 text-[#F5C469]" />
                          군웅 통합 랜덤 룰렛 (한정 보물 2종 · 전술 비서 · 성혼보주 · 능력 병서)
                        </h3>
                        <p className="text-[11px] text-[#E6C7A3]">
                          기존 비서 뽑기와 보주 뽑기를 통합한 룰렛입니다. 매 회전마다 룰렛 전용 보물 2종이 새롭게 선정되며 능력치를 올리는 병서도 함께 출현합니다.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {onOpenWarehouseSkillBooks && (
                          <button
                            type="button"
                            onClick={onOpenWarehouseSkillBooks}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5B85C]/80 bg-[#2B150E] hover:bg-[#3F1E14] text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                          >
                            <Package className="w-3.5 h-3.5 text-[#F5B041]" />
                            창고 비서실 ({totalStoredSkillBooks}권)
                          </button>
                        )}
                        {onOpenHeroRoster && (
                          <button
                            type="button"
                            onClick={onOpenHeroRoster}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#A855F7]/80 bg-[#251335] hover:bg-[#361D4D] text-[11px] font-bold text-[#E9D5FF] cursor-pointer whitespace-nowrap"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#D8B4FE]" />
                            장수 육성 (보주·병서)
                          </button>
                        )}
                        {onOpenTrainingGround && (
                          <button
                            type="button"
                            onClick={onOpenTrainingGround}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#4CA97E]/80 bg-[#152B21] hover:bg-[#1E3F30] text-[11px] font-bold text-[#9AF0C4] cursor-pointer whitespace-nowrap"
                          >
                            <Target className="w-3.5 h-3.5 text-[#5ED098]" />
                            연무장
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Featured 2 Roulette-Exclusive Treasures */}
                    <div className="rounded-xl bg-gradient-to-br from-[#2B1410] via-[#211015] to-[#170D14] border-2 border-[#D4A853]/75 p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#9E2B20] border border-[#F5D27D] text-[10.5px] font-black text-[#FFF5DC]">
                            이번 회전 한정 보물 2종
                          </span>
                          <span className="text-xs font-bold text-[#FFE8B3]">
                            지금 룰렛에서만 획득 가능!
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#7CE4AF] font-semibold">
                          <RefreshCw className="w-3 h-3" />
                          룰렛을 돌릴 때마다 8종 중 새로운 2종으로 교체됩니다
                        </span>
                      </div>

                      <div className="grid grid-cols-1 @lg:grid-cols-2 gap-2.5">
                        {activeFeaturedIds.map((tplId) => {
                          const tpl = ITEM_TEMPLATES[tplId];
                          if (!tpl) return null;
                          const ownedCnt = weaponOwnedCounts[tplId] ?? 0;
                          const statChips = Object.entries(tpl.baseStats).map(
                            ([k, v]) => `${STAT_LABEL_KO[k] ?? k.toUpperCase()} +${v}`
                          );
                          return (
                            <div
                              key={tpl.id}
                              data-testid={`roulette-featured-${tpl.id}`}
                              className="p-2.5 rounded-lg bg-[#160C0E]/90 border border-[#C6933E]/70 flex items-start gap-3"
                            >
                              <button
                                type="button"
                                onClick={() => setDetailTemplate(tpl)}
                                className="shrink-0 cursor-pointer hover:scale-[1.04] transition-transform"
                              >
                                <ItemArt
                                  src={tpl.imageUrl}
                                  name={tpl.name}
                                  rarity={tpl.rarity}
                                  slot={tpl.slot}
                                  weaponType={tpl.weaponType}
                                  size="sm"
                                />
                              </button>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setDetailTemplate(tpl)}
                                    className="text-xs @sm:text-sm font-extrabold text-[#FFE4A0] hover:underline truncate text-left cursor-pointer"
                                  >
                                    {tpl.name}
                                  </button>
                                  <span
                                    className="text-[10px] font-black px-1.5 py-0.5 rounded bg-black/50 shrink-0"
                                    style={{ color: RARITY_COLORS[tpl.rarity] }}
                                  >
                                    {RARITY_KO[tpl.rarity]} · {ownedCnt}점 보유
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {statChips.map((c) => (
                                    <span
                                      key={c}
                                      className="px-1.5 py-0.5 rounded bg-[#2B1D16] border border-[#6E4F32] text-[10px] font-mono-num text-[#F5DEC0]"
                                    >
                                      {c}
                                    </span>
                                  ))}
                                </div>
                                {tpl.treasureSkills && tpl.treasureSkills.length > 0 && (
                                  <div className="flex flex-wrap gap-1 pt-0.5">
                                    {tpl.treasureSkills.map((sk) => (
                                      <button
                                        key={sk.id}
                                        type="button"
                                        onClick={() => setSkillModalState({ template: tpl, skillId: sk.id })}
                                        className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#1F4B32] border border-[#54B87E] text-[#E9FFF2] hover:brightness-110 cursor-pointer"
                                      >
                                        보물 스킬: {sk.name}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Roulette Control Box */}
                    <div className="rounded-xl bg-[#240D0B]/95 border border-[#7E5233] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-[11px] text-[#D7BFA0]">보유 자산 요약</div>
                          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#FFF2D6]">
                            <span>
                              전술 비서{' '}
                              <strong className="text-[#78C2FF] font-mono-num">{totalStoredSkillBooks}권</strong>
                            </span>
                            <span>
                              성혼보주{' '}
                              <strong className="text-[#D8B4FE] font-mono-num">{totalOrbsOwned}개</strong>
                            </span>
                            <span>
                              능력 병서{' '}
                              <strong className="text-[#7CE4AF] font-mono-num">{totalMilitaryBooksOwned}권</strong>
                            </span>
                            <span>
                              슬롯 확장권{' '}
                              <strong className="text-[#38BDF8] font-mono-num">
                                {totalSlotItemsOwned}개 (일{normalizedSlotItems.COMMON}·고{normalizedSlotItems.ADVANCED}·희{normalizedSlotItems.RARE})
                              </strong>
                            </span>
                          </div>
                          <div className="text-[11px] text-[#F5D689]">
                            10연 회전 시 한정 보물 · 전설/S 비서 · 슬롯 확장권 · 상급+ 보주 · 고급+ 병서 중 최소 1개 확정!
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 w-full @sm:w-auto">
                          <button
                            type="button"
                            data-testid="roulette-spin-1"
                            disabled={!onSpinRoulette || gold < ROULETTE_PRICES.SINGLE}
                            onClick={() => {
                              if (!onSpinRoulette) return;
                              const res = onSpinRoulette(1);
                              if (res.ok) {
                                setRouletteResults(res.results);
                                setRouletteFeedback(
                                  `룰렛 1회 회전 완료! (${res.results[0]?.title ?? ''}) · 다음 한정 보물 2종이 교체되었습니다.`
                                );
                              } else {
                                setRouletteFeedback(res.reason ?? '은화가 부족합니다.');
                              }
                            }}
                            className={`flex-1 @sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 @sm:px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                              onSpinRoulette && gold >= ROULETTE_PRICES.SINGLE
                                ? 'bg-[#2A425E] hover:bg-[#355375] border border-[#6BB5F5]/70 text-[#EAF4FF] cursor-pointer'
                                : 'bg-[#2A1D1B] text-[#7E6B64] cursor-not-allowed'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#78C2FF]" />
                            1회 돌리기 ({ROULETTE_PRICES.SINGLE}은)
                          </button>

                          <button
                            type="button"
                            data-testid="roulette-spin-10"
                            disabled={!onSpinRoulette || gold < ROULETTE_PRICES.TEN}
                            onClick={() => {
                              if (!onSpinRoulette) return;
                              const res = onSpinRoulette(10);
                              if (res.ok) {
                                setRouletteResults(res.results);
                                setRouletteFeedback(
                                  `룰렛 10연 회전 완료! (10개 획득 · 다음 한정 보물 2종으로 교체됨)`
                                );
                              } else {
                                setRouletteFeedback(res.reason ?? '은화가 부족합니다.');
                              }
                            }}
                            className={`flex-1 @sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 @sm:px-4 py-2 rounded-lg text-xs font-extrabold transition-all whitespace-nowrap ${
                              onSpinRoulette && gold >= ROULETTE_PRICES.TEN
                                ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 text-[#1C1108] cursor-pointer shadow'
                                : 'bg-[#2A1D1B] text-[#7E6B64] cursor-not-allowed'
                            }`}
                          >
                            <Dices className="w-3.5 h-3.5" />
                            10연 돌리기 ({ROULETTE_PRICES.TEN.toLocaleString()}은 · 고급+ 확정)
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[#DFC8AA] pt-2 border-t border-[#54281E]">
                        <span>룰렛 확률:</span>
                        <span className="text-[#F5C469] font-bold">
                          전용 보물 2종 {ROULETTE_CATEGORY_WEIGHTS.EXCLUSIVE_ITEM}%
                        </span>
                        <span className="text-[#78C2FF] font-bold">
                          전술 비서 {ROULETTE_CATEGORY_WEIGHTS.SKILL_BOOK}%
                        </span>
                        <span className="text-[#D8B4FE] font-bold">
                          성혼보주 {ROULETTE_CATEGORY_WEIGHTS.ORB}%
                        </span>
                        <span className="text-[#7CE4AF] font-bold">
                          능력 병서 {ROULETTE_CATEGORY_WEIGHTS.MILITARY_BOOK}%
                        </span>
                        <span className="text-[#38BDF8] font-bold">
                          슬롯 확장권 {ROULETTE_CATEGORY_WEIGHTS.GRADE_SLOT_ITEM}%
                        </span>
                      </div>
                    </div>

                    {rouletteFeedback && (
                      <div className="px-3.5 py-2 rounded-lg border border-[#E5B85C]/70 bg-[#251310] text-xs font-semibold text-[#FFEBC4] flex items-center justify-between gap-2">
                        <span>{rouletteFeedback}</span>
                        <button
                          type="button"
                          onClick={() => setRouletteFeedback(null)}
                          className="text-[#C7B398] hover:text-white cursor-pointer"
                        >
                          닫기
                        </button>
                      </div>
                    )}

                    {rouletteResults.length > 0 && (
                      <div
                        data-testid="roulette-results"
                        className="rounded-xl border-2 border-[#E5B85C]/85 bg-[#1D0F0E] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#FFE39C]">
                          <span>랜덤 룰렛 보상 ({rouletteResults.length}개 획득)</span>
                          <button
                            type="button"
                            onClick={() => setRouletteResults([])}
                            className="text-[#C7B398] hover:text-white cursor-pointer"
                          >
                            결과 닫기
                          </button>
                        </div>

                        <div className="grid grid-cols-2 @lg:grid-cols-5 gap-2">
                          {rouletteResults.map((res, idx) => {
                            const kindStyle =
                              res.kind === 'EXCLUSIVE_ITEM'
                                ? { tag: '전용 보물', border: '#F5C469', text: '#FFE8A3', bg: '#2C1B0D' }
                                : res.kind === 'SKILL_BOOK'
                                ? { tag: '전술 비서', border: '#6EB4F2', text: '#CFE9FF', bg: '#111D2B' }
                                : res.kind === 'GRADE_SLOT_ITEM'
                                ? { tag: GRADE_SLOT_ITEM_LABELS[res.slotTier ?? 'COMMON'], border: '#38BDF8', text: '#E0F2FE', bg: '#0E1F2D' }
                                : res.kind === 'ORB'
                                ? { tag: '성혼보주', border: '#C084FC', text: '#F0DBFF', bg: '#1D1229' }
                                : { tag: '능력 병서', border: '#5ED098', text: '#D4FFE8', bg: '#10241A' };
                            return (
                              <button
                                key={`${res.kind}_${res.title}_${idx}`}
                                type="button"
                                onClick={() => {
                                  if (res.itemTemplateId) {
                                    inspectItem(res.itemTemplateId);
                                  } else if (res.skillId) {
                                    inspectSkill(res.skillId);
                                  } else if (res.orbGrade) {
                                    inspectOrb(res.orbGrade);
                                  } else {
                                    inspectGeneric({
                                      title: res.title,
                                      subtitle: kindStyle.tag,
                                      accentColor: kindStyle.border,
                                      imageUrl: SUPPLY_ART.book,
                                      summary: res.subtitle,
                                      sourceText: '군웅 통합 랜덤 룰렛 획득',
                                    });
                                  }
                                }}
                                className="p-2.5 rounded-lg border flex flex-col justify-between gap-1 text-left cursor-pointer hover:brightness-115 transition-all"
                                style={{
                                  borderColor: kindStyle.border,
                                  backgroundColor: kindStyle.bg,
                                }}
                              >
                                <div className="flex items-center justify-between gap-1 w-full">
                                  <span
                                    className="text-[10px] font-extrabold"
                                    style={{ color: kindStyle.border }}
                                  >
                                    {kindStyle.tag}
                                  </span>
                                  {res.isHighlight && (
                                    <span className="px-1 rounded bg-[#9E2B20] text-[#FFF3D4] text-[10.5px] font-black">
                                      대박
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs font-bold truncate w-full" style={{ color: kindStyle.text }}>
                                  {res.title}
                                </div>
                                <div className="text-[10px] text-[#D2C2AD] truncate w-full">{res.subtitle}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* All 8 Roulette-Exclusive Items Pool */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#F5D689]">
                        룰렛 전용 보물 전체 목록 ({ROULETTE_EXCLUSIVE_ITEM_IDS.length}종 · 매 회전 2종 랜덤 출현)
                      </div>
                      <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2">
                        {ROULETTE_EXCLUSIVE_ITEM_IDS.map((tplId) => {
                          const tpl = ITEM_TEMPLATES[tplId];
                          if (!tpl) return null;
                          const isFeatured = activeFeaturedIds.includes(tplId);
                          return (
                            <button
                              key={tplId}
                              type="button"
                              onClick={() => setDetailTemplate(tpl)}
                              className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                                isFeatured
                                  ? 'bg-[#2C1911] border-[#F5C469] shadow'
                                  : 'bg-[#190F0E]/85 border-[#593A2B] hover:border-[#9E7749]'
                              }`}
                            >
                              <ItemArt
                                src={tpl.imageUrl}
                                name={tpl.name}
                                rarity={tpl.rarity}
                                slot={tpl.slot}
                                weaponType={tpl.weaponType}
                                size="xs"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-extrabold text-[#FFF1D4] truncate">
                                    {tpl.name}
                                  </span>
                                  {isFeatured && (
                                    <span className="px-1 py-0.5 rounded bg-[#9E2B20] text-[10.5px] font-black text-[#FFE8B3] shrink-0">
                                      출현중
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-[#C8B297] truncate">
                                  {tpl.weaponFeatureTitle ?? tpl.specialEffect}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Orbs + Military Books + Tactical Skills Pool Summary */}
                    <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#1A1221] border border-[#4E3566] p-3 space-y-2">
                        <div className="text-xs font-bold text-[#E9D5FF]">
                          성혼보주 5등급 (무력·지력·통솔·민첩 영구 상승)
                        </div>
                        <div className="grid grid-cols-5 gap-1.5">
                          {ORB_GRADES.map((grade) => {
                            const def = ORB_DEFS[grade];
                            return (
                              <button
                                key={grade}
                                type="button"
                                onClick={() => inspectOrb(grade)}
                                title={`${def.name} 상세 보기`}
                                className="p-2 rounded bg-[#120B1A] border border-[#3E2A54] hover:border-[#C084FC] flex flex-col items-center text-center gap-1 cursor-pointer transition-colors"
                              >
                                <OrbArt grade={grade} size="xs" />
                                <span className="text-[10px] font-bold text-[#FAF5FF]">
                                  {def.name.replace(' 성혼보주', '')}
                                </span>
                                <span className="text-[10px] font-mono-num text-[#86EFAC]">
                                  +{def.statGain}
                                </span>
                                <span className="text-[10.5px] font-mono-num text-[#FDE047]">
                                  {normalizedOrbBag[grade]}개
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#122019] border border-[#2F5E45] p-3 space-y-2">
                        <div className="text-xs font-bold text-[#A5F3CC] flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5" />
                          능력치 수련 병서 4등급 (룰렛 드롭 추가)
                        </div>
                        <div className="grid grid-cols-2 @sm:grid-cols-4 gap-1.5">
                          {(['LOW', 'MID', 'HIGH', 'LEGEND'] as MilitaryBookGrade[]).map((grade) => {
                            const def = MILITARY_BOOK_DROPS[grade];
                            const cnt = droppedMilitaryBooks[grade] ?? 0;
                            return (
                              <button
                                key={grade}
                                type="button"
                                onClick={() =>
                                  inspectGeneric({
                                    title: def.name,
                                    subtitle: `능력치 수련 병서 · 보유 ${cnt}권`,
                                    badge: `+${def.expGain.toLocaleString()} EXP`,
                                    accentColor: def.color,
                                    imageUrl: SUPPLY_ART.book,
                                    summary: def.description,
                                    sourceText: '군웅 통합 랜덤 룰렛, 전역 승리 드롭',
                                  })
                                }
                                className="p-2 rounded bg-[#0D1712] border border-[#2A4E3B] hover:border-[#5ED098] space-y-0.5 text-left cursor-pointer transition-colors"
                              >
                                <div className="text-[11px] font-extrabold" style={{ color: def.color }}>
                                  {def.name}
                                </div>
                                <div className="text-[10px] font-mono-num text-[#9EE493]">
                                  +{def.expGain.toLocaleString()} EXP
                                </div>
                                <div className="text-[10px] font-mono-num text-[#FDE047]">
                                  보유 {cnt}권
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#F5D689]">
                        룰렛 전술 비서 스킬 풀 ({basicSkills.length}종 · 장수당 최대 6개 장착)
                      </div>
                      <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-2">
                        {basicSkills.map((sk) => {
                          const gradeColor = getSkillGradeColor(sk.baseGrade);
                          return (
                            <button
                              key={sk.id}
                              type="button"
                              onClick={() => inspectSkill(sk.id)}
                              className="p-2.5 rounded-lg bg-[#EBE2CC] border border-[#7A6645] hover:border-[#D4A853] flex items-start gap-2.5 text-[#2D2114] text-left cursor-pointer transition-colors"
                            >
                              <ItemArt
                                src={SUPPLY_ART.scroll}
                                name={sk.name}
                                rarity={sk.baseGrade === 'S' ? 'LEGENDARY' : sk.baseGrade === 'A' ? 'EPIC' : 'RARE'}
                                size="xs"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-extrabold text-[#23170D] truncate">
                                    {sk.name}
                                  </span>
                                  <span
                                    className="text-[10.5px] font-mono-num font-black px-1.5 py-0.5 rounded bg-[#23160E] shrink-0"
                                    style={{ color: gradeColor }}
                                  >
                                    {sk.baseGrade}등급
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#4E3C2A] mt-0.5 line-clamp-2">{sk.description}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {shopPortal === 'FORMATION_GACHA' && (
                  <div data-testid="formation-gacha-panel" className={compact ? 'space-y-2.5' : 'space-y-4'}>
                    <div className="rounded-xl bg-gradient-to-r from-[#231B13] via-[#1B140E] to-[#231B13] border-2 border-[#8F7043] p-4 space-y-3 shadow-lg">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3826] pb-2.5">
                        <div>
                          <h2 className="text-sm @2xl:text-base font-extrabold text-[#FFF3D6] flex items-center gap-2">
                            <Compass className="w-4 h-4 text-[#F5C469]" />
                            <span>진형 소환 · 진형 조각 획득</span>
                          </h2>
                          <p className="text-[11px] text-[#CBB89A] mt-0.5">
                            모든 장수는 기본적으로 추행진(錐行陣)을 사용합니다. 뽑기로 해금한 진형은 장수당 최대 1개까지 추가 장착 가능하며, 확률적으로 진형 조각을 획득해 연무장에서 진형 제작 및 극살류 무기 변환에 사용합니다.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num">
                          <span className="px-2.5 py-1 rounded bg-[#140F0B] border border-[#6E5333] text-[#F5D689]">
                            진형 조각 <strong data-testid="formation-fragment-count">{formationFragments}</strong>개
                          </span>
                          <span className="px-2.5 py-1 rounded bg-[#140F0B] border border-[#4F94D4]/60 text-[#93C5FD]">
                            해금 진형 <strong>{unlockedFormations.length}/12</strong>종
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          data-testid="formation-gacha-1"
                          disabled={!onPullFormationGacha || gold < FORMATION_GACHA_SINGLE_COST}
                          onClick={() => {
                            if (!onPullFormationGacha) return;
                            const res = onPullFormationGacha(1);
                            setFormationGachaResult(res);
                            setFormationGachaFeedback(res.message);
                          }}
                          className={`min-h-[46px] px-4 py-2.5 rounded-lg border font-extrabold text-xs flex items-center justify-between transition-all ${
                            onPullFormationGacha && gold >= FORMATION_GACHA_SINGLE_COST
                              ? 'bg-gradient-to-b from-[#3B2A1A] to-[#261B10] hover:brightness-110 border-[#D4A853] text-[#FFF3D6] cursor-pointer shadow'
                              : 'bg-[#17120E] border-[#382C20] text-[#7D6C58] cursor-not-allowed'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Dices className="w-4 h-4 text-[#F5C469]" />
                            <span>1회 진형 뽑기</span>
                          </span>
                          <span className="font-mono-num text-[#F5D689]">
                            은화 {FORMATION_GACHA_SINGLE_COST.toLocaleString()}
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="formation-gacha-10"
                          disabled={!onPullFormationGacha || gold < FORMATION_GACHA_TEN_COST}
                          onClick={() => {
                            if (!onPullFormationGacha) return;
                            const res = onPullFormationGacha(10);
                            setFormationGachaResult(res);
                            setFormationGachaFeedback(res.message);
                          }}
                          className={`min-h-[46px] px-4 py-2.5 rounded-lg border font-extrabold text-xs flex items-center justify-between transition-all ${
                            onPullFormationGacha && gold >= FORMATION_GACHA_TEN_COST
                              ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] hover:brightness-110 border-[#FFE08A] text-[#1A120A] cursor-pointer shadow'
                              : 'bg-[#17120E] border-[#382C20] text-[#7D6C58] cursor-not-allowed'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4" />
                            <span>10연 진형 뽑기 (10% 할인 · 조각 보정)</span>
                          </span>
                          <span className="font-mono-num">
                            은화 {FORMATION_GACHA_TEN_COST.toLocaleString()}
                          </span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#DFC8AA]">
                        <span>
                          배출 확률: 정예 7대 진형 76% · 비전 4대 진형 24% · 60% 확률 진형 조각(2~5개) 드롭 · 중복 시 조각 전환
                        </span>
                        {onOpenTrainingGround && (
                          <button
                            type="button"
                            onClick={onOpenTrainingGround}
                            className="px-2.5 py-1 rounded bg-[#272019] hover:bg-[#382E23] border border-[#8F7043] text-[#F5D689] font-bold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            연무장 진형·극살 제작소 이동
                          </button>
                        )}
                      </div>

                      {formationGachaFeedback && (
                        <div
                          data-testid="formation-gacha-feedback"
                          className="rounded-lg bg-[#1A261C] border border-[#5ED098]/70 px-3 py-2 text-xs font-bold text-[#B8F7D0]"
                        >
                          {formationGachaFeedback}
                        </div>
                      )}
                    </div>

                    {formationGachaResult && formationGachaResult.entries.length > 0 && (
                      <div className="rounded-xl bg-[#18120D] border border-[#6E5333] p-3.5 space-y-2.5">
                        <div className="text-xs font-bold text-[#F5D689]">
                          소환 결과 ({formationGachaResult.pullCount}회 · 획득 조각 +{formationGachaResult.totalFragmentsGained})
                        </div>
                        <div className="grid grid-cols-2 @sm:grid-cols-5 gap-2">
                          {formationGachaResult.entries.map((entry) => {
                            const totalFrags = entry.fragmentsGained + entry.bonusFragments;
                            return (
                              <button
                                key={`${entry.index}-${entry.formationId}`}
                                type="button"
                                onClick={() => inspectFormation(entry.formationId)}
                                className={`rounded-lg border p-2 flex flex-col gap-1 text-left cursor-pointer hover:border-[#F5D689] transition-colors ${
                                  entry.isNewUnlock
                                    ? 'bg-[#251E10] border-[#F5C469]'
                                    : 'bg-[#120E0A] border-[#453424]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1 w-full">
                                  <FormationShapeIcon formationId={entry.formationId} active={entry.isNewUnlock} className="w-4 h-4 shrink-0" />
                                  <span
                                    className={`text-[10px] font-bold ${
                                      entry.isNewUnlock ? 'text-[#F5D689]' : 'text-[#A89780]'
                                    }`}
                                  >
                                    {entry.isNewUnlock ? '신규 해금' : entry.rarityLabel}
                                  </span>
                                </div>
                                <div className="text-xs font-extrabold text-[#FFF3D6] truncate w-full">
                                  {entry.formationName}
                                </div>
                                {totalFrags > 0 && (
                                  <div className="text-[10.5px] font-mono-num text-[#86EFAC]">
                                    조각 +{totalFrags}
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="rounded-xl bg-[#16110C] border border-[#4E3B29] p-3.5 space-y-2">
                      <div className="text-xs font-bold text-[#E6CE9E]">
                        소환 진형 풀 ({FORMATION_GACHA_POOL.length}종 · 추행진은 전 장수 기본 보유)
                      </div>
                      <div className="grid grid-cols-2 @sm:grid-cols-3 @2xl:grid-cols-4 gap-2">
                        {FORMATION_GACHA_POOL.map((fid) => {
                          const f = FORMATIONS[fid];
                          const unlocked = unlockedFormations.includes(fid);
                          return (
                            <button
                              key={fid}
                              type="button"
                              onClick={() => inspectFormation(fid)}
                              className={`rounded-lg border p-2.5 flex items-start gap-2 text-left cursor-pointer hover:border-[#E5BC66] transition-colors ${
                                unlocked
                                  ? 'bg-[#16221A] border-[#4D8F63]'
                                  : 'bg-[#120E0B] border-[#3B2E22] opacity-85'
                              }`}
                            >
                              <FormationShapeIcon formationId={fid} active={unlocked} className="w-5 h-5 shrink-0 mt-0.5" />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-bold text-[#FFF3D6] truncate">{f.name}</span>
                                  <span className={`text-[10px] font-bold shrink-0 ${unlocked ? 'text-[#6FE3A8]' : 'text-[#A0907A]'}`}>
                                    {unlocked ? '보유' : '미보유'}
                                  </span>
                                </div>
                                <div className="text-[10px] text-[#C8B598] truncate">{f.roleTag}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {shopPortal === 'HONOR' && (
                  <div data-testid="honor-shop-panel" className={compact ? 'space-y-2.5' : 'space-y-4'}>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#7D3A2A]/60">
                      <div>
                        <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                          <Trophy className="w-4 h-4 text-[#F5C469]" />
                          위명 공훈 교환소 (천하 위명으로 정예 물자 조달)
                        </h3>
                        <p className="text-[11px] text-[#E6C7A3]">
                          전장과 치소에서 쌓은 위명(名聲)을 승급 인장·명장비결·상급 병서·제련석 등 핵심 자원으로 교환합니다.
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-[#190F0B] border border-[#7E5A35] text-xs font-mono-num font-bold text-[#5ED098]">
                        보유 위명 {fame.toLocaleString()}
                      </span>
                    </div>

                    {honorFeedback && (
                      <div className="px-3 py-2 rounded-lg bg-[#231512] border border-[#D4A853]/70 text-xs font-semibold text-[#FFF2D6]">
                        {honorFeedback}
                      </div>
                    )}

                    <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-3">
                      {[
                        {
                          id: 'honor_seals',
                          title: '공훈 승급 인장 팩',
                          rarity: 'LEGENDARY' as Rarity,
                          cost: 120,
                          desc: '무장 등급 승급에 필수적인 승급 인장 3개 조달',
                          rewardLabel: '승급 인장 ×3',
                        },
                        {
                          id: 'honor_master',
                          title: '명장 비결 서고함',
                          rarity: 'MYTHIC' as Rarity,
                          cost: 150,
                          desc: '공손찬 명장 스킬 레벨업에 필요한 명장비결 120권',
                          rewardLabel: '명장비결 +120',
                        },
                        {
                          id: 'honor_manuals',
                          title: '병법 교본 보급함',
                          rarity: 'EPIC' as Rarity,
                          cost: 110,
                          desc: '부대 전직 및 특수 병종 해금용 병종 교본 2개',
                          rewardLabel: '병종 교본 ×2',
                        },
                        {
                          id: 'honor_wine',
                          title: '궁중 두강주 하사품',
                          rarity: 'EPIC' as Rarity,
                          cost: 100,
                          desc: '장수 친화도 및 인연 결속을 크게 높이는 두강주 2병',
                          rewardLabel: '두강주 ×2',
                        },
                        {
                          id: 'honor_stones',
                          title: '공방 제련 철강 팩',
                          rarity: 'RARE' as Rarity,
                          cost: 140,
                          desc: '보물 제련 강화에 쓰이는 수련 제련석 12개 + 철광 45',
                          rewardLabel: '제련석 ×12 · 철광 +45',
                        },
                        {
                          id: 'honor_high_books',
                          title: '상급 병서 고전함',
                          rarity: 'LEGENDARY' as Rarity,
                          cost: 180,
                          desc: '장수 능력치를 영구 수련하는 상급 병서 2권',
                          rewardLabel: '상급 병서 ×2',
                        },
                      ].map((bundle) => {
                        const canAfford = fame >= bundle.cost && Boolean(onBuyHonorBundle);
                        return (
                          <div
                            key={bundle.id}
                            className="rounded-xl border border-[#7E5A35] bg-[#1E1012]/90 p-3.5 flex flex-col justify-between gap-2.5 shadow"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                inspectGeneric({
                                  title: bundle.title,
                                  subtitle: `위명 공훈 교환소 · 위명 ${bundle.cost}`,
                                  badge: bundle.rewardLabel,
                                  accentColor: RARITY_COLORS[bundle.rarity],
                                  imageUrl: SUPPLY_ART.jadeSeal,
                                  summary: bundle.desc,
                                  sourceText: '위명 공훈 교환소',
                                })
                              }
                              className="space-y-1 text-left cursor-pointer hover:opacity-90"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-extrabold text-[#FFF3D6] hover:underline">{bundle.title}</span>
                                <span
                                  className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40 border border-white/10"
                                  style={{ color: RARITY_COLORS[bundle.rarity] }}
                                >
                                  {RARITY_KO[bundle.rarity]}
                                </span>
                              </div>
                              <div className="text-xs font-bold text-[#86EFAC]">{bundle.rewardLabel}</div>
                              <p className="text-[11px] text-[#D8C7B0] leading-snug">{bundle.desc}</p>
                            </button>
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => {
                                if (!onBuyHonorBundle) return;
                                const res = onBuyHonorBundle(bundle.id);
                                setHonorFeedback(res.message);
                              }}
                              className={`w-full py-2 px-3 rounded-lg text-xs font-extrabold transition-all flex items-center justify-between ${
                                canAfford
                                  ? 'bg-gradient-to-b from-[#9E2B20] to-[#6E1A12] hover:brightness-110 border border-[#E7BC66] text-[#FFF3D4] cursor-pointer'
                                  : 'bg-[#2A1D1B] border border-[#47332A] text-[#7E6B64] cursor-not-allowed'
                              }`}
                            >
                              <span className="font-mono-num">위명 {bundle.cost}</span>
                              <span>{canAfford ? '공훈 교환' : '위명 부족'}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {detailTemplate && (
        <TreasureDetailModal
          template={detailTemplate}
          ownedCount={weaponOwnedCounts[detailTemplate.id] ?? 0}
          gold={gold}
          canBuy={Boolean(onBuyItem) && gold >= detailTemplate.price}
          onBuy={
            onBuyItem
              ? () => {
                  onBuyItem(detailTemplate.id);
                }
              : undefined
          }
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
