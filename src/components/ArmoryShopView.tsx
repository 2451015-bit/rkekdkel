import React, { useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Sparkles,
  ArrowRight,
  Package,
  Dices,
  Coins,
  Swords,
  User,
  Trophy,
} from 'lucide-react';
import {
  ITEM_TEMPLATES,
  ORB_DEFS,
  ORB_GACHA_PRICES,
  ORB_GRADES,
  ORB_STAT_BONUS_CAP,
  SKILLS,
  SUPPLY_ART,
} from '../data/gameData';
import {
  EquipmentCategory,
  HorseItemBag,
  HorseItemType,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  OrbBag,
  OrbGrade,
  Rarity,
  SkillGachaPullResult,
  WeaponType,
} from '../types/game';
import {
  HORSE_ITEM_DEFS,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillGradeColor,
  normalizeOrbBag,
} from '../utils/combatMath';
import { ItemArt } from './ItemArt';
import { OrbArt } from './OrbArt';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';

interface ArmoryShopViewProps {
  gold: number;
  stones: number;
  fame?: number;
  inventory?: InventoryItem[];
  storedSkillBooks?: Record<string, number>;
  horseItems?: HorseItemBag;
  orbBag?: OrbBag;
  openSkillGachaNonce?: number;
  openTreasureShopNonce?: number;
  onBuyItem?: (templateId: string) => void;
  onBuySupply: (type: 'MANUAL' | 'WINE' | 'STONES') => void;
  onBuyHorseItem?: (type: HorseItemType) => void;
  onBuyHonorBundle?: (bundleId: string) => { ok: boolean; message: string };
  onPullSkillGacha: (count: 1 | 10) => SkillGachaPullResult[];
  onPullOrbGacha?: (count: 1 | 10) => { ok: boolean; rolledGrades: OrbGrade[]; reason?: string };
  onOpenWarehouseSkillBooks?: () => void;
  onOpenHeroRoster?: () => void;
  compact?: boolean;
}

type ShopPortalId = 'WEAPONS' | 'SUPPLIES' | 'SKILL_GACHA' | 'ORB_GACHA' | 'HONOR';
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
  COMMON: '#9EA4B0',
  RARE: '#4F94D4',
  EPIC: '#B277E0',
  LEGENDARY: '#D4A853',
  MYTHIC: '#FF5E3A',
};

const RARITY_RIBBON_BG: Record<Rarity, string> = {
  COMMON: 'linear-gradient(135deg, #525B69 0%, #313740 100%)',
  RARE: 'linear-gradient(135deg, #2B6CB0 0%, #1A4373 100%)',
  EPIC: 'linear-gradient(135deg, #8B3EC9 0%, #562185 100%)',
  LEGENDARY: 'linear-gradient(135deg, #D9821E 0%, #9E3019 100%)',
  MYTHIC: 'linear-gradient(135deg, #E53E3E 0%, #7B1113 100%)',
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
  horseItems = { feed: 0, hoof: 0, summonTicket: 0, retrainScroll: 0 },
  orbBag,
  openSkillGachaNonce = 0,
  openTreasureShopNonce = 0,
  onBuyItem,
  onBuySupply,
  onBuyHorseItem,
  onBuyHonorBundle,
  onPullSkillGacha,
  onPullOrbGacha,
  onOpenWarehouseSkillBooks,
  onOpenHeroRoster,
  compact = false,
}) => {
  const [shopPortal, setShopPortal] = useState<ShopPortalId>(() =>
    openSkillGachaNonce > 0 ? 'SKILL_GACHA' : 'WEAPONS'
  );
  const [weaponRarityFilter, setWeaponRarityFilter] = useState<WeaponRarityFilter>('ALL');
  const [gearCategoryFilter, setGearCategoryFilter] = useState<GearCategoryFilter>('ALL');
  const [gachaResults, setGachaResults] = useState<SkillGachaPullResult[]>([]);
  const [orbGachaResults, setOrbGachaResults] = useState<OrbGrade[]>([]);
  const [orbGachaFeedback, setOrbGachaFeedback] = useState<string | null>(null);
  const [honorFeedback, setHonorFeedback] = useState<string | null>(null);
  const [detailTemplate, setDetailTemplate] = useState<ItemTemplate | null>(null);
  const [skillModalState, setSkillModalState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);

  useEffect(() => {
    if (openSkillGachaNonce > 0) {
      setShopPortal('SKILL_GACHA');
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

  const totalStoredSkillBooks = useMemo(
    () => Object.values(storedSkillBooks).reduce((acc, n) => acc + (n || 0), 0),
    [storedSkillBooks]
  );

  const treasureTemplates = useMemo(
    () => Object.values(ITEM_TEMPLATES).filter((tpl) => tpl.slot !== 'TROOP' && tpl.slot !== 'FLAG'),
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
    { id: 'WEAPONS', label: '보물 상점', sub: `무기·방어구·서적·투구·장갑·반지·배·전마 ${treasureTemplates.length}종` },
    { id: 'SUPPLIES', label: '보급품 상점', sub: '교본 · 명주 · 수련석 · 마구간 물품' },
    { id: 'SKILL_GACHA', label: '비서 뽑기', sub: `기본 스킬 ${basicSkills.length}종` },
    { id: 'ORB_GACHA', label: '보주 뽑기', sub: `성혼보주 5등급 · 보유 ${totalOrbsOwned}개` },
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
    } = params;

    return (
      <div
        key={key}
        className="rounded-[6px] overflow-hidden border border-[#6B5738] shadow-[0_6px_16px_rgba(0,0,0,0.45)] flex flex-col justify-between"
        style={{
          background: 'linear-gradient(180deg, #EDE4CF 0%, #DFD3B6 100%)',
        }}
      >
        <div
          className="px-3 py-1.5 flex items-center justify-between gap-2 border-b border-[#635235]"
          style={{
            background: 'linear-gradient(180deg, #8A764F 0%, #6D5B3C 100%)',
          }}
        >
          <span className="text-[13px] font-extrabold text-[#FFF7E2] truncate drop-shadow-sm">
            {title}
          </span>
          <span
            className="text-[10px] font-black px-1.5 py-0.5 rounded bg-black/35 border border-white/15 shrink-0"
            style={{ color: rarity === 'COMMON' ? '#EAE6DF' : RARITY_COLORS[rarity] }}
          >
            {RARITY_KO[rarity]}
          </span>
        </div>

        <div className={`${compact ? 'px-2.5 pt-2 pb-1.5 gap-1.5' : 'px-3 pt-3 pb-2 gap-2'} flex flex-col items-center text-center flex-1`}>
          <div className="relative p-1 rounded-lg bg-[#2A1D12] border-2 border-[#B38E4B] shadow-inner">
            <ItemArt
              src={imageUrl}
              name={title}
              rarity={rarity}
              slot={slot}
              weaponType={weaponType}
              size={compact ? 'md' : 'lg'}
            />
            <div
              className="absolute -top-1 -left-1 px-1 py-[1px] rounded-tl rounded-br text-[9px] font-black text-[#FFF5DC] border border-[#F5D27D]/60 shadow"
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
    <div className={compact ? 'space-y-2.5' : 'space-y-4'}>
      <div className={`flex flex-col @xl:flex-row @xl:items-center justify-between ${compact ? 'gap-2 p-2.5' : 'gap-3 p-3'} rounded-xl bg-gradient-to-r from-[#2A1310] via-[#1C191F] to-[#1A1311] border border-[#6E492D]`}>
        <div className="flex items-center gap-2">
          <div className={`inline-flex items-center gap-1.5 ${compact ? 'px-3 py-1 text-[11px]' : 'px-4 py-1.5 text-xs'} rounded-md font-bold bg-gradient-to-b from-[#E5B85C] to-[#BC882E] text-[#1C1108] shadow`}>
            <ShoppingBag className="w-3.5 h-3.5" />
            군웅 상점 · 보물 및 비서 뽑기
          </div>
          <span className="text-[11px] text-[#D7BFA0] hidden @lg:inline">
            명품 보물 무기, 전장 보급품과 삼국지 기본 스킬 비서를 획득할 수 있습니다.
          </span>
        </div>

        <div className={`flex flex-wrap items-center ${compact ? 'gap-1.5 text-[11px]' : 'gap-3 text-xs'} font-mono-num text-[#DFD1BA]`}>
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
        className={`relative rounded-2xl overflow-hidden border-2 border-[#7A522C] ${compact ? 'p-2' : 'p-3 @2xl:p-5'} shadow-[0_18px_48px_rgba(0,0,0,0.75)]`}
        style={{
          background:
            'radial-gradient(circle at 20% 10%, rgba(189,75,44,0.28), transparent 45%), radial-gradient(circle at 85% 20%, rgba(229,184,92,0.18), transparent 42%), linear-gradient(180deg, #27131A 0%, #190F14 55%, #120B0D 100%)',
        }}
      >
        <div className="relative mx-auto max-w-[1160px]">
          <div
            className={`relative rounded-t-xl border-x-2 border-t-4 border-[#5E4124] ${compact ? 'px-2.5 py-2 gap-2' : 'px-4 py-3 gap-3'} flex flex-wrap items-center justify-between`}
            style={{
              background: 'linear-gradient(180deg, #3D2618 0%, #26150E 100%)',
              boxShadow: 'inset 0 2px 0 rgba(255,222,155,0.22)',
            }}
          >
            <div className="hidden @xl:flex items-center gap-2 text-[11px] font-semibold text-[#E8CFA1]">
              <Sparkles className="w-3.5 h-3.5 text-[#F5C469]" />
              <span>보물 상점 · 보급 · 비서 뽑기</span>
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

          <div className="grid grid-cols-12 rounded-b-xl overflow-hidden border-2 border-t-0 border-[#5E4124] shadow-2xl">
            <aside
              className="col-span-12 @xl:col-span-3 p-2.5 @xl:p-3 flex @xl:flex-col justify-between gap-2 overflow-x-auto @xl:overflow-visible border-b @xl:border-b-0 @xl:border-r border-[#5C3A22]"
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
                        setGachaResults([]);
                        setOrbGachaResults([]);
                        setOrbGachaFeedback(null);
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
              className={`col-span-12 @xl:col-span-9 relative ${compact ? 'p-2.5' : 'p-3.5 @2xl:p-5'}`}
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
                              { id: 'ALL', label: '전체' },
                              { id: 'MYTHIC', label: '신화' },
                              { id: 'LEGENDARY', label: '전설' },
                              { id: 'EPIC', label: '영웅' },
                              { id: 'RARE', label: '희귀' },
                            ] as const
                          ).map((tab) => {
                            const active = weaponRarityFilter === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setWeaponRarityFilter(tab.id)}
                                className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                                  active
                                    ? 'bg-[#6F2A22] border-[#F2C96B] text-[#FFF3D6]'
                                    : 'bg-[#28110F]/80 border-[#644230] text-[#CFB69A] hover:text-[#FFF0D6]'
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

                        return (
                          <div
                            key={wpn.id}
                            data-testid={`treasure-card-${wpn.id}`}
                            className="relative rounded-[6px] overflow-hidden border border-[#6B5738] shadow-[0_8px_20px_rgba(0,0,0,0.5)] flex flex-col justify-between"
                            style={{
                              background: 'linear-gradient(180deg, #EFE6D3 0%, #DED2B7 100%)',
                            }}
                          >
                            {/* Top Bronze Header Bar + Hanging "보물" Ribbon */}
                            <div
                              className="relative px-3 py-1.5 flex items-center justify-center border-b border-[#635235]"
                              style={{
                                background: 'linear-gradient(180deg, #8B764F 0%, #6B583A 100%)',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => setDetailTemplate(wpn)}
                                className="text-[13px] @sm:text-sm font-extrabold text-[#FFF8E6] tracking-wide truncate pr-6 hover:underline cursor-pointer"
                              >
                                {wpn.name}
                              </button>

                              {/* Vertical "보물" corner ribbon matching IMG_8600 */}
                              <div
                                className="absolute top-0 right-1.5 px-1.5 pt-1 pb-1.5 text-[10px] leading-tight font-black text-[#FFF3D8] rounded-b-xs border-x border-b border-[#E5B85C]/50 shadow-md flex flex-col items-center"
                                style={{
                                  background:
                                    wpn.rarity === 'MYTHIC'
                                      ? 'linear-gradient(180deg, #B91C1C 0%, #6D0F0F 100%)'
                                      : wpn.rarity === 'LEGENDARY'
                                      ? 'linear-gradient(180deg, #8E2C22 0%, #611711 100%)'
                                      : wpn.rarity === 'EPIC'
                                      ? 'linear-gradient(180deg, #6A3394 0%, #441C63 100%)'
                                      : 'linear-gradient(180deg, #2D5C94 0%, #1B3B63 100%)',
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
                                className="relative group p-1 rounded-lg bg-[#27190E] border-2 border-[#C79C4A] shadow-[0_4px_12px_rgba(0,0,0,0.45)] cursor-pointer transition-transform hover:scale-[1.03] active:scale-95"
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
                                  className="px-1.5 py-0.5 rounded text-[10px] font-black border"
                                  style={{
                                    color: '#FFF6E0',
                                    background: RARITY_RIBBON_BG[wpn.rarity],
                                    borderColor: '#C79C4A',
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

                              {/* "스킬 정보" Divider + Green Clickable Skill Pills matching IMG_8600 */}
                              <div className="w-full space-y-1.5 pt-0.5">
                                <div className="flex items-center gap-2 text-[11px] font-bold text-[#4A3B2B]">
                                  <span className="flex-1 h-px bg-[#C4B493]" />
                                  <span>스킬 정보</span>
                                  <span className="flex-1 h-px bg-[#C4B493]" />
                                </div>

                                <div className="w-full rounded bg-[#D6CAB0] border border-[#BEB091] px-2 py-2 flex flex-wrap items-center justify-center gap-1.5 min-h-[38px]">
                                  {treasureSkills.map((sk) => (
                                    <button
                                      key={sk.id}
                                      type="button"
                                      data-testid={`treasure-skill-pill-${wpn.id}-${sk.id}`}
                                      onClick={() =>
                                        setSkillModalState({ template: wpn, skillId: sk.id })
                                      }
                                      className="px-2.5 py-0.5 rounded text-[11px] font-extrabold text-[#F5FFF7] border border-[#4FA872] shadow-xs hover:brightness-115 active:scale-95 cursor-pointer transition-all"
                                      style={{
                                        background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                      }}
                                    >
                                      {sk.name}
                                    </button>
                                  ))}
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
                                className="w-full px-3 py-2 flex items-center justify-center gap-1.5 border-t border-[#7F2A22]"
                                style={{
                                  background: 'linear-gradient(180deg, #5C1A16 0%, #3A0E0C 100%)',
                                }}
                              >
                                <span className="text-[11px] font-extrabold text-[#FFD7C8] whitespace-nowrap">
                                  성채 공방 제작 전용 (상점 구매 불가)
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
                      })}
                    </div>

                    {onBuyHorseItem && (
                      <div className="space-y-3 pt-2 border-t border-[#7D3A2A]/60">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs @xl:text-sm font-extrabold text-[#FFEBC4]">
                              성채 마구간 물품 · 먹이 · 발굽(편자) · 마패
                            </h4>
                            <p className="text-[11px] text-[#E6C7A3]">
                              구입한 물품은 [성채 경영 → 마구간]에서 군마 소환·레벨업·말굽 단련·스킬 재부여에 사용합니다.
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-4 gap-2.5 @2xl:gap-3">
                          {(
                            [
                              { type: 'HORSE_SUMMON' as const, rarity: 'EPIC' as Rarity, chips: ['랜덤 4스킬', '마구간 소환'] },
                              { type: 'HORSE_FEED' as const, rarity: 'COMMON' as Rarity, chips: ['EXP +60', 'Lv.1~10 육성'] },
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
                            });
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {shopPortal === 'SKILL_GACHA' && (
                  <div data-testid="skill-gacha-panel" className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#7D3A2A]/60">
                      <div>
                        <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                          <Dices className="w-4 h-4 text-[#F5C469]" />
                          비서 뽑기 (삼국지 기본 스킬 · 창고 자동 보관)
                        </h3>
                        <p className="text-[11px] text-[#E6C7A3]">
                          뽑은 비서는 창고 [스킬 비서]에 보관되며, 원하는 장수에게 전수하거나 중복 시 등급 승급이 가능합니다.
                        </p>
                      </div>

                      {onOpenWarehouseSkillBooks && (
                        <button
                          type="button"
                          onClick={onOpenWarehouseSkillBooks}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5B85C]/80 bg-[#2B150E] hover:bg-[#3F1E14] text-xs font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                        >
                          <Package className="w-3.5 h-3.5 text-[#F5B041]" />
                          창고 비서실 ({totalStoredSkillBooks}권)
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="rounded-xl bg-[#240D0B]/90 border border-[#7E5233] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-[11px] text-[#D7BFA0]">자동 보관 시스템</div>
                          <div className="text-sm font-bold text-[#FFF2D6]">
                            창고 [스킬 비서] 보관 중:{' '}
                            <span className="text-[#F5C469] font-mono-num">{totalStoredSkillBooks}권</span>
                          </div>
                          <div className="text-[11px] text-[#7CE4AF]">
                            전설 미만(C~S) 비서는 창고에서 [병서 잔편]으로 분해 후 10개로 랜덤 비서 변환 가능
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 w-full @sm:w-auto">
                          <button
                            type="button"
                            disabled={gold < 180}
                            onClick={() => setGachaResults(onPullSkillGacha(1))}
                            className={`flex-1 @sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 @sm:px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                              gold >= 180
                                ? 'bg-[#2A425E] hover:bg-[#355375] border border-[#6BB5F5]/70 text-[#EAF4FF] cursor-pointer'
                                : 'bg-[#2A1D1B] text-[#7E6B64] cursor-not-allowed'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#78C2FF]" />
                            1회 뽑기 (180은)
                          </button>

                          <button
                            type="button"
                            disabled={gold < 1600}
                            onClick={() => setGachaResults(onPullSkillGacha(10))}
                            className={`flex-1 @sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 @sm:px-4 py-2 rounded-lg text-xs font-extrabold transition-all whitespace-nowrap ${
                              gold >= 1600
                                ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 text-[#1C1108] cursor-pointer shadow'
                                : 'bg-[#2A1D1B] text-[#7E6B64] cursor-not-allowed'
                            }`}
                          >
                            <Dices className="w-3.5 h-3.5" />
                            10연 뽑기 (1,600은 · A+ 확정)
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[#DFC8AA] pt-2 border-t border-[#54281E]">
                        <span>비서 등급 확률:</span>
                        <span className="text-[#FF7862] font-bold">전설등급 4%</span>
                        <span className="text-[#F5C469] font-bold">S등급 16%</span>
                        <span className="text-[#C794F0] font-bold">A등급 28%</span>
                        <span className="text-[#6EB4F2] font-bold">B등급 28%</span>
                        <span className="text-[#B8BEC9] font-bold">C등급 24%</span>
                      </div>
                    </div>

                    {gachaResults.length > 0 && (
                      <div
                        data-testid="skill-gacha-results"
                        className="rounded-xl border-2 border-[#E5B85C]/80 bg-[#23100E] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#FFE39C]">
                          <span>창고 자동 보관 완료 ({gachaResults.length}권 획득)</span>
                          <div className="flex items-center gap-3">
                            {onOpenWarehouseSkillBooks && (
                              <button
                                type="button"
                                onClick={onOpenWarehouseSkillBooks}
                                className="text-[#7CE4AF] hover:underline cursor-pointer"
                              >
                                창고에서 바로 전수·분해하기 →
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setGachaResults([])}
                              className="text-[#C7B398] hover:text-white cursor-pointer"
                            >
                              결과 닫기
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 @lg:grid-cols-5 gap-2">
                          {gachaResults.map((res, idx) => {
                            const gradeColor = getSkillBookGradeColor(res.pulledGrade);
                            return (
                              <div
                                key={`${res.skillId}_${idx}`}
                                className="p-2.5 rounded-lg bg-[#160B0A] border flex flex-col justify-between gap-1.5"
                                style={{ borderColor: `${gradeColor}99` }}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className="text-[10.5px] font-mono-num font-black"
                                    style={{ color: gradeColor }}
                                  >
                                    {getSkillBookGradeLabel(res.pulledGrade)}
                                  </span>
                                  <span className="text-[10px] font-bold text-[#7CE4AF]">
                                    창고 보관
                                  </span>
                                </div>
                                <div className="text-xs font-bold text-[#FFF3DD] truncate">{res.skillName}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#F5D689]">
                        비서 뽑기 기본 스킬 풀 ({basicSkills.length}종)
                      </div>
                      <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
                        {basicSkills.map((sk) => {
                          const gradeColor = getSkillGradeColor(sk.baseGrade);
                          return (
                            <div
                              key={sk.id}
                              className="p-2.5 rounded-lg bg-[#EBE2CC] border border-[#7A6645] flex items-start gap-2.5 text-[#2D2114]"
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
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {shopPortal === 'ORB_GACHA' && (
                  <div data-testid="orb-gacha-panel" className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#7D3A2A]/60">
                      <div>
                        <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[#D8B4FE]" />
                          성혼보주 뽑기 (장수 능력치 영구 강화 구슬 · 등급 랜덤)
                        </h3>
                        <p className="text-[11px] text-[#E6C7A3]">
                          신비로운 구슬 형태의 성혼보주를 무작위 등급으로 소환합니다. 획득한 보주는 [장수 육성]에서 능력치(무력·지력·통솔·민첩)에 각인할 수 있습니다.
                        </p>
                      </div>

                      {onOpenHeroRoster && (
                        <button
                          type="button"
                          onClick={onOpenHeroRoster}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#A855F7]/80 bg-[#251335] hover:bg-[#361D4D] text-xs font-bold text-[#E9D5FF] cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#D8B4FE]" />
                          장수 능력치 각인하러 가기
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="rounded-xl bg-[#1D1126]/90 border border-[#6E4499] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-[11px] text-[#C4B5FD]">보유 성혼보주</div>
                          <div className="text-sm font-bold text-[#FAF5FF]">
                            총 보유량:{' '}
                            <span className="text-[#FDE047] font-mono-num">{totalOrbsOwned}개</span>
                          </div>
                          <div className="text-[11px] text-[#A5F3FC]">
                            스탯별 최대 +{ORB_STAT_BONUS_CAP}까지 각인 가능 · 10연 뽑기 시 상급(영웅)+ 보주 최소 1개 확정
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 w-full @sm:w-auto">
                          <button
                            type="button"
                            data-testid="orb-gacha-pull-1"
                            disabled={!onPullOrbGacha || gold < ORB_GACHA_PRICES.SINGLE}
                            onClick={() => {
                              if (!onPullOrbGacha) return;
                              const res = onPullOrbGacha(1);
                              if (res.ok) {
                                setOrbGachaResults(res.rolledGrades);
                                setOrbGachaFeedback(
                                  `${ORB_DEFS[res.rolledGrades[0]].name}(능력치 +${ORB_DEFS[res.rolledGrades[0]].statGain}) 소환 완료!`
                                );
                              } else {
                                setOrbGachaFeedback(res.reason ?? '은화가 부족합니다.');
                              }
                            }}
                            className={`flex-1 @sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 @sm:px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                              onPullOrbGacha && gold >= ORB_GACHA_PRICES.SINGLE
                                ? 'bg-[#3B2654] hover:bg-[#4D326E] border border-[#C084FC]/70 text-[#F5E9FF] cursor-pointer'
                                : 'bg-[#2A1D1B] text-[#7E6B64] cursor-not-allowed'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#D8B4FE]" />
                            1회 뽑기 ({ORB_GACHA_PRICES.SINGLE}은)
                          </button>

                          <button
                            type="button"
                            data-testid="orb-gacha-pull-10"
                            disabled={!onPullOrbGacha || gold < ORB_GACHA_PRICES.TEN}
                            onClick={() => {
                              if (!onPullOrbGacha) return;
                              const res = onPullOrbGacha(10);
                              if (res.ok) {
                                setOrbGachaResults(res.rolledGrades);
                                setOrbGachaFeedback(`성혼보주 10연 소환 완료!`);
                              } else {
                                setOrbGachaFeedback(res.reason ?? '은화가 부족합니다.');
                              }
                            }}
                            className={`flex-1 @sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 @sm:px-4 py-2 rounded-lg text-xs font-extrabold transition-all whitespace-nowrap ${
                              onPullOrbGacha && gold >= ORB_GACHA_PRICES.TEN
                                ? 'bg-gradient-to-b from-[#9333EA] to-[#6B21A8] hover:brightness-110 border border-[#E9D5FF]/70 text-[#FAF5FF] cursor-pointer shadow'
                                : 'bg-[#2A1D1B] text-[#7E6B64] cursor-not-allowed'
                            }`}
                          >
                            <Dices className="w-3.5 h-3.5" />
                            10연 뽑기 ({ORB_GACHA_PRICES.TEN.toLocaleString()}은 · 상급+ 확정)
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[#DFC8AA] pt-2 border-t border-[#4B2D63]">
                        <span>보주 등급 확률:</span>
                        <span className="text-[#FF7862] font-bold">신화 2% (+12)</span>
                        <span className="text-[#FDE047] font-bold">전설 8% (+7)</span>
                        <span className="text-[#D8B4FE] font-bold">상급 22% (+4)</span>
                        <span className="text-[#7DD3FC] font-bold">중급 34% (+2)</span>
                        <span className="text-[#CBD5E1] font-bold">하급 34% (+1)</span>
                      </div>
                    </div>

                    {orbGachaFeedback && orbGachaResults.length > 0 && (
                      <div
                        data-testid="orb-gacha-results"
                        className="rounded-xl border-2 border-[#C084FC]/80 bg-[#1B1026] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#F3E8FF]">
                          <span>{orbGachaFeedback} ({orbGachaResults.length}개 획득)</span>
                          <div className="flex items-center gap-3">
                            {onOpenHeroRoster && (
                              <button
                                type="button"
                                onClick={onOpenHeroRoster}
                                className="text-[#7CE4AF] hover:underline cursor-pointer"
                              >
                                장수 육성에서 각인하기 →
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setOrbGachaResults([]);
                                setOrbGachaFeedback(null);
                              }}
                              className="text-[#C4B5FD] hover:text-white cursor-pointer"
                            >
                              결과 닫기
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 @sm:grid-cols-5 gap-2">
                          {orbGachaResults.map((grade, idx) => {
                            const def = ORB_DEFS[grade];
                            return (
                              <div
                                key={`${grade}_${idx}`}
                                className="p-2.5 rounded-lg bg-[#120B1A] border border-[#5B3D7A] flex flex-col items-center text-center gap-1.5"
                              >
                                <OrbArt grade={grade} size="sm" />
                                <div className="text-[11px] font-bold text-[#FAF5FF]">{def.name}</div>
                                <div className="text-[10.5px] font-mono-num font-bold text-[#9EE493]">
                                  능력치 +{def.statGain}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#F5D689]">
                        성혼보주 등급 도감 & 현재 보유량
                      </div>
                      <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-5 gap-2.5">
                        {ORB_GRADES.map((grade) => {
                          const def = ORB_DEFS[grade];
                          const qty = normalizedOrbBag[grade];
                          return (
                            <div
                              key={grade}
                              className="p-3 rounded-lg bg-[#1A1221] border border-[#4E3566] flex flex-col items-center text-center gap-2"
                            >
                              <OrbArt grade={grade} size="md" />
                              <div>
                                <div className="text-xs font-extrabold text-[#FAF5FF]">{def.name}</div>
                                <div className="text-[10px] text-[#C4B5FD]">{def.hanja}</div>
                              </div>
                              <div className="text-xs font-mono-num font-bold text-[#86EFAC]">
                                선택 능력치 +{def.statGain}
                              </div>
                              <p className="text-[10.5px] text-[#CDBEE0] leading-snug">{def.description}</p>
                              <div className="mt-auto px-2 py-0.5 rounded bg-[#120B1A] border border-[#3E2A54] text-[11px] font-mono-num font-bold text-[#FDE047]">
                                보유 {qty}개
                              </div>
                            </div>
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
                          전장과 성채에서 쌓은 위명(名聲)을 승급 인장·명장비결·상급 병서·제련석 등 핵심 자원으로 교환합니다.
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
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-extrabold text-[#FFF3D6]">{bundle.title}</span>
                                <span
                                  className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40 border border-white/10"
                                  style={{ color: RARITY_COLORS[bundle.rarity] }}
                                >
                                  {RARITY_KO[bundle.rarity]}
                                </span>
                              </div>
                              <div className="text-xs font-bold text-[#86EFAC]">{bundle.rewardLabel}</div>
                              <p className="text-[11px] text-[#D8C7B0] leading-snug">{bundle.desc}</p>
                            </div>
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
