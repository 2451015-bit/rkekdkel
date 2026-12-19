import React, { useEffect, useMemo, useState } from 'react';
import {
  Coins,
  Gavel,
  Hammer,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Store,
  TrendingUp,
} from 'lucide-react';
import { HERO_TEMPLATES } from '../data/gameData';
import { PROVINCE_DEFS } from '../data/strategyExpansionData';
import { GameSaveState } from '../types/game';
import { useDetailInspect } from '../context/DetailInspectContext';
import {
  ACQUISITION_PATH_LABELS,
  CATALOG_CATEGORY_LABELS,
  getCatalogItem,
} from '../systems/items/itemCatalog';
import {
  CRAFTING_RECIPES,
  CRAFT_FIELD_META,
  RESOURCE_KEY_LABELS,
  evaluateRecipeAvailability,
  getCraftNextLevelExp,
  getCrafterModifiers,
} from '../systems/items/itemCraftingSystem';
import {
  getChisoShopItems,
  getCommerceNextLevelExp,
  getEconomyRoleBonuses,
  getRegionalItemPriceQuote,
} from '../systems/items/itemEconomySystem';
import { ensureItemEconomy, getUnifiedBagEntries } from '../systems/items/itemInventorySystem';
import { CatalogItemDef, CraftFieldId } from '../systems/items/itemTypes';

export type EconomySubTab = 'CHISO_SHOP' | 'LIFE_CRAFT' | 'REGIONAL_MARKET' | 'AUCTION_HOUSE';

export interface CitadelEconomyPanelProps {
  save: GameSaveState;
  initialSubTab?: EconomySubTab;
  initialCraftField?: CraftFieldId;
  jumpNonce?: number;
  onBuyChisoItem: (itemId: string, quantity: number) => string;
  onCraftLifeItem: (recipeId: string, crafterHeroId: string | null) => string;
  onBuyRegionalItem: (provinceId: string, itemId: string, quantity: number) => string;
  onSellRegionalItem: (provinceId: string, itemId: string, quantity: number) => string;
  onListAuctionItem: (params: {
    itemId: string;
    quantity: number;
    startingBid: number;
    buyoutPrice: number;
    durationDays: number;
    regionId: string;
  }) => string;
  onBidAuctionItem: (listingId: string, bidAmount: number) => string;
  onBuyoutAuctionItem: (listingId: string) => string;
  onCancelAuctionListing: (listingId: string) => string;
  onUseBagItem?: (itemId: string, targetHeroId?: string) => string;
}

const RARITY_COLOR: Record<string, string> = {
  COMMON: '#9CA3AF',
  RARE: '#60A5FA',
  EPIC: '#C084FC',
  LEGENDARY: '#FBBF24',
  MYTHIC: '#FF6B4A',
};

export const CitadelEconomyPanel: React.FC<CitadelEconomyPanelProps> = React.memo(
  ({
    save,
    initialSubTab,
    initialCraftField,
    jumpNonce = 0,
    onBuyChisoItem,
    onCraftLifeItem,
    onBuyRegionalItem,
    onSellRegionalItem,
    onListAuctionItem,
    onBidAuctionItem,
    onBuyoutAuctionItem,
    onCancelAuctionListing,
    onUseBagItem,
  }) => {
    const { inspectGeneric } = useDetailInspect();
    const [subTab, setSubTab] = useState<EconomySubTab>(initialSubTab ?? 'CHISO_SHOP');
    const [notice, setNotice] = useState<{ tone: 'OK' | 'ERR'; text: string } | null>(null);
    const [craftField, setCraftField] = useState<CraftFieldId>(initialCraftField ?? 'FOOD');

    useEffect(() => {
      if (jumpNonce > 0) {
        if (initialSubTab) setSubTab(initialSubTab);
        if (initialCraftField) setCraftField(initialCraftField);
      }
    }, [jumpNonce, initialSubTab, initialCraftField]);

    const inspectCatalogItem = (def: CatalogItemDef) => {
      const pathMeta = ACQUISITION_PATH_LABELS[def.primaryPath];
      const regions = def.obtainableRegions
        .map((rid) => PROVINCE_DEFS.find((p) => p.id === rid)?.name ?? rid)
        .join(' · ');
      const details: string[] = [
        `획득 경로: ${pathMeta.label} (${def.sourceLabel})`,
        `분류: ${CATALOG_CATEGORY_LABELS[def.category]} · 기준가 ${def.basePrice.toLocaleString()} 은화`,
      ];
      if (regions) details.push(`산지·유통 주(州): ${regions}`);
      if (def.useEffect?.summary) details.push(`효과: ${def.useEffect.summary}`);
      inspectGeneric({
        title: def.name,
        subtitle: `${CATALOG_CATEGORY_LABELS[def.category]} · ${pathMeta.label}`,
        badge: pathMeta.label,
        accentColor: RARITY_COLOR[def.rarity] ?? '#D4A853',
        imageUrl: def.imageUrl,
        summary: def.description,
        details,
      });
    };
    const [crafterHeroId, setCrafterHeroId] = useState<string>(
      () => save.deployedIds[0] ?? Object.keys(save.roster)[0] ?? ''
    );
    const [selectedProvinceId, setSelectedProvinceId] = useState<string>(
      () => save.conqueredProvinceIds?.[0] ?? PROVINCE_DEFS[0].id
    );
    const [marketFilter, setMarketFilter] = useState<'ALL' | 'SPECIALTY' | 'SELLABLE'>('ALL');
    const [aucItemId, setAucItemId] = useState<string>('');
    const [aucQty, setAucQty] = useState<number>(1);
    const [aucStartBid, setAucStartBid] = useState<number>(200);
    const [aucBuyout, setAucBuyout] = useState<number>(380);
    const [aucDuration, setAucDuration] = useState<number>(3);
    const [bidInputs, setBidInputs] = useState<Record<string, number>>({});

    const eco = useMemo(() => ensureItemEconomy(save), [save]);
    const roleBonus = useMemo(() => getEconomyRoleBonuses(save), [save]);
    const chisoItems = useMemo(() => getChisoShopItems(save), [save]);
    const bagEntries = useMemo(() => getUnifiedBagEntries(save, 'ALL'), [save]);
    const auctionableBag = useMemo(
      () => bagEntries.filter((e) => e.def.auctionable && e.quantity > 0),
      [bagEntries]
    );

    const rosterHeroes = useMemo(
      () =>
        Object.values(save.roster).map((h) => ({
          id: h.id,
          name: HERO_TEMPLATES[h.id]?.name ?? h.id,
          jobId: h.domesticProfile?.jobId ?? null,
          level: h.level,
        })),
      [save.roster]
    );

    const showNotice = (msg: string) => {
      const isErr =
        msg.includes('부족') ||
        msg.includes('불가') ||
        msg.includes('필요') ||
        msg.includes('실패') ||
        msg.includes('없습니다') ||
        msg.includes('이상');
      setNotice({ tone: isErr ? 'ERR' : 'OK', text: msg });
    };

    const filteredRecipes = useMemo(
      () => CRAFTING_RECIPES.filter((r) => r.field === craftField),
      [craftField]
    );

    const marketItems = useMemo(() => {
      const market = eco.regionalMarkets[selectedProvinceId];
      if (!market) return [];
      const rows: Array<{
        itemId: string;
        stock: number;
        owned: number;
      }> = [];
      const seen = new Set<string>();
      for (const [id, st] of Object.entries(market.stock)) {
        const def = getCatalogItem(id);
        if (!def || !def.tradable) continue;
        const owned = eco.bag[id] ?? 0;
        if (marketFilter === 'SPECIALTY' && def.category !== 'SPECIALTY') continue;
        if (marketFilter === 'SELLABLE' && owned <= 0) continue;
        if (st <= 0 && owned <= 0 && !def.obtainableRegions.includes(selectedProvinceId)) continue;
        seen.add(id);
        rows.push({ itemId: id, stock: st, owned });
      }
      for (const [id, owned] of Object.entries(eco.bag)) {
        if (owned <= 0 || seen.has(id)) continue;
        const def = getCatalogItem(id);
        if (!def || !def.sellable) continue;
        if (marketFilter === 'SPECIALTY' && def.category !== 'SPECIALTY') continue;
        rows.push({ itemId: id, stock: market.stock[id] ?? 0, owned });
      }
      return rows.sort((a, b) => b.owned - a.owned || b.stock - a.stock);
    }, [eco, selectedProvinceId, marketFilter]);

    const activeListings = useMemo(
      () => eco.auctionState.listings.filter((l) => l.status === 'ACTIVE'),
      [eco.auctionState.listings]
    );

    const selectedAucDef = aucItemId ? getCatalogItem(aucItemId) : auctionableBag[0]?.def;
    const effectiveAucItemId = selectedAucDef?.id ?? '';

    const handleSelectAucItem = (itemId: string) => {
      setAucItemId(itemId);
      const def = getCatalogItem(itemId);
      if (def) {
        setAucQty(1);
        setAucStartBid(Math.max(40, Math.round(def.basePrice * 0.9)));
        setAucBuyout(Math.max(80, Math.round(def.basePrice * 1.5)));
      }
    };

    return (
      <div className="space-y-4">
        {/* 상단 상단·제작 요약 배너 */}
        <div className="p-3.5 rounded-xl bg-[#16110B] border border-[#4D3B24] grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <div className="text-[#9E8B74]">생활 제작 숙련도</div>
            <div className="text-base font-bold text-[#F5D689] font-mono-num">
              Lv.{eco.craftingState.masteryLevel}{' '}
              <span className="text-[11px] font-normal text-[#B7A68E]">
                ({eco.craftingState.masteryExp}/{getCraftNextLevelExp(eco.craftingState.masteryLevel)})
              </span>
            </div>
          </div>
          <div>
            <div className="text-[#9E8B74]">상업·행상 등급</div>
            <div className="text-base font-bold text-[#60A5FA] font-mono-num">
              Lv.{eco.auctionState.commerceLevel}{' '}
              <span className="text-[11px] font-normal text-[#B7A68E]">
                ({eco.auctionState.commerceExp}/{getCommerceNextLevelExp(eco.auctionState.commerceLevel)})
              </span>
            </div>
          </div>
          <div>
            <div className="text-[#9E8B74]">상인 평판 · 관직 우대</div>
            <div className="text-sm font-semibold text-[#5ED098] font-mono-num">
              평판 {eco.auctionState.merchantReputation} · 수수료 -{roleBonus.feeDiscountPct}% · 세금 -
              {roleBonus.taxDiscountPct}%
            </div>
          </div>
          <div>
            <div className="text-[#9E8B74]">보유 자원 · 연회 사기</div>
            <div className="text-xs font-semibold text-[#F5EFE6] font-mono-num">
              군량 {(save.food ?? 0).toLocaleString()} · 약초 {(save.herbs ?? 0).toLocaleString()} · 목재 {save.wood.toLocaleString()} · 철 {save.iron.toLocaleString()}
              {save.day <= eco.banquetBuffUntilDay && eco.banquetMoraleBonus > 0
                ? ` · 연회(+${eco.banquetMoraleBonus}, D-${eco.banquetBuffUntilDay - save.day + 1})`
                : ''}
            </div>
          </div>
        </div>

        {/* 요리·생활 버프 활성 장수 현황 */}
        {(() => {
          const buffedHeroes = Object.values(save.roster).filter(
            (h) => h.lifestyleBuff && save.day <= h.lifestyleBuff.expiresDay
          );
          if (buffedHeroes.length === 0 && !(save.day <= eco.banquetBuffUntilDay && eco.banquetMoraleBonus > 0)) {
            return null;
          }
          return (
            <div className="p-2.5 rounded-xl bg-[#131F18] border border-[#2F6A4F] flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-bold text-[#7BE3B5]">활성 요리·생활 가호:</span>
              {save.day <= eco.banquetBuffUntilDay && eco.banquetMoraleBonus > 0 && (
                <span className="px-2 py-0.5 rounded bg-[#1B3325] border border-[#3E8863] text-[#9BF0C7] font-mono-num">
                  치소 연회 사기 +{eco.banquetMoraleBonus} ({eco.banquetBuffUntilDay - save.day + 1}일 남음)
                </span>
              )}
              {buffedHeroes.map((h) => (
                <span
                  key={h.id}
                  className="px-2 py-0.5 rounded bg-[#182920] border border-[#356C50] text-[#D7F5E6]"
                >
                  {HERO_TEMPLATES[h.id]?.name ?? h.id}: {h.lifestyleBuff!.label} (
                  {h.lifestyleBuff!.expiresDay - save.day + 1}일 남음)
                </span>
              ))}
            </div>
          );
        })()}

        {/* 서브 탭 */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'CHISO_SHOP' as const, label: '치소 전용 상품', icon: Store },
            { id: 'LIFE_CRAFT' as const, label: '생활 생산·제작 공방', icon: Hammer },
            { id: 'REGIONAL_MARKET' as const, label: '12주 지역 특산 시장', icon: MapPin },
            { id: 'AUCTION_HOUSE' as const, label: `천하 경매장 (${activeListings.length})`, icon: Gavel },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4A853] text-[#17110A] border-[#F5D689]'
                    : 'bg-[#1A140D] text-[#D7C7B2] border-[#433322] hover:border-[#D4A853]/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {notice && (
          <div
            className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium ${
              notice.tone === 'OK'
                ? 'bg-[#12261D] border-[#2E8B6E] text-[#7BE3B5]'
                : 'bg-[#281313] border-[#993B3B] text-[#F4A6A6]'
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* 1. 치소 전용 상품 */}
        {subTab === 'CHISO_SHOP' && (
          <div className="space-y-3">
            <div className="text-xs text-[#B7A68E] bg-[#16110B] p-3 rounded-lg border border-[#3E2F20]">
              치소 시설(둔전 대농장·명의 약방·천공병기감·상단 교역소 등)의 증축 레벨에 따라 해금되는 전용 배급품입니다.
              담당 관원 배치 및 상업 정책에 따라 일일 한도와 할인율이 증가합니다.
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {chisoItems.map((item) => {
                const owned = eco.bag[item.def.id] ?? 0;
                return (
                  <div
                    key={item.def.id}
                    className={`p-3 rounded-xl border flex flex-col justify-between gap-2.5 ${
                      item.unlocked
                        ? 'bg-[#1B150E] border-[#4D3B24]'
                        : 'bg-[#14100B] border-[#2D2318] opacity-75'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => inspectCatalogItem(item.def)}
                        title={`${item.def.name} 경로 · 효과 보기`}
                        className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <img
                          src={item.def.imageUrl}
                          alt={item.def.name}
                          loading="lazy"
                          decoding="async"
                          className="w-12 h-12 rounded-lg object-cover border border-[#5C462A] shrink-0"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => inspectCatalogItem(item.def)}
                            className="font-bold text-sm truncate hover:underline text-left cursor-pointer"
                            style={{ color: RARITY_COLOR[item.def.rarity] ?? '#F5EFE6' }}
                          >
                            {item.def.name}
                          </button>
                          <span className="text-[11px] font-mono-num text-[#D4A853] shrink-0">
                            보유 {owned}개
                          </span>
                        </div>
                        <div className="text-[11px] text-[#9E8B74] mt-0.5">
                          {item.buildingName} Lv.{item.requiredLevel}+ (현재 Lv.{item.buildingLevel})
                          {item.officerAssigned && ' · 관원 우대'}
                        </div>
                        <p className="text-xs text-[#D7C7B2] mt-1 leading-relaxed">
                          {item.def.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#32261A]">
                      <div className="text-xs font-mono-num">
                        <span className="text-[#F5D689] font-bold">{item.unitPrice.toLocaleString()} 은화</span>
                        <span className="text-[#9E8B74] ml-2">
                          금일 한도 {item.remainingToday}/{item.dailyLimit}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!item.unlocked || item.remainingToday < 1 || save.gold < item.unitPrice}
                          onClick={() => showNotice(onBuyChisoItem(item.def.id, 1))}
                          className="px-2.5 py-1.5 rounded bg-[#D4A853] hover:brightness-110 disabled:opacity-40 text-[#17110A] text-xs font-bold cursor-pointer"
                        >
                          1개 구매
                        </button>
                        {item.remainingToday >= 3 && (
                          <button
                            type="button"
                            disabled={save.gold < item.unitPrice * 3}
                            onClick={() => showNotice(onBuyChisoItem(item.def.id, 3))}
                            className="px-2 py-1.5 rounded bg-[#2B2116] hover:bg-[#3A2C1D] disabled:opacity-40 border border-[#5E482C] text-[#F5D689] text-xs font-bold cursor-pointer"
                          >
                            ×3
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. 생활 생산 · 제작 공방 */}
        {subTab === 'LIFE_CRAFT' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#16110B] border border-[#3E2F20]">
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CRAFT_FIELD_META) as CraftFieldId[]).map((fid) => (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => setCraftField(fid)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      craftField === fid
                        ? 'bg-[#D4A853] text-[#17110A] border-[#F5D689]'
                        : 'bg-[#1D160F] text-[#D7C7B2] border-[#433322]'
                    }`}
                  >
                    {CRAFT_FIELD_META[fid].label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#9E8B74]">담당 장인:</span>
                <select
                  value={crafterHeroId}
                  onChange={(e) => setCrafterHeroId(e.target.value)}
                  className="bg-[#1D160F] border border-[#523F28] rounded px-2 py-1 text-xs text-[#F5EFE6]"
                >
                  {rosterHeroes.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} (Lv.{h.level}{h.jobId ? ` · ${h.jobId}` : ''})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs text-[#B7A68E] px-1">
              {CRAFT_FIELD_META[craftField].subtitle}{' '}
              <span className="text-[#D4A853]">({CRAFT_FIELD_META[craftField].statHint})</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredRecipes.map((recipe) => {
                const outDef = getCatalogItem(recipe.outputItemId);
                if (!outDef) return null;
                const status = evaluateRecipeAvailability(save, recipe, crafterHeroId);
                const mods = getCrafterModifiers(save, crafterHeroId, recipe);
                const ownedOut = eco.bag[recipe.outputItemId] ?? 0;
                return (
                  <div
                    key={recipe.id}
                    className="p-3.5 rounded-xl bg-[#1B150E] border border-[#4D3B24] flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => inspectCatalogItem(outDef)}
                        title={`${outDef.name} 획득 경로 · 효과 보기`}
                        className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <img
                          src={outDef.imageUrl}
                          alt={outDef.name}
                          loading="lazy"
                          decoding="async"
                          className="w-12 h-12 rounded-lg object-cover border border-[#5C462A] shrink-0"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => inspectCatalogItem(outDef)}
                            className="font-bold text-sm truncate hover:underline text-left cursor-pointer"
                            style={{ color: RARITY_COLOR[outDef.rarity] ?? '#F5EFE6' }}
                          >
                            {outDef.name}
                          </button>
                          <span className="text-[11px] font-mono-num text-[#D4A853] shrink-0">
                            보유 {ownedOut}개
                          </span>
                        </div>
                        <div className="text-[11px] text-[#9E8B74] mt-0.5">
                          요구 숙련 Lv.{recipe.requiredSkillLevel} · 명품 확률 {mods.masterworkChancePct}% · 상등품{' '}
                          {mods.fineChancePct}%
                          {mods.specialtyBonusActive && (
                            <span className="text-[#5ED098] ml-1.5">· 산지 영토 보너스</span>
                          )}
                        </div>
                        <p className="text-xs text-[#D7C7B2] mt-1">{outDef.useEffect?.summary ?? recipe.description}</p>
                      </div>
                    </div>

                    {/* 재료 목록 */}
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {Object.entries(recipe.materials).map(([matKey, need]) => {
                        const isRes = matKey.startsWith('res_');
                        const label = isRes
                          ? RESOURCE_KEY_LABELS[matKey] ?? matKey
                          : getCatalogItem(matKey)?.name ?? matKey;
                        const have =
                          matKey === 'res_food'
                            ? save.food ?? 0
                            : matKey === 'res_wood'
                            ? save.wood
                            : matKey === 'res_iron'
                            ? save.iron
                            : matKey === 'res_stone'
                            ? save.stone
                            : matKey === 'res_herbs'
                            ? save.herbs ?? 0
                            : eco.bag[matKey] ?? 0;
                        const enough = have >= need;
                        return (
                          <span
                            key={matKey}
                            className={`px-2 py-0.5 rounded border font-mono-num ${
                              enough
                                ? 'bg-[#14221B] border-[#2D6E55] text-[#8CE6BD]'
                                : 'bg-[#291515] border-[#7D3434] text-[#F19999]'
                            }`}
                          >
                            {label} {have}/{need}
                          </span>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#32261A]">
                      <div className="text-[11px] text-[#B7A68E] font-mono-num">
                        비용 <strong className="text-[#F5D689]">{status.finalGoldCost}</strong> 은화 · EXP +
                        {status.dailyFullExpRemaining > 0 ? recipe.craftExpReward : 0}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {onUseBagItem && ownedOut > 0 && outDef.useEffect?.kind !== 'PASSIVE_MATERIAL' && (
                          <button
                            type="button"
                            onClick={() => showNotice(onUseBagItem(outDef.id, crafterHeroId))}
                            className="px-2.5 py-1.5 rounded bg-[#233329] hover:bg-[#2F4638] border border-[#3B6B51] text-[#8FE4BA] text-xs font-bold cursor-pointer"
                          >
                            사용/착용
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={!status.canCraft}
                          onClick={() => showNotice(onCraftLifeItem(recipe.id, crafterHeroId || null))}
                          className="px-3 py-1.5 rounded bg-[#D4A853] hover:brightness-110 disabled:opacity-40 text-[#17110A] text-xs font-bold cursor-pointer"
                        >
                          제작 실행
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {eco.productionHistory.length > 0 && (
              <div className="p-3 rounded-xl bg-[#15100B] border border-[#35291C] space-y-1.5">
                <div className="text-xs font-bold text-[#D4A853]">최근 생산 기록</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-[11px] text-[#C7B7A1]">
                  {eco.productionHistory
                    .slice(-6)
                    .reverse()
                    .map((rec) => (
                      <div key={rec.id} className="flex justify-between px-2 py-1 rounded bg-[#1B150E]">
                        <span>
                          [{rec.day}일] {getCatalogItem(rec.outputItemId)?.name ?? rec.outputItemId} ×{rec.quantity} (
                          {rec.quality})
                        </span>
                        <span className="text-[#9E8B74] font-mono-num">-{rec.goldCost}냥</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. 12주 지역 특산품 · 지역 시장 */}
        {subTab === 'REGIONAL_MARKET' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#16110B] border border-[#3E2F20]">
              <div className="flex flex-wrap gap-1.5">
                {PROVINCE_DEFS.map((prov) => {
                  const active = selectedProvinceId === prov.id;
                  const ownedProv = (save.conqueredProvinceIds ?? []).includes(prov.id);
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => setSelectedProvinceId(prov.id)}
                      className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer ${
                        active
                          ? 'bg-[#D4A853] text-[#17110A] border-[#F5D689]'
                          : ownedProv
                          ? 'bg-[#17261E] text-[#8CE6BD] border-[#2E6B4F]'
                          : 'bg-[#1D160F] text-[#B7A68E] border-[#433322]'
                      }`}
                    >
                      {prov.name}
                      {ownedProv ? ' ★' : ''}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-1.5 text-xs">
                {[
                  { id: 'ALL' as const, label: '전체 유통' },
                  { id: 'SPECIALTY' as const, label: '지역 특산품' },
                  { id: 'SELLABLE' as const, label: '보유 매각 가능' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMarketFilter(f.id)}
                    className={`px-2 py-1 rounded border cursor-pointer ${
                      marketFilter === f.id
                        ? 'bg-[#3A2B1B] border-[#D4A853] text-[#F5D689]'
                        : 'bg-[#17120C] border-[#382B1E] text-[#9E8B74]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {marketItems.map(({ itemId, stock, owned }) => {
                const def = getCatalogItem(itemId);
                const quote = getRegionalItemPriceQuote(save, {
                  itemId,
                  provinceId: selectedProvinceId,
                });
                if (!def || !quote) return null;
                return (
                  <div
                    key={itemId}
                    className="p-3 rounded-xl bg-[#1B150E] border border-[#4D3B24] space-y-2"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => inspectCatalogItem(def)}
                        title={`${def.name} 산지 · 유통 정보`}
                        className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <img
                          src={def.imageUrl}
                          alt={def.name}
                          loading="lazy"
                          decoding="async"
                          className="w-11 h-11 rounded-lg object-cover border border-[#5C462A] shrink-0"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => inspectCatalogItem(def)}
                            className="font-bold text-sm truncate hover:underline text-left cursor-pointer"
                            style={{ color: RARITY_COLOR[def.rarity] ?? '#F5EFE6' }}
                          >
                            {def.name}
                          </button>
                          <span className="text-[11px] font-mono-num text-[#9E8B74]">
                            시장재고 {stock} · 보유 <strong className="text-[#F5D689]">{owned}</strong>
                          </span>
                        </div>
                        <div className="text-[11px] text-[#9E8B74] mt-0.5">
                          {CATALOG_CATEGORY_LABELS[def.category]} · {quote.isNativeSpecialty ? '본고장 산지 특산 (저가)' : '타 지역 유통/수요'} ·{' '}
                          {quote.isControlled ? '점령지(세율 우대)' : `미점령지(세율 ${quote.taxRatePct}%)`}
                        </div>
                        <div className="text-[11px] text-[#C7B7A1] mt-1 font-mono-num">
                          수요×{quote.demandMult} · 공급×{quote.supplyMult} · 계절×{quote.seasonMult} · 운송비{' '}
                          {quote.transportFeeUnit}냥
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#32261A]">
                      <div className="text-xs font-mono-num space-x-2">
                        <span className="text-[#60A5FA]">매수 {quote.unitBuyPrice.toLocaleString()}</span>
                        <span className="text-[#5ED098]">매각 {quote.unitSellPrice.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={stock < 1 || save.gold < quote.unitBuyPrice}
                          onClick={() =>
                            showNotice(onBuyRegionalItem(selectedProvinceId, itemId, 1))
                          }
                          className="px-2.5 py-1 rounded bg-[#224163] hover:bg-[#2C5582] disabled:opacity-40 text-[#CDE4FF] text-xs font-bold cursor-pointer"
                        >
                          매수
                        </button>
                        <button
                          type="button"
                          disabled={owned < 1 || !def.sellable}
                          onClick={() =>
                            showNotice(onSellRegionalItem(selectedProvinceId, itemId, 1))
                          }
                          className="px-2.5 py-1 rounded bg-[#1F4A36] hover:bg-[#286147] disabled:opacity-40 text-[#9BF0C7] text-xs font-bold cursor-pointer"
                        >
                          매각
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. 천하 경매장 */}
        {subTab === 'AUCTION_HOUSE' && (
          <div className="space-y-4">
            {/* 내 물품 경매 등록 */}
            <div className="p-3.5 rounded-xl bg-[#16110B] border border-[#4D3B24] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" /> 보유 물품 경매 출품 (전투 전리품 · 특산품 · 생활 제작품)
                </div>
                <span className="text-[11px] text-[#9E8B74]">등록 보증금 4% · 낙찰 수수료 {Math.max(3, 8 - Math.round(roleBonus.feeDiscountPct * 0.1))}%</span>
              </div>
              {auctionableBag.length === 0 ? (
                <div className="text-xs text-[#9E8B74]">
                  현재 경매에 등록할 수 있는 보유 물품이 없습니다. 전투 전리품·특산품·제작품을 먼저 확보하세요.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-6 gap-2 items-end text-xs">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] text-[#9E8B74] mb-1">출품 물품</label>
                    <select
                      value={effectiveAucItemId}
                      onChange={(e) => handleSelectAucItem(e.target.value)}
                      className="w-full bg-[#1D160F] border border-[#523F28] rounded px-2 py-1.5 text-[#F5EFE6]"
                    >
                      {auctionableBag.map((entry) => (
                        <option key={entry.itemId} value={entry.itemId}>
                          {entry.def.name} (보유 {entry.quantity}개 · 기준 {entry.def.basePrice}냥)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9E8B74] mb-1">수량</label>
                    <input
                      type="number"
                      min={1}
                      max={auctionableBag.find((e) => e.itemId === effectiveAucItemId)?.quantity ?? 1}
                      value={aucQty}
                      onChange={(e) => setAucQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full bg-[#1D160F] border border-[#523F28] rounded px-2 py-1.5 text-[#F5EFE6] font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9E8B74] mb-1">시작가</label>
                    <input
                      type="number"
                      min={20}
                      value={aucStartBid}
                      onChange={(e) => setAucStartBid(Math.max(20, Number(e.target.value) || 20))}
                      className="w-full bg-[#1D160F] border border-[#523F28] rounded px-2 py-1.5 text-[#F5EFE6] font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9E8B74] mb-1">즉구가</label>
                    <input
                      type="number"
                      min={40}
                      value={aucBuyout}
                      onChange={(e) => setAucBuyout(Math.max(40, Number(e.target.value) || 40))}
                      className="w-full bg-[#1D160F] border border-[#523F28] rounded px-2 py-1.5 text-[#F5EFE6] font-mono-num"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      showNotice(
                        onListAuctionItem({
                          itemId: effectiveAucItemId,
                          quantity: aucQty,
                          startingBid: aucStartBid,
                          buyoutPrice: aucBuyout,
                          durationDays: aucDuration,
                          regionId: selectedProvinceId,
                        })
                      )
                    }
                    className="py-1.5 px-3 rounded bg-[#D4A853] hover:brightness-110 text-[#17110A] font-bold cursor-pointer"
                  >
                    경매 등록
                  </button>
                </div>
              )}
            </div>

            {/* 진행 중 경매 목록 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeListings.map((listing) => {
                const def = getCatalogItem(listing.itemId);
                if (!def) return null;
                const minBid =
                  listing.highestBidder === null
                    ? listing.startingBid
                    : listing.currentBid + listing.minBidIncrement;
                const bidVal = bidInputs[listing.id] ?? minBid;
                const remainDays = Math.max(1, listing.expiresDay - save.day);
                const isMine = listing.sellerType === 'PLAYER';
                return (
                  <div
                    key={listing.id}
                    className="p-3 rounded-xl bg-[#1B150E] border border-[#4D3B24] space-y-2"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => inspectCatalogItem(def)}
                        title={`${def.name} 정보 보기`}
                        className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <img
                          src={def.imageUrl}
                          alt={def.name}
                          loading="lazy"
                          decoding="async"
                          className="w-11 h-11 rounded-lg object-cover border border-[#5C462A] shrink-0"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => inspectCatalogItem(def)}
                            className="font-bold text-sm truncate hover:underline text-left cursor-pointer"
                            style={{ color: RARITY_COLOR[def.rarity] ?? '#F5EFE6' }}
                          >
                            {def.name} ×{listing.quantity}
                          </button>
                          <span className="text-[11px] font-mono-num text-[#D4A853]">
                            남은 {remainDays}일
                          </span>
                        </div>
                        <div className="text-[11px] text-[#9E8B74]">
                          출품: {listing.sellerName} ·{' '}
                          <span style={{ color: ACQUISITION_PATH_LABELS[listing.originMeta.acquisitionPath].color }}>
                            {ACQUISITION_PATH_LABELS[listing.originMeta.acquisitionPath].label}
                          </span>
                        </div>
                        <div className="text-xs font-mono-num text-[#E8DAC4] mt-1">
                          현재가 <strong className="text-[#F5D689]">{listing.currentBid.toLocaleString()}</strong> · 즉구가{' '}
                          <strong className="text-[#60A5FA]">{listing.buyoutPrice.toLocaleString()}</strong>
                          {listing.highestBidder && (
                            <span className="ml-2 text-[#5ED098]">
                              ({listing.highestBidder === 'PLAYER' ? '내가 최고입찰' : '경쟁상인 입찰중'})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#32261A]">
                      {isMine ? (
                        <button
                          type="button"
                          disabled={listing.highestBidder !== null}
                          onClick={() => showNotice(onCancelAuctionListing(listing.id))}
                          className="ml-auto px-3 py-1.5 rounded bg-[#3A2121] hover:bg-[#4F2B2B] disabled:opacity-40 text-[#F4B6B6] text-xs font-bold cursor-pointer"
                        >
                          {listing.highestBidder ? '입찰 진행중(취소 불가)' : '등록 취소 & 물품 반환'}
                        </button>
                      ) : (
                        <>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={minBid}
                              value={bidVal}
                              onChange={(e) =>
                                setBidInputs((prev) => ({
                                  ...prev,
                                  [listing.id]: Math.max(minBid, Number(e.target.value) || minBid),
                                }))
                              }
                              className="w-24 bg-[#140F0A] border border-[#4D3B24] rounded px-2 py-1 text-xs font-mono-num text-[#F5EFE6]"
                            />
                            <button
                              type="button"
                              disabled={listing.highestBidder === 'PLAYER' || save.gold < bidVal}
                              onClick={() => showNotice(onBidAuctionItem(listing.id, bidVal))}
                              className="px-2.5 py-1 rounded bg-[#2B2116] hover:bg-[#3B2D1E] disabled:opacity-40 border border-[#6E5434] text-[#F5D689] text-xs font-bold cursor-pointer"
                            >
                              입찰
                            </button>
                          </div>
                          <button
                            type="button"
                            disabled={save.gold < listing.buyoutPrice}
                            onClick={() => showNotice(onBuyoutAuctionItem(listing.id))}
                            className="px-2.5 py-1 rounded bg-[#D4A853] hover:brightness-110 disabled:opacity-40 text-[#17110A] text-xs font-bold cursor-pointer"
                          >
                            즉시구매
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {eco.tradeHistory.length > 0 && (
              <div className="p-3 rounded-xl bg-[#15100B] border border-[#35291C] space-y-1.5">
                <div className="text-xs font-bold text-[#D4A853]">최근 거래 · 경매 장부</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-[11px] text-[#C7B7A1]">
                  {eco.tradeHistory
                    .slice(-8)
                    .reverse()
                    .map((tr) => (
                      <div key={tr.id} className="flex justify-between px-2 py-1 rounded bg-[#1B150E]">
                        <span>
                          [{tr.day}일 · {tr.kind}] {getCatalogItem(tr.itemId)?.name ?? tr.itemId} ×{tr.quantity}
                        </span>
                        <span className="font-mono-num text-[#F5D689]">
                          {tr.totalGold.toLocaleString()}냥
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

CitadelEconomyPanel.displayName = 'CitadelEconomyPanel';
