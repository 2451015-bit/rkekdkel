import React, { useMemo, useState } from 'react';
import { Hammer, ShoppingBag, Trash2, Shield, Swords, BookOpen, Compass, Check } from 'lucide-react';
import { HERO_TEMPLATES, ITEM_TEMPLATES, SKILLS, SUPPLY_ART, TROOP_CLASSES } from '../data/gameData';
import { HeroInstance, InventoryItem, ItemSlot } from '../types/game';
import {
  getHeroActiveTroopClass,
  getItemStatsWithUpgrade,
  getPromotionLabel,
  getSkillGradeColor,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

interface ArmoryShopViewProps {
  inventory: InventoryItem[];
  roster: Record<string, HeroInstance>;
  gold: number;
  stones: number;
  unlockedSkillBooks: string[];
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onUpgradeItem: (instanceId: string) => void;
  onSalvageItem: (instanceId: string) => void;
  onBuyItem: (templateId: string) => void;
  onBuySupply: (type: 'MANUAL' | 'WINE' | 'STONES') => void;
  onBuySkillBook: (skillId: string, targetHeroId: string) => void;
}

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#9EA4B0',
  RARE: '#4F94D4',
  EPIC: '#B277E0',
  LEGENDARY: '#D4A853',
};

const RARITY_KO: Record<string, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
};

const SLOT_KO: Record<Exclude<ItemSlot, 'TROOP'>, string> = {
  WEAPON: '무기',
  ARMOR: '갑옷',
  RELIC: '서적 · 보물',
  MOUNT: '말 (명마)',
};

const SLOT_SHORT: Record<Exclude<ItemSlot, 'TROOP'>, string> = {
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
  onEquipItem,
  onUpgradeItem,
  onSalvageItem,
  onBuyItem,
  onBuySupply,
  onBuySkillBook,
}) => {
type GearSlot = Exclude<ItemSlot, 'TROOP'>;

  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<'EQUIP' | 'FORGE' | 'SHOP'>('EQUIP');
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroList[0]?.id ?? '');
  const [slotFilter, setSlotFilter] = useState<GearSlot | 'ALL'>('WEAPON');
  const [shopSlotFilter, setShopSlotFilter] = useState<GearSlot | 'ALL'>('ALL');
  const [bookTargetHeroId, setBookTargetHeroId] = useState<string>(heroList[0]?.id ?? '');

  const activeHero = roster[selectedHeroId] ?? heroList[0];

  // Track who equips what
  const ownerIdMap = new Map<string, string>();
  const ownerNameMap = new Map<string, string>();
  for (const h of heroList) {
    for (const id of Object.values(h.equippedItems)) {
      if (id) {
        ownerIdMap.set(id, h.id);
        ownerNameMap.set(id, HERO_TEMPLATES[h.id].name);
      }
    }
  }

  const gearInventory = inventory.filter(
    (item) => ITEM_TEMPLATES[item.templateId]?.slot && ITEM_TEMPLATES[item.templateId].slot !== 'TROOP'
  );

  const filteredInventory = gearInventory.filter(
    (item) => slotFilter === 'ALL' || ITEM_TEMPLATES[item.templateId]?.slot === slotFilter
  );

  const shopItems = Object.values(ITEM_TEMPLATES).filter(
    (t) => t.slot !== 'TROOP' && (shopSlotFilter === 'ALL' || t.slot === shopSlotFilter)
  );
  const tacticalBooks = Object.values(SKILLS).filter((s) => s.id.startsWith('tac_'));

  return (
    <div className="space-y-4 @3xl:space-y-6">
      {/* Sub-Header Controls */}
      <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-3 @2xl:gap-4 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg w-fit">
          <button
            onClick={() => setSubTab('EQUIP')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'EQUIP' ? 'bg-[#D4A853] text-[#111317]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            4부위 장비 편성 (무구·서적·명마)
          </button>
          <button
            onClick={() => setSubTab('FORGE')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'FORGE' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            대장간 일괄 제련 · 분해
          </button>
          <button
            onClick={() => setSubTab('SHOP')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'SHOP' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            군수 상점 · 무구 · 서적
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

      {/* Dedicated 5-Slot Equipment Management UI */}
      {subTab === 'EQUIP' && activeHero && (
        <div className="grid grid-cols-12 gap-3 @2xl:gap-6 items-start">
          {/* Left: Hero Equipment Sheet */}
          <div className="col-span-5 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-5 space-y-3 @2xl:space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A303B] pb-3">
              <h2 className="text-base font-bold text-[#F3EFE8]">장수별 4대 무구 편성</h2>
              <span className="text-xs text-[#9EA4B0]">무기·갑옷·서적·명마를 장착하세요</span>
            </div>

            {/* Hero Pills */}
            <div className="flex flex-wrap gap-2">
              {heroList.map((h) => {
                const tpl = HERO_TEMPLATES[h.id];
                const active = h.id === activeHero.id;
                const tier = h.promotionTier ?? 0;
                const activeCls = TROOP_CLASSES[getHeroActiveTroopClass(h, inventory)];
                return (
                  <button
                    key={h.id}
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
                      size="xs"
                      className="!w-6 !h-6"
                    />
                    <span className="font-semibold">{tpl.name}</span>
                    <span className="text-[10px] text-[#8E96A4]">{activeCls.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 4 Equipment Slots for Selected Hero */}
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
                              {tpl.slot === 'TROOP' ? ` (Lv.${item.upgradeLevel + 1}/10)` : ''}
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

          {/* Right: Filtered Armory Vault with Equip / Refine / Salvage */}
          <div className="col-span-7 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-5 space-y-3 @2xl:space-y-4">
            <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2.5 @2xl:gap-3 border-b border-[#2A303B] pb-3 @2xl:pb-4">
              <div>
                <h2 className="text-base font-bold text-[#F3EFE8]">
                  보유 무구함 · {HERO_TEMPLATES[activeHero.id].name} (
                  {getPromotionLabel(activeHero.promotionTier ?? 0)}) 장착 대기
                </h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  무기·갑옷·서적·명마를 +5강까지 제련하여 즉시 전력에 반영합니다. (병종·변종은 상단 [병종 · 변종] 탭에서 관리)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg w-fit">
                {(['ALL', 'WEAPON', 'ARMOR', 'RELIC', 'MOUNT'] as const).map((f) => (
                  <button
                    key={f}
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

            {filteredInventory.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#8E96A4]">
                해당 부위에 보유 중인 장비가 없습니다. 군수 상점 탭에서 무기·갑옷·서적·말을 구매하세요.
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
                  const maxUp = tpl.slot === 'TROOP' ? 9 : 5;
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
                            {tpl.slot === 'TROOP' && (
                              <span className="text-[#F5B041]">Lv.{item.upgradeLevel + 1}/10</span>
                            )}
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
                          onClick={() =>
                            onEquipItem(
                              activeHero.id,
                              tpl.slot,
                              isEquippedByActive ? undefined : item.instanceId
                            )
                          }
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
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
                            disabled={!canUpgrade}
                            onClick={() => onUpgradeItem(item.instanceId)}
                            className={`px-2.5 py-1.5 rounded text-[11px] font-semibold ${
                              item.upgradeLevel >= maxUp
                                ? 'bg-[#222730] text-[#D4A853] cursor-default'
                                : canUpgrade
                                ? 'bg-[#2C3545] hover:bg-[#3A455A] text-[#F3EFE8] cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            {item.upgradeLevel >= maxUp
                              ? maxUp === 9
                                ? '+9 만랩'
                                : '+5 MAX'
                              : `제련 (${upgradeGold}/${upgradeStones}석)`}
                          </button>

                          {!ownerId && (
                            <button
                              onClick={() => onSalvageItem(item.instanceId)}
                              className="p-1.5 rounded bg-[#232832] hover:bg-[#3A2428] text-[#C6CBD4] hover:text-[#E05A47] cursor-pointer"
                              title="분해하여 제련석과 은화 회수"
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

      {subTab === 'FORGE' && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 @2xl:p-5 space-y-4 @2xl:space-y-5">
          <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-3 border-b border-[#2A303B] pb-3 @2xl:pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#F3EFE8]">보유 무구 일괄 제련 및 분해</h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                무기·갑옷·서적·명마를 +5강까지 제련하고 여분 장비는 분해해 제련석을 확보하세요.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg">
              {(['ALL', 'WEAPON', 'ARMOR', 'RELIC', 'MOUNT'] as const).map((f) => (
                <button
                  key={f}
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

          <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-3 @2xl:gap-4">
            {filteredInventory.map((item) => {
              const tpl = ITEM_TEMPLATES[item.templateId];
              const itemSlot = tpl.slot as GearSlot;
              const stats = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
              const owner = ownerNameMap.get(item.instanceId);
              const maxUp = tpl.slot === 'TROOP' ? 9 : 5;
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
                        {tpl.slot === 'TROOP' && (
                          <span className="text-[#F5B041]">Lv.{item.upgradeLevel + 1}/10</span>
                        )}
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
                      disabled={!canUpgrade}
                      onClick={() => onUpgradeItem(item.instanceId)}
                      className={`px-3 py-1.5 rounded text-xs font-semibold ${
                        item.upgradeLevel >= maxUp
                          ? 'bg-[#222730] text-[#D4A853] cursor-default'
                          : canUpgrade
                          ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                          : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                      }`}
                    >
                      {item.upgradeLevel >= maxUp
                        ? maxUp === 9
                          ? '최고 제련 (+9 / Lv.10)'
                          : '최고 제련 (+5)'
                        : `제련 (은화 ${upgradeGold} · 석 ${upgradeStones})`}
                    </button>

                    {!owner && (
                      <button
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

      {subTab === 'SHOP' && (
        <div className="space-y-6">
          {/* Strategic Supplies */}
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 @2xl:p-5">
            <h3 className="text-base font-bold text-[#F3EFE8] mb-3">전술 보급품 구매</h3>
            <div className="grid grid-cols-3 gap-2.5 @2xl:gap-3.5">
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
                      병종 인장·무기·갑옷·서적·말 강화와 S/SS 스킬 승급에 사용됩니다.
                    </p>
                  </div>
                </div>
                <button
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

          {/* Skill Books */}
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 @2xl:p-5 space-y-3 @2xl:space-y-4">
            <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-3 border-b border-[#2A303B] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#F3EFE8]">전술 스킬 비서 전수 (등급제 C→SS 육성)</h3>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  장수에게 새로운 전술 스킬을 가르치고 장수 육성 탭에서 C → B → A → S → SS등급으로 승급시키세요.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#9EA4B0]">전수 대상:</span>
                <select
                  value={bookTargetHeroId}
                  onChange={(e) => setBookTargetHeroId(e.target.value)}
                  className="bg-[#16191E] border border-[#2F3642] rounded-md px-3 py-1.5 text-xs text-[#F3EFE8]"
                >
                  {heroList.map((h) => (
                    <option key={h.id} value={h.id}>
                      {HERO_TEMPLATES[h.id].name} (Lv.{h.level})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
              {tacticalBooks.map((sk) => {
                const targetHero = roster[bookTargetHeroId];
                const alreadyLearned = targetHero?.learnedSkillIds.includes(sk.id);
                const cost = 260;
                const gradeColor = sk.gradeLabel ? '#BA85E8' : getSkillGradeColor(sk.baseGrade);

                return (
                  <div
                    key={sk.id}
                    className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <ItemArt src={SUPPLY_ART.scroll} name={sk.name} rarity={sk.gradeLabel ? 'EPIC' : 'RARE'} size="xs" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#F3EFE8] truncate">
                            {sk.name}
                            {sk.isPassive && (
                              <span className="ml-1.5 text-[10px] font-semibold text-[#5CA8E6]">[지원 패시브]</span>
                            )}
                          </span>
                          <span className="text-[11px] font-mono-num font-bold shrink-0" style={{ color: gradeColor }}>
                            {sk.gradeLabel ? sk.gradeLabel : `기본 ${sk.baseGrade}등급`}
                          </span>
                        </div>
                        <p className="text-xs text-[#9EA4B0] mt-1 leading-relaxed">{sk.description}</p>
                        <div className="text-[11px] text-[#4CA97E] mt-1">{sk.scalingDetail}</div>
                      </div>
                    </div>
                    <button
                      disabled={alreadyLearned || gold < cost}
                      onClick={() => onBuySkillBook(sk.id, bookTargetHeroId)}
                      className={`py-1.5 rounded text-xs font-semibold ${
                        alreadyLearned
                          ? 'bg-[#20262F] text-[#4CA97E] cursor-default'
                          : gold >= cost
                          ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                          : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                      }`}
                    >
                      {alreadyLearned ? '이미 습득함' : `전수 (은화 ${cost})`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Equipment Shop (Troop Seals / Weapon / Armor / Relic / Mount) */}
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 @2xl:p-5 space-y-3 @2xl:space-y-4">
            <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-3 border-b border-[#2A303B] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#F3EFE8]">무기 · 갑옷 · 서적 · 명마 상점</h3>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  장수별 무구와 명마를 구입해 방천화극·적토마 등 컬렉션을 완성하세요. (병종·변종은 상단 [병종 · 변종] 탭에서 구매)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg w-fit">
                {(['ALL', 'WEAPON', 'ARMOR', 'RELIC', 'MOUNT'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setShopSlotFilter(f)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      shopSlotFilter === f ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                    }`}
                  >
                    {f === 'ALL' ? '전체' : SLOT_SHORT[f]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3.5">
              {shopItems.map((it) => {
                const canBuy = gold >= it.price;
                const itSlot = it.slot as GearSlot;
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
                          <span className="text-[11px] text-[#8E96A4] shrink-0">
                            {SLOT_SHORT[itSlot]} · {RARITY_KO[it.rarity]}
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
                    <button
                      disabled={!canBuy}
                      onClick={() => onBuyItem(it.id)}
                      className={`py-2 rounded text-xs font-semibold ${
                        canBuy
                          ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                          : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                      }`}
                    >
                      구입 (은화 {it.price.toLocaleString()})
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

