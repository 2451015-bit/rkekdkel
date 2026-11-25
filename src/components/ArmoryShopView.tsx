import React, { useEffect, useMemo, useState } from 'react';
import {
  Hammer,
  ShoppingBag,
  Trash2,
  Shield,
  Swords,
  BookOpen,
  Compass,
  Check,
  Sparkles,
  ArrowRight,
  Package,
  Dices,
  HelpCircle,
  X,
  Coins,
} from 'lucide-react';
import { HERO_TEMPLATES, ITEM_TEMPLATES, SKILLS, SUPPLY_ART, TROOP_CLASSES } from '../data/gameData';
import { HeroInstance, InventoryItem, ItemSlot, Rarity, SkillGachaPullResult } from '../types/game';
import {
  getHeroActiveTroopClass,
  getHeroMasterGrade,
  getItemStatsWithUpgrade,
  getPromotionLabel,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillGradeColor,
  isZhaoyunAwakened,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

interface ArmoryShopViewProps {
  inventory: InventoryItem[];
  roster: Record<string, HeroInstance>;
  gold: number;
  stones: number;
  unlockedSkillBooks: string[];
  storedSkillBooks?: Record<string, number>;
  openSkillGachaNonce?: number;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onUpgradeItem: (instanceId: string) => void;
  onSalvageItem: (instanceId: string) => void;
  onBuyItem: (templateId: string) => void;
  onBuySupply: (type: 'MANUAL' | 'WINE' | 'STONES') => void;
  onBuySkillBook?: (skillId: string, targetHeroId: string) => void;
  onPullSkillGacha: (count: 1 | 10) => SkillGachaPullResult[];
  onOpenWarehouseSkillBooks?: () => void;
}

type GearSlot = Exclude<ItemSlot, 'TROOP'>;
type RarityFilter = 'ALL' | Rarity;
type ShopPortalId = 'SUPPLIES' | 'SKILL_GACHA' | GearSlot;

const RARITY_ORDER: Record<Rarity, number> = {
  LEGENDARY: 0,
  EPIC: 1,
  RARE: 2,
  COMMON: 3,
};

const RARITY_COLORS: Record<Rarity, string> = {
  COMMON: '#9EA4B0',
  RARE: '#4F94D4',
  EPIC: '#B277E0',
  LEGENDARY: '#D4A853',
};

const RARITY_RIBBON_BG: Record<Rarity, string> = {
  COMMON: 'linear-gradient(135deg, #525B69 0%, #313740 100%)',
  RARE: 'linear-gradient(135deg, #2B6CB0 0%, #1A4373 100%)',
  EPIC: 'linear-gradient(135deg, #8B3EC9 0%, #562185 100%)',
  LEGENDARY: 'linear-gradient(135deg, #D9821E 0%, #9E3019 100%)',
};

const RARITY_KO: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
};

const SLOT_KO: Record<GearSlot, string> = {
  WEAPON: '무기',
  ARMOR: '갑옷',
  RELIC: '서적 · 보물',
  MOUNT: '말 (명마)',
};

const SLOT_SHORT: Record<GearSlot, string> = {
  WEAPON: '무기',
  ARMOR: '갑옷',
  RELIC: '서적',
  MOUNT: '말',
};

const STAT_LABEL_KO: Record<string, string> = {
  atk: '공격',
  def: '방어',
  mag: '책략',
  spd: '속도',
  hp: '병력',
  crit: '치명',
  evade: '회피',
};

export const ArmoryShopView: React.FC<ArmoryShopViewProps> = ({
  inventory,
  roster,
  gold,
  stones,
  storedSkillBooks = {},
  openSkillGachaNonce = 0,
  onEquipItem,
  onUpgradeItem,
  onSalvageItem,
  onBuyItem,
  onBuySupply,
  onPullSkillGacha,
  onOpenWarehouseSkillBooks,
}) => {
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<'SHOP' | 'EQUIP' | 'FORGE'>('SHOP');
  const [shopPortal, setShopPortal] = useState<ShopPortalId>(() =>
    openSkillGachaNonce > 0 ? 'SKILL_GACHA' : 'SUPPLIES'
  );
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroList[0]?.id ?? '');
  const [slotFilter, setSlotFilter] = useState<GearSlot | 'ALL'>('WEAPON');
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('ALL');
  const [gachaResults, setGachaResults] = useState<SkillGachaPullResult[]>([]);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewPoolTab, setPreviewPoolTab] = useState<'CURRENT' | 'ALL'>('ALL');

  useEffect(() => {
    if (openSkillGachaNonce > 0) {
      setSubTab('SHOP');
      setShopPortal('SKILL_GACHA');
    }
  }, [openSkillGachaNonce]);

  const activeHero = roster[selectedHeroId] ?? heroList[0];
  const totalStoredSkillBooks = useMemo(
    () => Object.values(storedSkillBooks).reduce((acc, n) => acc + (n || 0), 0),
    [storedSkillBooks]
  );

  const { ownerIdMap, ownerNameMap } = useMemo(() => {
    const idMap = new Map<string, string>();
    const nameMap = new Map<string, string>();
    for (const h of heroList) {
      for (const id of Object.values(h.equippedItems)) {
        if (id) {
          idMap.set(id, h.id);
          nameMap.set(id, HERO_TEMPLATES[h.id].name);
        }
      }
    }
    return { ownerIdMap: idMap, ownerNameMap: nameMap };
  }, [heroList]);

  const gearInventory = useMemo(
    () =>
      inventory
        .filter(
          (item) =>
            ITEM_TEMPLATES[item.templateId]?.slot &&
            ITEM_TEMPLATES[item.templateId].slot !== 'TROOP'
        )
        .sort((a, b) => {
          const ra = RARITY_ORDER[ITEM_TEMPLATES[a.templateId].rarity] ?? 9;
          const rb = RARITY_ORDER[ITEM_TEMPLATES[b.templateId].rarity] ?? 9;
          if (ra !== rb) return ra - rb;
          return b.upgradeLevel - a.upgradeLevel;
        }),
    [inventory]
  );

  const filteredInventory = useMemo(
    () =>
      gearInventory.filter((item) => {
        const tpl = ITEM_TEMPLATES[item.templateId];
        if (!tpl) return false;
        const slotMatch = slotFilter === 'ALL' || tpl.slot === slotFilter;
        const rarityMatch = rarityFilter === 'ALL' || tpl.rarity === rarityFilter;
        return slotMatch && rarityMatch;
      }),
    [gearInventory, slotFilter, rarityFilter]
  );

  const ownedGearCountByTemplate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of gearInventory) {
      map[item.templateId] = (map[item.templateId] ?? 0) + 1;
    }
    return map;
  }, [gearInventory]);

  const tacticalBooks = useMemo(
    () =>
      Object.values(SKILLS)
        .filter((s) => s.id.startsWith('tac_'))
        .sort((a, b) => {
          const order: Record<string, number> = { S: 0, A: 1, B: 2, C: 3 };
          return (order[a.baseGrade] ?? 9) - (order[b.baseGrade] ?? 9);
        }),
    []
  );

  const allShopGearItems = useMemo(
    () =>
      Object.values(ITEM_TEMPLATES)
        .filter((t) => t.slot !== 'TROOP')
        .sort((a, b) => {
          const ra = RARITY_ORDER[a.rarity] ?? 9;
          const rb = RARITY_ORDER[b.rarity] ?? 9;
          if (ra !== rb) return ra - rb;
          return b.price - a.price;
        }),
    []
  );

  const currentPortalPreviewItems = useMemo(() => {
    if (shopPortal === 'WEAPON' || shopPortal === 'ARMOR' || shopPortal === 'RELIC' || shopPortal === 'MOUNT') {
      return allShopGearItems.filter((it) => it.slot === shopPortal);
    }
    return allShopGearItems.slice(0, 15);
  }, [allShopGearItems, shopPortal]);

  const sidebarPortals: {
    id: ShopPortalId;
    label: string;
    sub: string;
    dot?: boolean;
  }[] = [
    { id: 'SUPPLIES', label: '보급품 진열대', sub: '교본 · 명주 · 석', dot: gold >= 180 },
    { id: 'SKILL_GACHA', label: '비서 뽑기 전각', sub: `${tacticalBooks.length}종 비서` },
    { id: 'WEAPON', label: '무기 · 신창 상점', sub: `${Object.values(ITEM_TEMPLATES).filter((i) => i.slot === 'WEAPON').length}종` },
    { id: 'ARMOR', label: '갑옷 · 전포 상점', sub: `${Object.values(ITEM_TEMPLATES).filter((i) => i.slot === 'ARMOR').length}종` },
    { id: 'RELIC', label: '서적 · 보물 상점', sub: `${Object.values(ITEM_TEMPLATES).filter((i) => i.slot === 'RELIC').length}종` },
    { id: 'MOUNT', label: '명마 · 적토 상점', sub: `${Object.values(ITEM_TEMPLATES).filter((i) => i.slot === 'MOUNT').length}종` },
  ];

  const renderRarityFilterBar = () => (
    <div className="flex flex-wrap items-center gap-1 p-1 bg-[#1A0E0C]/85 rounded-lg border border-[#7E5D35]/60">
      {(['ALL', 'LEGENDARY', 'EPIC', 'RARE', 'COMMON'] as RarityFilter[]).map((rf) => {
        const active = rarityFilter === rf;
        return (
          <button
            key={rf}
            type="button"
            onClick={() => setRarityFilter(rf)}
            className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              active
                ? 'bg-[#4E2318] border border-[#E5B85C]/80 shadow-sm'
                : 'text-[#C7B398] hover:text-[#FFF4DE]'
            }`}
            style={active ? { color: rf === 'ALL' ? '#FFF5DE' : RARITY_COLORS[rf] } : undefined}
          >
            {rf === 'ALL' ? '전체 등급' : RARITY_KO[rf]}
          </button>
        );
      })}
    </div>
  );

  // Event-Shop style Cream-Parchment Showcase Card
  const renderEventShopCard = (params: {
    key: string;
    title: string;
    rarity: Rarity;
    imageUrl?: string;
    slot?: ItemSlot;
    badgeCountText?: string;
    statsChips?: string[];
    effectText?: string;
    description: string;
    ownedCount?: number;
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
      badgeCountText,
      statsChips,
      effectText,
      description,
      ownedCount,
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
        {/* Olive-Bronze Top Header Strip */}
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

        {/* Center Framed Item Showcase + Details */}
        <div className="px-3 pt-3 pb-2 flex flex-col items-center text-center gap-2 flex-1">
          <div className="relative p-1 rounded-lg bg-[#2A1D12] border-2 border-[#B38E4B] shadow-inner">
            <ItemArt src={imageUrl} name={title} rarity={rarity} slot={slot} size="lg" />
            {/* Top-left Crimson/Rarity Corner Marker (matching 9_dd930517.PNG) */}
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

          {effectText && (
            <div className="text-[11px] font-bold text-[#145C3E] leading-snug">{effectText}</div>
          )}

          <p className="text-[11px] text-[#453524] leading-snug line-clamp-2">{description}</p>
        </div>

        {/* Owned Strip + Bottom Bronze Coin Purchase Bar */}
        <div className="pt-1">
          {ownedCount !== undefined && (
            <div className="px-3 pb-1 text-center text-[11px] font-mono-num font-semibold text-[#4A3928]">
              보유 수량: <strong className="text-[#23180E]">{ownedCount}개</strong>
            </div>
          )}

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

  const renderEquipmentShopCategory = (slot: GearSlot) => {
    const items = Object.values(ITEM_TEMPLATES)
      .filter((t) => t.slot === slot && (rarityFilter === 'ALL' || t.rarity === rarityFilter))
      .sort((a, b) => {
        const ra = RARITY_ORDER[a.rarity] ?? 9;
        const rb = RARITY_ORDER[b.rarity] ?? 9;
        if (ra !== rb) return ra - rb;
        return b.price - a.price;
      });

    return (
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-[#7D3A2A]/60">
          <div>
            <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4]">
              {SLOT_KO[slot]} 전속 진열대
            </h3>
            <p className="text-[11px] text-[#E6C7A3]">
              전설 → 영웅 → 희귀 → 일반 순으로 진열됩니다.
            </p>
          </div>
          {renderRarityFilterBar()}
        </div>

        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4 gap-3">
          {items.map((it) => {
            const canBuy = gold >= it.price;
            const ownedCnt = ownedGearCountByTemplate[it.id] ?? 0;
            const chips = Object.entries(it.baseStats).map(
              ([k, v]) => `${STAT_LABEL_KO[k] ?? k.toUpperCase()} +${v}`
            );

            return renderEventShopCard({
              key: it.id,
              title: it.name,
              rarity: it.rarity,
              imageUrl: it.imageUrl,
              slot: it.slot,
              statsChips: chips,
              effectText: it.specialEffect,
              description: it.description,
              ownedCount: ownedCnt,
              price: it.price,
              canBuy,
              onBuy: () => onBuyItem(it.id),
            });
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Mode Bar: 상점 / 장비 편성 / 대장간 제련 */}
      <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[#2A1310] via-[#1C191F] to-[#1A1311] border border-[#6E492D] p-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#120D0B] border border-[#473121] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setSubTab('SHOP')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'SHOP'
                ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] text-[#1C1108] shadow'
                : 'text-[#CBB89D] hover:text-[#FFF3D8]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            군웅 상점 (이벤트 진열대)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('EQUIP')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'EQUIP'
                ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] text-[#1C1108] shadow'
                : 'text-[#CBB89D] hover:text-[#FFF3D8]'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            4부위 장비 편성
          </button>
          <button
            type="button"
            onClick={() => setSubTab('FORGE')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'FORGE'
                ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] text-[#1C1108] shadow'
                : 'text-[#CBB89D] hover:text-[#FFF3D8]'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            무구 제련 · 분해
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono-num text-[#DFD1BA]">
          <span className="px-2.5 py-1 rounded bg-[#140E0C] border border-[#4E3824]">
            보유 무구 <strong className="text-[#FFF2D6]">{gearInventory.length}개</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-[#140E0C] border border-[#4E3824]">
            은화 <strong className="text-[#F2C15A]">{gold.toLocaleString()}</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-[#140E0C] border border-[#4E3824]">
            제련석 <strong className="text-[#63B3ED]">{stones}</strong>
          </span>
        </div>
      </div>

      {/* TAB 1 (DEFAULT): Crimson Pavilion Event-Shop Style Showcase */}
      {subTab === 'SHOP' && (
        <div
          data-testid="armory-shop-portal-hub"
          className="relative rounded-2xl overflow-hidden border-2 border-[#7A522C] p-3 @2xl:p-5 shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
          style={{
            background:
              'radial-gradient(circle at 20% 10%, rgba(189,75,44,0.28), transparent 45%), radial-gradient(circle at 85% 20%, rgba(229,184,92,0.18), transparent 42%), linear-gradient(180deg, #27131A 0%, #190F14 55%, #120B0D 100%)',
          }}
        >
          {/* Decorative Pavilion Roof Eaves + Circular Gold Medallion Header */}
          <div className="relative mx-auto max-w-[1160px]">
            <div
              className="relative rounded-t-xl border-x-2 border-t-4 border-[#5E4124] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
              style={{
                background: 'linear-gradient(180deg, #3D2618 0%, #26150E 100%)',
                boxShadow: 'inset 0 2px 0 rgba(255,222,155,0.22)',
              }}
            >
              {/* Left Info Label */}
              <div className="hidden @xl:flex items-center gap-2 text-[11px] font-semibold text-[#E8CFA1]">
                <Sparkles className="w-3.5 h-3.5 text-[#F5C469]" />
                <span>전장 보급 · 명품 특별 진열관</span>
              </div>

              {/* Center Medallion Plaque: 군 웅 상 점 */}
              <div className="flex items-center gap-1.5 mx-auto @xl:mx-0">
                {['군', '웅', '상', '점'].map((ch) => (
                  <div
                    key={ch}
                    className="w-8 h-8 @xl:w-9 @xl:h-9 rounded-full border-2 border-[#F3C86A] flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
                    style={{
                      background: 'radial-gradient(circle at 35% 30%, #D94126, #801912 78%)',
                    }}
                  >
                    <span className="font-display text-sm @xl:text-base font-black text-[#FFF2BE]">
                      {ch}
                    </span>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(true)}
                  className="ml-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#24130D] hover:bg-[#3A2016] border border-[#D4A853]/70 text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap shadow"
                  title="상점 전체 보상풀 미리보기"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#F5C469]" />
                  <span>보상 미리보기</span>
                </button>
              </div>

              {/* Right Live Currency */}
              <div className="flex items-center gap-2.5 text-xs font-mono-num">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#160D09] border border-[#805C33] text-[#F5D27B] font-bold">
                  <Coins className="w-3.5 h-3.5 text-[#F5B041]" />
                  {gold.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#160D09] border border-[#3B5F88] text-[#93C5FD] font-bold">
                  제련석 {stones}
                </span>
              </div>
            </div>

            {/* Pavilion Body: Left Sidebar Rail + Crimson Lacquered Showcase Frame */}
            <div className="grid grid-cols-12 rounded-b-xl overflow-hidden border-2 border-t-0 border-[#5E4124] shadow-2xl">
              {/* Left Sidebar Category Tabs (matching 9_dd930517.PNG left rail) */}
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
                        }}
                        className={`relative px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer flex items-center justify-between gap-2 whitespace-nowrap ${
                          active
                            ? 'border-l-4 border-[#F5C469] text-[#FFEEC8] shadow-md'
                            : 'text-[#C6AE94] hover:text-[#FFF0D4] hover:bg-white/5'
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
                        {tab.dot && (
                          <span className="w-2 h-2 rounded-full bg-[#E85442] shadow-[0_0_6px_#E85442] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="hidden @xl:block mt-4 pt-3 border-t border-[#4B2C20] space-y-1.5 text-[11px] text-[#C8B297]">
                  <div className="flex items-center justify-between">
                    <span>창고 비서</span>
                    <strong className="font-mono-num text-[#F5C469]">{totalStoredSkillBooks}권</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>보유 장비</span>
                    <strong className="font-mono-num text-[#E8DFCE]">{gearInventory.length}개</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPreviewModal(true)}
                    className="w-full mt-1 py-1.5 rounded bg-[#3A1B14] hover:bg-[#4F251B] border border-[#966D3D] text-[11px] font-bold text-[#F5D999] cursor-pointer"
                  >
                    총 보상풀 확인
                  </button>
                </div>
              </aside>

              {/* Main Crimson Showcase Pavilion Panel */}
              <div
                className="col-span-12 @xl:col-span-9 relative p-3.5 @2xl:p-5"
                style={{
                  background:
                    'linear-gradient(180deg, #5A1916 0%, #411110 45%, #2D0B0A 100%)',
                }}
              >
                {/* Top Red Silk Drape Swag Trim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-3 opacity-85"
                  style={{
                    background:
                      'repeating-radial-gradient(circle at 48px -4px, #8F251B 0, #8F251B 36px, #4D120D 38px, transparent 42px)',
                  }}
                />
                {/* Left & Right Decorative Hanging Lantern Accents */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden @3xl:flex flex-col gap-3 absolute left-1.5 top-5"
                >
                  {[0, 1, 2].map((l) => (
                    <span
                      key={l}
                      className="w-3 h-4 rounded-full bg-gradient-to-b from-[#F5573C] to-[#9E1C14] border border-[#F5C469]/70 shadow-[0_0_8px_rgba(245,98,66,0.55)]"
                    />
                  ))}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden @3xl:flex flex-col gap-3 absolute right-1.5 top-5"
                >
                  {[0, 1, 2].map((l) => (
                    <span
                      key={l}
                      className="w-3 h-4 rounded-full bg-gradient-to-b from-[#F5573C] to-[#9E1C14] border border-[#F5C469]/70 shadow-[0_0_8px_rgba(245,98,66,0.55)]"
                    />
                  ))}
                </div>

                {/* Showcase Content Area */}
                <div className="relative z-10 @3xl:px-3 pt-1">
                  {/* Portal 1: Strategic Supplies */}
                  {shopPortal === 'SUPPLIES' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#7D3A2A]/60">
                        <div>
                          <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4]">
                            전술 보급품 · 군수 상점
                          </h3>
                          <p className="text-[11px] text-[#E6C7A3]">
                            병종 훈련 교본, 두강주 명주, 백련 제련석을 상시 보급합니다.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 @md:grid-cols-3 gap-3.5">
                        {renderEventShopCard({
                          key: 'supply_manual',
                          title: '병종 훈련 교본',
                          rarity: 'RARE',
                          imageUrl: SUPPLY_ART.scroll,
                          badgeCountText: '1권',
                          statsChips: ['병종 해금', 'Lv.5~10 수련'],
                          description: '장수의 상위 병종 해금 및 변종 숙련도 수련에 사용합니다.',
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
                          title: '백련 제련석',
                          rarity: 'LEGENDARY',
                          imageUrl: SUPPLY_ART.jadeSeal,
                          badgeCountText: '3개',
                          statsChips: ['무구·군기 강화', '스킬 승급'],
                          description: '병종 군기와 무구 제련, S/SS 스킬 승급에 사용하는 핵심 재화입니다.',
                          price: 240,
                          canBuy: gold >= 240,
                          onBuy: () => onBuySupply('STONES'),
                        })}
                      </div>

                      {/* Featured Rare Treasures Row inside Supplies Showcase */}
                      <div className="pt-2 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-bold text-[#F5D689]">
                          <span>오늘의 추천 명품 · 바로 구매</span>
                          <button
                            type="button"
                            onClick={() => setShopPortal('WEAPON')}
                            className="inline-flex items-center gap-1 text-[11px] text-[#FFEBC4] hover:underline cursor-pointer"
                          >
                            무기 전체 보기
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-4 gap-3">
                          {allShopGearItems.slice(0, 4).map((it) =>
                            renderEventShopCard({
                              key: `feat_${it.id}`,
                              title: it.name,
                              rarity: it.rarity,
                              imageUrl: it.imageUrl,
                              slot: it.slot,
                              statsChips: Object.entries(it.baseStats).map(
                                ([k, v]) => `${STAT_LABEL_KO[k] ?? k.toUpperCase()} +${v}`
                              ),
                              effectText: it.specialEffect,
                              description: it.description,
                              ownedCount: ownedGearCountByTemplate[it.id] ?? 0,
                              price: it.price,
                              canBuy: gold >= it.price,
                              onBuy: () => onBuyItem(it.id),
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Portal 2: Skill Book Gacha */}
                  {shopPortal === 'SKILL_GACHA' && (
                    <div data-testid="skill-gacha-panel" className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#7D3A2A]/60">
                        <div>
                          <h3 className="text-sm @xl:text-base font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                            <Dices className="w-4 h-4 text-[#F5C469]" />
                            전술 스킬 비서 뽑기 (창고 자동 보관 · 전설 Lv.1~5 승급)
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

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={gold < 180}
                              onClick={() => setGachaResults(onPullSkillGacha(1))}
                              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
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
                              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold transition-all whitespace-nowrap ${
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
                          비서 뽑기 전술 스킬 풀 ({tacticalBooks.length}종)
                        </div>
                        <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
                          {tacticalBooks.map((sk) => {
                            const gradeColor = sk.gradeLabel ? '#C794F0' : getSkillGradeColor(sk.baseGrade);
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
                                      {sk.gradeLabel ?? `${sk.baseGrade}등급`}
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

                  {/* Portals 3..6: Equipment Category Showcases */}
                  {(shopPortal === 'WEAPON' ||
                    shopPortal === 'ARMOR' ||
                    shopPortal === 'RELIC' ||
                    shopPortal === 'MOUNT') &&
                    renderEquipmentShopCategory(shopPortal)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Dedicated 4-Slot Equipment Management UI */}
      {subTab === 'EQUIP' && activeHero && (
        <div className="grid grid-cols-12 gap-3 @2xl:gap-6 items-start">
          <div className="col-span-12 @2xl:col-span-5 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-5 space-y-3 @2xl:space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A303B] pb-3">
              <h2 className="text-base font-bold text-[#F3EFE8]">장수별 4대 무구 편성</h2>
              <span className="text-xs text-[#9EA4B0]">무기·갑옷·서적·명마</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {heroList.map((h) => {
                const tpl = HERO_TEMPLATES[h.id];
                const active = h.id === activeHero.id;
                const tier = h.promotionTier ?? 0;
                const activeCls = TROOP_CLASSES[getHeroActiveTroopClass(h, inventory)];
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setSelectedHeroId(h.id)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#252B36] border-[#D4A853] text-[#F3EFE8]'
                        : 'bg-[#15181E] border-[#262C37] text-[#9EA4B0] hover:border-[#3E4758]'
                    }`}
                  >
                    <HeroPortrait
                      src={tpl.portraitUrl}
                      name={tpl.name}
                      element={tpl.element}
                      promotionTier={tier}
                      awakened={isZhaoyunAwakened(h)}
                      masterGrade={getHeroMasterGrade(h)}
                      size="xs"
                      className="!w-6 !h-6"
                    />
                    <span className="font-semibold">{tpl.name}</span>
                    <span className="text-[10px] text-[#8E96A4]">{activeCls.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3 pt-1">
              {(
                [
                  { slot: 'WEAPON', icon: <Swords className="w-3.5 h-3.5 text-[#E05A47]" /> },
                  { slot: 'ARMOR', icon: <Shield className="w-3.5 h-3.5 text-[#4F94D4]" /> },
                  { slot: 'RELIC', icon: <BookOpen className="w-3.5 h-3.5 text-[#D4A853]" /> },
                  { slot: 'MOUNT', icon: <Compass className="w-3.5 h-3.5 text-[#4CA97E]" /> },
                ] as { slot: GearSlot; icon: React.ReactNode }[]
              ).map(({ slot, icon }) => {
                const instId = activeHero.equippedItems[slot];
                const item = inventory.find((i) => i.instanceId === instId);
                const tpl = item ? ITEM_TEMPLATES[item.templateId] : null;
                const st = item ? getItemStatsWithUpgrade(item.templateId, item.upgradeLevel) : null;
                const isFilteringThis = slotFilter === slot;

                return (
                  <div
                    key={slot}
                    className={`p-3.5 rounded-lg border transition-colors ${
                      isFilteringThis
                        ? 'bg-[#222833] border-[#D4A853]'
                        : 'bg-[#16191E] border-[#282E39] hover:border-[#3A4354]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSlotFilter(slot)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EAE6DF] hover:text-[#D4A853] cursor-pointer text-left flex-1"
                      >
                        {icon}
                        {SLOT_KO[slot]}
                      </button>
                      {item && (
                        <button
                          type="button"
                          onClick={() => onEquipItem(activeHero.id, slot, undefined)}
                          className="text-[11px] text-[#9EA4B0] hover:text-[#E05A47] cursor-pointer shrink-0"
                        >
                          장착 해제
                        </button>
                      )}
                    </div>

                    {item && tpl && st ? (
                      <div className="flex items-start gap-3">
                        <ItemArt src={tpl.imageUrl} name={tpl.name} rarity={tpl.rarity} slot={tpl.slot} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-sm font-bold truncate"
                              style={{ color: RARITY_COLORS[tpl.rarity] }}
                            >
                              {tpl.name}
                              {item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}
                            </span>
                            <span className="text-[11px] text-[#8E96A4] shrink-0">{RARITY_KO[tpl.rarity]}</span>
                          </div>
                          <div className="text-[11px] font-mono-num text-[#D4A853] mt-0.5 flex flex-wrap gap-2">
                            {Object.entries(st).map(([k, v]) => (
                              <span key={k}>
                                {k.toUpperCase()} +{v}
                              </span>
                            ))}
                          </div>
                          {tpl.specialEffect && (
                            <div className="text-[11px] text-[#4CA97E] mt-0.5">{tpl.specialEffect}</div>
                          )}
                          <p className="text-[11px] text-[#9EA4B0] mt-1 leading-relaxed">{tpl.description}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="py-2 text-xs text-[#6E7685]">
                        장착된 {SLOT_KO[slot]} 없음 — 오른쪽 목록에서 선택해 장착하세요
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="col-span-12 @2xl:col-span-7 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-5 space-y-3 @2xl:space-y-4">
            <div className="flex flex-col gap-2.5 border-b border-[#2A303B] pb-3 @2xl:pb-4">
              <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#F3EFE8]">
                    보유 무구함 · {HERO_TEMPLATES[activeHero.id].name} (
                    {getPromotionLabel(activeHero.promotionTier ?? 0)})
                  </h2>
                  <p className="text-xs text-[#9EA4B0] mt-0.5">
                    무기·갑옷·서적·명마를 +5강까지 제련하여 즉시 전력에 반영합니다.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg w-fit">
                  {(['ALL', 'WEAPON', 'ARMOR', 'RELIC', 'MOUNT'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSlotFilter(f)}
                      className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        slotFilter === f ? 'bg-[#D4A853] text-[#111317] font-bold' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                      }`}
                    >
                      {f === 'ALL' ? '전체' : SLOT_SHORT[f]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                {renderRarityFilterBar()}
                <span className="text-[11px] font-mono-num text-[#8E96A4]">
                  표시 {filteredInventory.length}개
                </span>
              </div>
            </div>

            {filteredInventory.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#8E96A4]">
                조건에 맞는 보유 장비가 없습니다. 상점 탭에서 구매하세요.
              </div>
            ) : (
              <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3 @2xl:gap-3.5 @4xl:max-h-[680px] @4xl:overflow-y-auto pr-1">
                {filteredInventory.map((item) => {
                  const tpl = ITEM_TEMPLATES[item.templateId];
                  const itemSlot = tpl.slot as GearSlot;
                  const stats = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
                  const ownerId = ownerIdMap.get(item.instanceId);
                  const ownerName = ownerNameMap.get(item.instanceId);
                  const isEquippedByActive = ownerId === activeHero.id;
                  const maxUp = 5;
                  const upgradeGold = (item.upgradeLevel + 1) * 105;
                  const upgradeStones = Math.min(4, item.upgradeLevel + 1);
                  const canUpgrade =
                    item.upgradeLevel < maxUp && gold >= upgradeGold && stones >= upgradeStones;

                  return (
                    <div
                      key={item.instanceId}
                      className={`flex flex-col justify-between p-4 rounded-lg border ${
                        isEquippedByActive
                          ? 'bg-[#212732] border-[#D4A853]'
                          : 'bg-[#16191E] border-[#282E39]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <ItemArt src={tpl.imageUrl} name={tpl.name} rarity={tpl.rarity} slot={tpl.slot} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-sm font-bold truncate"
                              style={{ color: RARITY_COLORS[tpl.rarity] }}
                            >
                              {tpl.name}
                              {item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}
                            </span>
                            <span className="text-[11px] text-[#8E96A4] shrink-0">
                              {SLOT_SHORT[itemSlot]} · {RARITY_KO[tpl.rarity]}
                            </span>
                          </div>

                          <div className="text-xs font-mono-num text-[#EAE6DF] mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5">
                            {Object.entries(stats).map(([k, v]) => (
                              <span key={k}>
                                {k.toUpperCase()} +{v}
                              </span>
                            ))}
                          </div>
                          {tpl.specialEffect && (
                            <div className="text-[11px] text-[#4CA97E] mt-1">{tpl.specialEffect}</div>
                          )}
                          <p className="text-xs text-[#9EA4B0] mt-1 leading-relaxed">{tpl.description}</p>
                          {ownerName && (
                            <div className="text-[11px] text-[#D4A853] mt-1 font-medium">
                              {isEquippedByActive
                                ? `${HERO_TEMPLATES[activeHero.id].name} 장착 중`
                                : `${ownerName} 착용 중`}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#262C36] flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onEquipItem(
                              activeHero.id,
                              tpl.slot,
                              isEquippedByActive ? undefined : item.instanceId
                            )
                          }
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                            isEquippedByActive
                              ? 'bg-[#2E8B6E] text-white hover:bg-[#C93B3B]'
                              : 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317]'
                          }`}
                        >
                          {isEquippedByActive ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              해제
                            </>
                          ) : (
                            `${HERO_TEMPLATES[activeHero.id].name} 장착`
                          )}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!canUpgrade}
                            onClick={() => onUpgradeItem(item.instanceId)}
                            className={`px-2.5 py-1.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                              item.upgradeLevel >= maxUp
                                ? 'bg-[#222730] text-[#D4A853] cursor-default'
                                : canUpgrade
                                ? 'bg-[#2C3545] hover:bg-[#3A455A] text-[#F3EFE8] cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            {item.upgradeLevel >= maxUp
                              ? '+5 MAX'
                              : `제련 (${upgradeGold}/${upgradeStones}석)`}
                          </button>

                          {!ownerId && (
                            <button
                              type="button"
                              onClick={() => onSalvageItem(item.instanceId)}
                              className="p-1.5 rounded bg-[#232832] hover:bg-[#3A2428] text-[#C6CBD4] hover:text-[#E05A47] cursor-pointer"
                              title="분해하여 제련석과 은화 회수"
                              aria-label={`${tpl.name} 분해`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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
        </div>
      )}

      {/* TAB 3: Batch Forge & Salvage */}
      {subTab === 'FORGE' && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 @2xl:p-5 space-y-4 @2xl:space-y-5">
          <div className="flex flex-col gap-3 border-b border-[#2A303B] pb-3 @2xl:pb-4">
            <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#F3EFE8]">보유 무구 일괄 제련 및 분해</h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  무기·갑옷·서적·명마를 등급별로 정리하여 +5강까지 제련하고 여분 장비는 분해하세요.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg w-fit">
                {(['ALL', 'WEAPON', 'ARMOR', 'RELIC', 'MOUNT'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setSlotFilter(f)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                      slotFilter === f ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                    }`}
                  >
                    {f === 'ALL' ? '전체' : SLOT_SHORT[f]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              {renderRarityFilterBar()}
              <span className="text-xs font-mono-num text-[#8E96A4]">
                총 {filteredInventory.length}점
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-3 @2xl:gap-4">
            {filteredInventory.map((item) => {
              const tpl = ITEM_TEMPLATES[item.templateId];
              const itemSlot = tpl.slot as GearSlot;
              const stats = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
              const owner = ownerNameMap.get(item.instanceId);
              const maxUp = 5;
              const upgradeGold = (item.upgradeLevel + 1) * 105;
              const upgradeStones = Math.min(4, item.upgradeLevel + 1);
              const canUpgrade =
                item.upgradeLevel < maxUp && gold >= upgradeGold && stones >= upgradeStones;

              return (
                <div
                  key={item.instanceId}
                  className="flex flex-col justify-between p-4 rounded-lg bg-[#16191E] border border-[#282E39]"
                >
                  <div className="flex items-start gap-3.5">
                    <ItemArt src={tpl.imageUrl} name={tpl.name} rarity={tpl.rarity} slot={tpl.slot} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-sm font-bold truncate"
                          style={{ color: RARITY_COLORS[tpl.rarity] }}
                        >
                          {tpl.name}
                          {item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}
                        </span>
                        <span className="text-[11px] text-[#8E96A4] shrink-0">
                          {SLOT_SHORT[itemSlot]} · {RARITY_KO[tpl.rarity]}
                        </span>
                      </div>

                      <div className="text-xs font-mono-num text-[#EAE6DF] mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                        {Object.entries(stats).map(([k, v]) => (
                          <span key={k}>
                            {k.toUpperCase()} +{v}
                          </span>
                        ))}
                      </div>
                      {tpl.specialEffect && (
                        <div className="text-[11px] text-[#4CA97E] mt-1">{tpl.specialEffect}</div>
                      )}
                      <p className="text-xs text-[#9EA4B0] mt-1">{tpl.description}</p>
                      {owner && (
                        <div className="text-[11px] text-[#4CA97E] mt-1.5 font-medium">{owner} 장착 중</div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#262C36] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => onUpgradeItem(item.instanceId)}
                      className={`px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                        item.upgradeLevel >= maxUp
                          ? 'bg-[#222730] text-[#D4A853] cursor-default'
                          : canUpgrade
                          ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                          : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                      }`}
                    >
                      {item.upgradeLevel >= maxUp
                        ? '최고 제련 (+5)'
                        : `제련 (은화 ${upgradeGold} · 석 ${upgradeStones})`}
                    </button>

                    {!owner && (
                      <button
                        type="button"
                        onClick={() => onSalvageItem(item.instanceId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#232832] hover:bg-[#3A2428] text-xs text-[#C6CBD4] hover:text-[#E05A47] transition-colors cursor-pointer"
                        title="분해하여 제련석과 은화 회수"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        분해
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal: Event-Shop Style 보상 미리보기 (8_343373b1.PNG) */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 @xl:p-6">
          <div
            className="w-full max-w-3xl max-h-[88%] flex flex-col rounded-xl border-2 border-[#7E5D35] shadow-2xl overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, #2D2118 0%, #1C140E 100%)',
            }}
          >
            {/* Header */}
            <div className="shrink-0 px-4 py-3 bg-[#362619] border-b border-[#6C4E2C] flex items-center justify-between">
              <span className="text-sm font-extrabold text-[#F5E4BF] mx-auto pl-6">
                보상 미리보기
              </span>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="p-1 rounded text-[#E5C98B] hover:text-white hover:bg-black/30 cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pool Tabs: 현재 상점풀 / 총 보상풀 */}
            <div className="shrink-0 px-4 pt-3 pb-2 flex items-center gap-2 border-b border-[#4A3521]">
              <button
                type="button"
                onClick={() => setPreviewPoolTab('CURRENT')}
                className={`px-3.5 py-1.5 rounded border text-xs font-bold cursor-pointer ${
                  previewPoolTab === 'CURRENT'
                    ? 'bg-gradient-to-b from-[#9E783B] to-[#6B4E23] border-[#F0C86E] text-[#FFF4D2]'
                    : 'bg-[#211811] border-[#4E3925] text-[#B8A286] hover:text-[#F5E4BF]'
                }`}
              >
                현재 진열풀
              </button>
              <button
                type="button"
                onClick={() => setPreviewPoolTab('ALL')}
                className={`px-3.5 py-1.5 rounded border text-xs font-bold cursor-pointer ${
                  previewPoolTab === 'ALL'
                    ? 'bg-gradient-to-b from-[#9E783B] to-[#6B4E23] border-[#F0C86E] text-[#FFF4D2]'
                    : 'bg-[#211811] border-[#4E3925] text-[#B8A286] hover:text-[#F5E4BF]'
                }`}
              >
                총 보상풀 ({allShopGearItems.length}종)
              </button>
            </div>

            {/* 5-Column Rarity Tile Grid (8_343373b1.PNG) */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4">
              <div className="grid grid-cols-3 @md:grid-cols-5 gap-3">
                {(previewPoolTab === 'CURRENT' ? currentPortalPreviewItems : allShopGearItems).map(
                  (it) => {
                    const owned = ownedGearCountByTemplate[it.id] ?? 0;
                    return (
                      <button
                        key={`prev_${it.id}`}
                        type="button"
                        onClick={() => {
                          setSubTab('SHOP');
                          if (it.slot !== 'TROOP') setShopPortal(it.slot);
                          setShowPreviewModal(false);
                        }}
                        className="group flex flex-col items-center gap-1.5 cursor-pointer text-center"
                      >
                        <div className="relative w-full aspect-square max-w-[96px] rounded-md overflow-hidden border-2 border-[#9B753D] bg-[#241A12] shadow-md group-hover:border-[#F5C469] transition-colors flex items-center justify-center p-1.5">
                          <ItemArt
                            src={it.imageUrl}
                            name={it.name}
                            rarity={it.rarity}
                            slot={it.slot}
                            size="lg"
                            className="!w-full !h-full !border-0"
                          />
                          {/* Diagonal Top-Left Rarity Ribbon */}
                          <span
                            className="absolute top-1.5 -left-4 w-16 py-[1px] -rotate-45 text-center text-[9px] font-black text-[#FFF5DC] shadow"
                            style={{ background: RARITY_RIBBON_BG[it.rarity] }}
                          >
                            {RARITY_KO[it.rarity]}
                          </span>
                          {/* Bottom 보유 / 가격 Strip */}
                          <span className="absolute bottom-0 inset-x-0 py-0.5 bg-black/75 text-[10px] font-mono-num font-bold text-[#F5EAD2]">
                            {owned > 0 ? `보유: ${owned}` : `${it.price.toLocaleString()}은`}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-[#E5BD67] group-hover:text-[#FFF0B8] leading-tight line-clamp-2">
                          {it.name}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
