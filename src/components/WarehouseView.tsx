import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  Check,
  Coins,
  Compass,
  Dices,
  Flag,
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
  ELEMENT_INFO,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MILITARY_BOOK_DROPS,
  SKILLS,
  SUPPLY_ART,
  TROOP_CLASSES,
} from '../data/gameData';
import {
  HeroInstance,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  MilitaryBookGrade,
  Rarity,
  SkillBookGrade,
} from '../types/game';
import {
  BOOK_EXP_PER_GAIN,
  MAX_SKILL_LEVEL,
  SKILL_BOOK_GRADE_ORDER,
  SKILL_FRAGMENTS_PER_RANDOM_BOOK,
  SKILL_FRAGMENT_NAME,
  canHeroUseExclusiveItem,
  getHeroActiveTroopClass,
  getHeroBaseTrainedStats,
  getItemStatsWithUpgrade,
  getPromotionLabel,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillBookInitialLevel,
  getSkillDismantleYield,
  getSkillGradeBadgeLabel,
  parseSkillBookKey,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';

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
  masterBooks?: number;
  warlordFactionTokens?: number;
  heroMaterials: Record<string, number>;
  droppedMilitaryBooks: Record<MilitaryBookGrade, number>;
  storedSkillBooks: Record<string, number>;
  dismantledSkillFragments: number;
  initialSubTab?: 'EQUIPMENT' | 'SKILL_BOOKS';
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onConsumeMilitaryBook: (heroId: string, grade: MilitaryBookGrade) => string;
  onUseStoredSkillBook: (skillId: string, grade: SkillBookGrade, targetHeroId: string) => string;
  onDismantleSkillBook: (skillId: string, grade: SkillBookGrade, count?: number) => string;
  onDismantleAllNonLegendBooks: () => string;
  onConvertSkillFragments: () => {
    ok: boolean;
    message: string;
    skillId?: string;
    grade?: SkillBookGrade;
  };
  compact?: boolean;
}

type WarehouseCategory =
  | 'ALL'
  | 'SKILL_BOOKS'
  | 'WEAPON'
  | 'ARMOR'
  | 'BOOK'
  | 'HELMET'
  | 'GAUNTLET'
  | 'SHIP'
  | 'HORSE'
  | 'TROOP'
  | 'BOOKS'
  | 'SUPPLIES';
type RarityFilter = 'ALL' | Rarity;

const RARITY_ORDER: Record<Rarity, number> = {
  MYTHIC: 0,
  LEGENDARY: 1,
  EPIC: 2,
  RARE: 3,
  COMMON: 4,
};

const RARITY_COLORS: Record<Rarity, string> = {
  COMMON: '#9EA4B0',
  RARE: '#4F94D4',
  EPIC: '#B277E0',
  LEGENDARY: '#D4A853',
  MYTHIC: '#FF5E3A',
};

const RARITY_KO: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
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
  masterBooks = 0,
  warlordFactionTokens = 0,
  heroMaterials,
  droppedMilitaryBooks,
  storedSkillBooks,
  dismantledSkillFragments,
  initialSubTab = 'EQUIPMENT',
  onEquipItem,
  onConsumeMilitaryBook,
  onUseStoredSkillBook,
  onDismantleSkillBook,
  onDismantleAllNonLegendBooks,
  onConvertSkillFragments,
  compact = false,
}) => {
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const [category, setCategory] = useState<WarehouseCategory>(() =>
    initialSubTab === 'SKILL_BOOKS' ? 'SKILL_BOOKS' : 'ALL'
  );
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('ALL');
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroList[0]?.id ?? '');
  const [bookFeedback, setBookFeedback] = useState<string | null>(null);
  const [skillBookFeedback, setSkillBookFeedback] = useState<string | null>(null);
  const [detailTemplate, setDetailTemplate] = useState<ItemTemplate | null>(null);
  const [skillModalState, setSkillModalState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);

  useEffect(() => {
    if (initialSubTab === 'SKILL_BOOKS') {
      setCategory('SKILL_BOOKS');
    }
  }, [initialSubTab]);

  const activeHero = roster[selectedHeroId] ?? heroList[0];

  const storedSkillBookEntries = useMemo(() => {
    const entries: {
      key: string;
      skillId: string;
      grade: SkillBookGrade;
      count: number;
    }[] = [];
    for (const [key, count] of Object.entries(storedSkillBooks ?? {})) {
      if (!count || count <= 0) continue;
      const parsed = parseSkillBookKey(key);
      if (!parsed) continue;
      entries.push({ key, skillId: parsed.skillId, grade: parsed.grade, count });
    }
    return entries.sort((a, b) => {
      const ga = SKILL_BOOK_GRADE_ORDER.indexOf(b.grade) - SKILL_BOOK_GRADE_ORDER.indexOf(a.grade);
      if (ga !== 0) return ga;
      return (SKILLS[a.skillId]?.name ?? '').localeCompare(SKILLS[b.skillId]?.name ?? '');
    });
  }, [storedSkillBooks]);

  const totalSkillBooks = useMemo(
    () => storedSkillBookEntries.reduce((sum, e) => sum + e.count, 0),
    [storedSkillBookEntries]
  );

  const nonLegendSkillBooksCount = useMemo(
    () =>
      storedSkillBookEntries
        .filter((e) => e.grade !== 'LEGEND')
        .reduce((sum, e) => sum + e.count, 0),
    [storedSkillBookEntries]
  );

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

  const sortByRarityAndName = (slot: ItemSlot) =>
    [...inventory]
      .filter((item) => {
        const tpl = ITEM_TEMPLATES[item.templateId];
        if (!tpl || tpl.slot !== slot) return false;
        if (rarityFilter !== 'ALL' && tpl.rarity !== rarityFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const ta = ITEM_TEMPLATES[a.templateId];
        const tb = ITEM_TEMPLATES[b.templateId];
        const ra = RARITY_ORDER[ta.rarity] ?? 9;
        const rb = RARITY_ORDER[tb.rarity] ?? 9;
        if (ra !== rb) return ra - rb;
        return ta.name.localeCompare(tb.name);
      });

  const sortedFlags = useMemo(() => sortByRarityAndName('TROOP'), [inventory, rarityFilter]);
  const sortedWeapons = useMemo(() => sortByRarityAndName('WEAPON'), [inventory, rarityFilter]);
  const sortedArmors = useMemo(() => sortByRarityAndName('ARMOR'), [inventory, rarityFilter]);
  const sortedBooksRelic = useMemo(() => sortByRarityAndName('BOOK'), [inventory, rarityFilter]);
  const sortedHelmets = useMemo(() => sortByRarityAndName('HELMET'), [inventory, rarityFilter]);
  const sortedGauntlets = useMemo(() => sortByRarityAndName('GAUNTLET'), [inventory, rarityFilter]);
  const sortedShips = useMemo(() => sortByRarityAndName('SHIP'), [inventory, rarityFilter]);
  const sortedHorses = useMemo(() => sortByRarityAndName('HORSE'), [inventory, rarityFilter]);

  const totalBooks =
    (droppedMilitaryBooks.LOW ?? 0) +
    (droppedMilitaryBooks.MID ?? 0) +
    (droppedMilitaryBooks.HIGH ?? 0) +
    (droppedMilitaryBooks.LEGEND ?? 0);

  const weaponCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'WEAPON').length;
  const armorCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'ARMOR').length;
  const bookRelicCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'BOOK').length;
  const helmetCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'HELMET').length;
  const gauntletCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'GAUNTLET').length;
  const shipCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'SHIP').length;
  const horseCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'HORSE').length;
  const flagCount = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'TROOP').length;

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
    <div data-testid="warehouse-view" className={compact ? 'space-y-3' : 'space-y-4 @3xl:space-y-5'}>
      <div className={`rounded-xl bg-[#1C2026] border border-[#2A303B] ${compact ? 'p-2.5 gap-2' : 'p-3.5 @2xl:p-4 gap-3'} flex flex-col @xl:flex-row @xl:items-center justify-between`}>
        <div className="flex items-center gap-2.5">
          <div className={`${compact ? 'p-2' : 'p-2.5'} rounded-lg bg-[#14171C] border border-[#D4A853]/50 shrink-0`}>
            <Archive className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} text-[#D4A853]`} />
          </div>
          <div>
            <h1 className={`${compact ? 'text-sm' : 'text-base @2xl:text-lg'} font-bold text-[#F3EFE8]`}>군량 · 군기 통합 창고</h1>
            {!compact && (
              <p className="text-xs text-[#9EA4B0]">
                보유 군기 깃발·스킬 비서·경험치 병서·보급품과 무장 조각을 관리하고 바로 장착·사용하세요.
              </p>
            )}
          </div>
        </div>

        <div className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 ${compact ? 'text-[11px]' : 'text-xs'} font-mono-num text-[#9EA4B0]`}>
          <span>
            스킬 비서 <strong className="text-[#F5B041]">{totalSkillBooks}권</strong>
          </span>
          <span>·</span>
          <span>
            {SKILL_FRAGMENT_NAME} <strong className="text-[#BA85E8]">{dismantledSkillFragments}개</strong>
          </span>
              <span>·</span>
              <span>
                무기 <strong className="text-[#F5B041]">{weaponCount}</strong>
              </span>
              <span>·</span>
              <span>
                방어구 <strong className="text-[#7DD3FC]">{armorCount}</strong>
              </span>
              <span>·</span>
              <span>
                서적·투구·장갑·배·전마{' '}
                <strong className="text-[#F5C469]">
                  {bookRelicCount + helmetCount + gauntletCount + shipCount + horseCount}
                </strong>
              </span>
              <span>·</span>
              <span>
                군기 <strong className="text-[#4F94D4]">{flagCount}</strong>
              </span>
              <span>·</span>
              <span>
                병서 <strong className="text-[#65D16E]">{totalBooks}권</strong>
              </span>
            </div>
          </div>

          <div className={`rounded-xl bg-[#1C2026] border border-[#2A303B] ${compact ? 'p-2.5 space-y-2.5' : 'p-3.5 space-y-3'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#14171C] rounded-lg overflow-x-auto no-scrollbar flex-nowrap max-w-full">
                {(
                  [
                    { id: 'ALL', label: `전체` },
                    { id: 'SKILL_BOOKS', label: `스킬 비서 (${totalSkillBooks})` },
                    { id: 'WEAPON', label: `무기 (${weaponCount})` },
                    { id: 'ARMOR', label: `방어구 (${armorCount})` },
                    { id: 'BOOK', label: `서적 (${bookRelicCount})` },
                    { id: 'HELMET', label: `투구 (${helmetCount})` },
                    { id: 'GAUNTLET', label: `장갑 (${gauntletCount})` },
                    { id: 'SHIP', label: `배 (${shipCount})` },
                    { id: 'HORSE', label: `전마 (${horseCount})` },
                    { id: 'TROOP', label: `군기 깃발 (${flagCount})` },
                    { id: 'BOOKS', label: `병서 EXP (${totalBooks})` },
                    { id: 'SUPPLIES', label: '보급품 · 조각' },
                  ] as { id: WarehouseCategory; label: string }[]
                ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCategory(t.id)}
                className={`${compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'} rounded-md font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        {(category === 'ALL' ||
          category === 'TROOP' ||
          category === 'WEAPON' ||
          category === 'ARMOR' ||
          category === 'BOOK' ||
          category === 'HELMET' ||
          category === 'GAUNTLET' ||
          category === 'SHIP' ||
          category === 'HORSE') && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#262C37]">
            <span className="text-xs font-semibold text-[#C6CBD4]">보유 보물·장비 등급 필터</span>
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

      {(category === 'ALL' || category === 'SKILL_BOOKS') && activeHero && (
        <div
          data-testid="warehouse-skill-books"
          className={`rounded-xl bg-[#1C2026] border border-[#4D3D2B] ${compact ? 'p-2.5 space-y-2.5' : 'p-4 space-y-3.5'}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2D333F] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#261E14] border border-[#D4A853]/50">
                <Dices className="w-4 h-4 text-[#F5B041]" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#F5E8CE]">
                  창고 스킬 비서 · 전수 & 분해 합성 ({totalSkillBooks}권)
                </h2>
                <p className="text-[11px] text-[#9EA4B0]">
                  뽑기로 획득한 비서를 원하는 장수에게 전수하거나, 동일 스킬 보유 시 등급 승급(C→B→A→S→전설 Lv.1~5)을 진행합니다.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="px-3 py-1.5 rounded-lg bg-[#14171D] border border-[#3B3227] text-xs font-mono-num">
                {SKILL_FRAGMENT_NAME}{' '}
                <strong className="text-[#BA85E8]">{dismantledSkillFragments}개</strong>
                <span className="text-[#8E96A4] ml-1">/ {SKILL_FRAGMENTS_PER_RANDOM_BOOK}개</span>
              </div>

              <button
                type="button"
                disabled={dismantledSkillFragments < SKILL_FRAGMENTS_PER_RANDOM_BOOK}
                onClick={() => {
                  const res = onConvertSkillFragments();
                  setSkillBookFeedback(res.message);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  dismantledSkillFragments >= SKILL_FRAGMENTS_PER_RANDOM_BOOK
                    ? 'bg-gradient-to-b from-[#9B72CF] to-[#6E45A3] hover:brightness-110 text-white cursor-pointer shadow'
                    : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {SKILL_FRAGMENT_NAME} 10개 랜덤 변환
              </button>

              <button
                type="button"
                disabled={nonLegendSkillBooksCount <= 0}
                onClick={() => setSkillBookFeedback(onDismantleAllNonLegendBooks())}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  nonLegendSkillBooksCount > 0
                    ? 'bg-[#2B2022] hover:bg-[#3E282B] border border-[#E05A47]/50 text-[#F5B0A4] cursor-pointer'
                    : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                전설 미만 일괄 분해 ({nonLegendSkillBooksCount})
              </button>
            </div>
          </div>

          {skillBookFeedback && (
            <div
              data-testid="warehouse-skill-book-feedback"
              className="px-3 py-2 rounded-lg border border-[#D4A853]/70 bg-[#241C14] text-xs font-semibold text-[#F6E4BA]"
            >
              {skillBookFeedback}
            </div>
          )}

          {storedSkillBookEntries.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#8E96A4] rounded-lg border border-dashed border-[#2C3340] bg-[#14171D]">
              보관 중인 전술 스킬 비서가 없습니다. [상점 → 비서 뽑기]에서 획득할 수 있습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
              {storedSkillBookEntries.map(({ key, skillId, grade, count }) => {
                const sk = SKILLS[skillId];
                if (!sk) return null;
                const gradeColor = getSkillBookGradeColor(grade);
                const heroHas = activeHero.learnedSkillIds.includes(skillId);
                const curLv = activeHero.skillLevels[skillId] ?? 1;
                const initLv = getSkillBookInitialLevel(grade);
                const nextLv = heroHas
                  ? Math.min(MAX_SKILL_LEVEL, Math.max(curLv + 1, initLv))
                  : initLv;
                const isHeroMaxed = heroHas && curLv >= MAX_SKILL_LEVEL;
                const dismantleYield = getSkillDismantleYield(grade);
                const isLegend = grade === 'LEGEND';

                return (
                  <div
                    key={key}
                    className="p-3.5 rounded-lg bg-[#16191E] border flex flex-col justify-between gap-2.5"
                    style={{ borderColor: `${gradeColor}77` }}
                  >
                    <div className="flex items-start gap-2.5">
                      <ItemArt
                        src={SUPPLY_ART.scroll}
                        name={sk.name}
                        rarity={isLegend ? 'LEGENDARY' : grade === 'S' ? 'EPIC' : 'RARE'}
                        size="xs"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#F5EFE4] truncate">{sk.name}</span>
                          <span className="text-xs font-mono-num font-bold text-[#F5D689] shrink-0">
                            x{count}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[10.5px]">
                          <span className="font-mono-num font-black" style={{ color: gradeColor }}>
                            {getSkillBookGradeLabel(grade)}
                          </span>
                          <span style={{ color: ELEMENT_INFO[sk.element].color }}>
                            · {ELEMENT_INFO[sk.element].name}({ELEMENT_INFO[sk.element].hanja})
                          </span>
                          <span className="text-[#9EA4B0]">
                            · {sk.isPassive ? '패시브' : `SP ${sk.spCost}`}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#9EA4B0] mt-1 line-clamp-2">{sk.description}</p>
                        <div className="text-[11px] mt-1.5 font-mono-num">
                          {isHeroMaxed ? (
                            <span className="text-[#FF6B4A] font-bold">
                              {HERO_TEMPLATES[activeHero.id].name}: 최고 등급 도달 ({getSkillGradeBadgeLabel(curLv)})
                            </span>
                          ) : heroHas ? (
                            <span className="text-[#F5B041] font-semibold">
                              {HERO_TEMPLATES[activeHero.id].name} 보유 중 ({getSkillGradeBadgeLabel(curLv)} → {getSkillGradeBadgeLabel(nextLv)})
                            </span>
                          ) : (
                            <span className="text-[#5ED098]">
                              {HERO_TEMPLATES[activeHero.id].name}: 미습득 → {getSkillGradeBadgeLabel(nextLv)} 습득
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#262C37] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={isHeroMaxed}
                        onClick={() =>
                          setSkillBookFeedback(
                            onUseStoredSkillBook(skillId, grade, activeHero.id)
                          )
                        }
                        className={`flex-1 py-1.5 px-2.5 rounded text-xs font-bold transition-colors whitespace-nowrap ${
                          isHeroMaxed
                            ? 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            : heroHas
                            ? 'bg-[#F5B041] hover:bg-[#FFC462] text-[#14100A] cursor-pointer'
                            : 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                        }`}
                      >
                        {isHeroMaxed
                          ? '최고 등급 완료'
                          : heroHas
                          ? `${HERO_TEMPLATES[activeHero.id].name} 중복 승급`
                          : `${HERO_TEMPLATES[activeHero.id].name} 전수`}
                      </button>

                      {isLegend ? (
                        <span className="px-2.5 py-1.5 rounded bg-[#211818] border border-[#FF6B4A]/35 text-[10.5px] font-bold text-[#FF9278] whitespace-nowrap">
                          전설 분해 불가
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setSkillBookFeedback(onDismantleSkillBook(skillId, grade, 1))
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#232832] hover:bg-[#3A2428] text-[11px] font-semibold text-[#E8C5C0] hover:text-white cursor-pointer whitespace-nowrap"
                          title={`분해 시 ${SKILL_FRAGMENT_NAME} +${dismantleYield}개`}
                        >
                          <Trash2 className="w-3 h-3 text-[#E05A47]" />
                          분해 (+{dismantleYield})
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {(category === 'ALL' || category === 'BOOKS') && activeHero && (
        <div className={`rounded-xl bg-[#1C2026] border border-[#2A303B] ${compact ? 'p-2.5 space-y-2.5' : 'p-4 space-y-3'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262C37] pb-2.5">
            <div className="flex items-center gap-2.5">
              <HeroPortrait
                src={HERO_TEMPLATES[activeHero.id].portraitUrl}
                name={HERO_TEMPLATES[activeHero.id].name}
                element={HERO_TEMPLATES[activeHero.id].element}
                promotionTier={activeHero.promotionTier ?? 0}
                gongsunMasterRank={activeHero.gongsunMasterRank}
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

      {(category === 'ALL' || category === 'SUPPLIES') && (
        <div className={`rounded-xl bg-[#1C2026] border border-[#2A303B] ${compact ? 'p-2.5 space-y-2.5' : 'p-4 space-y-3.5'}`}>
          <div className="flex items-center justify-between border-b border-[#262C37] pb-2">
            <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#5ED098]" />
              전술 보급품 · 자원 · 무장 승급 조각
            </h2>
          </div>

          <div className="grid grid-cols-2 @sm:grid-cols-5 @3xl:grid-cols-10 gap-2 text-xs">
            {[
              { label: '은화', val: gold.toLocaleString(), icon: <Coins className="w-3.5 h-3.5 text-[#D4A853]" />, color: '#D4A853' },
              { label: '명장비결', val: `${masterBooks.toLocaleString()}권`, icon: <BookOpen className="w-3.5 h-3.5 text-[#F5B041]" />, color: '#F5B041' },
              { label: '동일 진영(군)', val: `${warlordFactionTokens}개`, icon: <Flag className="w-3.5 h-3.5 text-[#FF7A59]" />, color: '#FF7A59' },
              { label: '수련석', val: stones, icon: <Sparkles className="w-3.5 h-3.5 text-[#4F94D4]" />, color: '#4F94D4' },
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

      {(category === 'ALL' || category === 'WEAPON') && (
        <div data-testid="warehouse-weapons" className={`rounded-xl bg-[#1C2026] border border-[#4D3D2B] ${compact ? 'p-2.5 space-y-2.5' : 'p-4 space-y-3'}`}>
          <div className="flex items-center justify-between border-b border-[#262C37] pb-2">
            <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
              <Swords className="w-4 h-4 text-[#F5B041]" />
              보관 명품 무기 ({sortedWeapons.length}점)
            </h2>
            {activeHero && (
              <span className="text-xs text-[#D4A853] font-semibold">
                장착 대상: {HERO_TEMPLATES[activeHero.id].name}
              </span>
            )}
          </div>

          {sortedWeapons.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#8E96A4]">
              보유 중인 무기가 없습니다. [상점 → 보물 상점]에서 명품 무기 12종을 구입할 수 있습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
              {sortedWeapons.map((item) => {
                const tpl = ITEM_TEMPLATES[item.templateId];
                if (!tpl) return null;
                const stats = getItemStatsWithUpgrade(item.templateId);
                const ownerId = ownerIdMap.get(item.instanceId);
                const ownerName = ownerNameMap.get(item.instanceId);
                const isEquippedByActive = activeHero && ownerId === activeHero.id;

                return (
                  <div
                    key={item.instanceId}
                    className={`p-3.5 rounded-lg border flex flex-col justify-between gap-3 ${
                      isEquippedByActive
                        ? 'bg-[#212732] border-[#F5B041]'
                        : 'bg-[#16191E] border-[#282E39]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => setDetailTemplate(tpl)}
                        className="shrink-0 cursor-pointer hover:scale-[1.04] transition-transform"
                        title={`${tpl.name} 보물 상세 보기`}
                      >
                        <ItemArt
                          src={tpl.imageUrl}
                          slot="WEAPON"
                          weaponType={tpl.weaponType}
                          name={tpl.name}
                          rarity={tpl.rarity}
                          size="sm"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailTemplate(tpl)}
                            className="text-sm font-bold truncate hover:underline cursor-pointer text-left"
                            style={{ color: RARITY_COLORS[tpl.rarity] }}
                          >
                            {tpl.name}
                          </button>
                          <span className="text-[11px] text-[#8E96A4] shrink-0">
                            무기 · {RARITY_KO[tpl.rarity]}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono-num text-[#EAE6DF] mt-1 flex flex-wrap gap-2">
                          {Object.entries(stats).map(([k, v]) => (
                            <span key={k}>
                              {k.toUpperCase()} +{v}
                            </span>
                          ))}
                        </div>
                        {tpl.treasureSkills && tpl.treasureSkills.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                            {tpl.treasureSkills.map((sk) => (
                              <button
                                key={sk.id}
                                type="button"
                                onClick={() => setSkillModalState({ template: tpl, skillId: sk.id })}
                                className="px-2 py-0.5 rounded text-[10.5px] font-extrabold text-[#F5FFF7] border border-[#4FA872] hover:brightness-110 cursor-pointer"
                                style={{
                                  background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                }}
                              >
                                {sk.name}
                              </button>
                            ))}
                          </div>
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
                      <button
                        type="button"
                        onClick={() => setDetailTemplate(tpl)}
                        className="px-2.5 py-1 rounded text-[11px] font-bold bg-[#262B35] hover:bg-[#313845] border border-[#4B5568] text-[#E6DFD2] cursor-pointer"
                      >
                        보물 정보
                      </button>
                      {activeHero && (
                        <button
                          type="button"
                          onClick={() =>
                            onEquipItem(
                              activeHero.id,
                              'WEAPON',
                              isEquippedByActive ? undefined : item.instanceId
                            )
                          }
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                            isEquippedByActive
                              ? 'bg-[#2E8B6E] text-white hover:bg-[#C93B3B] cursor-pointer'
                              : 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                          }`}
                        >
                          {isEquippedByActive ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              장착 해제
                            </>
                          ) : (
                            `${HERO_TEMPLATES[activeHero.id].name} 무기 장착`
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {(category === 'ALL' || category === 'ARMOR') && (
        <div data-testid="warehouse-armors" className={`rounded-xl bg-[#1C2026] border border-[#3E586B] ${compact ? 'p-2.5 space-y-2.5' : 'p-4 space-y-3'}`}>
          <div className="flex items-center justify-between border-b border-[#262C37] pb-2">
            <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#7DD3FC]" />
              보관 명품 방어구 ({sortedArmors.length}점)
            </h2>
            {activeHero && (
              <span className="text-xs text-[#7DD3FC] font-semibold">
                장착 대상: {HERO_TEMPLATES[activeHero.id].name}
              </span>
            )}
          </div>

          {sortedArmors.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#8E96A4]">
              보유 중인 방어구가 없습니다. [상점 → 보물 상점 → 방어구]에서 중갑·경갑·도포 등을 구입할 수 있습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
              {sortedArmors.map((item) => {
                const tpl = ITEM_TEMPLATES[item.templateId];
                if (!tpl) return null;
                const stats = getItemStatsWithUpgrade(item.templateId);
                const ownerId = ownerIdMap.get(item.instanceId);
                const ownerName = ownerNameMap.get(item.instanceId);
                const isEquippedByActive = activeHero && ownerId === activeHero.id;

                return (
                  <div
                    key={item.instanceId}
                    className={`p-3.5 rounded-lg border flex flex-col justify-between gap-3 ${
                      isEquippedByActive
                        ? 'bg-[#1F2A36] border-[#7DD3FC]'
                        : 'bg-[#16191E] border-[#282E39]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => setDetailTemplate(tpl)}
                        className="shrink-0 cursor-pointer hover:scale-[1.04] transition-transform"
                        title={`${tpl.name} 보물 상세 보기`}
                      >
                        <ItemArt
                          src={tpl.imageUrl}
                          slot="ARMOR"
                          weaponType={tpl.weaponType}
                          name={tpl.name}
                          rarity={tpl.rarity}
                          size="sm"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailTemplate(tpl)}
                            className="text-sm font-bold truncate hover:underline cursor-pointer text-left"
                            style={{ color: RARITY_COLORS[tpl.rarity] }}
                          >
                            {tpl.name}
                          </button>
                          <span className="text-[11px] text-[#8E96A4] shrink-0">
                            방어구 · {RARITY_KO[tpl.rarity]}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono-num text-[#EAE6DF] mt-1 flex flex-wrap gap-2">
                          {Object.entries(stats).map(([k, v]) => (
                            <span key={k}>
                              {k.toUpperCase()} +{v}
                            </span>
                          ))}
                        </div>
                        {tpl.treasureSkills && tpl.treasureSkills.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                            {tpl.treasureSkills.map((sk) => (
                              <button
                                key={sk.id}
                                type="button"
                                onClick={() => setSkillModalState({ template: tpl, skillId: sk.id })}
                                className="px-2 py-0.5 rounded text-[10.5px] font-extrabold text-[#F5FFF7] border border-[#4FA872] hover:brightness-110 cursor-pointer"
                                style={{
                                  background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                }}
                              >
                                {sk.name}
                              </button>
                            ))}
                          </div>
                        )}
                        <p className="text-[11px] text-[#9EA4B0] mt-1 line-clamp-2">{tpl.description}</p>
                        {ownerName && (
                          <div className="text-[11px] text-[#7DD3FC] mt-1 font-medium">
                            {isEquippedByActive
                              ? `${HERO_TEMPLATES[activeHero.id].name} 장착 중`
                              : `${ownerName} 착용 중`}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#262C36] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailTemplate(tpl)}
                        className="px-2.5 py-1 rounded text-[11px] font-bold bg-[#262B35] hover:bg-[#313845] border border-[#4B5568] text-[#E6DFD2] cursor-pointer"
                      >
                        보물 정보
                      </button>
                      {activeHero && (
                        <button
                          type="button"
                          onClick={() =>
                            onEquipItem(
                              activeHero.id,
                              'ARMOR',
                              isEquippedByActive ? undefined : item.instanceId
                            )
                          }
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                            isEquippedByActive
                              ? 'bg-[#2E8B6E] text-white hover:bg-[#C93B3B] cursor-pointer'
                              : 'bg-[#7DD3FC] hover:bg-[#BAE6FD] text-[#0F172A] cursor-pointer'
                          }`}
                        >
                          {isEquippedByActive ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              장착 해제
                            </>
                          ) : (
                            `${HERO_TEMPLATES[activeHero.id].name} 방어구 장착`
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {(
        [
          {
            slot: 'BOOK' as const,
            cat: 'BOOK' as const,
            testId: 'warehouse-books',
            title: '보관 보물 서적',
            unitLabel: '서적',
            accent: '#7DD3FC',
            borderColor: 'border-[#3E5C7A]',
            items: sortedBooksRelic,
            emptyHint: '보유 중인 서적이 없습니다. [상점 → 보물 상점 → 서적]에서 태평요술서·손자병법 등을 구입할 수 있습니다.',
          },
          {
            slot: 'HELMET' as const,
            cat: 'HELMET' as const,
            testId: 'warehouse-helmets',
            title: '보관 보물 투구',
            unitLabel: '투구',
            accent: '#F5C469',
            borderColor: 'border-[#6E5634]',
            items: sortedHelmets,
            emptyHint: '보유 중인 투구가 없습니다. [상점 → 보물 상점 → 투구]에서 봉황자금관·백호철면주 등을 구입할 수 있습니다.',
          },
          {
            slot: 'GAUNTLET' as const,
            cat: 'GAUNTLET' as const,
            testId: 'warehouse-gauntlets',
            title: '보관 보물 장갑',
            unitLabel: '장갑',
            accent: '#FCA5A5',
            borderColor: 'border-[#6E403B]',
            items: sortedGauntlets,
            emptyHint: '보유 중인 장갑이 없습니다. [상점 → 보물 상점 → 장갑]에서 패왕철권갑 등을 구입할 수 있습니다.',
          },
          {
            slot: 'SHIP' as const,
            cat: 'SHIP' as const,
            testId: 'warehouse-ships',
            title: '보관 보물 배(함선)',
            unitLabel: '배',
            accent: '#60A5FA',
            borderColor: 'border-[#335880]',
            items: sortedShips,
            emptyHint: '보유 중인 함선이 없습니다. [상점 → 보물 상점 → 배]에서 적벽용안누선·강동몽충전함 등을 구입할 수 있습니다.',
          },
          {
            slot: 'HORSE' as const,
            cat: 'HORSE' as const,
            testId: 'warehouse-horses',
            title: '보관 보물 전마',
            unitLabel: '전마',
            accent: '#F5B041',
            borderColor: 'border-[#734B28]',
            items: sortedHorses,
            emptyHint: '보유 중인 전마 보물이 없습니다. [상점 → 보물 상점 → 전마]에서 적토마·적로마·절영 등을 구입할 수 있습니다.',
          },
        ] as const
      )
        .filter((sec) => category === sec.cat || (category === 'ALL' && sec.items.length > 0))
        .map((sec) => (
          <div
            key={sec.slot}
            data-testid={sec.testId}
            className={`rounded-xl bg-[#1C2026] border ${sec.borderColor} ${compact ? 'p-2.5 space-y-2.5' : 'p-4 space-y-3'}`}
          >
            <div className="flex items-center justify-between border-b border-[#262C37] pb-2">
              <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" style={{ color: sec.accent }} />
                {sec.title} ({sec.items.length}점)
              </h2>
              {activeHero && (
                <span className="text-xs font-semibold" style={{ color: sec.accent }}>
                  장착 대상: {HERO_TEMPLATES[activeHero.id].name}
                </span>
              )}
            </div>

            {sec.items.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#8E96A4]">{sec.emptyHint}</div>
            ) : (
              <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
                {sec.items.map((item) => {
                  const tpl = ITEM_TEMPLATES[item.templateId];
                  if (!tpl) return null;
                  const stats = getItemStatsWithUpgrade(item.templateId);
                  const ownerId = ownerIdMap.get(item.instanceId);
                  const ownerName = ownerNameMap.get(item.instanceId);
                  const isEquippedByActive = activeHero && ownerId === activeHero.id;

                  return (
                    <div
                      key={item.instanceId}
                      className={`p-3.5 rounded-lg border flex flex-col justify-between gap-3 ${
                        isEquippedByActive
                          ? 'bg-[#212732] border-[#F5B041]'
                          : 'bg-[#16191E] border-[#282E39]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => setDetailTemplate(tpl)}
                          className="shrink-0 cursor-pointer hover:scale-[1.04] transition-transform"
                          title={`${tpl.name} 보물 상세 보기`}
                        >
                          <ItemArt
                            src={tpl.imageUrl}
                            slot={sec.slot}
                            weaponType={tpl.weaponType}
                            name={tpl.name}
                            rarity={tpl.rarity}
                            size="sm"
                          />
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setDetailTemplate(tpl)}
                              className="text-sm font-bold truncate hover:underline cursor-pointer text-left"
                              style={{ color: RARITY_COLORS[tpl.rarity] }}
                            >
                              {tpl.name}
                            </button>
                            <span className="text-[11px] text-[#8E96A4] shrink-0">
                              {sec.unitLabel} · {RARITY_KO[tpl.rarity]}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-[#EAE6DF] mt-1 flex flex-wrap gap-2">
                            {Object.entries(stats).map(([k, v]) => (
                              <span key={k}>
                                {k.toUpperCase()} +{v}
                              </span>
                            ))}
                          </div>
                          {tpl.treasureSkills && tpl.treasureSkills.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                              {tpl.treasureSkills.map((sk) => (
                                <button
                                  key={sk.id}
                                  type="button"
                                  onClick={() => setSkillModalState({ template: tpl, skillId: sk.id })}
                                  className="px-2 py-0.5 rounded text-[10.5px] font-extrabold text-[#F5FFF7] border border-[#4FA872] hover:brightness-110 cursor-pointer"
                                  style={{
                                    background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                  }}
                                >
                                  {sk.name}
                                </button>
                              ))}
                            </div>
                          )}
                          <p className="text-[11px] text-[#9EA4B0] mt-1 line-clamp-2">{tpl.description}</p>
                          {ownerName && (
                            <div className="text-[11px] mt-1 font-medium" style={{ color: sec.accent }}>
                              {isEquippedByActive
                                ? `${HERO_TEMPLATES[activeHero.id].name} 장착 중`
                                : `${ownerName} 착용 중`}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-[#262C36] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailTemplate(tpl)}
                          className="px-2.5 py-1 rounded text-[11px] font-bold bg-[#262B35] hover:bg-[#313845] border border-[#4B5568] text-[#E6DFD2] cursor-pointer"
                        >
                          보물 정보
                        </button>
                        {activeHero && (
                          <button
                            type="button"
                            onClick={() =>
                              onEquipItem(
                                activeHero.id,
                                sec.slot,
                                isEquippedByActive ? undefined : item.instanceId
                              )
                            }
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                              isEquippedByActive
                                ? 'bg-[#2E8B6E] text-white hover:bg-[#C93B3B] cursor-pointer'
                                : 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                            }`}
                          >
                            {isEquippedByActive ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                장착 해제
                              </>
                            ) : (
                              `${HERO_TEMPLATES[activeHero.id].name} ${sec.unitLabel} 장착`
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}

      {(category === 'ALL' || category === 'TROOP') && (
        <div className={`rounded-xl bg-[#1C2026] border border-[#2A303B] ${compact ? 'p-2.5 space-y-2.5' : 'p-4 space-y-3'}`}>
          <div className="flex items-center justify-between border-b border-[#262C37] pb-2">
            <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
              <Flag className="w-4 h-4 text-[#4F94D4]" />
              보관 병종 군기(깃발) ({sortedFlags.length}점)
            </h2>
            {activeHero && (
              <span className="text-xs text-[#D4A853] font-semibold">
                장착 대상: {HERO_TEMPLATES[activeHero.id].name}
              </span>
            )}
          </div>

          {sortedFlags.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#8E96A4]">
              선택한 등급 조건에 맞는 보유 군기 깃발이 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
              {sortedFlags.map((item) => {
                const tpl = ITEM_TEMPLATES[item.templateId];
                if (!tpl) return null;
                const stats = getItemStatsWithUpgrade(item.templateId);
                const ownerId = ownerIdMap.get(item.instanceId);
                const ownerName = ownerNameMap.get(item.instanceId);
                const isEquippedByActive = activeHero && ownerId === activeHero.id;
                const clsName = tpl.grantsTroopClass ? TROOP_CLASSES[tpl.grantsTroopClass]?.name : undefined;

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
                        slot="TROOP"
                        isFlag
                        name={tpl.name}
                        rarity={tpl.rarity}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold truncate" style={{ color: RARITY_COLORS[tpl.rarity] }}>
                            {tpl.name}
                          </span>
                          <span className="text-[11px] text-[#8E96A4] shrink-0">
                            {clsName ? `${clsName} · ` : ''}{RARITY_KO[tpl.rarity]}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono-num text-[#EAE6DF] mt-1 flex flex-wrap gap-2">
                          {Object.entries(stats).map(([k, v]) => (
                            <span key={k}>
                              {k.toUpperCase()} +{v}
                            </span>
                          ))}
                        </div>
                        {tpl.exclusiveHeroId && (
                          <div className="text-[11px] font-bold text-[#F472B6] mt-1">
                            {HERO_TEMPLATES[tpl.exclusiveHeroId]?.name ?? tpl.exclusiveHeroId} 전용 군기
                          </div>
                        )}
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
                      {activeHero && (() => {
                        const allowedForHero = canHeroUseExclusiveItem(activeHero.id, item.templateId);
                        const exclusiveName = tpl.exclusiveHeroId
                          ? HERO_TEMPLATES[tpl.exclusiveHeroId]?.name ?? tpl.exclusiveHeroId
                          : '';
                        return (
                          <button
                            type="button"
                            disabled={!isEquippedByActive && !allowedForHero}
                            onClick={() =>
                              onEquipItem(
                                activeHero.id,
                                'TROOP',
                                isEquippedByActive ? undefined : item.instanceId
                              )
                            }
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                              isEquippedByActive
                                ? 'bg-[#2E8B6E] text-white hover:bg-[#C93B3B] cursor-pointer'
                                : !allowedForHero
                                ? 'bg-[#20242C] text-[#F472B6]/70 border border-[#F472B6]/30 cursor-not-allowed'
                                : 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                            }`}
                          >
                            {isEquippedByActive ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                장착 해제
                              </>
                            ) : !allowedForHero ? (
                              `${exclusiveName} 전용`
                            ) : (
                              `${HERO_TEMPLATES[activeHero.id].name} 장착`
                            )}
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {detailTemplate && (
        <TreasureDetailModal
          template={detailTemplate}
          ownedCount={inventory.filter((i) => i.templateId === detailTemplate.id).length}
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
