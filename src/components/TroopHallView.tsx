import React, { useMemo, useState } from 'react';
import {
  Flag,
  Hammer,
  ShoppingBag,
  Trash2,
  Check,
  Sparkles,
  Shield,
  ArrowRight,
  Compass,
  X,
  RefreshCw,
  Swords,
} from 'lucide-react';
import { HERO_TEMPLATES, ITEM_TEMPLATES, TROOP_CLASSES, TROOP_ITEM_BY_CLASS } from '../data/gameData';
import { Faction, HeroInstance, InventoryItem, ItemSlot, Rarity, TroopFamily } from '../types/game';
import {
  canHeroUseExclusiveItem,
  getHeroActiveTroopClass,
  getHeroMasterGrade,
  getHeroTroopVariantLevel,
  getItemStatsWithUpgrade,
  getPromotionLabel,
  isZhaoyunAwakened,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { TroopCardArt } from './TroopArt';

interface TroopHallViewProps {
  inventory: InventoryItem[];
  roster: Record<string, HeroInstance>;
  gold: number;
  stones: number;
  classManuals: number;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onUpgradeItem: (instanceId: string) => void;
  onSalvageItem: (instanceId: string) => void;
  onBuyItem: (templateId: string) => void;
}

type RarityFilter = 'ALL' | Rarity;

const RARITY_ORDER: Record<Rarity, number> = {
  LEGENDARY: 0,
  EPIC: 1,
  RARE: 2,
  COMMON: 3,
};

const RARITY_COLORS: Record<Rarity, string> = {
  COMMON: '#A8B2C2',
  RARE: '#5DA6E8',
  EPIC: '#C58BF2',
  LEGENDARY: '#F0C562',
};

const RARITY_KO: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
};

const RARITY_BANNER_KO: Record<Rarity, string> = {
  COMMON: '일반 군기',
  RARE: '희귀 군기',
  EPIC: '영웅 변종기',
  LEGENDARY: '전설 천자기',
};

const RARITY_CARD_FRAME: Record<Rarity, string> = {
  COMMON: 'border-[#333B49] bg-gradient-to-b from-[#1B1F27] to-[#14171D]',
  RARE: 'border-[#3B6A9C]/75 bg-gradient-to-b from-[#172230] to-[#12161E]',
  EPIC: 'border-[#8D58BA]/80 bg-gradient-to-b from-[#23192F] to-[#13131A]',
  LEGENDARY: 'border-[#D4A853] bg-gradient-to-b from-[#2C2113] via-[#1C1610] to-[#131215]',
};

const FACTION_TAG: Record<Faction, { label: string; bg: string; text: string }> = {
  SHU: { label: '촉', bg: '#215B34', text: '#D9FFE6' },
  WEI: { label: '위', bg: '#1E467A', text: '#DFEEFF' },
  WU: { label: '오', bg: '#7A2525', text: '#FFE6E4' },
  WARLORD: { label: '군', bg: '#6E5120', text: '#FFF2CE' },
};

const CLASS_COUNTER_WEB: {
  family: TroopFamily;
  label: string;
  beats: TroopFamily;
  weakTo: TroopFamily;
  color: string;
  role: string;
}[] = [
  { family: 'SPEAR', label: '창병', beats: 'CAVALRY', weakTo: 'GUARDIAN', color: '#5ED098', role: '기병 저지 · 전선 수호' },
  { family: 'CAVALRY', label: '기병', beats: 'ARCHER', weakTo: 'SPEAR', color: '#F06A59', role: '고속 기동 · 원거리 돌파' },
  { family: 'ARCHER', label: '궁병', beats: 'STRATEGIST', weakTo: 'CAVALRY', color: '#6BB5F5', role: '원거리 제압 · 책사 견제' },
  { family: 'STRATEGIST', label: '책사', beats: 'GUARDIAN', weakTo: 'ARCHER', color: '#BA85E8', role: '오행 책략 · 아군 기력 순환' },
  { family: 'GUARDIAN', label: '무장', beats: 'SPEAR', weakTo: 'STRATEGIST', color: '#F2C15A', role: '정면 돌파 · 만능 선봉' },
];

const FAMILY_NAME_MAP: Record<TroopFamily, string> = {
  SPEAR: '창병',
  CAVALRY: '기병',
  ARCHER: '궁병',
  STRATEGIST: '책사',
  GUARDIAN: '무장',
};

const FAMILY_SUITABILITY_KO: Record<TroopFamily, string> = {
  SPEAR: '수비 · 반격 유파',
  CAVALRY: '돌격 · 기동 유파',
  ARCHER: '원공 · 사격 유파',
  STRATEGIST: '책략 · 기력 유파',
  GUARDIAN: '참격 · 선봉 유파',
};

export const TroopHallView: React.FC<TroopHallViewProps> = ({
  inventory,
  roster,
  gold,
  stones,
  classManuals,
  onEquipItem,
  onUpgradeItem,
  onSalvageItem,
  onBuyItem,
}) => {
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<'FORGE' | 'SHOP'>('FORGE');
  const [barracksTab, setBarracksTab] = useState<'ABILITY' | 'TRAINING'>('ABILITY');
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroList[0]?.id ?? '');
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('ALL');
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [focusedFamily, setFocusedFamily] = useState<TroopFamily>('SPEAR');

  const activeHero = roster[selectedHeroId] ?? heroList[0];

  const ownerIdMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const h of heroList) {
      if (h.equippedItems.TROOP) map.set(h.equippedItems.TROOP, h.id);
    }
    return map;
  }, [heroList]);

  const ownedTroopItems = useMemo(() => {
    return inventory
      .filter((item) => ITEM_TEMPLATES[item.templateId]?.slot === 'TROOP')
      .sort((a, b) => {
        const ra = RARITY_ORDER[ITEM_TEMPLATES[a.templateId].rarity] ?? 9;
        const rb = RARITY_ORDER[ITEM_TEMPLATES[b.templateId].rarity] ?? 9;
        if (ra !== rb) return ra - rb;
        return b.upgradeLevel - a.upgradeLevel;
      });
  }, [inventory]);

  const troopShopItems = useMemo(() => {
    return Object.values(ITEM_TEMPLATES)
      .filter((it) => it.slot === 'TROOP' && (rarityFilter === 'ALL' || it.rarity === rarityFilter))
      .sort((a, b) => {
        const ra = RARITY_ORDER[a.rarity] ?? 9;
        const rb = RARITY_ORDER[b.rarity] ?? 9;
        if (ra !== rb) return ra - rb;
        return b.price - a.price;
      });
  }, [rarityFilter]);

  const ownedCountByTemplate = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of ownedTroopItems) {
      counts[item.templateId] = (counts[item.templateId] ?? 0) + 1;
    }
    return counts;
  }, [ownedTroopItems]);

  const filteredOwnedFlags = useMemo(() => {
    return ownedTroopItems.filter((item) => {
      const tpl = ITEM_TEMPLATES[item.templateId];
      return tpl && (rarityFilter === 'ALL' || tpl.rarity === rarityFilter);
    });
  }, [ownedTroopItems, rarityFilter]);

  const activeHeroEquipInst = useMemo(() => {
    if (!activeHero?.equippedItems.TROOP) return undefined;
    return inventory.find((i) => i.instanceId === activeHero.equippedItems.TROOP);
  }, [activeHero, inventory]);

  const activeHeroClassId = activeHero ? getHeroActiveTroopClass(activeHero, inventory) : 'spearman';
  const activeHeroClass = TROOP_CLASSES[activeHeroClassId];
  const focusedCounterMeta =
    CLASS_COUNTER_WEB.find((c) => c.family === focusedFamily) ?? CLASS_COUNTER_WEB[0];

  const activeHeroRarity: Rarity = activeHeroEquipInst
    ? ITEM_TEMPLATES[activeHeroEquipInst.templateId]?.rarity ?? 'RARE'
    : 'COMMON';
  const activeUpLv = activeHeroEquipInst?.upgradeLevel ?? 0;
  const activeDisplayLv = activeHeroEquipInst
    ? activeUpLv + 1
    : activeHero
    ? getHeroTroopVariantLevel(activeHero, inventory, activeHeroClassId)
    : 1;

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[#231B14] via-[#1C1F26] to-[#181B22] border-2 border-[#7A5E3B] p-3.5 shadow-lg">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 pr-2 border-r border-[#493827]">
            <Flag className="w-4 h-4 text-[#F2C15A]" />
            <span className="text-sm font-bold text-[#F5ECD9] tracking-wide">병영 · 병종 대장간</span>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#111318] border border-[#32281E] rounded-lg">
            <button
              type="button"
              onClick={() => setSubTab('FORGE')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                subTab === 'FORGE'
                  ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] shadow'
                  : 'text-[#A89E8E] hover:text-[#F3EFE8]'
              }`}
            >
              <Hammer className="w-3.5 h-3.5" />
              무장별 병종 제련
            </button>
            <button
              type="button"
              onClick={() => setSubTab('SHOP')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                subTab === 'SHOP'
                  ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] shadow'
                  : 'text-[#A89E8E] hover:text-[#F3EFE8]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              등급별 군기 상점
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-num text-[#B7B0A4]">
          <span className="px-2.5 py-1 rounded bg-[#121419] border border-[#2C313C]">
            은화 <strong className="text-[#F0C562]">{gold.toLocaleString()}</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-[#121419] border border-[#2C313C]">
            제련석 <strong className="text-[#5DA6E8]">{stones}</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-[#121419] border border-[#2C313C]">
            병종 교본 <strong className="text-[#5ED098]">{classManuals}</strong>
          </span>
        </div>
      </div>

      {/* Interactive 5-Class Counter Compass */}
      <div className="rounded-xl bg-[#161920] border border-[#3E3326] p-3 flex flex-col @2xl:flex-row @2xl:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E6CE9E] mr-1 shrink-0">
            <Compass className="w-3.5 h-3.5 text-[#D4A853]" />
            5대 병종 상성
          </span>
          {CLASS_COUNTER_WEB.map((node, idx) => {
            const isSel = node.family === focusedFamily;
            return (
              <React.Fragment key={node.family}>
                <button
                  type="button"
                  onClick={() => setFocusedFamily(node.family)}
                  className={`px-2.5 py-1 rounded border text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isSel
                      ? 'bg-[#2C2217] shadow'
                      : 'bg-[#12151B] border-[#2A303C] text-[#A4ACB9] hover:text-[#EAE6DF]'
                  }`}
                  style={isSel ? { borderColor: node.color, color: node.color } : undefined}
                >
                  {node.label}
                </button>
                {idx < CLASS_COUNTER_WEB.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-[#6E604E] shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="text-[11.5px] text-[#C8B9A3] flex flex-wrap items-center gap-2">
          <span className="font-bold" style={{ color: focusedCounterMeta.color }}>
            {focusedCounterMeta.label}
          </span>
          <span>({focusedCounterMeta.role})</span>
          <span className="text-[#5ED098] font-semibold">
            우위: {FAMILY_NAME_MAP[focusedCounterMeta.beats]} (+18%)
          </span>
          <span className="text-[#F06A59] font-semibold">
            열세: {FAMILY_NAME_MAP[focusedCounterMeta.weakTo]} (-15%)
          </span>
        </div>
      </div>

      {/* Commander Flag Strip */}
      {activeHero && (
        <div className="rounded-xl bg-gradient-to-b from-[#241B14] to-[#171920] border border-[#5D472E] p-3.5 space-y-2.5 shadow-inner">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F3DFB1]">
              <Shield className="w-4 h-4 text-[#D4A853]" />
              <span>휘하 무장 선택 ({heroList.length}명)</span>
            </div>
            <span className="text-[11px] text-[#B8AA95]">
              무장을 선택하면 아래 병영 전각에서 병종 일러스트와 능력·훈련 상태를 확인하고 제련할 수 있습니다
            </span>
          </div>

          <div className="grid grid-cols-2 @xl:grid-cols-4 @3xl:grid-cols-6 gap-2">
            {heroList.map((h) => {
              const tpl = HERO_TEMPLATES[h.id];
              const active = h.id === activeHero.id;
              const activeClsId = getHeroActiveTroopClass(h, inventory);
              const activeCls = TROOP_CLASSES[activeClsId];
              const eqTroopInv = h.equippedItems.TROOP
                ? inventory.find((i) => i.instanceId === h.equippedItems.TROOP)
                : undefined;
              const eqTroopTpl = eqTroopInv
                ? ITEM_TEMPLATES[eqTroopInv.templateId]
                : ITEM_TEMPLATES[TROOP_ITEM_BY_CLASS[activeClsId]];
              const variantLv = getHeroTroopVariantLevel(h, inventory, activeClsId);
              const fac = FACTION_TAG[tpl.faction];

              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setSelectedHeroId(h.id);
                    setFocusedFamily(activeCls.family);
                  }}
                  className={`relative flex items-center gap-2 p-2 rounded-lg border-2 text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-[#3A2B1B] to-[#231A11] border-[#E7BC63] shadow-[0_0_14px_rgba(212,168,83,0.22)]'
                      : 'bg-[#15181F] border-[#2C3340] hover:border-[#7B623F]'
                  }`}
                >
                  <div className="relative shrink-0">
                    <HeroPortrait
                      src={tpl.portraitUrl}
                      name={tpl.name}
                      element={tpl.element}
                      promotionTier={h.promotionTier ?? 0}
                      awakened={isZhaoyunAwakened(h)}
                      masterGrade={getHeroMasterGrade(h)}
                      zhaoyunMasterGrade={h.zhaoyunMasterGrade}
                      size="xs"
                      className="!w-10 !h-10"
                    />
                    <span
                      className="absolute -top-1 -left-1 px-1 rounded text-[9px] font-bold border border-black/50"
                      style={{ backgroundColor: fac.bg, color: fac.text }}
                    >
                      {fac.label}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#F5EFE4] truncate">{tpl.name}</span>
                      <span className="text-[9.5px] font-mono-num font-bold text-[#E7BC63] shrink-0">
                        Lv.{variantLv}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-semibold text-[#D4A853] truncate">
                      {activeCls.name}
                    </div>
                  </div>

                  {eqTroopTpl && (
                    <ItemArt
                      slot="TROOP"
                      isFlag
                      name={eqTroopTpl.name}
                      rarity={eqTroopTpl.rarity}
                      size="xs"
                      className="!w-8 !h-8 shrink-0"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 1: Barracks (병영) Two-Column Panel matching 18_86e14f4f.PNG & 169_f63fa56b.PNG */}
      {subTab === 'FORGE' && activeHero && (
        <div
          data-testid="hero-equipped-troop-forge"
          className="rounded-xl overflow-hidden border-2 border-[#7A5E3B] shadow-2xl"
          style={{
            background: 'linear-gradient(180deg, #1E1811 0%, #14110C 100%)',
          }}
        >
          {/* Ornate Top Plaque: 병영 */}
          <div className="px-4 py-2.5 bg-gradient-to-r from-[#261B12] via-[#3A2717] to-[#261B12] border-b border-[#6C5231] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <HeroPortrait
                src={HERO_TEMPLATES[activeHero.id].portraitUrl}
                name={HERO_TEMPLATES[activeHero.id].name}
                element={HERO_TEMPLATES[activeHero.id].element}
                promotionTier={activeHero.promotionTier ?? 0}
                awakened={isZhaoyunAwakened(activeHero)}
                masterGrade={getHeroMasterGrade(activeHero)}
                size="xs"
              />
              <span className="text-xs font-bold text-[#F5E4BF]">
                {HERO_TEMPLATES[activeHero.id].name} ({getPromotionLabel(activeHero.promotionTier ?? 0)})
              </span>
            </div>

            <div className="px-6 py-0.5 rounded bg-gradient-to-b from-[#6B1D16] to-[#3B0D09] border border-[#D4A853] text-xs font-extrabold text-[#FFF1CC] tracking-widest shadow">
              병영
            </div>

            <button
              type="button"
              onClick={() => setShowSwapModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#8D6E42] bg-[#2B2016] hover:bg-[#3A2B1D] text-xs font-bold text-[#F5DFAD] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#E5BC66]" />
              <span>다른 군기 장착·교체 ({ownedTroopItems.length})</span>
            </button>
          </div>

          {/* Two-Column Barracks Interior */}
          <div className="p-4 @2xl:p-5 grid grid-cols-12 gap-4 items-stretch">
            {/* LEFT COLUMN: Vertical Troop Card (18_86e14f4f.PNG) */}
            <div className="col-span-12 @lg:col-span-4 @2xl:col-span-3 flex flex-col items-center gap-3">
              <TroopCardArt
                classId={activeHeroClassId}
                family={activeHeroClass.family}
                name={activeHeroClass.name}
                suitabilityLabel={FAMILY_SUITABILITY_KO[activeHeroClass.family]}
                level={activeDisplayLv}
                rarity={activeHeroRarity}
                className="w-full max-w-[230px] aspect-[220/310]"
              />

              {activeHeroEquipInst && ITEM_TEMPLATES[activeHeroEquipInst.templateId] ? (
                <div className="w-full max-w-[230px] px-2.5 py-2 rounded-lg bg-[#1A140E] border border-[#5B4429] flex items-center gap-2">
                  <ItemArt
                    src={ITEM_TEMPLATES[activeHeroEquipInst.templateId].imageUrl}
                    slot="TROOP"
                    isFlag
                    name={ITEM_TEMPLATES[activeHeroEquipInst.templateId].name}
                    rarity={activeHeroRarity}
                    size="xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-xs font-bold truncate"
                      style={{ color: RARITY_COLORS[activeHeroRarity] }}
                    >
                      {ITEM_TEMPLATES[activeHeroEquipInst.templateId].name}
                      {activeUpLv > 0 ? ` +${activeUpLv}` : ''}
                    </div>
                    <div className="text-[10px] text-[#B8A489]">{RARITY_BANNER_KO[activeHeroRarity]}</div>
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-[230px] text-center text-[11px] text-[#B8A489]">
                  기본 병종 편성 중 · 군기 장착 시 상위 등급 해금
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: 능력 / 훈련 Sub-Tabs + Tier Rows / Green Maxed Bars */}
            <div className="col-span-12 @lg:col-span-8 @2xl:col-span-9 flex flex-col justify-between gap-3">
              {/* Top Tabs + Currency Bar (18_86e14f4f.PNG) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#4D3B26]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBarracksTab('ABILITY')}
                    className={`px-6 py-1.5 rounded-t border-b-2 text-xs font-extrabold cursor-pointer transition-all ${
                      barracksTab === 'ABILITY'
                        ? 'bg-gradient-to-b from-[#9B271B] to-[#56130D] border-[#E7BC63] text-[#FFF3D1]'
                        : 'bg-[#211912] border-[#4A3826] text-[#B09B80] hover:text-[#F5E4BF]'
                    }`}
                  >
                    능력
                  </button>
                  <button
                    type="button"
                    onClick={() => setBarracksTab('TRAINING')}
                    className={`px-6 py-1.5 rounded-t border-b-2 text-xs font-extrabold cursor-pointer transition-all ${
                      barracksTab === 'TRAINING'
                        ? 'bg-gradient-to-b from-[#9B271B] to-[#56130D] border-[#E7BC63] text-[#FFF3D1]'
                        : 'bg-[#211912] border-[#4A3826] text-[#B09B80] hover:text-[#F5E4BF]'
                    }`}
                  >
                    훈련
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono-num text-[#EAD9BA]">
                  <span>
                    교본 <strong className="text-[#5ED098]">{classManuals}</strong>
                  </span>
                  <span>
                    제련석 <strong className="text-[#63B3ED]">{stones}</strong>
                  </span>
                  <span>
                    은화 <strong className="text-[#F0C562]">{gold.toLocaleString()}</strong>
                  </span>
                </div>
              </div>

              {activeHeroEquipInst && ITEM_TEMPLATES[activeHeroEquipInst.templateId] ? (
                (() => {
                  const eqTpl = ITEM_TEMPLATES[activeHeroEquipInst.templateId];
                  const stats = getItemStatsWithUpgrade(
                    activeHeroEquipInst.templateId,
                    activeHeroEquipInst.upgradeLevel
                  );
                  const maxUp = 9;
                  const upLv = activeHeroEquipInst.upgradeLevel;
                  const upgradeGold = (upLv + 1) * 105;
                  const upgradeStones = Math.min(4, upLv + 1);
                  const canUpgrade = upLv < maxUp && gold >= upgradeGold && stones >= upgradeStones;
                  const grantedCls = eqTpl.grantsTroopClass ? TROOP_CLASSES[eqTpl.grantsTroopClass] : activeHeroClass;
                  const currentLv = upLv + 1;

                  const milestoneRows = [
                    {
                      lv: 1,
                      label: `${grantedCls.name} 기본 편성 및 전술 교리`,
                      effect: `${grantedCls.tacticalRole} · 기본 위력 +${upLv * 3}%`,
                      unlocked: currentLv >= 1,
                    },
                    {
                      lv: 4,
                      label: '공격 · 책략 연마 강화',
                      effect: `공격/방어 보너스 (${Object.entries(stats)
                        .map(([k, v]) => `${k.toUpperCase()} +${v}`)
                        .join(' · ')})`,
                      unlocked: currentLv >= 4,
                    },
                    {
                      lv: 7,
                      label: '고유 전술 특기 개방',
                      effect: eqTpl.specialEffect ?? grantedCls.uniqueMechanic,
                      unlocked: currentLv >= 7,
                    },
                    {
                      lv: 10,
                      label: '극한 만개 (상한 도달)',
                      effect: `${grantedCls.uniqueMechanic} (최대 효율 + 상성 피해 증폭)`,
                      unlocked: currentLv >= 10,
                    },
                  ];

                  const trainingSlots = [
                    {
                      title: `${FAMILY_NAME_MAP[grantedCls.family]} 주력 피해 숙련`,
                      desc: `${grantedCls.name}의 돌격·공격 피해가 ${10 + upLv * 4}% 추가 증가합니다.`,
                      pct: Math.min(100, Math.round(((upLv + 1) / 10) * 100)),
                      maxed: upLv >= 9,
                    },
                    {
                      title: `${HERO_TEMPLATES[activeHero.id].name} 지휘 반격 억제`,
                      desc: `전투 중 받는 반격 피해가 ${12 + upLv * 3}% 감소합니다.`,
                      pct: Math.min(100, Math.round(((upLv + 2) / 11) * 100)),
                      maxed: upLv >= 9,
                    },
                    {
                      title: '병종 특기 공명',
                      desc: `${eqTpl.specialEffect ?? grantedCls.uniqueMechanic}`,
                      pct: Math.min(100, Math.round(((upLv + 1) / 10) * 100)),
                      maxed: upLv >= 9,
                    },
                    {
                      title: '상성 돌파 · 치명 위력',
                      desc: `${FAMILY_NAME_MAP[focusedCounterMeta.beats]} 상성 상대 시 치명 위력 ${18 + upLv * 6}% 증가`,
                      pct: Math.min(100, Math.round(((upLv + 1) / 10) * 100)),
                      maxed: upLv >= 9,
                    },
                  ];

                  return (
                    <div className="space-y-3 flex-1 flex flex-col justify-between">
                      {/* 능력 Tab (18_86e14f4f.PNG Milestone Rows) */}
                      {barracksTab === 'ABILITY' && (
                        <div className="space-y-2">
                          {milestoneRows.map((row) => (
                            <div
                              key={row.lv}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded border ${
                                row.unlocked
                                  ? 'bg-gradient-to-r from-[#451714]/85 via-[#251911] to-[#1A140E] border-[#6E5332]'
                                  : 'bg-[#17130E] border-[#382C1E] opacity-70'
                              }`}
                            >
                              <div className="w-24 shrink-0 text-xs font-extrabold text-[#DFC498]">
                                Lv.{row.lv} 승급 얻음
                              </div>

                              {/* Diamond Weapon Emblem */}
                              <div className="w-8 h-8 rotate-45 rounded-sm bg-[#2D1F13] border border-[#C69C53] flex items-center justify-center shrink-0">
                                <Swords className="w-4 h-4 -rotate-45 text-[#F2C86A]" />
                              </div>

                              <div className="min-w-0 flex-1 pl-1">
                                <div className="text-xs font-bold text-[#F5ECD9] flex flex-wrap items-center gap-1.5">
                                  <span>{row.label}</span>
                                  {row.unlocked && (
                                    <span className="text-[11px] font-extrabold text-[#49E375]">
                                      ({upLv >= 9 ? '가득 참' : '활성'})
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11.5px] text-[#C8B9A1] mt-0.5 leading-snug">
                                  {row.effect}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* 훈련 Tab (169_f63fa56b.PNG 4 Green Progress Bar Slots + Left Vertical Gauge) */}
                      {barracksTab === 'TRAINING' && (
                        <div className="grid grid-cols-12 gap-3 items-stretch">
                          {/* Left Vertical Progress Meter */}
                          <div className="col-span-2 hidden @md:flex flex-col items-center justify-between py-2 px-1.5 rounded border border-[#5B4529] bg-[#1A130D]">
                            <span className="text-[11px] font-bold text-[#DFC498]">숙련도</span>
                            <div className="w-3 flex-1 my-2 rounded-full bg-[#0D0A07] border border-[#523E26] p-0.5 flex flex-col justify-end overflow-hidden">
                              <div
                                className="w-full rounded-full bg-gradient-to-t from-[#24B24C] to-[#63F084] transition-all duration-300"
                                style={{ height: `${Math.round((currentLv / 10) * 100)}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-mono-num font-bold text-[#F2C86A]">
                              {Math.round((currentLv / 10) * 100)}%
                            </span>
                          </div>

                          {/* 4 Horizontal Ornate Training Slots with Vivid Green Bars */}
                          <div className="col-span-12 @md:col-span-10 space-y-2">
                            {trainingSlots.map((slot) => (
                              <div
                                key={slot.title}
                                className="rounded border border-[#6E5432] bg-gradient-to-r from-[#21170E] via-[#271C12] to-[#1B130B] px-3 py-2.5 space-y-1.5 shadow-inner"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="flex-1 h-3 rounded-full bg-[#0B0907] border border-[#5B452A] p-[1.5px] overflow-hidden">
                                    <div
                                      className="h-full rounded-full transition-all duration-300"
                                      style={{
                                        width: `${slot.pct}%`,
                                        background:
                                          'linear-gradient(180deg, #74F791 0%, #2EC458 55%, #168E38 100%)',
                                        boxShadow: '0 0 8px rgba(74,232,115,0.45)',
                                      }}
                                    />
                                  </div>
                                  <span
                                    className={`text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                                      slot.maxed ? 'text-[#55EE7E]' : 'text-[#E5C16C]'
                                    }`}
                                  >
                                    {slot.maxed ? '상한선 도달' : `Lv.${currentLv}/10`}
                                  </span>
                                </div>
                                <div className="text-xs text-[#E7DAC2] leading-snug">
                                  <strong className="text-[#7CC4FA] mr-1">{slot.title}</strong>
                                  <span>· {slot.desc}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Forge Actions Footer */}
                      <div className="pt-2.5 border-t border-[#4B3925] flex flex-wrap items-center justify-between gap-2.5">
                        <button
                          type="button"
                          disabled={!canUpgrade}
                          onClick={() => onUpgradeItem(activeHeroEquipInst.instanceId)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                            upLv >= maxUp
                              ? 'bg-[#26221B] text-[#F0C562] border border-[#D4A853]/50 cursor-default'
                              : canUpgrade
                              ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] hover:brightness-110 text-[#14100A] cursor-pointer shadow'
                              : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                          }`}
                        >
                          <Hammer className="w-3.5 h-3.5" />
                          {upLv >= maxUp
                            ? '최고 제련 (+9 / Lv.10 상한 도달)'
                            : `군기 제련 +1 (은화 ${upgradeGold} · 제련석 ${upgradeStones})`}
                        </button>

                        <button
                          type="button"
                          onClick={() => onEquipItem(activeHero.id, 'TROOP', undefined)}
                          className="px-3 py-2 rounded-lg border border-[#5C3A38] bg-[#291717] hover:bg-[#3B1E1E] text-xs font-semibold text-[#F0A095] cursor-pointer whitespace-nowrap"
                        >
                          장착 해제
                        </button>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="rounded-xl border border-dashed border-[#5B452C] bg-[#16110B] p-6 text-center space-y-3 flex-1 flex flex-col items-center justify-center">
                  <Flag className="w-8 h-8 text-[#A8824E] mx-auto" />
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#EFE4CE]">
                      {HERO_TEMPLATES[activeHero.id].name} 장수에게 장착된 상위 군기가 없습니다
                    </div>
                    <p className="text-xs text-[#B5A58E]">
                      보유 중인 병종 깃발을 장착하거나 군기 상점에서 구입해 Lv.10 상한선까지 제련하세요.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSwapModal(true)}
                      className="px-4 py-2 rounded-lg bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      보유 군기 장착하기 ({ownedTroopItems.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubTab('SHOP')}
                      className="px-4 py-2 rounded-lg border border-[#6E5333] bg-[#241B14] text-[#F3DFB1] text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      군기 상점 이동
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Grade-Sorted Troop Flag Shop */}
      {subTab === 'SHOP' && (
        <div className="rounded-xl bg-[#181B22] border border-[#3B3227] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#2E2A25] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#F5EFE4] flex items-center gap-2">
                <Flag className="w-4 h-4 text-[#D4A853]" />
                등급별 병종 군기 상점
              </h2>
              <p className="text-xs text-[#A3AAB7] mt-0.5">
                전설·영웅·희귀·일반 등급별로 병종 깃발을 구입해 무장에게 배속하고 +9강(Lv.10 만랩)까지 제련하세요.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#111318] border border-[#2C313C] rounded-lg">
              {(['ALL', 'LEGENDARY', 'EPIC', 'RARE', 'COMMON'] as RarityFilter[]).map((rf) => {
                const active = rarityFilter === rf;
                const color = rf === 'ALL' ? '#F3EFE8' : RARITY_COLORS[rf];
                return (
                  <button
                    key={rf}
                    type="button"
                    onClick={() => setRarityFilter(rf)}
                    className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active ? 'bg-[#2C241B] border border-[#D4A853]/70' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                    }`}
                    style={active ? { color } : undefined}
                  >
                    {rf === 'ALL' ? '전체 등급' : RARITY_KO[rf]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-3">
            {troopShopItems.map((it) => {
              const canBuy = gold >= it.price;
              const cls = it.grantsTroopClass ? TROOP_CLASSES[it.grantsTroopClass] : null;
              const ownedCnt = ownedCountByTemplate[it.id] ?? 0;

              return (
                <div
                  key={it.id}
                  className={`p-3.5 rounded-xl border-2 flex flex-col justify-between gap-3 shadow-md ${RARITY_CARD_FRAME[it.rarity]}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-1 rounded-xl bg-black/35 border border-white/10 shrink-0">
                      <ItemArt
                        src={it.imageUrl}
                        slot="TROOP"
                        isFlag
                        name={it.name}
                        rarity={it.rarity}
                        size="md"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold truncate" style={{ color: RARITY_COLORS[it.rarity] }}>
                          {it.name}
                        </span>
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-black/40 border border-white/10 shrink-0"
                          style={{ color: RARITY_COLORS[it.rarity] }}
                        >
                          {RARITY_BANNER_KO[it.rarity]}
                        </span>
                      </div>
                      {cls && (
                        <div className="text-[11px] text-[#E5BC66] mt-0.5 font-semibold flex items-center gap-1">
                          <Sparkles className="w-3 h-3 shrink-0" />
                          <span>
                            {cls.name} · {cls.tacticalRole}
                          </span>
                        </div>
                      )}
                      <div className="text-[11px] font-mono-num text-[#E4DFD6] mt-1.5 flex flex-wrap gap-1.5">
                        {Object.entries(it.baseStats).map(([k, v]) => (
                          <span key={k} className="px-1.5 py-0.5 rounded bg-black/30 border border-white/5">
                            {k.toUpperCase()} +{v}
                          </span>
                        ))}
                      </div>
                      {it.exclusiveHeroId && (
                        <div className="text-[11px] font-bold text-[#F472B6] mt-1">
                          {HERO_TEMPLATES[it.exclusiveHeroId]?.name ?? it.exclusiveHeroId} 전용 전설 병종
                        </div>
                      )}
                      {it.specialEffect && (
                        <div className="text-[11px] text-[#6AD19E] mt-1.5 leading-snug">{it.specialEffect}</div>
                      )}
                      <p className="text-[11px] text-[#9EA6B4] mt-1 leading-relaxed">{it.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="text-[11px] font-mono-num text-[#9EA6B4]">
                      보유 <strong className="text-[#EAE6DF]">{ownedCnt}</strong>개
                    </span>
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => onBuyItem(it.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                        canBuy
                          ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] hover:brightness-110 text-[#14100A] cursor-pointer shadow'
                          : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                      }`}
                    >
                      군기 구입 (은화 {it.price.toLocaleString()})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal: Grade-Filtered Owned Troop Flag Picker */}
      {showSwapModal && activeHero && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 @xl:p-6">
          <div className="w-full max-w-4xl max-h-[90%] flex flex-col rounded-xl bg-[#161920] border-2 border-[#7A5E3B] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-3 bg-[#241B14] border-b border-[#4E3C2B] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#F5ECD9]">
                  {HERO_TEMPLATES[activeHero.id].name} · 보유 병종 깃발 선택 ({filteredOwnedFlags.length})
                </h3>
                <p className="text-[11px] text-[#B7A68F]">
                  등급별 필터로 원하는 병종 깃발을 찾아 즉시 장착하세요.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 p-0.5 bg-[#121419] border border-[#2E271E] rounded-lg">
                  {(['ALL', 'LEGENDARY', 'EPIC', 'RARE', 'COMMON'] as RarityFilter[]).map((rf) => (
                    <button
                      key={rf}
                      type="button"
                      onClick={() => setRarityFilter(rf)}
                      className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                        rarityFilter === rf ? 'bg-[#D4A853] text-[#14100A]' : 'text-[#9EA4B0] hover:text-white'
                      }`}
                    >
                      {rf === 'ALL' ? '전체' : RARITY_KO[rf]}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowSwapModal(false)}
                  className="p-1.5 rounded-lg text-[#B7A68F] hover:text-white hover:bg-black/30 cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4">
              {filteredOwnedFlags.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#9EA4B0]">
                  해당 등급에 보유 중인 병종 깃발이 없습니다.
                </div>
              ) : (
                <div className="grid grid-cols-1 @lg:grid-cols-2 gap-3">
                  {filteredOwnedFlags.map((item) => {
                    const tpl = ITEM_TEMPLATES[item.templateId];
                    const stats = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
                    const ownerId = ownerIdMap.get(item.instanceId);
                    const ownerName = ownerId ? HERO_TEMPLATES[ownerId]?.name : null;
                    const isSelf = ownerId === activeHero.id;
                    const allowedForHero = canHeroUseExclusiveItem(activeHero.id, item.templateId);
                    const exclusiveOwnerName = tpl.exclusiveHeroId
                      ? HERO_TEMPLATES[tpl.exclusiveHeroId]?.name ?? tpl.exclusiveHeroId
                      : '';

                    return (
                      <div
                        key={item.instanceId}
                        className={`p-3 rounded-xl border-2 flex items-center justify-between gap-3 ${
                          isSelf ? 'bg-[#312416] border-[#E7BC63]' : RARITY_CARD_FRAME[tpl.rarity]
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <ItemArt
                            src={tpl.imageUrl}
                            slot="TROOP"
                            isFlag
                            name={tpl.name}
                            rarity={tpl.rarity}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="text-xs font-bold truncate"
                                style={{ color: RARITY_COLORS[tpl.rarity] }}
                              >
                                {tpl.name}
                                {item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}
                              </span>
                              <span className="text-[10px] font-mono-num text-[#F5B041] shrink-0">
                                Lv.{item.upgradeLevel + 1}/10
                              </span>
                            </div>
                            <div className="text-[10.5px] font-mono-num text-[#DFD7C8] truncate mt-0.5">
                              {Object.entries(stats)
                                .map(([k, v]) => `${k.toUpperCase()}+${v}`)
                                .join(' · ')}
                            </div>
                            <div className="text-[10px] text-[#9EA4B0] mt-0.5">
                              {tpl.exclusiveHeroId && (
                                <span className="text-[#F472B6] font-bold mr-1.5">
                                  [{exclusiveOwnerName} 전용]
                                </span>
                              )}
                              {isSelf
                                ? `${HERO_TEMPLATES[activeHero.id].name} 장착 중`
                                : ownerName
                                ? `${ownerName} 착용 중 (교체 가능)`
                                : '보관 중'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={!isSelf && !allowedForHero}
                            onClick={() => {
                              onEquipItem(activeHero.id, 'TROOP', isSelf ? undefined : item.instanceId);
                              setShowSwapModal(false);
                            }}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                              isSelf
                                ? 'bg-[#2E8B6E] hover:bg-[#C93B3B] text-white cursor-pointer'
                                : !allowedForHero
                                ? 'bg-[#20242C] text-[#F472B6]/70 border border-[#F472B6]/30 cursor-not-allowed'
                                : 'bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] cursor-pointer'
                            }`}
                          >
                            {isSelf ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                해제
                              </>
                            ) : !allowedForHero ? (
                              `${exclusiveOwnerName} 전용`
                            ) : (
                              '장착'
                            )}
                          </button>

                          {!ownerId && (
                            <button
                              type="button"
                              onClick={() => onSalvageItem(item.instanceId)}
                              className="p-1.5 rounded-lg bg-[#232832] hover:bg-[#3A2428] text-[#C6CBD4] hover:text-[#E05A47] cursor-pointer"
                              title="분해하여 제련석과 은화 회수"
                              aria-label={`${tpl.name} 분해`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
