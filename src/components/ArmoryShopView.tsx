import React, { useState } from 'react';
import { Hammer, ShoppingBag, Trash2 } from 'lucide-react';
import { HERO_TEMPLATES, ITEM_TEMPLATES, SKILLS, SUPPLY_ART } from '../data/gameData';
import { HeroInstance, InventoryItem, ItemSlot } from '../types/game';
import { getItemStatsWithUpgrade } from '../utils/combatMath';
import { ItemArt } from './ItemArt';

interface ArmoryShopViewProps {
  inventory: InventoryItem[];
  roster: Record<string, HeroInstance>;
  gold: number;
  stones: number;
  unlockedSkillBooks: string[];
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

const SLOT_KO: Record<ItemSlot, string> = {
  WEAPON: '무기',
  ARMOR: '갑옷',
  RELIC: '보물',
  MOUNT: '명마',
};

export const ArmoryShopView: React.FC<ArmoryShopViewProps> = ({
  inventory,
  roster,
  gold,
  stones,
  onUpgradeItem,
  onSalvageItem,
  onBuyItem,
  onBuySupply,
  onBuySkillBook,
}) => {
  const [subTab, setSubTab] = useState<'FORGE' | 'SHOP'>('FORGE');
  const [slotFilter, setSlotFilter] = useState<ItemSlot | 'ALL'>('ALL');
  const [bookTargetHeroId, setBookTargetHeroId] = useState<string>(Object.keys(roster)[0] ?? '');

  // Track who equips what
  const ownerMap = new Map<string, string>();
  for (const h of Object.values(roster)) {
    for (const id of Object.values(h.equippedItems)) {
      if (id) ownerMap.set(id, HERO_TEMPLATES[h.id].name);
    }
  }

  const filteredInventory = inventory.filter(
    (item) => slotFilter === 'ALL' || ITEM_TEMPLATES[item.templateId]?.slot === slotFilter
  );

  const shopItems = Object.values(ITEM_TEMPLATES).filter((t) => t.rarity !== 'LEGENDARY');
  const tacticalBooks = Object.values(SKILLS).filter((s) => s.id.startsWith('tac_'));

  return (
    <div className="space-y-6">
      {/* Sub-Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-[#1C2026] border border-[#2A303B] p-4">
        <div className="flex items-center gap-1 p-1 bg-[#14171C] rounded-lg w-fit">
          <button
            onClick={() => setSubTab('FORGE')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'FORGE' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            무기고 · 대장간 제련
          </button>
          <button
            onClick={() => setSubTab('SHOP')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'SHOP' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            군수 상점 · 비서 구입
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono-num text-[#9EA4B0]">
          <span>
            은화 <strong className="text-[#D4A853]">{gold.toLocaleString()}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            제련석 <strong className="text-[#4F94D4]">{stones}</strong>
          </span>
        </div>
      </div>

      {subTab === 'FORGE' && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2A303B] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#F3EFE8]">보유 장비 제련 및 분해</h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                장비를 최대 +5강까지 제련하여 능력치를 증폭하거나, 여분 장비를 분해해 제련석을 확보하세요.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#14171C] rounded-lg">
              {(['ALL', 'WEAPON', 'ARMOR', 'RELIC', 'MOUNT'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setSlotFilter(f)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                    slotFilter === f ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                  }`}
                >
                  {f === 'ALL' ? '전체' : SLOT_KO[f]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredInventory.map((item) => {
              const tpl = ITEM_TEMPLATES[item.templateId];
              const stats = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
              const owner = ownerMap.get(item.instanceId);
              const upgradeGold = (item.upgradeLevel + 1) * 110;
              const upgradeStones = item.upgradeLevel + 1;
              const canUpgrade = item.upgradeLevel < 5 && gold >= upgradeGold && stones >= upgradeStones;

              return (
                <div
                  key={item.instanceId}
                  className="flex flex-col justify-between p-4 rounded-lg bg-[#16191E] border border-[#282E39]"
                >
                  <div className="flex items-start gap-3.5">
                    <ItemArt src={tpl.imageUrl} name={tpl.name} rarity={tpl.rarity} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold truncate" style={{ color: RARITY_COLORS[tpl.rarity] }}>
                          {tpl.name}
                          {item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}
                        </span>
                        <span className="text-[11px] text-[#8E96A4] shrink-0">
                          {SLOT_KO[tpl.slot]} · {RARITY_KO[tpl.rarity]}
                        </span>
                      </div>

                      <div className="text-xs font-mono-num text-[#EAE6DF] mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                        {Object.entries(stats).map(([k, v]) => (
                          <span key={k}>
                            {k.toUpperCase()} +{v}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-[#9EA4B0] mt-1.5">{tpl.description}</p>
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
                        item.upgradeLevel >= 5
                          ? 'bg-[#222730] text-[#D4A853] cursor-default'
                          : canUpgrade
                          ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                          : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                      }`}
                    >
                      {item.upgradeLevel >= 5
                        ? '최고 제련 (+5)'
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
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-5">
            <h3 className="text-base font-bold text-[#F3EFE8] mb-3">전술 보급품 구매</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-3">
                <div className="flex items-start gap-3">
                  <ItemArt src={SUPPLY_ART.scroll} name="병종 훈련 교본" rarity="RARE" size="sm" />
                  <div>
                    <div className="text-sm font-bold text-[#F3EFE8]">병종 훈련 교본 (1권)</div>
                    <p className="text-xs text-[#9EA4B0] mt-1">
                      장수의 병종을 변경하거나 상급 정예 병종으로 승급할 때 사용합니다.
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
                      무기·갑옷·보물 강화에 필요한 정제된 제련석입니다.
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
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2A303B] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#F3EFE8]">전술 스킬 비서 전수</h3>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  원하는 장수에게 새로운 전술 스킬을 가르쳐 다양한 속성·병법 조합을 구성하세요.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#9EA4B0]">전수 대상:</span>
                <select
                  value={bookTargetHeroId}
                  onChange={(e) => setBookTargetHeroId(e.target.value)}
                  className="bg-[#16191E] border border-[#2F3642] rounded-md px-3 py-1.5 text-xs text-[#F3EFE8]"
                >
                  {Object.values(roster).map((h) => (
                    <option key={h.id} value={h.id}>
                      {HERO_TEMPLATES[h.id].name} (Lv.{h.level})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {tacticalBooks.map((sk) => {
                const targetHero = roster[bookTargetHeroId];
                const alreadyLearned = targetHero?.learnedSkillIds.includes(sk.id);
                const cost = 260;

                return (
                  <div
                    key={sk.id}
                    className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <ItemArt src={SUPPLY_ART.scroll} name={sk.name} rarity="RARE" size="xs" />
                      <div>
                        <div className="text-sm font-bold text-[#F3EFE8]">{sk.name}</div>
                        <p className="text-xs text-[#9EA4B0] mt-1 leading-relaxed">{sk.description}</p>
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

          {/* Equipment Shop */}
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-5 space-y-4">
            <h3 className="text-base font-bold text-[#F3EFE8]">장비 상점</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {shopItems.map((it) => {
                const canBuy = gold >= it.price;
                return (
                  <div
                    key={it.id}
                    className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <ItemArt src={it.imageUrl} name={it.name} rarity={it.rarity} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold truncate" style={{ color: RARITY_COLORS[it.rarity] }}>
                            {it.name}
                          </span>
                          <span className="text-[11px] text-[#8E96A4] shrink-0">
                            {SLOT_KO[it.slot]} · {RARITY_KO[it.rarity]}
                          </span>
                        </div>
                        <div className="text-xs font-mono-num text-[#C6CBD4] mt-1 flex flex-wrap gap-2">
                          {Object.entries(it.baseStats).map(([k, v]) => (
                            <span key={k}>
                              {k.toUpperCase()} +{v}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-[#9EA4B0] mt-1">{it.description}</p>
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
                      구입 (은화 {it.price})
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
