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
  ArrowLeft,
  ArrowRight,
  Package,
  Dices,
} from 'lucide-react';
import { HERO_TEMPLATES, ITEM_TEMPLATES, SKILLS, SUPPLY_ART, TROOP_CLASSES } from '../data/gameData';
import { HeroInstance, InventoryItem, ItemSlot, Rarity, SkillGachaPullResult } from '../types/game';
import {
  MAX_EQUIPPED_SKILLS,
  getHeroActiveTroopClass,
  getHeroMasterGrade,
  getItemStatsWithUpgrade,
  getPromotionLabel,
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
  openSkillGachaNonce?: number;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onUpgradeItem: (instanceId: string) => void;
  onSalvageItem: (instanceId: string) => void;
  onBuyItem: (templateId: string) => void;
  onBuySupply: (type: 'MANUAL' | 'WINE' | 'STONES') => void;
  onBuySkillBook?: (skillId: string, targetHeroId: string) => void;
  onPullSkillGacha: (count: 1 | 10, targetHeroId: string) => SkillGachaPullResult[];
}

type GearSlot = Exclude<ItemSlot, 'TROOP'>;
type RarityFilter = 'ALL' | Rarity;
type ShopPortalId = 'HUB' | 'SUPPLIES' | 'SKILL_GACHA' | GearSlot;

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

export const ArmoryShopView: React.FC<ArmoryShopViewProps> = ({
  inventory,
  roster,
  gold,
  stones,
  openSkillGachaNonce = 0,
  onEquipItem,
  onUpgradeItem,
  onSalvageItem,
  onBuyItem,
  onBuySupply,
  onPullSkillGacha,
}) => {
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<'EQUIP' | 'FORGE' | 'SHOP'>(() =>
    openSkillGachaNonce > 0 ? 'SHOP' : 'EQUIP'
  );
  const [shopPortal, setShopPortal] = useState<ShopPortalId>(() =>
    openSkillGachaNonce > 0 ? 'SKILL_GACHA' : 'HUB'
  );
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroList[0]?.id ?? '');
  const [slotFilter, setSlotFilter] = useState<GearSlot | 'ALL'>('WEAPON');
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('ALL');
  const [gachaTargetHeroId, setGachaTargetHeroId] = useState<string>(heroList[0]?.id ?? '');
  const [gachaResults, setGachaResults] = useState<SkillGachaPullResult[]>([]);

  useEffect(() => {
    if (openSkillGachaNonce > 0) {
      setSubTab('SHOP');
      setShopPortal('SKILL_GACHA');
    }
  }, [openSkillGachaNonce]);

  const activeHero = roster[selectedHeroId] ?? heroList[0];
  const gachaHero = roster[gachaTargetHeroId] ?? heroList[0];

  // Track who equips what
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

  const portalCards: {
    id: Exclude<ShopPortalId, 'HUB'>;
    title: string;
    subtitle: string;
    badge: string;
    accent: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'SUPPLIES',
      title: '전술 보급품 상점',
      subtitle: '병종 훈련 교본 · 두강주 명주 · 백련 제련석',
      badge: '은화 180~240',
      accent: '#5ED098',
      icon: <Package className="w-5 h-5 text-[#5ED098]" />,
    },
    {
      id: 'SKILL_GACHA',
      title: '전술 스킬 비서 뽑기',
      subtitle: '1회(180은) · 10연(1,600은 · A등급 이상 확정)',
      badge: `${tacticalBooks.length}종 비서 풀`,
      accent: '#F5B041',
      icon: <Dices className="w-5 h-5 text-[#F5B041]" />,
    },
    {
      id: 'WEAPON',
      title: '무기 상점 (명검·신창)',
      subtitle: '방천화극 · 청룡언월도 · 연주궁 등 등급별 무기',
      badge: `${Object.values(ITEM_TEMPLATES).filter((i) => i.slot === 'WEAPON').length}종`,
      accent: '#E05A47',
      icon: <Swords className="w-5 h-5 text-[#E05A47]" />,
    },
    {
      id: 'ARMOR',
      title: '갑옷 상점 (전포·명갑)',
      subtitle: '연환갑 · 황금쇄자갑 등 방어·생존 장비',
      badge: `${Object.values(ITEM_TEMPLATES).filter((i) => i.slot === 'ARMOR').length}종`,
      accent: '#4F94D4',
      icon: <Shield className="w-5 h-5 text-[#4F94D4]" />,
    },
    {
      id: 'RELIC',
      title: '서적 · 보물 상점',
      subtitle: '태평요술서 · 옥새 · 병법서 등 지력·치명 보물',
      badge: `${Object.values(ITEM_TEMPLATES).filter((i) => i.slot === 'RELIC').length}종`,
      accent: '#B277E0',
      icon: <BookOpen className="w-5 h-5 text-[#B277E0]" />,
    },
    {
      id: 'MOUNT',
      title: '명마 상점 (적토·적로)',
      subtitle: '적토마 · 적로 · 절영 등 기동력·회피 명마',
      badge: `${Object.values(ITEM_TEMPLATES).filter((i) => i.slot === 'MOUNT').length}종`,
      accent: '#D4A853',
      icon: <Compass className="w-5 h-5 text-[#D4A853]" />,
    },
  ];

  const renderRarityFilterBar = () => (
    <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg border border-[#252B35]">
      {(['ALL', 'LEGENDARY', 'EPIC', 'RARE', 'COMMON'] as RarityFilter[]).map((rf) => {
        const active = rarityFilter === rf;
        return (
          <button
            key={rf}
            type="button"
            onClick={() => setRarityFilter(rf)}
            className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              active ? 'bg-[#2B241A] border border-[#D4A853]/70' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
            style={active ? { color: rf === 'ALL' ? '#F3EFE8' : RARITY_COLORS[rf] } : undefined}
          >
            {rf === 'ALL' ? '전체 등급' : RARITY_KO[rf]}
          </button>
        );
      })}
    </div>
  );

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
      <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A303B] pb-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShopPortal('HUB')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#493A27] bg-[#241C14] hover:bg-[#32261B] text-xs font-bold text-[#F3DFB1] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#D4A853]" />
              군수 상점 목록
            </button>
            <div>
              <h3 className="text-base font-bold text-[#F3EFE8]">{SLOT_KO[slot]} 상점 (등급별 정렬)</h3>
              <p className="text-xs text-[#9EA4B0]">전설 → 영웅 → 희귀 → 일반 순으로 관리됩니다.</p>
            </div>
          </div>

          {renderRarityFilterBar()}
        </div>

        <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-3">
          {items.map((it) => {
            const canBuy = gold >= it.price;
            const ownedCnt = ownedGearCountByTemplate[it.id] ?? 0;
            return (
              <div
                key={it.id}
                className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <ItemArt src={it.imageUrl} name={it.name} rarity={it.rarity} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-sm font-bold truncate"
                        style={{ color: RARITY_COLORS[it.rarity] }}
                      >
                        {it.name}
                      </span>
                      <span
                        className="text-[11px] font-bold shrink-0"
                        style={{ color: RARITY_COLORS[it.rarity] }}
                      >
                        {RARITY_KO[it.rarity]}
                      </span>
                    </div>
                    <div className="text-xs font-mono-num text-[#C6CBD4] mt-1 flex flex-wrap gap-2">
                      {Object.entries(it.baseStats).map(([k, v]) => (
                        <span key={k}>
                          {k.toUpperCase()} +{v}
                        </span>
                      ))}
                    </div>
                    {it.specialEffect && (
                      <div className="text-[11px] text-[#4CA97E] mt-1">{it.specialEffect}</div>
                    )}
                    <p className="text-xs text-[#9EA4B0] mt-1 leading-relaxed">{it.description}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#252A34]">
                  <span className="text-[11px] font-mono-num text-[#8E96A4]">보유 {ownedCnt}개</span>
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => onBuyItem(it.id)}
                    className={`px-3.5 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                      canBuy
                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                    }`}
                  >
                    구입 (은화 {it.price.toLocaleString()})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 @3xl:space-y-6">
      {/* Sub-Header Controls */}
      <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-3 @2xl:gap-4 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setSubTab('EQUIP')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'EQUIP' ? 'bg-[#D4A853] text-[#111317] font-bold' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            4부위 장비 편성 (무구·서적·명마)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('FORGE')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'FORGE' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            대장간 일괄 제련 · 분해
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('SHOP');
              setShopPortal('HUB');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'SHOP' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            군수 상점 · 스킬 뽑기
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono-num text-[#9EA4B0]">
          <span>
            보유 장비 <strong className="text-[#EAE6DF]">{gearInventory.length}개</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            은화 <strong className="text-[#D4A853]">{gold.toLocaleString()}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            제련석 <strong className="text-[#4F94D4]">{stones}</strong>
          </span>
        </div>
      </div>

      {/* TAB 1: Dedicated 4-Slot Equipment Management UI */}
      {subTab === 'EQUIP' && activeHero && (
        <div className="grid grid-cols-12 gap-3 @2xl:gap-6 items-start">
          {/* Left: Hero Equipment Sheet */}
          <div className="col-span-5 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-5 space-y-3 @2xl:space-y-4">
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
                        <ItemArt src={tpl.imageUrl} name={tpl.name} rarity={tpl.rarity} size="sm" />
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

          {/* Right: Filtered Armory Vault with Slot + Grade Filters */}
          <div className="col-span-7 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-5 space-y-3 @2xl:space-y-4">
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
                조건에 맞는 보유 장비가 없습니다. 군수 상점 탭에서 구매하세요.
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
                        <ItemArt src={tpl.imageUrl} name={tpl.name} rarity={tpl.rarity} size="sm" />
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

      {/* TAB 2: Batch Forge & Salvage with Slot + Grade Filters */}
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
                    <ItemArt src={tpl.imageUrl} name={tpl.name} rarity={tpl.rarity} size="sm" />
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

      {/* TAB 3: Clickable Sub-UI Portal Hub for 군수 상점 */}
      {subTab === 'SHOP' && (
        <div className="space-y-4">
          {shopPortal === 'HUB' && (
            <div
              data-testid="armory-shop-portal-hub"
              className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-5 space-y-4"
            >
              <div className="border-b border-[#2A303B] pb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-[#F3EFE8]">군수 상점 · 전속 구역 선택</h2>
                  <p className="text-xs text-[#9EA4B0] mt-0.5">
                    원하시는 상점 UI 카드를 눌러 전용 진열대 또는 스킬 비서 뽑기 전각으로 입장하세요.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-3.5">
                {portalCards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    data-testid={`shop-portal-${card.id}`}
                    onClick={() => {
                      setShopPortal(card.id);
                      setGachaResults([]);
                    }}
                    className="group p-4 rounded-xl bg-gradient-to-b from-[#1A1F28] to-[#13161C] border-2 border-[#2D3442] hover:border-[#D4A853] text-left flex flex-col justify-between gap-4 transition-all cursor-pointer shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="p-2.5 rounded-xl bg-[#101318] border border-[#2A313E] shrink-0">
                        {card.icon}
                      </div>
                      <span
                        className="px-2 py-0.5 rounded bg-black/40 border border-white/10 text-[11px] font-mono-num font-bold"
                        style={{ color: card.accent }}
                      >
                        {card.badge}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-base font-bold text-[#F5EFE4] group-hover:text-[#F0C562] transition-colors">
                        {card.title}
                      </div>
                      <p className="text-xs text-[#9EA4B0] leading-relaxed">{card.subtitle}</p>
                    </div>

                    <div className="pt-2.5 border-t border-[#252B36] flex items-center justify-between text-xs font-bold text-[#D4A853]">
                      <span>상점 입장</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sub-UI 1: Strategic Supplies */}
          {shopPortal === 'SUPPLIES' && (
            <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A303B] pb-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShopPortal('HUB')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#493A27] bg-[#241C14] hover:bg-[#32261B] text-xs font-bold text-[#F3DFB1] cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#D4A853]" />
                    군수 상점 목록
                  </button>
                  <h3 className="text-base font-bold text-[#F3EFE8]">전술 보급품 상점</h3>
                </div>
              </div>

              <div className="grid grid-cols-1 @lg:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <ItemArt src={SUPPLY_ART.scroll} name="병종 훈련 교본" rarity="RARE" size="sm" />
                    <div>
                      <div className="text-sm font-bold text-[#F3EFE8]">병종 훈련 교본 (1권)</div>
                      <p className="text-xs text-[#9EA4B0] mt-1">
                        장수의 병종 해금 및 Lv.5~Lv.10 변종 수련에 사용합니다.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={gold < 220}
                    onClick={() => onBuySupply('MANUAL')}
                    className={`py-2 rounded text-xs font-semibold ${
                      gold >= 220
                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                    }`}
                  >
                    구매 (은화 220)
                  </button>
                </div>

                <div className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <ItemArt src={SUPPLY_ART.supply} name="두강주 명주" rarity="EPIC" size="sm" />
                    <div>
                      <div className="text-sm font-bold text-[#F3EFE8]">두강주 명주 (1병)</div>
                      <p className="text-xs text-[#9EA4B0] mt-1">
                        인연 교류 화면에서 장수 간 주연을 열어 친밀도를 크게 높입니다.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={gold < 180}
                    onClick={() => onBuySupply('WINE')}
                    className={`py-2 rounded text-xs font-semibold ${
                      gold >= 180
                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                    }`}
                  >
                    구매 (은화 180)
                  </button>
                </div>

                <div className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <ItemArt src={SUPPLY_ART.jadeSeal} name="백련 제련석" rarity="RARE" size="sm" />
                    <div>
                      <div className="text-sm font-bold text-[#F3EFE8]">백련 제련석 (3개 묶음)</div>
                      <p className="text-xs text-[#9EA4B0] mt-1">
                        병종 군기·무구 강화와 S/SS 스킬 승급에 사용됩니다.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={gold < 240}
                    onClick={() => onBuySupply('STONES')}
                    className={`py-2 rounded text-xs font-semibold ${
                      gold >= 240
                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                    }`}
                  >
                    구매 (은화 240)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-UI 2: Skill Book Gacha Shrine */}
          {shopPortal === 'SKILL_GACHA' && gachaHero && (
            <div
              data-testid="skill-gacha-panel"
              className="rounded-xl bg-gradient-to-b from-[#1E1A24] to-[#14171D] border-2 border-[#7A5E3B] p-4 @2xl:p-5 space-y-4 shadow-xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3A3027] pb-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShopPortal('HUB')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#493A27] bg-[#241C14] hover:bg-[#32261B] text-xs font-bold text-[#F3DFB1] cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#D4A853]" />
                    군수 상점 목록
                  </button>
                  <div>
                    <h3 className="text-base font-bold text-[#F5E8CE] flex items-center gap-1.5">
                      <Dices className="w-4 h-4 text-[#F5B041]" />
                      전술 스킬 비서 뽑기 (최대 {MAX_EQUIPPED_SKILLS}슬롯 · 등급제 C→SS)
                    </h3>
                    <p className="text-xs text-[#B7A68F]">
                      미습득 스킬은 즉시 전수(최대 {MAX_EQUIPPED_SKILLS}개 장착)되며, 중복 획득 시 스킬 등급 +1 상승 (만랩 시 제련석·은화 환급)
                    </p>
                  </div>
                </div>
              </div>

              {/* Target Hero Strip + Gacha Actions */}
              <div className="rounded-xl bg-[#14171D] border border-[#3B3227] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <HeroPortrait
                      src={HERO_TEMPLATES[gachaHero.id].portraitUrl}
                      name={HERO_TEMPLATES[gachaHero.id].name}
                      element={HERO_TEMPLATES[gachaHero.id].element}
                      promotionTier={gachaHero.promotionTier ?? 0}
                      awakened={isZhaoyunAwakened(gachaHero)}
                      masterGrade={getHeroMasterGrade(gachaHero)}
                      size="sm"
                    />
                    <div>
                      <div className="text-xs text-[#9EA4B0]">전수 대상 무장</div>
                      <div className="text-sm font-bold text-[#F5EFE4]">
                        {HERO_TEMPLATES[gachaHero.id].name} ({getPromotionLabel(gachaHero.promotionTier ?? 0)})
                      </div>
                      <div className="text-[11px] font-mono-num text-[#6AD19E]">
                        습득 전술 스킬 {gachaHero.learnedSkillIds.length}종 · 장착 {gachaHero.equippedSkillIds.length}/{MAX_EQUIPPED_SKILLS}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={gachaHero.id}
                      onChange={(e) => {
                        setGachaTargetHeroId(e.target.value);
                        setGachaResults([]);
                      }}
                      className="bg-[#1B1F27] border border-[#4D3D2B] rounded-lg px-3 py-2 text-xs font-semibold text-[#F3EFE8]"
                      aria-label="전수 대상 무장 선택"
                    >
                      {heroList.map((h) => (
                        <option key={h.id} value={h.id}>
                          {HERO_TEMPLATES[h.id].name} (Lv.{h.level} · 스킬 {h.learnedSkillIds.length}개)
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={gold < 180}
                      onClick={() => setGachaResults(onPullSkillGacha(1, gachaHero.id))}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                        gold >= 180
                          ? 'bg-[#2B3749] hover:bg-[#38485F] border border-[#5DA6E8]/60 text-[#EAF4FF] cursor-pointer'
                          : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#5DA6E8]" />
                      1회 뽑기 (180은)
                    </button>

                    <button
                      type="button"
                      disabled={gold < 1600}
                      onClick={() => setGachaResults(onPullSkillGacha(10, gachaHero.id))}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                        gold >= 1600
                          ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] hover:brightness-110 text-[#14100A] cursor-pointer shadow'
                          : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                      }`}
                    >
                      <Dices className="w-3.5 h-3.5" />
                      10연 뽑기 (1,600은 · A+ 확정)
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[#B7A68F] pt-2 border-t border-[#252A34]">
                  <span>배출 확률:</span>
                  <span className="text-[#F5B041] font-bold">S등급 15%</span>
                  <span className="text-[#BA85E8] font-bold">A등급 30%</span>
                  <span className="text-[#4F94D4] font-bold">B등급 25%</span>
                  <span className="text-[#9EA4B0] font-bold">C등급 30%</span>
                </div>
              </div>

              {/* Gacha Pull Results */}
              {gachaResults.length > 0 && (
                <div
                  data-testid="skill-gacha-results"
                  className="rounded-xl border border-[#D4A853]/70 bg-[#1B1712] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#F5D689]">
                    <span>
                      {HERO_TEMPLATES[gachaHero.id].name} · 비서 소환 결과 ({gachaResults.length}건)
                    </span>
                    <button
                      type="button"
                      onClick={() => setGachaResults([])}
                      className="text-[#9EA4B0] hover:text-white cursor-pointer"
                    >
                      결과 닫기
                    </button>
                  </div>
                  <div className="grid grid-cols-2 @lg:grid-cols-5 gap-2">
                    {gachaResults.map((res, idx) => {
                      const gradeColor = getSkillGradeColor(res.baseGrade);
                      return (
                        <div
                          key={`${res.skillId}_${idx}`}
                          className="p-2.5 rounded-lg bg-[#14171D] border flex flex-col justify-between gap-1.5"
                          style={{ borderColor: `${gradeColor}88` }}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className="text-[10.5px] font-mono-num font-black"
                              style={{ color: gradeColor }}
                            >
                              {res.baseGrade}등급
                            </span>
                            <span
                              className={`text-[10px] font-bold ${
                                res.outcome === 'NEW'
                                  ? 'text-[#5ED098]'
                                  : res.outcome === 'LEVEL_UP'
                                  ? 'text-[#F5B041]'
                                  : 'text-[#6BB5F5]'
                              }`}
                            >
                              {res.outcome === 'NEW'
                                ? '신규 습득'
                                : res.outcome === 'LEVEL_UP'
                                ? `승급 Lv.${res.newLevel}`
                                : '만랩 환급'}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-[#F5EFE4] truncate">{res.skillName}</div>
                          {res.outcome === 'CONVERTED' && (
                            <div className="text-[10px] font-mono-num text-[#6BB5F5]">
                              +{res.bonusStones}석 · +{res.bonusGold}은
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Skill Pool Preview */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#E6CE9E]">
                  비서 뽑기 전술 스킬 풀 ({tacticalBooks.length}종)
                </div>
                <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
                  {tacticalBooks.map((sk) => {
                    const alreadyLearned = gachaHero.learnedSkillIds.includes(sk.id);
                    const curLv = gachaHero.skillLevels[sk.id] ?? 0;
                    const gradeColor = sk.gradeLabel ? '#BA85E8' : getSkillGradeColor(sk.baseGrade);
                    return (
                      <div
                        key={sk.id}
                        className="p-3 rounded-lg bg-[#16191E] border border-[#282E39] flex items-start gap-2.5"
                      >
                        <ItemArt
                          src={SUPPLY_ART.scroll}
                          name={sk.name}
                          rarity={sk.baseGrade === 'S' ? 'LEGENDARY' : sk.baseGrade === 'A' ? 'EPIC' : 'RARE'}
                          size="xs"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#F3EFE8] truncate">{sk.name}</span>
                            <span
                              className="text-[10.5px] font-mono-num font-bold shrink-0"
                              style={{ color: gradeColor }}
                            >
                              {sk.gradeLabel ?? `${sk.baseGrade}등급`}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#9EA4B0] mt-0.5 line-clamp-2">{sk.description}</p>
                          <div className="text-[10px] mt-1 font-mono-num">
                            {alreadyLearned ? (
                              <span className="text-[#5ED098]">습득 완료 (현재 Lv.{curLv}/5)</span>
                            ) : (
                              <span className="text-[#8E96A4]">미습득</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Sub-UI 3..6: Individual Equipment Shops */}
          {(shopPortal === 'WEAPON' ||
            shopPortal === 'ARMOR' ||
            shopPortal === 'RELIC' ||
            shopPortal === 'MOUNT') &&
            renderEquipmentShopCategory(shopPortal)}
        </div>
      )}
    </div>
  );
};
