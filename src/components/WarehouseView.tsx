import React, { useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  Check,
  Coins,
  Compass,
  Flag,
  Hammer,
  Medal,
  Package,
  Shield,
  Sparkles,
  Swords,
  Ticket,
  Trash2,
  Wine,
} from 'lucide-react';
import {
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MILITARY_BOOK_DROPS,
  TROOP_CLASSES,
} from '../data/gameData';
import {
  HeroInstance,
  InventoryItem,
  ItemSlot,
  MilitaryBookGrade,
  Rarity,
} from '../types/game';
import {
  BOOK_EXP_PER_GAIN,
  getHeroActiveTroopClass,
  getHeroBaseTrainedStats,
  getHeroMasterGrade,
  getItemStatsWithUpgrade,
  getPromotionLabel,
  isZhaoyunAwakened,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

interface WarehouseViewProps {
  inventory: InventoryItem[];
  roster: Record<string, HeroInstance>;
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  stones: number;
  classManuals: number;
  giftWine: number;
  recruitTickets: number;
  promotionSeals: number;
  heroMaterials: Record<string, number>;
  droppedMilitaryBooks: Record<MilitaryBookGrade, number>;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onUpgradeItem: (instanceId: string) => void;
  onSalvageItem: (instanceId: string) => void;
  onConsumeMilitaryBook: (heroId: string, grade: MilitaryBookGrade) => string;
}

type WarehouseCategory = 'ALL' | 'GEAR' | 'TROOP' | 'BOOKS' | 'SUPPLIES';
type RarityFilter = 'ALL' | Rarity;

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

const SLOT_KO: Record<ItemSlot, string> = {
  WEAPON: '무기',
  ARMOR: '갑옷',
  RELIC: '보물·서적',
  MOUNT: '명마',
  TROOP: '병종 인장',
};

export const WarehouseView: React.FC<WarehouseViewProps> = ({
  inventory,
  roster,
  gold,
  wood,
  iron,
  stone,
  stones,
  classManuals,
  giftWine,
  recruitTickets,
  promotionSeals,
  heroMaterials,
  droppedMilitaryBooks,
  onEquipItem,
  onUpgradeItem,
  onSalvageItem,
  onConsumeMilitaryBook,
}) => {
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [category, setCategory] = useState<WarehouseCategory>('ALL');
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('ALL');
  const [slotFilter, setSlotFilter] = useState<ItemSlot | 'ALL'>('ALL');
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroList[0]?.id ?? '');
  const [bookFeedback, setBookFeedback] = useState<string | null>(null);

  const activeHero = roster[selectedHeroId] ?? heroList[0];

  const { ownerIdMap, ownerNameMap } = useMemo(() => {
    const idMap = new Map<string, string>();
    const nameMap = new Map<string, string>();
    for (const h of heroList) {
      for (const instId of Object.values(h.equippedItems)) {
        if (instId) {
          idMap.set(instId, h.id);
          nameMap.set(instId, HERO_TEMPLATES[h.id]?.name ?? h.id);
        }
      }
    }
    return { ownerIdMap: idMap, ownerNameMap: nameMap };
  }, [heroList]);

  const sortedItems = useMemo(() => {
    return [...inventory]
      .filter((item) => {
        const tpl = ITEM_TEMPLATES[item.templateId];
        if (!tpl) return false;
        if (category === 'GEAR' && tpl.slot === 'TROOP') return false;
        if (category === 'TROOP' && tpl.slot !== 'TROOP') return false;
        if (slotFilter !== 'ALL' && tpl.slot !== slotFilter) return false;
        if (rarityFilter !== 'ALL' && tpl.rarity !== rarityFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const ta = ITEM_TEMPLATES[a.templateId];
        const tb = ITEM_TEMPLATES[b.templateId];
        const ra = RARITY_ORDER[ta.rarity] ?? 9;
        const rb = RARITY_ORDER[tb.rarity] ?? 9;
        if (ra !== rb) return ra - rb;
        if (b.upgradeLevel !== a.upgradeLevel) return b.upgradeLevel - a.upgradeLevel;
        return ta.name.localeCompare(tb.name);
      });
  }, [inventory, category, slotFilter, rarityFilter]);

  const totalBooks =
    (droppedMilitaryBooks.LOW ?? 0) +
    (droppedMilitaryBooks.MID ?? 0) +
    (droppedMilitaryBooks.HIGH ?? 0) +
    (droppedMilitaryBooks.LEGEND ?? 0);

  const gearCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot !== 'TROOP').length;
  const troopCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'TROOP').length;

  const shardEntries = useMemo(
    () =>
      Object.entries(heroMaterials)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]),
    [heroMaterials]
  );

  const activeCls = activeHero ? getHeroActiveTroopClass(activeHero, inventory) : 'spearman';
  const trained = activeHero ? getHeroBaseTrainedStats(activeHero, activeCls) : null;

  return (
    <div data-testid="warehouse-view" className="space-y-4 @3xl:space-y-5">
      {/* Header Summary Bar */}
      <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 @2xl:p-4 flex flex-col @xl:flex-row @xl:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-[#14171C] border border-[#D4A853]/50 shrink-0">
            <Archive className="w-5 h-5 text-[#D4A853]" />
          </div>
          <div>
            <h1 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">군량 · 병기 통합 창고</h1>
            <p className="text-xs text-[#9EA4B0]">
              보유 장비·병종 인장·경험치 병서·보급품과 무장 조각을 한눈에 관리하고 바로 장착·사용하세요.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num text-[#9EA4B0]">
          <span>
            장비 <strong className="text-[#EAE6DF]">{gearCount}</strong>
          </span>
          <span>·</span>
          <span>
            인장 <strong className="text-[#4F94D4]">{troopCount}</strong>
          </span>
          <span>·</span>
          <span>
            병서 <strong className="text-[#65D16E]">{totalBooks}권</strong>
          </span>
          <span>·</span>
          <span>
            은화 <strong className="text-[#D4A853]">{gold.toLocaleString()}</strong>
          </span>
          <span>·</span>
          <span>
            제련석 <strong className="text-[#66A6E3]">{stones}</strong>
          </span>
        </div>
      </div>

      {/* Category & Hero Selector */}
      <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg">
            {(
              [
                { id: 'ALL', label: `전체 (${inventory.length})` },
                { id: 'GEAR', label: `장비 (${gearCount})` },
                { id: 'TROOP', label: `병종 인장 (${troopCount})` },
                { id: 'BOOKS', label: `병서 EXP (${totalBooks})` },
                { id: 'SUPPLIES', label: '보급품 · 조각' },
              ] as { id: WarehouseCategory; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setCategory(t.id);
                  if (t.id === 'TROOP') setSlotFilter('TROOP');
                  else if (t.id === 'GEAR' && slotFilter === 'TROOP') setSlotFilter('ALL');
                  else if (t.id === 'ALL') setSlotFilter('ALL');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  category === t.id
                    ? 'bg-[#D4A853] text-[#111317]'
                    : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeHero && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#9EA4B0] shrink-0">장착 · 수련 대상:</span>
              <select
                value={activeHero.id}
                onChange={(e) => {
                  setSelectedHeroId(e.target.value);
                  setBookFeedback(null);
                }}
                className="bg-[#14171C] border border-[#3B3227] rounded-lg px-3 py-1.5 text-xs font-bold text-[#F3EFE8]"
                aria-label="창고 대상 무장 선택"
              >
                {heroList.map((h) => {
                  const tpl = HERO_TEMPLATES[h.id];
                  const cls = TROOP_CLASSES[getHeroActiveTroopClass(h, inventory)];
                  return (
                    <option key={h.id} value={h.id}>
                      {tpl.name} ({getPromotionLabel(h.promotionTier ?? 0)} · {cls.name})
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>

        {(category === 'ALL' || category === 'GEAR' || category === 'TROOP') && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#262C37]">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg">
              {(['ALL', 'WEAPON', 'ARMOR', 'RELIC', 'MOUNT', 'TROOP'] as const)
                .filter((sl) => (category === 'GEAR' ? sl !== 'TROOP' : category === 'TROOP' ? sl === 'TROOP' : true))
                .map((sl) => (
                  <button
                    key={sl}
                    type="button"
                    onClick={() => setSlotFilter(sl)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      slotFilter === sl ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                    }`}
                  >
                    {sl === 'ALL' ? '전체 부위' : SLOT_KO[sl]}
                  </button>
                ))}
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171C] rounded-lg">
              {(['ALL', 'LEGENDARY', 'EPIC', 'RARE', 'COMMON'] as RarityFilter[]).map((rf) => (
                <button
                  key={rf}
                  type="button"
                  onClick={() => setRarityFilter(rf)}
                  className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap ${
                    rarityFilter === rf ? 'bg-[#2B241A] border border-[#D4A853]/70' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                  }`}
                  style={rarityFilter === rf ? { color: rf === 'ALL' ? '#F3EFE8' : RARITY_COLORS[rf] } : undefined}
                >
                  {rf === 'ALL' ? '전 등급' : RARITY_KO[rf]}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section A: Military EXP Books */}
      {(category === 'ALL' || category === 'BOOKS') && activeHero && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262C37] pb-2.5">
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
              <div>
                <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#D4A853]" />
                  병서 보관함 · {HERO_TEMPLATES[activeHero.id].name} 속성 수련 (병서 전용 성장)
                </h2>
                <p className="text-[11px] text-[#9EA4B0]">
                  속성(무력·지력·통솔·민첩)은 오직 병서 경험치 {BOOK_EXP_PER_GAIN.toLocaleString()} 달성으로만 성장합니다.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono-num text-[#65D16E] font-bold">
              {(activeHero.bookExp ?? 0).toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()} EXP
            </div>
          </div>

          <div className="h-2 w-full rounded bg-[#111419] border border-[#2B3340] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C99C4A] via-[#E5BC66] to-[#65D16E] transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.round(((activeHero.bookExp ?? 0) / BOOK_EXP_PER_GAIN) * 100))}%`,
              }}
            />
          </div>

          {trained && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono-num text-[#C6CBD4]">
              <span>
                병서 누적: 무력+{activeHero.bookBonusStats?.str ?? 0} · 지력+{activeHero.bookBonusStats?.int ?? 0} ·
                통솔+{activeHero.bookBonusStats?.ldr ?? 0} · 민첩+{activeHero.bookBonusStats?.agi ?? 0}
              </span>
              <span className="text-[#8E96A4]">
                (상한: 무력 {trained.capped.str}/{trained.caps.str} · 지력 {trained.capped.int}/{trained.caps.int} · 통솔{' '}
                {trained.capped.ldr}/{trained.caps.ldr} · 민첩 {trained.capped.agi}/{trained.caps.agi})
              </span>
            </div>
          )}

          {bookFeedback && (
            <div className="px-3 py-2 rounded-lg border border-[#D4A853]/60 bg-[#231C14] text-xs font-semibold text-[#F6E4BA]">
              {bookFeedback}
            </div>
          )}

          <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-3">
            {(['LOW', 'MID', 'HIGH', 'LEGEND'] as MilitaryBookGrade[]).map((grade) => {
              const def = MILITARY_BOOK_DROPS[grade];
              const count = droppedMilitaryBooks[grade] ?? 0;
              return (
                <div
                  key={grade}
                  className={`p-3.5 rounded-lg border flex flex-col justify-between gap-2.5 ${
                    count > 0 ? 'bg-[#16191E] border-[#8F7043]/70' : 'bg-[#13161B] border-[#252B35] opacity-70'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold" style={{ color: def.color }}>
                        {def.name}
                      </span>
                      <span className="text-xs font-mono-num font-bold text-[#F3EFE8]">{count}권</span>
                    </div>
                    <div className="text-xs font-mono-num text-[#65D16E]">+{def.expGain.toLocaleString()} EXP</div>
                    <p className="text-[11px] text-[#9EA4B0]">{def.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={count <= 0}
                    onClick={() => setBookFeedback(onConsumeMilitaryBook(activeHero.id, grade))}
                    className={`w-full py-1.5 rounded text-xs font-bold transition-colors ${
                      count > 0
                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                    }`}
                  >
                    {HERO_TEMPLATES[activeHero.id].name} 수련 사용
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section B: Supplies & Hero Shards */}
      {(category === 'ALL' || category === 'SUPPLIES') && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#262C37] pb-2.5">
            <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#5ED098]" />
              전술 보급품 · 자원 · 무장 승급 조각
            </h2>
          </div>

          <div className="grid grid-cols-2 @lg:grid-cols-4 @3xl:grid-cols-8 gap-2.5 text-xs">
            {[
              { label: '은화', val: gold.toLocaleString(), icon: <Coins className="w-3.5 h-3.5 text-[#D4A853]" />, color: '#D4A853' },
              { label: '제련석', val: stones, icon: <Sparkles className="w-3.5 h-3.5 text-[#4F94D4]" />, color: '#4F94D4' },
              { label: '병종 교본', val: `${classManuals}권`, icon: <BookOpen className="w-3.5 h-3.5 text-[#5ED098]" />, color: '#5ED098' },
              { label: '두강주', val: `${giftWine}병`, icon: <Wine className="w-3.5 h-3.5 text-[#BA85E8]" />, color: '#BA85E8' },
              { label: '등용권', val: `${recruitTickets}장`, icon: <Ticket className="w-3.5 h-3.5 text-[#66A6E3]" />, color: '#66A6E3' },
              { label: '공훈 인장', val: `${promotionSeals}개`, icon: <Medal className="w-3.5 h-3.5 text-[#F5B041]" />, color: '#F5B041' },
              { label: '목재 / 철광', val: `${wood} / ${iron}`, icon: <Shield className="w-3.5 h-3.5 text-[#75D488]" />, color: '#EAE6DF' },
              { label: '석재', val: stone, icon: <Compass className="w-3.5 h-3.5 text-[#C6A278]" />, color: '#C6A278' },
            ].map((item) => (
              <div key={item.label} className="p-2.5 rounded-lg bg-[#16191E] border border-[#282E39] space-y-1">
                <div className="flex items-center gap-1 text-[11px] text-[#9EA4B0]">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                <div className="font-mono-num text-sm font-bold" style={{ color: item.color }}>
                  {item.val}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#262C37] space-y-2">
            <div className="text-xs font-semibold text-[#C6CBD4]">보유 무장 조각 ({shardEntries.length}명)</div>
            {shardEntries.length === 0 ? (
              <div className="text-xs text-[#6E7685]">보유 중인 무장 조각이 없습니다. 명장 등용 중복 획득 시 누적됩니다.</div>
            ) : (
              <div className="grid grid-cols-2 @lg:grid-cols-4 @3xl:grid-cols-6 gap-2">
                {shardEntries.map(([hid, cnt]) => {
                  const tpl = HERO_TEMPLATES[hid];
                  if (!tpl) return null;
                  return (
                    <div
                      key={hid}
                      className="p-2 rounded-lg bg-[#16191E] border border-[#282E39] flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-[#F3EFE8] truncate">{tpl.name}</span>
                      <span className="font-mono-num font-bold text-[#F5B041] shrink-0">{cnt}개</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Section C: Equipment & Troop Flag Inventory */}
      {(category === 'ALL' || category === 'GEAR' || category === 'TROOP') && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#262C37] pb-2.5">
            <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
              {category === 'TROOP' ? (
                <Flag className="w-4 h-4 text-[#4F94D4]" />
              ) : (
                <Swords className="w-4 h-4 text-[#D4A853]" />
              )}
              보관 장비 · 병종 인장 ({sortedItems.length}점)
            </h2>
            {activeHero && (
              <span className="text-xs text-[#D4A853] font-semibold">
                선택 대상: {HERO_TEMPLATES[activeHero.id].name}
              </span>
            )}
          </div>

          {sortedItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#8E96A4]">
              선택한 필터 조건에 맞는 보관 아이템이 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-3">
              {sortedItems.map((item) => {
                const tpl = ITEM_TEMPLATES[item.templateId];
                if (!tpl) return null;
                const stats = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
                const ownerId = ownerIdMap.get(item.instanceId);
                const ownerName = ownerNameMap.get(item.instanceId);
                const isEquippedByActive = activeHero && ownerId === activeHero.id;
                const maxUp = tpl.slot === 'TROOP' ? 9 : 5;
                const upgradeGold = (item.upgradeLevel + 1) * 105;
                const upgradeStones = Math.min(4, item.upgradeLevel + 1);
                const canUpgrade =
                  item.upgradeLevel < maxUp && gold >= upgradeGold && stones >= upgradeStones;

                return (
                  <div
                    key={item.instanceId}
                    className={`p-3.5 rounded-lg border flex flex-col justify-between gap-3 ${
                      isEquippedByActive
                        ? 'bg-[#212732] border-[#D4A853]'
                        : 'bg-[#16191E] border-[#282E39]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <ItemArt
                        src={tpl.imageUrl}
                        slot={tpl.slot}
                        isFlag={tpl.slot === 'TROOP'}
                        name={tpl.name}
                        rarity={tpl.rarity}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold truncate" style={{ color: RARITY_COLORS[tpl.rarity] }}>
                            {tpl.name}
                            {tpl.slot === 'TROOP'
                              ? ` Lv.${item.upgradeLevel + 1}`
                              : item.upgradeLevel > 0
                              ? ` +${item.upgradeLevel}`
                              : ''}
                          </span>
                          <span className="text-[11px] text-[#8E96A4] shrink-0">
                            {SLOT_KO[tpl.slot]} · {RARITY_KO[tpl.rarity]}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono-num text-[#EAE6DF] mt-1 flex flex-wrap gap-2">
                          {Object.entries(stats).map(([k, v]) => (
                            <span key={k}>
                              {k.toUpperCase()} +{v}
                            </span>
                          ))}
                        </div>
                        {tpl.specialEffect && (
                          <div className="text-[11px] text-[#4CA97E] mt-1">{tpl.specialEffect}</div>
                        )}
                        <p className="text-[11px] text-[#9EA4B0] mt-1 line-clamp-2">{tpl.description}</p>
                        {ownerName && (
                          <div className="text-[11px] text-[#D4A853] mt-1 font-medium">
                            {isEquippedByActive
                              ? `${HERO_TEMPLATES[activeHero.id].name} 장착 중`
                              : `${ownerName} 착용 중`}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#262C36] flex items-center justify-between gap-2">
                      {activeHero && (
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
                      )}

                      <div className="flex items-center gap-1.5 ml-auto">
                        <button
                          type="button"
                          disabled={!canUpgrade}
                          onClick={() => onUpgradeItem(item.instanceId)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                            item.upgradeLevel >= maxUp
                              ? 'bg-[#222730] text-[#D4A853] cursor-default'
                              : canUpgrade
                              ? 'bg-[#2C3545] hover:bg-[#3A455A] text-[#F3EFE8] cursor-pointer'
                              : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                          }`}
                        >
                          <Hammer className="w-3 h-3" />
                          {item.upgradeLevel >= maxUp
                            ? 'MAX'
                            : `제련 (${upgradeGold}/${upgradeStones}석)`}
                        </button>

                        {!ownerId && (
                          <button
                            type="button"
                            onClick={() => onSalvageItem(item.instanceId)}
                            className="p-1.5 rounded bg-[#232832] hover:bg-[#3A2428] text-[#C6CBD4] hover:text-[#E05A47] cursor-pointer"
                            title="분해하여 은화와 제련석 회수"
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
    </div>
  );
};
