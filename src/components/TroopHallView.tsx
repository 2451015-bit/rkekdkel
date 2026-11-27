import React, { useMemo, useState } from 'react';
import {
  Flag,
  ShoppingBag,
  Check,
  Sparkles,
  Shield,
  ArrowRight,
  Compass,
  X,
  RefreshCw,
  Swords,
} from 'lucide-react';
import { HERO_TEMPLATES, ITEM_TEMPLATES, TROOP_CLASSES } from '../data/gameData';
import { Faction, HeroInstance, InventoryItem, ItemSlot, Rarity, TroopClassId, TroopFamily } from '../types/game';
import {
  canHeroUseExclusiveItem,
  canHeroUseExclusiveTroopClass,
  getHeroActiveTroopClass,
  getHeroMasterGrade,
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
  onBuyItem: (templateId: string) => void;
  onChangeOrPromoteClass?: (heroId: string, classId: TroopClassId) => void;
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
  EPIC: '영웅 군기',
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
  classManuals,
  onEquipItem,
  onBuyItem,
  onChangeOrPromoteClass,
}) => {
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<'ROSTER' | 'SHOP'>('ROSTER');
  const [barracksTab, setBarracksTab] = useState<'ABILITY' | 'CLASSES'>('ABILITY');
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
        return ra - rb;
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
    : activeHeroClass.tier === 2
    ? 'RARE'
    : 'COMMON';

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[#231B14] via-[#1C1F26] to-[#181B22] border-2 border-[#7A5E3B] p-3.5 shadow-lg">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 pr-2 border-r border-[#493827]">
            <Flag className="w-4 h-4 text-[#F2C15A]" />
            <span className="text-sm font-bold text-[#F5ECD9] tracking-wide">병영 · 10대 정규 병종</span>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#111318] border border-[#32281E] rounded-lg">
            <button
              type="button"
              onClick={() => setSubTab('ROSTER')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                subTab === 'ROSTER'
                  ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] shadow'
                  : 'text-[#A89E8E] hover:text-[#F3EFE8]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              무장별 병종 편성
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
              무장을 선택하면 아래 병영 전각에서 병종 편성, 고유 특기, 장착 군기를 관리할 수 있습니다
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
              const eqTroopTpl = eqTroopInv ? ITEM_TEMPLATES[eqTroopInv.templateId] : undefined;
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
                        {getPromotionLabel(h.promotionTier ?? 0)}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-semibold text-[#D4A853] truncate">
                      {activeCls.name}
                    </div>
                  </div>

                  {eqTroopTpl && (
                    <ItemArt
                      src={eqTroopTpl.imageUrl}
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

      {/* TAB 1: Barracks (병영) Two-Column Panel */}
      {subTab === 'ROSTER' && activeHero && (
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
              <span>보유 군기 장착·교체 ({ownedTroopItems.length})</span>
            </button>
          </div>

          {/* Two-Column Barracks Interior */}
          <div className="p-4 @2xl:p-5 grid grid-cols-12 gap-4 items-stretch">
            {/* LEFT COLUMN: Vertical Troop Card */}
            <div className="col-span-12 @lg:col-span-4 @2xl:col-span-3 flex flex-col items-center gap-3">
              <TroopCardArt
                classId={activeHeroClassId}
                family={activeHeroClass.family}
                name={activeHeroClass.name}
                suitabilityLabel={FAMILY_SUITABILITY_KO[activeHeroClass.family]}
                level={activeHero.level}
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
                    </div>
                    <div className="text-[10px] text-[#B8A489]">{RARITY_BANNER_KO[activeHeroRarity]}</div>
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-[230px] text-center text-[11px] text-[#B8A489]">
                  기본 병종 편성 중 · 깃발(군기) 장착 가능
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: 병종 교리 / 10대 병종 편성 */}
            <div className="col-span-12 @lg:col-span-8 @2xl:col-span-9 flex flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#4D3B26]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBarracksTab('ABILITY')}
                    className={`px-5 py-1.5 rounded-t border-b-2 text-xs font-extrabold cursor-pointer transition-all ${
                      barracksTab === 'ABILITY'
                        ? 'bg-gradient-to-b from-[#9B271B] to-[#56130D] border-[#E7BC63] text-[#FFF3D1]'
                        : 'bg-[#211912] border-[#4A3826] text-[#B09B80] hover:text-[#F5E4BF]'
                    }`}
                  >
                    병종 능력 · 군기
                  </button>
                  <button
                    type="button"
                    onClick={() => setBarracksTab('CLASSES')}
                    className={`px-5 py-1.5 rounded-t border-b-2 text-xs font-extrabold cursor-pointer transition-all ${
                      barracksTab === 'CLASSES'
                        ? 'bg-gradient-to-b from-[#9B271B] to-[#56130D] border-[#E7BC63] text-[#FFF3D1]'
                        : 'bg-[#211912] border-[#4A3826] text-[#B09B80] hover:text-[#F5E4BF]'
                    }`}
                  >
                    10대 병종 편성
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono-num text-[#EAD9BA]">
                  <span>
                    교본 <strong className="text-[#5ED098]">{classManuals}</strong>
                  </span>
                  <span>
                    은화 <strong className="text-[#F0C562]">{gold.toLocaleString()}</strong>
                  </span>
                </div>
              </div>

              {barracksTab === 'ABILITY' && (
                <div className="space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="p-3.5 rounded-lg bg-gradient-to-r from-[#2D2014] to-[#1A140E] border border-[#6E5332] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Swords className="w-4 h-4 text-[#F2C86A]" />
                          <span className="text-sm font-bold text-[#F5ECD9]">
                            {activeHeroClass.name} ({activeHeroClass.hanja})
                          </span>
                          <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#14100B] border border-[#5B452A] text-[#E5BC66]">
                            {activeHeroClass.tier === 2 ? '2차 정예 병종' : '1차 기본 병종'}
                          </span>
                        </div>
                        <span className="text-xs font-mono-num text-[#D4A853]">
                          이동 {activeHeroClass.moveRange} · 사거리 {activeHeroClass.attackRange} · 적정 {activeHeroClass.recommendedRow === 'FRONT' ? '전열' : '후열'}
                        </span>
                      </div>
                      <div className="text-xs text-[#6AD19E] font-semibold">
                        고유 전술: {activeHeroClass.uniqueMechanic}
                      </div>
                      <p className="text-xs text-[#C8B9A1] leading-relaxed">
                        {activeHeroClass.description}
                      </p>
                      <div className="flex flex-wrap gap-2 text-[11px] pt-1 border-t border-[#4B3925]">
                        <span className="text-[#5ED098]">
                          유리 상성: {activeHeroClass.strongAgainst.map((f) => FAMILY_NAME_MAP[f]).join(', ')}
                        </span>
                        <span className="text-[#E05A47]">
                          약점 상성: {activeHeroClass.weakAgainst.map((f) => FAMILY_NAME_MAP[f]).join(', ')}
                        </span>
                      </div>
                    </div>

                    {activeHeroEquipInst && ITEM_TEMPLATES[activeHeroEquipInst.templateId] ? (
                      (() => {
                        const eqTpl = ITEM_TEMPLATES[activeHeroEquipInst.templateId];
                        const stats = getItemStatsWithUpgrade(activeHeroEquipInst.templateId);
                        return (
                          <div className="p-3.5 rounded-lg bg-[#1A140E] border border-[#5D4632] flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <ItemArt
                                src={eqTpl.imageUrl}
                                slot="TROOP"
                                isFlag
                                name={eqTpl.name}
                                rarity={eqTpl.rarity}
                                size="sm"
                              />
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold" style={{ color: RARITY_COLORS[eqTpl.rarity] }}>
                                    장착 군기: {eqTpl.name}
                                  </span>
                                  <span className="text-[10px] text-[#B8A489]">
                                    {RARITY_BANNER_KO[eqTpl.rarity]}
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1.5 text-[10.5px] font-mono-num text-[#DFD7C8]">
                                  {Object.entries(stats).map(([k, v]) => (
                                    <span key={k} className="px-1.5 py-0.5 rounded bg-black/35 border border-white/10">
                                      {k.toUpperCase()} +{v}
                                    </span>
                                  ))}
                                </div>
                                {eqTpl.specialEffect && (
                                  <div className="text-[11px] text-[#6AD19E]">{eqTpl.specialEffect}</div>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onEquipItem(activeHero.id, 'TROOP', undefined)}
                              className="px-3 py-1.5 rounded-lg border border-[#5C3A38] bg-[#291717] hover:bg-[#3B1E1E] text-xs font-semibold text-[#F0A095] cursor-pointer whitespace-nowrap"
                            >
                              장착 해제
                            </button>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#5B452C] bg-[#16110B] p-4 text-center space-y-2.5">
                        <div className="text-xs font-bold text-[#EFE4CE]">
                          현재 장착된 깃발(군기)이 없습니다
                        </div>
                        <p className="text-[11px] text-[#B5A58E]">
                          보유 중인 병종 깃발을 장착하거나 군기 상점에서 구입해 능력치를 강화하세요.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => setShowSwapModal(true)}
                            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            보유 군기 장착하기 ({ownedTroopItems.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setSubTab('SHOP')}
                            className="px-3.5 py-1.5 rounded-lg border border-[#6E5333] bg-[#241B14] text-[#F3DFB1] text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            군기 상점 이동
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {barracksTab === 'CLASSES' && (
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1">
                  {Object.values(TROOP_CLASSES).map((c) => {
                    const isCurrent = activeHeroClassId === c.id;
                    const isUnlocked = activeHero.unlockedClasses.includes(c.id);
                    const allowed = canHeroUseExclusiveTroopClass(activeHero.id, c.id);
                    const canAfford = gold >= c.goldCost && classManuals >= c.manualCost;
                    return (
                      <div
                        key={c.id}
                        className={`p-2.5 rounded-lg border flex flex-col justify-between gap-2 ${
                          isCurrent
                            ? 'bg-[#2E2114] border-[#E7BC63]'
                            : 'bg-[#17120D] border-[#4B3925]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#F5ECD9]">
                              {c.name} <span className="text-[#B8A489]">({c.hanja})</span>
                            </span>
                            <span className="text-[10px] font-mono-num text-[#E5BC66]">
                              {c.tier === 2 ? '2차 정예' : '1차 기본'} · 이{c.moveRange}/사{c.attackRange}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-[#6AD19E]">{c.uniqueMechanic}</div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10">
                          <span className="text-[10px] text-[#A89B86]">
                            {isCurrent ? '현재 편성 중' : isUnlocked ? '전환 가능' : `은화 ${c.goldCost} · 교본 ${c.manualCost}`}
                          </span>
                          <button
                            type="button"
                            disabled={isCurrent || !allowed || (!isUnlocked && !canAfford) || !onChangeOrPromoteClass}
                            onClick={() => onChangeOrPromoteClass?.(activeHero.id, c.id)}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                              isCurrent
                                ? 'bg-[#2E8B6E] text-white cursor-default'
                                : isUnlocked
                                ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#14100A] cursor-pointer'
                                : canAfford && allowed
                                ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] cursor-pointer'
                                : 'bg-[#20242C] text-[#666F7E] cursor-not-allowed'
                            }`}
                          >
                            {isCurrent ? '편성 중' : isUnlocked ? '병종 전환' : '해금 · 편성'}
                          </button>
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
                삼국지 10대 정규 병종 깃발과 전설 군기를 구입해 무장에게 장착하세요.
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
                    const stats = getItemStatsWithUpgrade(item.templateId);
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
