import React, { useMemo, useState } from 'react';
import { Flag, Hammer, ShoppingBag, ShieldCheck, Trash2, Check, Users } from 'lucide-react';
import { HERO_TEMPLATES, ITEM_TEMPLATES, SPECIAL_TROOPS, TROOP_CLASSES } from '../data/gameData';
import { HeroInstance, InventoryItem, ItemSlot } from '../types/game';
import {
  getHeroActiveTroopClass,
  getHeroSpecialTroopTotals,
  getItemStatsWithUpgrade,
  getPromotionLabel,
  getSpecialTroopCost,
  isZhaoyunAwakened,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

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
  onUnlockOrUpgradeSpecialTroop: (heroId: string, specialTroopId: string) => void;
  onEquipSpecialTroop: (heroId: string, specialTroopId: string | undefined) => void;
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
  onUnlockOrUpgradeSpecialTroop,
  onEquipSpecialTroop,
}) => {
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<'SHOP' | 'VAULT' | 'SPECIAL'>('SHOP');
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroList[0]?.id ?? '');
  const [troopFilter, setTroopFilter] = useState<'ALL' | 'VARIANT' | 'BASE'>('ALL');

  const activeHero = roster[selectedHeroId] ?? heroList[0];

  const ownerIdMap = new Map<string, string>();
  const ownerNameMap = new Map<string, string>();
  for (const h of heroList) {
    const trpInst = h.equippedItems.TROOP;
    if (trpInst) {
      ownerIdMap.set(trpInst, h.id);
      ownerNameMap.set(trpInst, HERO_TEMPLATES[h.id].name);
    }
  }

  const troopShopItems = useMemo(
    () =>
      Object.values(ITEM_TEMPLATES).filter((it) => {
        if (it.slot !== 'TROOP') return false;
        if (troopFilter === 'VARIANT') return Boolean(it.isVariantTroop);
        if (troopFilter === 'BASE') return !it.isVariantTroop;
        return true;
      }),
    [troopFilter]
  );

  const ownedTroopItems = useMemo(
    () =>
      inventory.filter((item) => {
        const it = ITEM_TEMPLATES[item.templateId];
        if (!it || it.slot !== 'TROOP') return false;
        if (troopFilter === 'VARIANT') return Boolean(it.isVariantTroop);
        if (troopFilter === 'BASE') return !it.isVariantTroop;
        return true;
      }),
    [inventory, troopFilter]
  );

  const eqSpId = activeHero?.equippedSpecialTroopId;
  const eqSp = eqSpId ? SPECIAL_TROOPS[eqSpId] : null;
  const eqSpLv = activeHero && eqSpId ? activeHero.specialTroopLevels?.[eqSpId] ?? 1 : 0;
  const eqSpTotals = getHeroSpecialTroopTotals(eqSpId, eqSpLv);

  return (
    <div className="space-y-4">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('SHOP')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'SHOP' ? 'bg-[#D4A853] text-[#111317]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            병종 · 변종 인장 상점
          </button>
          <button
            type="button"
            onClick={() => setSubTab('VAULT')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'VAULT' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <Flag className="w-3.5 h-3.5 text-[#F5B041]" />
            보유 병종 편성 · 제련 ({ownedTroopItems.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('SPECIAL')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'SPECIAL' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#4CA97E]" />
            특수 병종 배속 · 수련
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num text-[#9EA4B0]">
          <span>
            은화 <strong className="text-[#D4A853]">{gold.toLocaleString()}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            제련석 <strong className="text-[#4F94D4]">{stones}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            병종교범 <strong className="text-[#4CA97E]">{classManuals}</strong>
          </span>
        </div>
      </div>

      {/* Hero Selector Strip (for VAULT & SPECIAL) */}
      {activeHero && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {heroList.map((h) => {
              const tpl = HERO_TEMPLATES[h.id];
              const active = h.id === activeHero.id;
              const activeCls = TROOP_CLASSES[getHeroActiveTroopClass(h, inventory)];
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setSelectedHeroId(h.id)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#252B36] border-[#D4A853] text-[#F3EFE8]'
                      : 'bg-[#15181E] border-[#262C37] text-[#9EA4B0] hover:border-[#3E4758]'
                  }`}
                >
                  <HeroPortrait
                    src={tpl.portraitUrl}
                    name={tpl.name}
                    element={tpl.element}
                    promotionTier={h.promotionTier ?? 0}
                    awakened={isZhaoyunAwakened(h)}
                    zhaoyunMasterGrade={h.zhaoyunMasterGrade}
                    size="xs"
                    className="!w-6 !h-6"
                  />
                  <span className="font-semibold">{tpl.name}</span>
                  <span className="text-[10px] text-[#D4A853]">{activeCls.name}</span>
                </button>
              );
            })}
          </div>

          {subTab !== 'SPECIAL' && (
            <div className="flex items-center gap-1 p-1 bg-[#14171C] rounded-lg shrink-0">
              {(
                [
                  { id: 'ALL', label: '전체' },
                  { id: 'VARIANT', label: '변종 6종' },
                  { id: 'BASE', label: '기본·정예' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTroopFilter(f.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    troopFilter === f.id ? 'bg-[#D4A853] text-[#111317] font-bold' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 1: 병종 · 변종 인장 상점 */}
      {subTab === 'SHOP' && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A303B] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#F3EFE8]">병종 · 변종 인장 전속관</h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                모든 병종·변종 인장을 구매하여 휘하 장수에게 장착하고 +9강(Lv.10)까지 제련할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
            {troopShopItems.map((it) => {
              const canBuy = gold >= it.price;
              const cls = it.grantsTroopClass ? TROOP_CLASSES[it.grantsTroopClass] : null;
              return (
                <div
                  key={it.id}
                  className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39] flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <ItemArt src={it.imageUrl} name={it.name} rarity={it.rarity} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold truncate" style={{ color: RARITY_COLORS[it.rarity] }}>
                          {it.name}
                        </span>
                        <span className="text-[11px] text-[#8E96A4] shrink-0">
                          {it.isVariantTroop ? '변종' : RARITY_KO[it.rarity]}
                        </span>
                      </div>
                      {cls && (
                        <div className="text-[11px] text-[#D4A853] mt-0.5">
                          {cls.tacticalRole} · {cls.recommendedRow === 'FRONT' ? '전열' : '후열'}
                        </div>
                      )}
                      <div className="text-xs font-mono-num text-[#C6CBD4] mt-1 flex flex-wrap gap-2">
                        {Object.entries(it.baseStats).map(([k, v]) => (
                          <span key={k}>
                            {k.toUpperCase()} +{v}
                          </span>
                        ))}
                      </div>
                      {it.specialEffect && <div className="text-[11px] text-[#4CA97E] mt-1">{it.specialEffect}</div>}
                      <p className="text-xs text-[#9EA4B0] mt-1 leading-relaxed">{it.description}</p>
                    </div>
                  </div>
                  <button
                    type="button"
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
      )}

      {/* Sub-tab 2: 보유 병종 편성 · 제련 */}
      {subTab === 'VAULT' && activeHero && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#2A303B] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#F3EFE8]">
                {HERO_TEMPLATES[activeHero.id].name} ({getPromotionLabel(activeHero.promotionTier ?? 0)}) 병종 인장 편성 · 제련
              </h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                장수를 선택한 뒤 원하는 병종·변종 인장을 장착하고 +9강(Lv.10 만랩)까지 제련하세요.
              </p>
            </div>
          </div>

          {ownedTroopItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#8E96A4]">
              보유 중인 병종 인장이 없습니다. 상점 탭에서 구매하세요.
            </div>
          ) : (
            <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
              {ownedTroopItems.map((item) => {
                const tpl = ITEM_TEMPLATES[item.templateId];
                const stats = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
                const ownerId = ownerIdMap.get(item.instanceId);
                const ownerName = ownerNameMap.get(item.instanceId);
                const isEquippedByActive = ownerId === activeHero.id;
                const maxUp = 9;
                const upgradeGold = (item.upgradeLevel + 1) * 105;
                const upgradeStones = Math.min(4, item.upgradeLevel + 1);
                const canUpgrade = item.upgradeLevel < maxUp && gold >= upgradeGold && stones >= upgradeStones;

                return (
                  <div
                    key={item.instanceId}
                    className={`flex flex-col justify-between p-3.5 rounded-lg border ${
                      isEquippedByActive ? 'bg-[#212732] border-[#D4A853]' : 'bg-[#16191E] border-[#282E39]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <ItemArt src={tpl.imageUrl} name={tpl.name} rarity={tpl.rarity} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold truncate" style={{ color: RARITY_COLORS[tpl.rarity] }}>
                            {tpl.name}
                            {item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}
                          </span>
                          <span className="text-[11px] font-mono-num text-[#F5B041] shrink-0">
                            Lv.{item.upgradeLevel + 1}/10
                          </span>
                        </div>
                        <div className="text-xs font-mono-num text-[#EAE6DF] mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5">
                          {Object.entries(stats).map(([k, v]) => (
                            <span key={k}>
                              {k.toUpperCase()} +{v}
                            </span>
                          ))}
                        </div>
                        {tpl.specialEffect && <div className="text-[11px] text-[#4CA97E] mt-1">{tpl.specialEffect}</div>}
                        {ownerName && (
                          <div className="text-[11px] text-[#D4A853] mt-1 font-medium">
                            {isEquippedByActive ? `${HERO_TEMPLATES[activeHero.id].name} 장착 중` : `${ownerName} 착용 중`}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#262C36] flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onEquipItem(activeHero.id, 'TROOP', isEquippedByActive ? undefined : item.instanceId)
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
                          type="button"
                          disabled={!canUpgrade}
                          onClick={() => onUpgradeItem(item.instanceId)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-semibold ${
                            item.upgradeLevel >= maxUp
                              ? 'bg-[#222730] text-[#D4A853] cursor-default'
                              : canUpgrade
                              ? 'bg-[#2C3545] hover:bg-[#3A455A] text-[#F3EFE8] cursor-pointer'
                              : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                          }`}
                        >
                          <Hammer className="w-3 h-3" />
                          {item.upgradeLevel >= maxUp ? '+9 만랩' : `제련 (${upgradeGold}/${upgradeStones}석)`}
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
      )}

      {/* Sub-tab 3: 특수 병종 배속 · 수련 */}
      {subTab === 'SPECIAL' && activeHero && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A303B] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#F3EFE8]">
                {HERO_TEMPLATES[activeHero.id].name} 특수 병종 배속 · 수련
              </h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                {eqSp
                  ? `현재 배속: ${eqSp.name} Lv.${eqSpLv} (HP+${eqSpTotals.hpFlat} · 공+${eqSpTotals.atkPct}% · 책+${eqSpTotals.magPct}%)`
                  : '현재 배속된 특수 병종 없음'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
            {Object.values(SPECIAL_TROOPS).map((sp) => {
              const lv = activeHero.specialTroopLevels?.[sp.id] ?? 0;
              const unlocked = lv > 0;
              const equipped = activeHero.equippedSpecialTroopId === sp.id;
              const cost = getSpecialTroopCost(sp.id, lv);
              const canAfford = cost !== null && gold >= cost.gold && classManuals >= cost.manuals;

              return (
                <div
                  key={sp.id}
                  className={`p-3.5 rounded-lg border flex flex-col justify-between gap-2.5 ${
                    equipped ? 'bg-[#212732] border-[#D4A853]' : 'bg-[#16191E] border-[#282E39]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                        {equipped && <Users className="w-3.5 h-3.5 text-[#4CA97E]" />}
                        {sp.name}
                      </span>
                      <span className="text-xs font-mono-num font-bold text-[#D4A853]">
                        {unlocked ? `Lv.${lv}/${sp.maxLevel}` : '미해금'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#4F94D4] mt-0.5">{sp.subtitle}</div>
                    <p className="text-xs text-[#9EA4B0] mt-1.5 leading-relaxed">{sp.description}</p>
                    <div className="text-[11px] text-[#4CA97E] mt-1">{sp.tacticalMechanic}</div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#262C36]">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onEquipSpecialTroop(activeHero.id, equipped ? undefined : sp.id)}
                        className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                          equipped ? 'bg-[#2E8B6E] text-white' : 'bg-[#252A33] hover:bg-[#313846] text-[#EAE6DF]'
                        }`}
                      >
                        {equipped ? '배속 중 (해제)' : '배속하기'}
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#8E96A4]">해금 시 배속 가능</span>
                    )}

                    {cost ? (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUnlockOrUpgradeSpecialTroop(activeHero.id, sp.id)}
                        className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                          canAfford
                            ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                            : 'bg-[#232832] text-[#666F7E] cursor-not-allowed'
                        }`}
                      >
                        {unlocked ? `강화 Lv.${lv + 1}` : '해금'} ({cost.gold}은·교범{cost.manuals})
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-[#FF6B4A]">MAX</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
