import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Compass, Scroll, Search, ShieldAlert, Sparkles, Swords, Users, Zap } from 'lucide-react';
import {
  BACKDROP_IMPERIAL_SCROLL,
  CITADEL_WORKSHOP_MATERIALS,
  CITADEL_WORKSHOP_RECIPES,
  COMBO_SKILLS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  ITEM_TEMPLATES,
  MASTER_TREASURE_MATERIALS,
  MASTER_TREASURE_PREVIEWS,
  MILITARY_BOOK_DROPS,
  SKILLS,
  SUPPLY_ART,
  TERRAIN_INFO,
  TRAITS,
  TROOP_CLASSES,
  WEATHER_INFO,
  getMasterBaseTrait,
  getMasterSkillMeta,
  isMasterEligibleHero,
} from '../data/gameData';
import { PROVINCE_DEFS } from '../data/strategyExpansionData';
import {
  CharacterHistoricalCategory,
  getCharacterChronicle,
} from '../data/heroBiographies';
import {
  ElementType,
  Faction,
  HeroInstance,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  MilitaryBookGrade,
  Rarity,
  SkillDef,
  SkillEffectFamily,
  TroopFamily,
} from '../types/game';
import { WAR_ARTS } from '../data/warArts';
import { COMMAND_SEALS } from '../data/commandSeals';
import {
  CONSTELLATION_PATH_DEFS,
  EQUIPMENT_SET_DEFS,
  ITEM_INSCRIPTION_DEFS,
  BOOK_EXP_PER_GAIN,
  SKILL_EFFECT_FAMILY_LABELS,
  SKILL_EFFECT_FAMILY_ORDER,
  buildSharedEffectGroups,
  evaluateCollections,
  getItemStatsWithUpgrade,
  getSkillDisplayName,
  getSkillEffectDetails,
  getSkillGradeColor,
  getSkillLevelSystem,
  resolveSkillEffectFamily,
} from '../utils/combatMath';
import { useDetailInspect } from '../context/DetailInspectContext';
import { FormationShapeIcon } from './BattleFormationSprite';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { SmartImg } from './SmartImg';
import { TROOP_ART_BY_CLASS } from './TroopArt';
import {
  ACQUISITION_PATH_LABELS,
  CATALOG_CATEGORY_LABELS,
  EXPANSION_ITEM_LIST,
  LOOT_GRADE_LABELS,
  getCatalogItem,
} from '../systems/items/itemCatalog';
import {
  CRAFTING_RECIPES,
  CRAFT_FIELD_META,
  RESOURCE_KEY_LABELS,
} from '../systems/items/itemCraftingSystem';
import {
  AcquisitionPath,
  CatalogItemDef,
  CraftFieldId,
  ItemEconomySaveState,
} from '../systems/items/itemTypes';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';

export type CodexSectionTab =
  | 'HEROES'
  | 'COLLECTION'
  | 'TREASURES'
  | 'LOOT_CODEX'
  | 'CRAFT_LIFE'
  | 'RELICS'
  | 'SKILLS'
  | 'WEAKNESS'
  | 'TACTICS'
  | 'TROOPS'
  | 'BONDS';

interface CodexViewProps {
  roster?: Record<string, HeroInstance>;
  inventory?: InventoryItem[];
  itemEconomy?: ItemEconomySaveState;
  initialTab?: CodexSectionTab;
  compact?: boolean;
}

type SkillCategoryFilter =
  | 'ALL'
  | 'NEW'
  | 'TRAINING'
  | 'TACTICAL'
  | 'SIGNATURE'
  | 'AWAKENED'
  | 'TREASURE'
  | 'COMBO';
type TreasureSlotFilter = 'ALL' | ItemSlot;

const RARITY_COLOR: Record<Rarity, string> = {
  COMMON: '#9EA4B0',
  RARE: '#4F94D4',
  EPIC: '#B277E0',
  LEGENDARY: '#D4A853',
  MYTHIC: '#FF5E3A',
};

const RARITY_LABEL: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
};

const SLOT_LABEL: Record<ItemSlot, string> = {
  WEAPON: '무기',
  ARMOR: '방어구',
  BOOK: '서적',
  HELMET: '투구',
  GAUNTLET: '장갑',
  RING: '반지',
  FLAG: '깃발',
  SHIP: '전선',
  HORSE: '전마',
  TROOP: '군기',
};

const SKILL_TYPE_LABEL: Record<SkillDef['type'], string> = {
  PHYSICAL: '물리 필살',
  STRATAGEM: '오행 책략',
  HEAL: '치유 · 회복',
  SUPPORT: '전술 지원',
};

const FAMILY_KO: Record<string, string> = {
  SPEAR: '창병',
  CAVALRY: '기병',
  ARCHER: '궁병',
  STRATEGIST: '책사',
  GUARDIAN: '무장',
};

const SKILL_OWNER_HERO_NAMES_MAP: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  const add = (skillId: string | undefined, heroName: string) => {
    if (!skillId) return;
    let list = map.get(skillId);
    if (!list) {
      list = [];
      map.set(skillId, list);
    }
    if (!list.includes(heroName)) list.push(heroName);
  };
  for (const h of Object.values(HERO_TEMPLATES)) {
    add(h.signatureSkillId, h.name);
    add(h.awakenedSkillId, h.name);
    for (const sId of h.startingSkills) {
      if (!sId.startsWith('tac_')) add(sId, h.name);
    }
  }
  for (const sk of Object.values(SKILLS)) {
    if (sk.exclusiveHeroId) {
      const h = HERO_TEMPLATES[sk.exclusiveHeroId];
      if (h) add(sk.id, h.name);
    }
  }
  return map;
})();

type HeroScopeFilter = 'ALL' | 'ALLY' | 'ENEMY';
type HeroCategoryFilter = 'ALL' | CharacterHistoricalCategory;
type HeroFactionFilter = 'ALL' | Faction | 'ENEMY_3K' | 'ANCIENT_LEGEND';

const FACTION_META: Record<Faction, { label: string; color: string }> = {
  SHU: { label: '촉한', color: '#4CA97E' },
  WEI: { label: '조위', color: '#4E82C6' },
  WU: { label: '동오', color: '#C94A38' },
  WARLORD: { label: '군웅', color: '#D4A853' },
};

const HISTORICAL_CAT_STYLE: Record<
  CharacterHistoricalCategory,
  { badge: string; border: string; bg: string; text: string }
> = {
  HISTORICAL: {
    badge: '정사 · 연의 실존',
    border: '#C89B4F',
    bg: '#2A2013',
    text: '#F5DFAD',
  },
  ROMANCE: {
    badge: '삼국지 연의 주요 인물',
    border: '#7E57C2',
    bg: '#21192D',
    text: '#DEC8FF',
  },
  ORIGINAL: {
    badge: '군웅전 창작 명장',
    border: '#4CA97E',
    bg: '#15251D',
    text: '#9CF2C1',
  },
  ANCIENT: {
    badge: '고대 역사 전설',
    border: '#D96B43',
    bg: '#291712',
    text: '#FFCBB8',
  },
};

export const CodexView: React.FC<CodexViewProps> = ({
  roster = {},
  inventory = [],
  itemEconomy,
  initialTab = 'HEROES',
  compact = false,
}) => {
  const {
    inspectHero,
    inspectEnemy,
    inspectSkill,
    inspectComboSkill,
    inspectFormation,
    inspectTroopClass,
    inspectWarArt,
    inspectCommandSeal,
    inspectGeneric,
  } = useDetailInspect();
  const elementOrder: ElementType[] = ['FIRE', 'METAL', 'WOOD', 'EARTH', 'WATER'];
  const [sectionTab, setSectionTab] = useState<CodexSectionTab>(initialTab);
  const [lootPathFilter, setLootPathFilter] = useState<AcquisitionPath | 'ALL'>('ALL');
  const [lootQuery, setLootQuery] = useState('');
  const [craftFieldFilter, setCraftFieldFilter] = useState<CraftFieldId | 'ALL'>('ALL');
  const [craftQuery, setCraftQuery] = useState('');
  useEffect(() => {
    setSectionTab(initialTab);
  }, [initialTab]);

  const inspectExpansionItem = (item: CatalogItemDef) => {
    const pathMeta = ACQUISITION_PATH_LABELS[item.primaryPath];
    const allowedPathNames = item.allowedPaths
      .map((p) => ACQUISITION_PATH_LABELS[p]?.label ?? p)
      .join(' · ');
    const regionNames = item.obtainableRegions
      .map((rid) => PROVINCE_DEFS.find((p) => p.id === rid)?.name ?? rid)
      .join(' · ');
    const linkedRecipe = CRAFTING_RECIPES.find((r) => r.outputItemId === item.id);
    const details: string[] = [
      `주요 획득 경로: ${pathMeta.label} (${item.sourceLabel})`,
      `전체 획득 가능 경로: ${allowedPathNames}`,
      `분류: ${CATALOG_CATEGORY_LABELS[item.category]} · 기준 가격 ${item.basePrice.toLocaleString()} 은화`,
      `유통: ${item.tradable ? '지역 교역 가능' : '교역 불가'} · ${item.auctionable ? '천하 경매 출품 가능' : '경매 불가'}`,
    ];
    if (regionNames) {
      details.push(`산지·출현 주(州): ${regionNames}`);
    }
    if (item.useEffect) {
      details.push(`사용 효과: ${item.useEffect.summary}`);
    }
    if (linkedRecipe) {
      const matText = Object.entries(linkedRecipe.materials)
        .map(([k, v]) => {
          const name = k.startsWith('res_')
            ? RESOURCE_KEY_LABELS[k] ?? k
            : getCatalogItem(k)?.name ?? k;
          return `${name} ×${v}`;
        })
        .join(', ');
      details.push(
        `생활 제작 (${CRAFT_FIELD_META[linkedRecipe.field].label} Lv.${linkedRecipe.requiredSkillLevel}+): ${matText} + ${linkedRecipe.goldCost} 은화`
      );
    }
    inspectGeneric({
      title: item.name,
      subtitle: `${CATALOG_CATEGORY_LABELS[item.category]} · ${pathMeta.label}`,
      badge: item.lootGrade ? LOOT_GRADE_LABELS[item.lootGrade].label : pathMeta.label,
      accentColor: RARITY_COLOR[item.rarity] ?? '#D4A853',
      imageUrl: item.imageUrl,
      summary: item.description,
      details,
    });
  };

  const [heroScopeFilter, setHeroScopeFilter] = useState<HeroScopeFilter>('ALL');
  const [heroCategoryFilter, setHeroCategoryFilter] = useState<HeroCategoryFilter>('ALL');
  const [heroFactionFilter, setHeroFactionFilter] = useState<HeroFactionFilter>('ALL');
  const [heroQuery, setHeroQuery] = useState('');
  const [selectedEncyclopediaId, setSelectedEncyclopediaId] = useState<string>('liubei');

  const [skillCategory, setSkillCategory] = useState<SkillCategoryFilter>('ALL');
  const [skillFamilyFilter, setSkillFamilyFilter] = useState<SkillEffectFamily | 'ALL'>('ALL');
  const [skillElementFilter, setSkillElementFilter] = useState<ElementType | 'ALL'>('ALL');
  const [skillQuery, setSkillQuery] = useState('');
  const [treasureSlotFilter, setTreasureSlotFilter] = useState<TreasureSlotFilter>('ALL');
  const [treasureQuery, setTreasureQuery] = useState('');
  const [detailTemplate, setDetailTemplate] = useState<ItemTemplate | null>(null);
  const [skillModalState, setSkillModalState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);

  const encyclopediaEntries = useMemo(() => {
    const allies = Object.values(HERO_TEMPLATES).map((h) => ({
      kind: 'HERO' as const,
      id: h.id,
      name: h.name,
      courtesyName: h.courtesyName,
      title: h.title,
      portraitUrl: h.portraitUrl,
      element: h.element,
      defaultClass: h.defaultClass,
      factionKey: h.faction as HeroFactionFilter,
      factionLabel: FACTION_META[h.faction]?.label ?? '군웅',
      factionColor: FACTION_META[h.faction]?.color ?? '#D4A853',
      gradeLabel: `${h.baseGrade}급`,
      quote: h.quote,
      bioFallback: h.bio,
      traits: [...h.innateTraits, ...h.awakenableTraits],
      innateTraits: h.innateTraits,
      awakenableTraits: h.awakenableTraits,
      skillIds: [h.signatureSkillId, h.awakenedSkillId, ...h.startingSkills.filter((s) => !s.startsWith('tac_'))],
      heroTpl: h,
      enemyTpl: undefined,
      chronicle: getCharacterChronicle(h.id),
    }));
    const enemies = Object.values(ENEMY_TEMPLATES)
      .filter((e) => !HERO_TEMPLATES[e.id])
      .map((e) => ({
        kind: 'ENEMY' as const,
        id: e.id,
        name: e.name,
        courtesyName: e.courtesyName,
        title: e.title,
        portraitUrl: e.portraitUrl,
        element: e.element,
        defaultClass: e.defaultClass,
        factionKey: (e.era === 'ANCIENT_LEGEND' ? 'ANCIENT_LEGEND' : 'ENEMY_3K') as HeroFactionFilter,
        factionLabel: e.factionLabel,
        factionColor: e.era === 'ANCIENT_LEGEND' ? '#E05A47' : '#B9785C',
        gradeLabel: e.era === 'ANCIENT_LEGEND' ? '고대전설' : '적군명장',
        quote: e.quote,
        bioFallback: `${e.factionLabel} 소속의 강적 ${e.name}.`,
        traits: e.innateTraits,
        innateTraits: e.innateTraits,
        awakenableTraits: [] as string[],
        skillIds: [e.signatureSkillId, ...(e.equippedSkillIds ?? [])],
        heroTpl: undefined,
        enemyTpl: e,
        chronicle: getCharacterChronicle(e.id),
      }));
    return [...allies, ...enemies];
  }, []);

  const filteredEncyclopediaEntries = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    return encyclopediaEntries.filter((entry) => {
      if (heroScopeFilter === 'ALLY' && entry.kind !== 'HERO') return false;
      if (heroScopeFilter === 'ENEMY' && entry.kind !== 'ENEMY') return false;
      const cat = entry.chronicle?.historicalCategory ?? 'HISTORICAL';
      if (heroCategoryFilter !== 'ALL' && cat !== heroCategoryFilter) return false;
      if (heroFactionFilter !== 'ALL' && entry.factionKey !== heroFactionFilter) return false;
      if (q) {
        const chr = entry.chronicle;
        const skillNames = entry.skillIds.map((sid) => SKILLS[sid]?.name ?? '').join(' ');
        const anecdotesText = chr?.anecdotes.map((a) => `${a.title} ${a.summary}`).join(' ') ?? '';
        const hay = `${entry.name} ${entry.courtesyName} ${entry.title} ${entry.factionLabel} ${entry.quote} ${entry.bioFallback} ${
          chr?.origin ?? ''
        } ${chr?.eraSpan ?? ''} ${chr?.summaryLead ?? ''} ${chr?.paragraphs.join(' ') ?? ''} ${anecdotesText} ${
          chr?.historicalEval ?? ''
        } ${skillNames}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [encyclopediaEntries, heroScopeFilter, heroCategoryFilter, heroFactionFilter, heroQuery]);

  const activeCharacterEntry = useMemo(() => {
    return (
      filteredEncyclopediaEntries.find((e) => e.id === selectedEncyclopediaId) ??
      encyclopediaEntries.find((e) => e.id === selectedEncyclopediaId) ??
      filteredEncyclopediaEntries[0] ??
      encyclopediaEntries[0]
    );
  }, [filteredEncyclopediaEntries, encyclopediaEntries, selectedEncyclopediaId]);

  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);

  const allItemsList = useMemo(() => Object.values(ITEM_TEMPLATES), []);
  const ownedTemplateCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const inv of inventory) {
      map[inv.templateId] = (map[inv.templateId] ?? 0) + 1;
    }
    return map;
  }, [inventory]);

  const filteredItems = useMemo(() => {
    if (sectionTab !== 'TREASURES') return [];
    const q = treasureQuery.trim().toLowerCase();
    return allItemsList.filter((tpl) => {
      if (treasureSlotFilter !== 'ALL' && tpl.slot !== treasureSlotFilter) return false;
      if (q) {
        const hay = `${tpl.name} ${tpl.description} ${tpl.specialEffect} ${
          tpl.treasureSkills?.map((t) => `${t.name} ${t.description}`).join(' ') ?? ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sectionTab, allItemsList, treasureSlotFilter, treasureQuery]);

  const isTreasureSkillId = (id: string) =>
    id.startsWith('wpn_') ||
    id.startsWith('arm_') ||
    id.startsWith('bk_') ||
    id.startsWith('hlm_') ||
    id.startsWith('gnt_') ||
    id.startsWith('shp_') ||
    id.startsWith('hrs_') ||
    id.startsWith('rng_') ||
    id.startsWith('flg_') ||
    id.startsWith('rlt_sk_');

  const allSkillsList = useMemo(() => Object.values(SKILLS), []);
  const newSkillCount = useMemo(
    () => allSkillsList.filter((s) => s.isNewSkill).length,
    [allSkillsList]
  );
  const sharedEffectGroups = useMemo(() => buildSharedEffectGroups(SKILLS), []);
  const sharedGroupCountByTemplate = useMemo(() => {
    const map = new Map<string, number>();
    for (const [tplId, groupSkills] of sharedEffectGroups.entries()) {
      map.set(tplId, groupSkills.length);
    }
    return map;
  }, [sharedEffectGroups]);
  const skillFamilyCounts = useMemo(() => {
    const counts: Partial<Record<SkillEffectFamily, number>> = {};
    for (const sk of allSkillsList) {
      const fam = resolveSkillEffectFamily(sk);
      counts[fam] = (counts[fam] ?? 0) + 1;
    }
    return counts;
  }, [allSkillsList]);

  const filteredSkills = useMemo(() => {
    if (sectionTab !== 'SKILLS') return [];
    const q = skillQuery.trim().toLowerCase();
    return allSkillsList.filter((sk) => {
      if (skillCategory === 'NEW' && !sk.isNewSkill) return false;
      if (skillCategory === 'TRAINING' && sk.skillCategory !== 'TRAINING' && !sk.id.startsWith('tg_'))
        return false;
      if (skillCategory === 'TACTICAL' && !sk.id.startsWith('tac_')) return false;
      if (skillCategory === 'SIGNATURE' && !sk.id.startsWith('sig_')) return false;
      if (skillCategory === 'AWAKENED' && !sk.id.startsWith('awk_') && !sk.isAwakenedUltimate)
        return false;
      if (skillCategory === 'TREASURE' && !isTreasureSkillId(sk.id)) return false;
      if (skillCategory === 'COMBO') return false;
      if (skillFamilyFilter !== 'ALL' && resolveSkillEffectFamily(sk) !== skillFamilyFilter)
        return false;
      if (skillElementFilter !== 'ALL' && sk.element !== skillElementFilter) return false;
      if (q) {
        const details = getSkillEffectDetails(sk);
        const statusText = details.statuses.map((st) => st.label).join(' ');
        const hay = `${sk.name} ${sk.description} ${sk.scalingDetail} ${details.familyLabel} ${details.acquisitionLabel} ${details.damageTypeLabel} ${statusText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sectionTab, allSkillsList, skillCategory, skillFamilyFilter, skillElementFilter, skillQuery]);

  const filteredCombos = useMemo(() => {
    if (sectionTab !== 'SKILLS') return [];
    if (skillCategory !== 'ALL' && skillCategory !== 'COMBO') return [];
    const q = skillQuery.trim().toLowerCase();
    return COMBO_SKILLS.filter((c) => {
      if (skillElementFilter !== 'ALL' && c.element !== skillElementFilter) return false;
      if (q) {
        const h0 = HERO_TEMPLATES[c.heroPair[0]]?.name ?? '';
        const h1 = HERO_TEMPLATES[c.heroPair[1]]?.name ?? '';
        const hay = `${c.name} ${c.description} ${h0} ${h1}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sectionTab, skillCategory, skillElementFilter, skillQuery]);

  return (
    <div className={`flex-1 min-h-0 h-full flex flex-col overflow-hidden ${compact ? 'gap-2' : 'gap-2.5'}`}>
      {/* Sub Navigation */}
      <div className={`shrink-0 relative overflow-hidden flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1A120B] border-2 border-[#7E613B] ${compact ? 'p-2' : 'p-2.5'} shadow-lg`}>
        <SmartImg
          src={BACKDROP_IMPERIAL_SCROLL}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A120B]/92 via-[#20160F]/82 to-[#1A120B]/92" />
        <div className="relative z-10 flex items-center gap-1 p-1 bg-[#140F0B]/90 border border-[#5B4532] rounded-lg overflow-x-auto no-scrollbar flex-nowrap max-w-full">
          {(
            [
              { id: 'HEROES', label: `인물 열전 · 백과 (${encyclopediaEntries.length})` },
              { id: 'COLLECTION', label: `컬렉션 전집 (${colEval.completedCount}/${colEval.totalCount})` },
              { id: 'TREASURES', label: `보물 · 군기 (${allItemsList.length})` },
              { id: 'LOOT_CODEX', label: `전리품 · 특산 · 생활 도감 (${EXPANSION_ITEM_LIST.length})` },
              { id: 'CRAFT_LIFE', label: `요리 · 생활생산 (${CRAFTING_RECIPES.length + CITADEL_WORKSHOP_RECIPES.length})` },
              { id: 'RELICS', label: `서책 · 도작 · 사대신기 (${WAR_ARTS.length + COMMAND_SEALS.length})` },
              { id: 'SKILLS', label: `전체 스킬 (${allSkillsList.length + COMBO_SKILLS.length})` },
              { id: 'WEAKNESS', label: '약점 · 지형 · 특징 설명' },
              { id: 'TACTICS', label: '진형 · 오행 · 치명' },
              { id: 'TROOPS', label: '병종 · 병서' },
              { id: 'BONDS', label: '합동기 · 특징 도감' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setSectionTab(t.id)}
              className={`${compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'} rounded font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                sectionTab === t.id
                  ? 'bg-gradient-to-b from-[#DFB45C] to-[#A67B31] text-[#17110A] shadow'
                  : 'text-[#CBBAA0] hover:text-[#FFF3D6]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className={`relative z-10 px-2.5 py-1 rounded bg-[#140F0B]/90 border border-[#4E3B29] ${compact ? 'text-[11px]' : 'text-xs'} font-mono-num text-[#65D16E]`}>
          적용 중인 컬렉션 버프: 공 +{colEval.bonuses.atkPct}% · 책 +{colEval.bonuses.magPct}% · 방 +
          {colEval.bonuses.defPct}% · 병력 +{colEval.bonuses.hpPct}% · 치명 +{colEval.bonuses.critBonus}%
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 space-y-4">
      {/* Section 0: Character Encyclopedia & Historical Biographies */}
      {sectionTab === 'HEROES' && (
        <div data-testid="codex-heroes-section" className="space-y-4">
          <div className="rounded-xl bg-[#1C140E] border-2 border-[#7E613B] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4] flex items-center gap-2">
                  <Scroll className="w-4 h-4 text-[#D4A853]" />
                  군웅전 인물 백과 · 정사 · 연의 · 창작 명장 열전 ({encyclopediaEntries.length}인)
                </h2>
                <p className="text-xs text-[#C5B49C] mt-0.5">
                  실존 영웅의 정사 기록과 삼국지 연의의 명장면, 군웅전 오리지널 인물과 고대 전설 무장들의 전기·일화·사서 평전을 한눈에 열람할 수 있습니다.
                </p>
              </div>
              <div className="relative w-full @lg:w-72">
                <Search className="w-3.5 h-3.5 text-[#B7A68F] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="인물명, 자(字), 별호, 일화, 스킬 검색..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#120D09] border border-[#5B4532] text-xs text-[#FAF0DC] placeholder:text-[#7D6C58] focus:outline-none focus:border-[#D4A853]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#140F0B] border border-[#4E3B29]">
                {(
                  [
                    { id: 'ALL', label: `전체 (${encyclopediaEntries.length})` },
                    { id: 'ALLY', label: `아군 명장 (${encyclopediaEntries.filter((e) => e.kind === 'HERO').length})` },
                    { id: 'ENEMY', label: `적장 · 고대영웅 (${encyclopediaEntries.filter((e) => e.kind === 'ENEMY').length})` },
                  ] as { id: HeroScopeFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHeroScopeFilter(tab.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      heroScopeFilter === tab.id
                        ? 'bg-[#D4A853] text-[#111317] font-bold'
                        : 'text-[#C2B097] hover:text-[#FFF3D6]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#140F0B] border border-[#4E3B29]">
                {(
                  [
                    { id: 'ALL', label: '전체 사료' },
                    { id: 'HISTORICAL', label: '정사·연의 실존' },
                    { id: 'ROMANCE', label: '연의 인물' },
                    { id: 'ORIGINAL', label: '창작(가상) 인물' },
                    { id: 'ANCIENT', label: '고대 전설' },
                  ] as { id: HeroCategoryFilter; label: string }[]
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setHeroCategoryFilter(cat.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      heroCategoryFilter === cat.id
                        ? 'bg-[#4CA97E] text-[#0D1912] font-bold'
                        : 'text-[#C2B097] hover:text-[#FFF3D6]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#140F0B] border border-[#4E3B29]">
                {(
                  [
                    { id: 'ALL', label: '전 세력' },
                    { id: 'SHU', label: '촉한' },
                    { id: 'WEI', label: '조위' },
                    { id: 'WU', label: '동오' },
                    { id: 'WARLORD', label: '군웅' },
                    { id: 'ENEMY_3K', label: '삼국 적군' },
                    { id: 'ANCIENT_LEGEND', label: '고대 명장' },
                  ] as { id: HeroFactionFilter; label: string }[]
                ).map((fac) => (
                  <button
                    key={fac.id}
                    type="button"
                    onClick={() => setHeroFactionFilter(fac.id)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      heroFactionFilter === fac.id
                        ? 'bg-[#6A4C2B] text-[#FFF3D6] font-bold border border-[#D4A853]/70'
                        : 'text-[#C2B097] hover:text-[#FFF3D6]'
                    }`}
                  >
                    {fac.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 @3xl:grid-cols-12 gap-4 items-start">
            {/* Left Character Index */}
            <div className="@3xl:col-span-5 rounded-xl bg-[#18110C] border border-[#6E5333] p-3 space-y-2.5">
              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-bold text-[#F5DFAD] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#D4A853]" />
                  인물 색인 ({filteredEncyclopediaEntries.length}명)
                </span>
                <span className="text-[11px] text-[#B8A68C]">클릭 시 열전 열람</span>
              </div>

              {filteredEncyclopediaEntries.length === 0 ? (
                <div className="p-6 rounded-lg bg-[#120D09] border border-[#4B392A] text-center text-xs text-[#B7A68F]">
                  조건에 맞는 인물이 없습니다. 검색어나 필터를 조정해 보세요.
                </div>
              ) : (
                <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-1 gap-2 max-h-[680px] overflow-y-auto pr-1">
                  {filteredEncyclopediaEntries.map((entry) => {
                    const isSelected = activeCharacterEntry?.id === entry.id;
                    const isOwned = entry.kind === 'HERO' && Boolean(roster[entry.id]);
                    const cat = entry.chronicle?.historicalCategory ?? 'HISTORICAL';
                    const catStyle = HISTORICAL_CAT_STYLE[cat];
                    const elem = ELEMENT_INFO[entry.element];

                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setSelectedEncyclopediaId(entry.id)}
                        className={`cv-auto-md w-full text-left p-2.5 rounded-lg border transition-all flex items-center gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#2D2014] to-[#1D150E] border-[#E5BC66] shadow-[0_0_0_1px_rgba(229,188,102,0.35)]'
                            : 'bg-[#120D09] hover:bg-[#1E1610] border-[#443324] hover:border-[#8F7043]'
                        }`}
                      >
                        <span
                          role="button"
                          tabIndex={0}
                          title={`${entry.name} 상세 정보 보기`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEncyclopediaId(entry.id);
                            if (entry.kind === 'HERO') {
                              inspectHero(entry.id);
                            } else {
                              inspectEnemy({
                                enemyId: entry.id,
                                level: 15,
                                difficulty: 3,
                                isBoss: true,
                              });
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              setSelectedEncyclopediaId(entry.id);
                              if (entry.kind === 'HERO') {
                                inspectHero(entry.id);
                              } else {
                                inspectEnemy({
                                  enemyId: entry.id,
                                  level: 15,
                                  difficulty: 3,
                                  isBoss: true,
                                });
                              }
                            }
                          }}
                          className="shrink-0 rounded-lg hover:ring-2 hover:ring-[#F5D689] transition-all cursor-pointer"
                        >
                          <HeroPortrait
                            src={entry.portraitUrl}
                            name={entry.name}
                            element={entry.element}
                            isEnemy={entry.kind === 'ENEMY'}
                            size="sm"
                          />
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="font-bold text-xs text-[#FAF0DC] truncate">
                              {entry.name}{' '}
                              <span className="text-[10.5px] font-normal text-[#C8B89A]">
                                ({entry.courtesyName})
                              </span>
                            </div>
                            <span
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0"
                              style={{
                                backgroundColor: `${entry.factionColor}22`,
                                color: entry.factionColor,
                                border: `1px solid ${entry.factionColor}66`,
                              }}
                            >
                              {entry.factionLabel}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#D8C7A8] truncate">{entry.title}</div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span
                              className="px-1.5 py-0.5 rounded border font-semibold"
                              style={{
                                borderColor: `${catStyle.border}88`,
                                backgroundColor: catStyle.bg,
                                color: catStyle.text,
                              }}
                            >
                              {catStyle.badge}
                            </span>
                            <span style={{ color: elem.color }} className="font-bold">
                              {elem.name}({elem.hanja})
                            </span>
                            {isOwned && (
                              <span className="text-[#65D16E] font-bold">· 휘하 보유</span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Detailed Dossier */}
            <div className="@3xl:col-span-7">
              {activeCharacterEntry && (() => {
                const entry = activeCharacterEntry;
                const chr = entry.chronicle;
                const cat = chr?.historicalCategory ?? 'HISTORICAL';
                const catStyle = HISTORICAL_CAT_STYLE[cat];
                const elem = ELEMENT_INFO[entry.element];
                const troopDef = TROOP_CLASSES[entry.defaultClass] ?? TROOP_CLASSES.spearman;
                const isOwned = entry.kind === 'HERO' && Boolean(roster[entry.id]);
                const uniqueSkills = Array.from(new Set(entry.skillIds))
                  .map((sid) => SKILLS[sid])
                  .filter(Boolean);
                const combosForHero =
                  entry.kind === 'HERO'
                    ? COMBO_SKILLS.filter(
                        (c) => c.heroPair[0] === entry.id || c.heroPair[1] === entry.id
                      )
                    : [];
                const bondsForHero =
                  entry.kind === 'HERO'
                    ? Object.entries(HISTORICAL_BONDS)
                        .filter(([pairKey]) => pairKey.split('::').includes(entry.id))
                        .map(([pairKey, meta]) => {
                          const [a, b] = pairKey.split('::');
                          const partnerId = a === entry.id ? b : a;
                          return { pairKey, partnerId, ...meta };
                        })
                    : [];
                const rivalMeta = entry.kind === 'HERO' ? HERO_PRIMARY_RIVAL[entry.id] : undefined;
                const masterEligible = entry.kind === 'HERO' && isMasterEligibleHero(entry.id);

                return (
                  <div className="rounded-xl bg-gradient-to-b from-[#21170F] to-[#150F0A] border-2 border-[#8F6E3E] p-4 @2xl:p-5 space-y-4 shadow-xl">
                    {/* Top Dossier Header */}
                    <div className="flex flex-col @sm:flex-row gap-4 items-start">
                      <button
                        type="button"
                        onClick={() => {
                          if (entry.kind === 'HERO') {
                            inspectHero(entry.id);
                          } else {
                            inspectEnemy({
                              enemyId: entry.id,
                              level: 15,
                              difficulty: 3,
                              isBoss: true,
                            });
                          }
                        }}
                        title={`${entry.name} 초상화 · 능력치 상세 보기`}
                        className="w-24 @sm:w-28 aspect-[3/4] rounded-xl overflow-hidden border-2 border-[#D4A853] hover:border-[#FFE5A0] hover:scale-[1.03] transition-transform bg-[#0F0B08] shrink-0 shadow-lg cursor-pointer"
                      >
                        <SmartImg
                          src={entry.portraitUrl}
                          alt={entry.name}
                          style={getPortraitImgStyle(entry.portraitUrl, 'tall')}
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-lg @2xl:text-xl font-extrabold text-[#FFF1D2] font-display">
                              {entry.name}{' '}
                              <span className="text-sm font-semibold text-[#D4A853]">
                                ({entry.courtesyName})
                              </span>
                            </div>
                            <div className="text-xs text-[#DFCAA2] mt-0.5">{entry.title}</div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (entry.kind === 'HERO') {
                                inspectHero(entry.id);
                              } else {
                                inspectEnemy({
                                  enemyId: entry.id,
                                  level: 15,
                                  difficulty: 3,
                                  isBoss: true,
                                });
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#A67B31] hover:brightness-110 text-[#17110A] text-xs font-extrabold shadow cursor-pointer shrink-0"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            능력치 · 스킬 상세 보기
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span
                            className="px-2 py-0.5 rounded border font-bold"
                            style={{
                              borderColor: catStyle.border,
                              backgroundColor: catStyle.bg,
                              color: catStyle.text,
                            }}
                          >
                            {chr?.historicalBadgeLabel ?? catStyle.badge}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded border font-bold"
                            style={{
                              borderColor: `${entry.factionColor}88`,
                              backgroundColor: `${entry.factionColor}22`,
                              color: '#FAF0DC',
                            }}
                          >
                            {entry.factionLabel} · {entry.gradeLabel}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded border font-bold"
                            style={{
                              borderColor: `${elem.color}88`,
                              backgroundColor: `${elem.color}22`,
                              color: elem.color,
                            }}
                          >
                            {elem.name}({elem.hanja})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              inspectTroopClass(
                                troopDef.id,
                                entry.kind === 'HERO' ? entry.id : undefined
                              )
                            }
                            className="px-2 py-0.5 rounded border border-[#5B4532] bg-[#140F0B] hover:border-[#D4A853] text-[#9CF2C1] font-semibold cursor-pointer"
                          >
                            병종: {troopDef.name} ({FAMILY_KO[troopDef.family]})
                          </button>
                          {isOwned && (
                            <span className="px-2 py-0.5 rounded bg-[#193A27] border border-[#4CA97E] text-[#8CE6B4] font-bold">
                              휘하 보유 (Lv.{roster[entry.id].level})
                            </span>
                          )}
                        </div>

                        <div className="p-2.5 rounded-lg bg-[#140F0B] border border-[#4E3B29] italic text-xs text-[#F5DFAD]">
                          “{entry.quote}”
                        </div>
                      </div>
                    </div>

                    {/* Historical Origin & Era Grid */}
                    {chr && (
                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-lg bg-[#140F0B] border border-[#4B392A]">
                          <div className="text-[10.5px] font-bold text-[#D4A853]">출신 · 가문</div>
                          <div className="text-[#FAF0DC] mt-0.5">{chr.origin}</div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#140F0B] border border-[#4B392A]">
                          <div className="text-[10.5px] font-bold text-[#D4A853]">활동 시기 · 대표 관직</div>
                          <div className="text-[#FAF0DC] mt-0.5">{chr.eraSpan}</div>
                        </div>
                      </div>
                    )}

                    {/* Narrative Biography */}
                    <div className="rounded-lg bg-[#16100B] border border-[#56412B] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-[#F5D689] flex items-center gap-1.5">
                          <Scroll className="w-4 h-4 text-[#D4A853]" />
                          인물 열전 · 생애 기록
                        </h3>
                        {chr && (
                          <span className="text-[11px] font-semibold text-[#C8B89A]">
                            {chr.summaryLead}
                          </span>
                        )}
                      </div>
                      <div className="space-y-2 text-[12.5px] text-[#E9DEC9] leading-relaxed">
                        {chr ? (
                          chr.paragraphs.map((p, idx) => <p key={idx}>{p}</p>)
                        ) : (
                          <p>{entry.bioFallback}</p>
                        )}
                      </div>

                      {masterEligible && (() => {
                        const baseTrait = getMasterBaseTrait(entry.id);
                        const skillMeta = getMasterSkillMeta(entry.id);
                        return (
                          <div className="mt-2 pt-2.5 border-t border-[#4B392A] space-y-1">
                            <div className="text-xs font-black text-[#FFE08A]">
                              특별 명장 비전 · {baseTrait.title} / {skillMeta.name}
                            </div>
                            <p className="text-xs text-[#DFCAA2] leading-relaxed">
                              {baseTrait.description}
                            </p>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Anecdotes */}
                    {chr && chr.anecdotes.length > 0 && (
                      <div className="rounded-lg bg-[#16100B] border border-[#56412B] p-3.5 space-y-2.5">
                        <h3 className="text-sm font-extrabold text-[#8CE6B4] flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[#4CA97E]" />
                          주요 일화 · 명장면 ({chr.anecdotes.length})
                        </h3>
                        <div className="grid grid-cols-1 gap-2">
                          {chr.anecdotes.map((anec, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 rounded-lg bg-[#110C08] border border-[#443425] space-y-1"
                            >
                              <div className="text-xs font-bold text-[#F5D689]">
                                {idx + 1}. {anec.title}
                              </div>
                              <p className="text-xs text-[#D7C8B0] leading-relaxed">{anec.summary}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Historical Eval & Tactical Role */}
                    {chr && (
                      <div className="grid grid-cols-1 @md:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-lg bg-[#1A130D] border border-[#6E5333] space-y-1">
                          <div className="font-bold text-[#F5D689]">사서 · 병가 평전</div>
                          <p className="text-[#E6D6BC] leading-relaxed">{chr.historicalEval}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-[#121C16] border border-[#355A44] space-y-1">
                          <div className="font-bold text-[#8CE6B4] flex items-center gap-1.5">
                            <Swords className="w-3.5 h-3.5" />
                            전장 운용 포인트
                          </div>
                          <p className="text-[#D2E8DA] leading-relaxed">{chr.tacticalRoleNote}</p>
                        </div>
                      </div>
                    )}

                    {/* Traits & Skills */}
                    <div className="rounded-lg bg-[#16100B] border border-[#4E3B29] p-3 space-y-2.5">
                      <div className="text-xs font-bold text-[#F5D689]">
                        보유 특성 및 대표 무예 · 책략
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {entry.innateTraits.map((tid) => {
                          const tr = TRAITS[tid];
                          return (
                            <button
                              key={`in-${tid}`}
                              type="button"
                              onClick={() =>
                                tr &&
                                inspectGeneric({
                                  title: tr.name,
                                  badge: '고유 특성',
                                  accentColor: '#F5D689',
                                  summary: tr.description,
                                  details: [`전투 효과: ${tr.combatEffectLabel}`, `보유 인물: ${entry.name}`],
                                })
                              }
                              className="px-2 py-1 rounded bg-[#2A1E13] hover:bg-[#3A291A] border border-[#8A693A] text-[11px] font-semibold text-[#F5DFAD] cursor-pointer"
                            >
                              고유 · {tr ? `${tr.name} (${tr.combatEffectLabel})` : tid}
                            </button>
                          );
                        })}
                        {entry.awakenableTraits.map((tid) => {
                          const tr = TRAITS[tid];
                          return (
                            <button
                              key={`aw-${tid}`}
                              type="button"
                              onClick={() =>
                                tr &&
                                inspectGeneric({
                                  title: tr.name,
                                  badge: '각성 특성',
                                  accentColor: '#DFC4FF',
                                  summary: tr.description,
                                  details: [`전투 효과: ${tr.combatEffectLabel}`, `해금 조건: B등급 승급 또는 Lv.4`],
                                })
                              }
                              className="px-2 py-1 rounded bg-[#1E162B] hover:bg-[#2B203D] border border-[#7E57C2] text-[11px] font-semibold text-[#DFC4FF] cursor-pointer"
                            >
                              각성 · {tr ? `${tr.name} (${tr.combatEffectLabel})` : tid}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5">
                        {uniqueSkills.map((sk) => (
                          <button
                            key={sk.id}
                            type="button"
                            onClick={() =>
                              inspectSkill(
                                sk.id,
                                1,
                                entry.kind === 'HERO' ? entry.id : undefined
                              )
                            }
                            className="text-left p-2 rounded-lg bg-[#110C08] hover:bg-[#221912] border border-[#4B392A] hover:border-[#D4A853] transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-[#FAF0DC] truncate">{sk.name}</span>
                              <span className="text-[10.5px] font-mono-num text-[#78C2FF] shrink-0">
                                SP {sk.spCost}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#B7A68F] line-clamp-1 mt-0.5">
                              {sk.description}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Historical Bonds, Combos & Rivals (if any) */}
                    {(bondsForHero.length > 0 || combosForHero.length > 0 || rivalMeta) && (
                      <div className="rounded-lg bg-[#16100B] border border-[#4E3B29] p-3 space-y-2">
                        <div className="text-xs font-bold text-[#F472B6]">
                          역사 인연 · 합동기 · 숙적 관계
                        </div>
                        <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                          {combosForHero.map((c) => {
                            const partnerId = c.heroPair[0] === entry.id ? c.heroPair[1] : c.heroPair[0];
                            const partnerTpl = HERO_TEMPLATES[partnerId];
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => inspectComboSkill(c.id)}
                                className="text-left p-2 rounded bg-[#120D09] hover:bg-[#231912] border border-[#6E495A] cursor-pointer"
                              >
                                <div className="text-xs font-bold text-[#FDE047]">
                                  합동기 · {c.name}
                                </div>
                                <div className="text-[11px] text-[#DFCAA2]">
                                  파트너: {partnerTpl?.name ?? partnerId} (인연 Lv.{c.requiredBondLevel})
                                </div>
                              </button>
                            );
                          })}
                          {bondsForHero.map((b) => {
                            const partnerTpl = HERO_TEMPLATES[b.partnerId];
                            return (
                              <button
                                key={b.pairKey}
                                type="button"
                                onClick={() => setSelectedEncyclopediaId(b.partnerId)}
                                className="text-left p-2 rounded bg-[#120D09] hover:bg-[#231912] border border-[#443324] cursor-pointer"
                              >
                                <div className="text-xs font-bold text-[#FAF0DC]">
                                  {b.title} ({partnerTpl?.name ?? b.partnerId})
                                </div>
                                <div className="text-[10.5px] text-[#86EFAC]">{b.bonusLabel}</div>
                              </button>
                            );
                          })}
                          {rivalMeta && (() => {
                            const rTpl = HERO_TEMPLATES[rivalMeta.rivalId];
                            return (
                              <button
                                type="button"
                                onClick={() => setSelectedEncyclopediaId(rivalMeta.rivalId)}
                                className="text-left p-2 rounded bg-[#1E1212] hover:bg-[#2A1818] border border-[#6E3530] cursor-pointer @sm:col-span-2"
                              >
                                <div className="text-xs font-bold text-[#FCA5A5]">
                                  숙적 · {rivalMeta.title} ({rTpl?.name ?? rivalMeta.rivalId})
                                </div>
                                <div className="text-[11px] text-[#D8B8B4]">{rivalMeta.offFieldFlavor}</div>
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Section: War Arts, Command Seals, Legion Resonance, Constellation & Inscriptions */}
      {sectionTab === 'RELICS' && (
        <div data-testid="codex-relics-section" className="space-y-4">
          <div className="rounded-xl bg-gradient-to-b from-[#231911] to-[#17110C] border-2 border-[#7E613B] p-4 space-y-2.5">
            <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D4A853]" />
              사대신기 천명 공명 · 성좌 잠재 각성 · 장비 명문 각인
            </h2>
            <p className="text-xs text-[#C5B49C]">
              장수에게 특수 병종 · 전장 군기 · 전술 서책 · 군령 도작 4종을 조합해 장착하면 사대신기 공명 세트 효과가 개방됩니다.
            </p>
            <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-lg border border-[#4D6357] bg-[#141D18] p-3 space-y-1">
                <div className="font-bold text-[#8FE0B5]">2세트 · 쌍신기 호응</div>
                <div className="font-mono-num text-[#D7E8DF]">공/책 +5% · 방/병력 +5% · 개전 SP +6</div>
              </div>
              <div className="rounded-lg border border-[#4D6384] bg-[#141A24] p-3 space-y-1">
                <div className="font-bold text-[#74BAFF]">3세트 · 삼위일체 진세</div>
                <div className="font-mono-num text-[#D7E0EC]">공/책 +10% · 방/병력 +10% · 치명 +4% · 경감 -4% · 개전 SP +12</div>
              </div>
              <div className="rounded-lg border border-[#D4A853]/75 bg-[#221A10] p-3 space-y-1">
                <div className="font-bold text-[#F5D689]">4세트 · 사대신기 천명 공명</div>
                <div className="font-mono-num text-[#FFF2D4]">공/책 +16% · 방/병력 +16% · 치명 +8% · 경감 -8% · 개전 SP +18</div>
              </div>
            </div>
          </div>

          {/* 명장 전용 보물 3종 · 치소 독점 제작 도감 */}
          <div className="rounded-xl bg-[#1C140E] border border-[#7E613B] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#F5D689]">
                명장 전용 보물 3종 (명검 · 깃발 · 보무) — 치소 독점 공방 제작
              </h3>
              <span className="text-[11px] font-mono-num text-[#C5B49C]">
                고난이도 재료: {Object.values(MASTER_TREASURE_MATERIALS).map((m) => m.name).join(' · ')}
              </span>
            </div>
            <p className="text-xs text-[#C2B097]">
              패업 정벌 5★ 이상 · 무한 비무탑 10층 이상 · 천하 거수(월드보스)에서 희귀 재료를 획득해 치소 군기공방에서 제작합니다. 치소 시설과 공방 투자에 비례해 품질이 강화되며 2종·3종 장착 시 명장 공명 효과가 발동합니다.
            </p>
            <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
              {MASTER_TREASURE_PREVIEWS.map((slotDef, idx) => {
                const previewImg =
                  idx === 0 ? SUPPLY_ART.jadeSeal : idx === 1 ? SUPPLY_ART.flagHeavyCav : SUPPLY_ART.scroll;
                return (
                  <div
                    key={slotDef.id}
                    onClick={() =>
                      inspectGeneric({
                        title: `${slotDef.name} (${slotDef.hanja})`,
                        subtitle: `명장 전용 보물 · ${slotDef.categoryLabel}`,
                        badge: '명장 전용 보물',
                        imageUrl: previewImg,
                        summary: slotDef.description,
                        details: [slotDef.plannedRole],
                      })
                    }
                    title={`${slotDef.name} 상세정보 보기`}
                    className="rounded-lg border border-[#5B4532] hover:border-[#D4A853] bg-[#140F0B] p-3 flex items-start gap-2.5 cursor-pointer transition-colors"
                  >
                    <ItemArt
                      src={previewImg}
                      name={slotDef.name}
                      rarity="LEGENDARY"
                      size="xs"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-bold text-[#F5E6C8]">
                        {slotDef.name} ({slotDef.hanja}) · <span className="text-[#D4A853]">{slotDef.categoryLabel}</span>
                      </div>
                      <div className="text-[11px] text-[#B8A890]">{slotDef.description}</div>
                      <div className="text-[10.5px] text-[#7CE4AF]">{slotDef.plannedRole}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 @xl:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#1D150F] border border-[#6E5333] p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[#8AE8B8]">전술 서책 9종 (서책 UI)</h3>
              <div className="space-y-2">
                {WAR_ARTS.map((art) => (
                  <div
                    key={art.id}
                    onClick={() => inspectWarArt(art.id)}
                    title={`${art.name} 상세정보 보기`}
                    className="rounded-lg border border-[#4B392A] hover:border-[#8AE8B8] bg-[#140F0B] p-2.5 flex items-start gap-2.5 cursor-pointer transition-colors"
                  >
                    <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#7E613B] bg-[#0F0B08] shrink-0">
                      <SmartImg src={art.imageUrl} alt={art.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold" style={{ color: art.rarityColor }}>
                          {art.name} ({art.hanja})
                        </span>
                        <span className="text-[10.5px] text-[#C2B097]">{art.rarityLabel} · {art.commanderHint}</span>
                      </div>
                      <div className="text-[11px] text-[#4CA97E]">{art.bonusSummary}</div>
                      <div className="text-[10.5px] text-[#B7A68F]">{art.heirloomFeatureDesc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#1D150F] border border-[#6E5333] p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[#F5D689]">군령 도작 9종 (도작 UI)</h3>
              <div className="space-y-2">
                {COMMAND_SEALS.map((seal) => (
                  <div
                    key={seal.id}
                    onClick={() => inspectCommandSeal(seal.id)}
                    title={`${seal.name} 상세정보 보기`}
                    className="rounded-lg border border-[#4B392A] hover:border-[#F5D689] bg-[#140F0B] p-2.5 flex items-start gap-2.5 cursor-pointer transition-colors"
                  >
                    <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#7E613B] bg-[#0F0B08] shrink-0">
                      <SmartImg src={seal.imageUrl} alt={seal.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold" style={{ color: seal.rarityColor }}>
                          {seal.name} ({seal.hanja})
                        </span>
                        <span className="text-[10.5px] text-[#C2B097]">{seal.rarityLabel} · {seal.commanderHint}</span>
                      </div>
                      <div className="text-[11px] text-[#E5BC66]">{seal.bonusSummary}</div>
                      <div className="text-[10.5px] text-[#B7A68F]">{seal.heirloomFeatureDesc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 @xl:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#1D150F] border border-[#6E5333] p-4 space-y-2">
              <h3 className="text-sm font-bold text-[#F5D689]">장수 성좌 잠재 각성 (1~5성)</h3>
              <div className="space-y-1.5 text-xs">
                {Object.values(CONSTELLATION_PATH_DEFS).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      inspectGeneric({
                        title: `성좌 각성 · ${c.name} (${c.hanja})`,
                        subtitle: c.roleLabel,
                        badge: '성좌 잠재 각성',
                        accentColor: c.accentColor,
                        summary: c.summary,
                        details: ['성좌 1~5성 단계에 따라 장수 핵심 역할 능력치와 전용 파생 보너스가 강화됩니다.'],
                      })
                    }
                    className="w-full text-left rounded border border-[#4B392A] hover:border-[#D4A853] bg-[#140F0B] p-2.5 flex items-start gap-2.5 cursor-pointer transition-colors"
                  >
                    <div
                      className="w-8 h-8 rounded-lg bg-[#1A130D] border flex items-center justify-center font-display text-xs font-black shrink-0"
                      style={{ borderColor: c.accentColor, color: c.accentColor }}
                    >
                      {c.hanja.slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold" style={{ color: c.accentColor }}>
                        {c.name} ({c.hanja}) · {c.roleLabel}
                      </div>
                      <div className="text-[11px] text-[#C2B097] mt-0.5">{c.summary}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#1D150F] border border-[#6E5333] p-4 space-y-2">
              <h3 className="text-sm font-bold text-[#8AE8B8]">장비 명문 각인 5종 (창고 제련)</h3>
              <div className="space-y-1.5 text-xs">
                {Object.values(ITEM_INSCRIPTION_DEFS).map((ins) => (
                  <button
                    key={ins.id}
                    type="button"
                    onClick={() =>
                      inspectGeneric({
                        title: `명문 각인 · ${ins.label} (${ins.hanja})`,
                        subtitle: '장비 창고 제련 각인',
                        badge: '장비 각인',
                        accentColor: ins.color,
                        summary: ins.summary,
                        details: ['창고 제련소에서 보유 장비에 명문 각인을 부여해 전투 추가 효과를 발동시킬 수 있습니다.'],
                      })
                    }
                    className="w-full text-left rounded border border-[#4B392A] hover:border-[#8AE8B8] bg-[#140F0B] p-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded bg-[#1A130D] border flex items-center justify-center font-display text-xs font-black shrink-0"
                        style={{ borderColor: ins.color, color: ins.color }}
                      >
                        {ins.hanja.slice(0, 1)}
                      </div>
                      <span className="font-bold text-[#FAF0DC]" style={{ color: ins.color }}>
                        {ins.label}
                      </span>
                      <span className="text-[11px] text-[#C2B097]">{ins.hanja}</span>
                    </div>
                    <span className="font-mono-num text-[11px] text-[#6AD19E] shrink-0">{ins.summary}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section: Battle Loot, Regional Specialties & Life Production Codex */}
      {sectionTab === 'LOOT_CODEX' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#1C140E] border-2 border-[#6E5333] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">
                  전리품 · 치소 전용 · 지역 특산 · 생활 제작 통합 도감 ({EXPANSION_ITEM_LIST.length}종)
                </h2>
                <p className="text-xs text-[#C5B49C] mt-0.5">
                  전투 전용 전리품, 12주 지역 특산품, 치소 시설 해금 배급품, 의·식·주·술·공예·군수 제작품의 정식 획득 경로와 효과를 확인할 수 있습니다.
                </p>
              </div>
              <input
                type="text"
                value={lootQuery}
                onChange={(e) => setLootQuery(e.target.value)}
                placeholder="품목명 · 획득처 검색..."
                className="px-3 py-1.5 rounded-lg bg-[#120D09] border border-[#5B4532] text-xs text-[#FAF0DC] w-48"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs">
              {(['ALL', 'BATTLE_DROP', 'CHISO_EXCLUSIVE', 'TRADE_PURCHASE', 'CRAFTED'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setLootPathFilter(p)}
                  className={`px-2.5 py-1 rounded border font-bold cursor-pointer ${
                    lootPathFilter === p
                      ? 'bg-[#D4A853] border-[#F6D889] text-[#17110A]'
                      : 'bg-[#140F0B] border-[#433322] text-[#CBBAA0]'
                  }`}
                >
                  {p === 'ALL' ? '전체 경로' : ACQUISITION_PATH_LABELS[p].label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 @2xl:grid-cols-3 gap-2.5">
              {EXPANSION_ITEM_LIST.filter((item) => {
                if (lootPathFilter !== 'ALL' && item.primaryPath !== lootPathFilter) return false;
                if (lootQuery.trim()) {
                  const q = lootQuery.trim().toLowerCase();
                  return (
                    item.name.toLowerCase().includes(q) ||
                    item.sourceLabel.toLowerCase().includes(q) ||
                    item.description.toLowerCase().includes(q)
                  );
                }
                return true;
              }).map((item) => {
                const pathMeta = ACQUISITION_PATH_LABELS[item.primaryPath];
                const gradeMeta = item.lootGrade ? LOOT_GRADE_LABELS[item.lootGrade] : null;
                const discovered = Boolean(
                  (itemEconomy?.bag?.[item.id] ?? 0) > 0 || itemEconomy?.latestOrigins?.[item.id]
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => inspectExpansionItem(item)}
                    title={`${item.name} 획득 경로 · 제작법 상세 보기`}
                    className={`text-left p-3 rounded-xl border flex flex-col justify-between gap-2 cursor-pointer hover:border-[#E5BC66] transition-colors ${
                      discovered
                        ? 'bg-[#1B150E] border-[#785C37]'
                        : 'bg-[#14100B] border-[#362A1D]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 w-full">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="w-11 h-11 rounded-lg object-cover border border-[#5B452A] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className="font-bold text-xs @sm:text-sm truncate"
                            style={{ color: RARITY_COLOR[item.rarity] ?? '#F5EFE6' }}
                          >
                            {item.name}
                          </span>
                          {discovered && (
                            <span className="px-1.5 py-0.5 rounded bg-[#183325] text-[#7BE3B5] text-[10px] font-bold shrink-0">
                              획득함
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1 text-[10px] mt-0.5">
                          <span style={{ color: pathMeta.color }}>{pathMeta.label}</span>
                          <span className="text-[#9E8B74]">· {CATALOG_CATEGORY_LABELS[item.category]}</span>
                          {gradeMeta && <span style={{ color: gradeMeta.color }}>· [{gradeMeta.label}]</span>}
                        </div>
                        <div className="text-[10.5px] text-[#D4A853] mt-1">{item.sourceLabel}</div>
                        <p className="text-[11px] text-[#C5B49C] mt-1">{item.useEffect?.summary ?? item.description}</p>
                      </div>
                    </div>
                    <div className="w-full flex items-center justify-between text-[10px] text-[#9E8B74] pt-1.5 border-t border-[#2E2317] font-mono-num">
                      <span>기준가 {item.basePrice.toLocaleString()}냥</span>
                      <span className="text-[#DFCAA2]">클릭해 획득 경로 상세 보기</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Section: Cooking, Life Crafting & Citadel Workshop Recipes */}
      {sectionTab === 'CRAFT_LIFE' && (
        <div data-testid="codex-craft-life-section" className="space-y-4">
          <div className="rounded-xl bg-[#1C140E] border-2 border-[#6E5333] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">
                  요리 · 의·식·주·술·공예·군수 생활생산 도감 ({CRAFTING_RECIPES.length}종)
                </h2>
                <p className="text-xs text-[#C5B49C] mt-0.5">
                  치소 [생활 생산·제작 공방]에서 제작하는 6대 분야 레시피와 재료·숙련도 보너스·전투/내정 효과를 확인할 수 있습니다. 품목을 클릭하면 획득 경로까지 상세 조회됩니다.
                </p>
              </div>
              <input
                type="text"
                value={craftQuery}
                onChange={(e) => setCraftQuery(e.target.value)}
                placeholder="요리 · 레시피 · 재료 검색..."
                className="px-3 py-1.5 rounded-lg bg-[#120D09] border border-[#5B4532] text-xs text-[#FAF0DC] w-52"
              />
            </div>

            <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-3 gap-2 text-xs">
              {(Object.keys(CRAFT_FIELD_META) as CraftFieldId[]).map((fid) => {
                const meta = CRAFT_FIELD_META[fid];
                const cnt = CRAFTING_RECIPES.filter((r) => r.field === fid).length;
                const active = craftFieldFilter === fid;
                return (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => setCraftFieldFilter(active ? 'ALL' : fid)}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2A1E13] border-[#E5BC66]'
                        : 'bg-[#140F0B] border-[#433322] hover:border-[#8F7043]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-bold text-[#F5D689]">
                      <span>{meta.label}</span>
                      <span className="font-mono-num text-[11px] text-[#7BE3B5]">{cnt}종</span>
                    </div>
                    <div className="text-[11px] text-[#DFD1BA] mt-0.5">{meta.subtitle}</div>
                    <div className="text-[10.5px] text-[#9E8B74] mt-0.5">{meta.statHint}</div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-2.5">
              {CRAFTING_RECIPES.filter((r) => {
                if (craftFieldFilter !== 'ALL' && r.field !== craftFieldFilter) return false;
                if (craftQuery.trim()) {
                  const q = craftQuery.trim().toLowerCase();
                  const out = getCatalogItem(r.outputItemId);
                  const matNames = Object.keys(r.materials)
                    .map((k) => (k.startsWith('res_') ? RESOURCE_KEY_LABELS[k] ?? k : getCatalogItem(k)?.name ?? k))
                    .join(' ');
                  return (
                    (out?.name ?? '').toLowerCase().includes(q) ||
                    r.description.toLowerCase().includes(q) ||
                    matNames.toLowerCase().includes(q)
                  );
                }
                return true;
              }).map((recipe) => {
                const outDef = getCatalogItem(recipe.outputItemId);
                if (!outDef) return null;
                const ownedOut = itemEconomy?.bag?.[recipe.outputItemId] ?? 0;
                return (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => inspectExpansionItem(outDef)}
                    title={`${outDef.name} 제작법 및 획득 경로 상세 보기`}
                    className="text-left p-3 rounded-xl bg-[#16100B] hover:bg-[#1E160F] border border-[#4D3B24] hover:border-[#D4A853] flex flex-col justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start gap-2.5 w-full">
                      <img
                        src={outDef.imageUrl}
                        alt={outDef.name}
                        loading="lazy"
                        decoding="async"
                        className="w-11 h-11 rounded-lg object-cover border border-[#5B452A] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className="font-bold text-xs @sm:text-sm truncate"
                            style={{ color: RARITY_COLOR[outDef.rarity] ?? '#F5EFE6' }}
                          >
                            {outDef.name}
                          </span>
                          <span className="text-[10.5px] font-mono-num text-[#D4A853] shrink-0">
                            {CRAFT_FIELD_META[recipe.field].label} · Lv.{recipe.requiredSkillLevel}+
                          </span>
                        </div>
                        <p className="text-[11px] text-[#C5B49C] mt-1">
                          {outDef.useEffect?.summary ?? recipe.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 text-[10px]">
                      {Object.entries(recipe.materials).map(([matKey, need]) => {
                        const label = matKey.startsWith('res_')
                          ? RESOURCE_KEY_LABELS[matKey] ?? matKey
                          : getCatalogItem(matKey)?.name ?? matKey;
                        return (
                          <span
                            key={matKey}
                            className="px-1.5 py-0.5 rounded bg-[#1D150E] border border-[#4B392A] text-[#DFCAA2] font-mono-num"
                          >
                            {label} ×{need}
                          </span>
                        );
                      })}
                    </div>

                    <div className="w-full flex items-center justify-between text-[10px] text-[#9E8B74] pt-1.5 border-t border-[#2E2317] font-mono-num">
                      <span>
                        비용 {recipe.goldCost}냥 · 숙련EXP +{recipe.craftExpReward}
                      </span>
                      <span className={ownedOut > 0 ? 'text-[#7BE3B5] font-bold' : 'text-[#DFCAA2]'}>
                        {ownedOut > 0 ? `보유 ${ownedOut}개` : '상세 보기'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 space-y-3">
            <div>
              <h3 className="text-sm @2xl:text-base font-bold text-[#F5D689]">
                치소 병기공방 전속 제작 · 군수품 도감 ({CITADEL_WORKSHOP_RECIPES.length}종)
              </h3>
              <p className="text-xs text-[#C5B49C] mt-0.5">
                치소 광산·농장·장인공방에서 수급한 특산 자재를 바탕으로 단조하는 보물·군수품 레시피입니다.
              </p>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
              {CITADEL_WORKSHOP_RECIPES.map((wr) => {
                const tpl = wr.outputItemTemplateId
                  ? ITEM_TEMPLATES[wr.outputItemTemplateId]
                  : undefined;
                const reqMats = Object.entries(wr.requiredWorkshopMaterials ?? {}).map(
                  ([mid, qty]) => {
                    const mat = CITADEL_WORKSHOP_MATERIALS.find((m) => m.id === mid);
                    return `${mat?.name ?? mid} ×${qty}`;
                  }
                );
                const costParts = [
                  `은화 ${wr.goldCost.toLocaleString()}`,
                  ...(wr.ironCost ? [`철 ${wr.ironCost}`] : []),
                  ...(wr.woodCost ? [`목재 ${wr.woodCost}`] : []),
                  ...(wr.stoneCost ? [`석재 ${wr.stoneCost}`] : []),
                  ...(wr.refinementStonesCost ? [`제련석 ${wr.refinementStonesCost}`] : []),
                ].join(' · ');
                const matSummary = reqMats.length > 0 ? reqMats.join(' · ') : costParts;
                return (
                  <button
                    key={wr.id}
                    type="button"
                    onClick={() => {
                      if (tpl) {
                        setDetailTemplate(tpl);
                      } else {
                        inspectGeneric({
                          title: wr.title,
                          subtitle: `치소 군기공방 · ${wr.kind === 'EQUIPMENT' ? '신화 장비' : '특수 자재'} (치소 Lv.${wr.requiredCitadelLevel}+)`,
                          badge: '치소 생산',
                          accentColor: '#F5D689',
                          summary: wr.subtitle,
                          details: [
                            ...(reqMats.length > 0 ? [`필요 공방 자재: ${reqMats.join(' · ')}`] : []),
                            `제작 비용: ${costParts}`,
                          ],
                        });
                      }
                    }}
                    className="text-left p-3 rounded-xl bg-[#140F0B] hover:bg-[#1D150E] border border-[#4B392A] hover:border-[#D4A853] flex items-start gap-2.5 cursor-pointer transition-colors"
                  >
                    <ItemArt
                      src={tpl?.imageUrl ?? SUPPLY_ART.scroll}
                      slot={tpl?.slot}
                      weaponType={tpl?.weaponType}
                      name={wr.title}
                      rarity={tpl?.rarity ?? 'EPIC'}
                      size="xs"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-xs font-bold text-[#FAF0DC] truncate">{wr.title}</div>
                      <div className="text-[10.5px] text-[#7BE3B5]">{wr.subtitle}</div>
                      <div className="text-[10px] text-[#D4A853] font-mono-num">{matSummary}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Section: Treasures & Troop Flags Directory */}
      {sectionTab === 'TREASURES' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#1C140E] border-2 border-[#6E5333] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D4A853]" />
                  명품 보물 · 군기 통합 도감 ({allItemsList.length}종)
                </h2>
                <p className="text-xs text-[#C5B49C] mt-0.5">
                  무기 12종·방어구 5종·서적 3종·투구 3종·장갑 3종·배 3종·전마 4종과 정예·전설 군기 8종의 능력치 및 고유 스킬을 확인할 수 있습니다.
                </p>
              </div>
              <div className="relative w-full @lg:w-64">
                <Search className="w-3.5 h-3.5 text-[#B7A68F] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={treasureQuery}
                  onChange={(e) => setTreasureQuery(e.target.value)}
                  placeholder="보물명, 효과, 스킬 검색..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#120D09] border border-[#5B4532] text-xs text-[#FAF0DC] placeholder:text-[#7D6C58] focus:outline-none focus:border-[#D4A853]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#140F0B] border border-[#4E3B29]">
              {(
                [
                  { id: 'ALL', label: `전체 (${allItemsList.length})` },
                  ...(['WEAPON', 'ARMOR', 'BOOK', 'HELMET', 'GAUNTLET', 'RING', 'FLAG', 'SHIP', 'HORSE', 'TROOP'] as ItemSlot[]).map(
                    (sl) => ({
                      id: sl,
                      label: `${SLOT_LABEL[sl]} (${allItemsList.filter((i) => i.slot === sl).length})`,
                    })
                  ),
                ] as { id: TreasureSlotFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTreasureSlotFilter(tab.id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    treasureSlotFilter === tab.id
                      ? 'bg-[#D4A853] text-[#111317] font-bold'
                      : 'text-[#C2B097] hover:text-[#FFF3D6]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 6 Equipment Sets Reference */}
          <div className="rounded-xl bg-[#18110C] border border-[#5B4429] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#F5D689]">
                장비 세트 공명 도감 ({EQUIPMENT_SET_DEFS.length}종)
              </div>
              <div className="text-[11px] text-[#B8A58C]">
                장수 1명에게 동일 세트 보물을 2/3/4개 이상 동시 장착하면 세트 공명 효과가 누적 발동됩니다.
              </div>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
              {EQUIPMENT_SET_DEFS.map((setDef) => {
                const ownedPieces = setDef.itemIds.filter((id) => (ownedTemplateCounts[id] ?? 0) > 0).length;
                return (
                  <div
                    key={setDef.id}
                    className="rounded-lg bg-[#120D09] border border-[#443321] p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold" style={{ color: setDef.accentColor }}>
                        [{setDef.hanja}] {setDef.name}
                      </span>
                      <span className="text-[10.5px] font-mono-num text-[#E5C890]">
                        보유 {ownedPieces}/{setDef.itemIds.length}종
                      </span>
                    </div>
                    <div className="text-[10.5px] text-[#AA9881]">{setDef.subtitle}</div>
                    <div className="space-y-0.5 text-[10px] text-[#DFD1B9]">
                      {setDef.tiers.map((tier) => {
                        const chips = [
                          tier.bonuses.atkPct ? `공+${tier.bonuses.atkPct}%` : null,
                          tier.bonuses.magPct ? `책+${tier.bonuses.magPct}%` : null,
                          tier.bonuses.defPct ? `방+${tier.bonuses.defPct}%` : null,
                          tier.bonuses.hpPct ? `병력+${tier.bonuses.hpPct}%` : null,
                          tier.bonuses.critBonus ? `치명+${tier.bonuses.critBonus}%` : null,
                          tier.bonuses.critDmgPct ? `치피+${tier.bonuses.critDmgPct}%` : null,
                          tier.bonuses.spdBonus ? `속도+${tier.bonuses.spdBonus}` : null,
                          tier.bonuses.evadeBonus ? `회피+${tier.bonuses.evadeBonus}%` : null,
                          tier.bonuses.magDef ? `마방+${tier.bonuses.magDef}` : null,
                          tier.bonuses.dmgReductionPct ? `피감+${tier.bonuses.dmgReductionPct}%` : null,
                          tier.bonuses.defPiercePct ? `방관+${tier.bonuses.defPiercePct}%` : null,
                          tier.bonuses.counterDmgPct ? `반격+${tier.bonuses.counterDmgPct}%` : null,
                          tier.bonuses.startSp ? `개전SP+${tier.bonuses.startSp}` : null,
                        ].filter(Boolean);
                        return (
                          <div key={tier.piecesRequired} className="flex items-start gap-1.5">
                            <span className="font-bold text-[#F5D689] shrink-0">
                              {tier.piecesRequired}점:
                            </span>
                            <span className="font-mono-num">{chips.join(' · ')}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-3">
            {filteredItems.map((tpl) => {
              const owned = ownedTemplateCounts[tpl.id] ?? 0;
              const stats = getItemStatsWithUpgrade(tpl.id);
              const rColor = RARITY_COLOR[tpl.rarity] ?? '#D4A853';
              return (
                <div
                  key={tpl.id}
                  className="cv-auto-lg rounded-xl bg-[#16100C] border-2 flex flex-col justify-between overflow-hidden shadow-md"
                  style={{ borderColor: owned > 0 ? '#E5BC66' : `${rColor}77` }}
                >
                  <div
                    className="px-3 py-1.5 border-b border-black/45 flex items-center justify-between gap-2 text-[11px]"
                    style={{ background: `linear-gradient(135deg, ${rColor}29 0%, #1B130D 100%)` }}
                  >
                    <span className="font-extrabold" style={{ color: rColor }}>
                      {RARITY_LABEL[tpl.rarity]} · {SLOT_LABEL[tpl.slot]}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {tpl.rouletteOnly && (
                        <span className="px-1.5 py-0.5 rounded bg-[#3A2714] border border-[#E6B85C]/50 text-[9.5px] font-bold text-[#F7D78C]">
                          룰렛 한정
                        </span>
                      )}
                      {owned > 0 && (
                        <span className="text-[10.5px] font-bold text-[#65D16E]">보유 {owned}</span>
                      )}
                    </div>
                  </div>
                  <div className="p-3.5 flex flex-col justify-between gap-2.5 flex-1">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => setDetailTemplate(tpl)}
                        className="shrink-0 cursor-pointer hover:scale-[1.04] transition-transform"
                        title={`${tpl.name} 상세 보기`}
                      >
                        <ItemArt
                          src={tpl.imageUrl}
                          slot={tpl.slot}
                          weaponType={tpl.weaponType}
                          isFlag={tpl.slot === 'FLAG' || tpl.slot === 'TROOP'}
                          name={tpl.name}
                          rarity={tpl.rarity}
                          size="sm"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => setDetailTemplate(tpl)}
                          className="text-sm font-bold truncate hover:underline cursor-pointer text-left block w-full"
                          style={{ color: rColor }}
                        >
                          {tpl.name}
                        </button>
                        <div className="text-[11px] font-mono-num text-[#F2E6D2] mt-1 flex flex-wrap gap-2">
                          {Object.entries(stats).map(([k, v]) => (
                            <span key={k}>
                              {k.toUpperCase()} +{v}
                            </span>
                          ))}
                        </div>
                        {tpl.treasureSkills && tpl.treasureSkills.length > 0 ? (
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
                        ) : (
                          tpl.specialEffect && (
                            <div className="text-[11px] text-[#4CA97E] mt-1">{tpl.specialEffect}</div>
                          )
                        )}
                        <p className="text-[11px] text-[#B7A68F] mt-1 line-clamp-2">{tpl.description}</p>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[#2E251B] flex items-center justify-between gap-2 text-[11px]">
                      <span className={owned > 0 ? 'text-[#65D16E] font-bold' : 'text-[#A2937E]'}>
                        {owned > 0
                          ? `보유 중 (${owned}점)`
                          : tpl.rouletteOnly
                          ? '획득: 상점 랜덤 룰렛'
                          : tpl.craftOnly
                          ? '획득: 치소 공방 제작'
                          : tpl.slot === 'TROOP'
                          ? '획득: 출정 전리품'
                          : `상점가 ${tpl.price.toLocaleString()} 금`}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetailTemplate(tpl)}
                        className="px-2.5 py-1 rounded text-[11px] font-bold bg-[#261D14] hover:bg-[#33271B] border border-[#6E5333] text-[#F5E6C8] cursor-pointer"
                      >
                        상세 보기
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 1: Collections Audit & Lu Bu AoE Unlock */}
      {sectionTab === 'COLLECTION' && (
        <div className={compact ? 'space-y-3.5' : 'space-y-5'}>
          <div className={`relative overflow-hidden rounded-xl bg-[#1D150E] border-2 border-[#D4A853]/65 ${compact ? 'p-3' : 'p-3.5 @2xl:p-5'} flex flex-wrap items-center justify-between gap-3 @2xl:gap-4 shadow-lg`}>
            <SmartImg
              src={BACKDROP_IMPERIAL_SCROLL}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1B130C]/92 via-[#241A12]/80 to-[#1B130C]/92" />
            <div className="relative z-10 flex items-center gap-3 flex-1 min-w-[200px]">
              <div className="w-11 h-11 rounded-lg bg-[#140F0A]/90 border-2 border-[#D4A853]/80 flex items-center justify-center font-display text-sm font-black text-[#F5D689] shrink-0 shadow">
                無雙
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> 여포 무쌍 전집 특별 효과 (모든 여포 컬렉션 달성 보상)
                </div>
                <div className="text-sm @2xl:text-base font-bold text-[#FAF0DC]">
                  여포 공격 시 주변 광역딜(여파 35% 피해) 영구 해금
                </div>
                <p className="text-xs text-[#C5B49C]">
                  「봉의정 연환계 전집(여포·초선·동탁·왕윤)」과 「인중여포 무쌍군기(여포·무쌍 비장군기)」를 모두 달성하면 전장에서 여포가 공격·스킬 발동 시 주변 적군에게 광역 피해를 줍니다.
                </p>
              </div>
            </div>
            <div
              className={`relative z-10 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 border ${
                colEval.hasLubuMasterAoe
                  ? 'bg-[#1D2D24] border-[#4CA97E] text-[#4CA97E]'
                  : 'bg-[#140F0B]/90 border-[#5B4532] text-[#C2B097]'
              }`}
            >
              {colEval.hasLubuMasterAoe ? '광역딜 해금 완료!' : '여포 필수 컬렉션 진행 중'}
            </div>
          </div>

          <div className="grid grid-cols-1 @md:grid-cols-2 gap-3 @2xl:gap-4">
            {colEval.entries.map(({ def, completed, currentStep, targetStep, missingLabels }) => {
              const pct = targetStep > 0 ? Math.min(100, Math.round((currentStep / targetStep) * 100)) : 0;
              return (
                <div
                  key={def.id}
                  className={`cv-auto-md ${compact ? 'p-3' : 'p-5'} rounded-xl border space-y-2.5 ${
                    completed
                      ? 'bg-gradient-to-b from-[#1B2B22] to-[#131D17] border-[#4CA97E]/75'
                      : def.category === 'LUBU_MASTER'
                      ? 'bg-gradient-to-b from-[#261D12] to-[#17110C] border-[#D4A853]/65'
                      : 'bg-[#18120D] border-[#4B392A]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[#FAF0DC] flex items-center gap-2">
                        {def.title}
                        {completed && <Check className="w-4 h-4 text-[#4CA97E]" />}
                      </div>
                      <p className="text-xs text-[#C2B097] mt-1 leading-relaxed">{def.description}</p>
                    </div>
                    <span className="text-xs font-mono-num font-bold text-[#D4A853] shrink-0">
                      {currentStep} / {targetStep}
                    </span>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-[#0F0B08] overflow-hidden">
                    <div
                      className={`h-full transition-all ${completed ? 'bg-[#4CA97E]' : 'bg-[#D4A853]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="text-xs text-[#65D16E] font-medium">{def.rewardLabel}</div>

                  {!completed && missingLabels.length > 0 && (
                    <div className="text-[11px] text-[#B7A68F] pt-1 border-t border-[#34271B]">
                      미달성 조건: <span className="text-[#F5E6C8]">{missingLabels.join(' · ')}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 2: Comprehensive Skill Directory */}
      {sectionTab === 'SKILLS' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#1C140E] border-2 border-[#6E5333] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4] flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#F5B041]" />
                  전체 스킬 도감 ({allSkillsList.length + COMBO_SKILLS.length}종 · 공통 효과 {sharedEffectGroups.size}군)
                </h2>
                <p className="text-xs text-[#C5B49C] mt-0.5">
                  피해 유형(물리·책략·치유·지원), 21종 효과군, 상태이상·지속시간, 획득 경로, 성장 배율 및 유사 효과 템플릿을 한눈에 비교·검색할 수 있습니다.
                </p>
              </div>
              <div className="relative w-full @lg:w-64">
                <Search className="w-3.5 h-3.5 text-[#B7A68F] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="스킬명, 효과군, 상태이상, 획득처..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#120D09] border border-[#5B4532] text-xs text-[#FAF0DC] placeholder:text-[#7D6C58] focus:outline-none focus:border-[#D4A853]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#140F0B] border border-[#4E3B29]">
                {(
                  [
                    { id: 'ALL', label: `전체 (${allSkillsList.length + COMBO_SKILLS.length})` },
                    { id: 'NEW', label: `신규 (${newSkillCount})` },
                    {
                      id: 'TRAINING',
                      label: `연무장 비전 (${allSkillsList.filter((s) => s.skillCategory === 'TRAINING' || s.id.startsWith('tg_')).length})`,
                    },
                    {
                      id: 'TACTICAL',
                      label: `일반 전술 (${allSkillsList.filter((s) => s.id.startsWith('tac_')).length})`,
                    },
                    {
                      id: 'SIGNATURE',
                      label: `장수 고유기 (${allSkillsList.filter((s) => s.id.startsWith('sig_')).length})`,
                    },
                    {
                      id: 'AWAKENED',
                      label: `명장 각성기 (${allSkillsList.filter((s) => s.id.startsWith('awk_') || s.isAwakenedUltimate).length})`,
                    },
                    {
                      id: 'TREASURE',
                      label: `보물 스킬 (${allSkillsList.filter((s) => isTreasureSkillId(s.id)).length})`,
                    },
                    { id: 'COMBO', label: `인연 합동기 (${COMBO_SKILLS.length})` },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSkillCategory(cat.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      skillCategory === cat.id
                        ? 'bg-[#D4A853] text-[#111317] font-bold'
                        : 'text-[#C2B097] hover:text-[#FFF3D6]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#140F0B] border border-[#4E3B29]">
                <button
                  type="button"
                  onClick={() => setSkillElementFilter('ALL')}
                  className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                    skillElementFilter === 'ALL' ? 'bg-[#332619] text-[#F5E6C8]' : 'text-[#A2937E]'
                  }`}
                >
                  전속성
                </button>
                {elementOrder.map((el) => (
                  <button
                    key={el}
                    type="button"
                    onClick={() => setSkillElementFilter(el)}
                    className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                      skillElementFilter === el ? 'bg-[#332619]' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ color: (ELEMENT_INFO[el] ?? ELEMENT_INFO.FIRE).color }}
                  >
                    {(ELEMENT_INFO[el] ?? ELEMENT_INFO.FIRE).name}
                  </button>
                ))}
              </div>
            </div>

            {/* 21-category Effect Family Filter */}
            <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-lg bg-[#140F0B] border border-[#443325]">
              <button
                type="button"
                data-testid="codex-family-ALL"
                onClick={() => setSkillFamilyFilter('ALL')}
                className={`px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer ${
                  skillFamilyFilter === 'ALL'
                    ? 'bg-[#4CA97E] text-[#0E1411] font-bold'
                    : 'text-[#C2B097] hover:text-[#FFF3D6]'
                }`}
              >
                전 효과군 ({allSkillsList.length})
              </button>
              {SKILL_EFFECT_FAMILY_ORDER.map((fam) => {
                const cnt = skillFamilyCounts[fam] ?? 0;
                if (cnt === 0) return null;
                return (
                  <button
                    key={fam}
                    type="button"
                    data-testid={`codex-family-${fam}`}
                    onClick={() => setSkillFamilyFilter(fam)}
                    className={`px-2 py-0.5 rounded text-[10.5px] font-semibold whitespace-nowrap cursor-pointer ${
                      skillFamilyFilter === fam
                        ? 'bg-[#4CA97E] text-[#0E1411] font-bold'
                        : 'text-[#C2B097] hover:text-[#FFF3D6]'
                    }`}
                  >
                    {SKILL_EFFECT_FAMILY_LABELS[fam]} ({cnt})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredSkills.length > 0 && (
            <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-3">
              {filteredSkills.map((sk) => {
                const elem = ELEMENT_INFO[sk.element] ?? ELEMENT_INFO.FIRE;
                const levelMode = getSkillLevelSystem(sk);
                const details = getSkillEffectDetails(sk);
                const sharedCount = sharedGroupCountByTemplate.get(details.sharedTemplateId) ?? 1;
                const gradeText =
                  levelMode === 'STAGE'
                    ? `1~${sk.maxStage ?? 5}단계`
                    : levelMode === 'NONE'
                    ? sk.gradeLabel ?? '고정(레벨 없음)'
                    : sk.gradeLabel ?? `${sk.baseGrade}등급`;
                const gradeColor =
                  levelMode === 'STAGE'
                    ? '#F5D07B'
                    : levelMode === 'NONE'
                    ? sk.gradeLabel
                      ? '#BA85E8'
                      : '#8FD1A9'
                    : sk.gradeLabel
                    ? '#BA85E8'
                    : getSkillGradeColor(sk.baseGrade);
                const ownerHeroes = SKILL_OWNER_HERO_NAMES_MAP.get(sk.id) ?? [];
                const learnScope =
                  sk.learnableFamilies === 'ALL'
                    ? '전 병종'
                    : sk.learnableFamilies.map((f) => FAMILY_KO[f] ?? f).join('·');

                return (
                  <div
                    key={sk.id}
                    onClick={() => inspectSkill(sk.id, 1)}
                    title={`${getSkillDisplayName(sk, 1)} 상세정보 보기`}
                    className={`cv-auto-md rounded-xl border flex flex-col justify-between overflow-hidden cursor-pointer hover:brightness-110 transition-all ${
                      sk.isNewSkill
                        ? 'bg-[#1D150D] border-[#D4A853]/80'
                        : sk.isAwakenedUltimate
                        ? 'bg-[#1B1422] border-[#B277E0]/65'
                        : 'bg-[#16100C] border-[#4B392A]'
                    }`}
                  >
                    <div
                      className="px-3.5 py-1.5 border-b border-black/45 flex items-center justify-between gap-2 text-[11px]"
                      style={{ background: `linear-gradient(135deg, ${elem.color}24 0%, #1B130D 100%)` }}
                    >
                      <span className="font-bold flex items-center gap-1.5" style={{ color: elem.color }}>
                        <span>{elem.hanja}</span>
                        <span>· {details.damageTypeLabel || SKILL_TYPE_LABEL[sk.type]}</span>
                      </span>
                      <span className="font-mono-num font-bold" style={{ color: gradeColor }}>
                        {gradeText}
                      </span>
                    </div>
                    <div className="p-3.5 flex flex-col justify-between gap-2.5 flex-1">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="text-sm font-bold text-[#FAF0DC]">
                            {getSkillDisplayName(sk, 1)}
                          </span>
                          {sk.isNewSkill && (
                            <span className="px-1.5 py-0.5 rounded bg-[#D4A853] text-[#14100A] text-[10.5px] font-black">
                              NEW
                            </span>
                          )}
                          {sk.isPassive && (
                            <span className="px-1.5 py-0.5 rounded bg-[#1E3B56] text-[#8AC4FA] text-[10.5px] font-bold">
                              패시브
                            </span>
                          )}
                          {sk.isAwakenedUltimate && (
                            <span className="px-1.5 py-0.5 rounded bg-[#4A2569] text-[#E6BFFF] text-[10.5px] font-bold">
                              각성
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono-num">
                          <span className="px-1.5 py-0.5 rounded bg-[#1B2C24] text-[#8CE6B4]">
                            {details.familyLabel}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-black/35 text-[#7CC3F7]">
                            {sk.consumesAllSp ? `SP 전체 소모(최소${sk.spCost})` : `SP ${sk.spCost}`}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-black/35 text-[#DFD1BC]">
                            쿨 {sk.cooldown}턴 · 사거리 {sk.range}
                            {sk.aoeRadius > 0 ? ` · 범위 ${sk.aoeRadius}` : ' · 단일'}
                          </span>
                        </div>

                        <p className="text-xs text-[#DFD1BC] leading-relaxed">{sk.description}</p>

                        {(details.statuses.length > 0 || details.extraNotes.length > 0) && (
                          <div className="flex flex-wrap items-center gap-1">
                            {details.statuses.map((st) => (
                              <span
                                key={st.key}
                                className="px-1.5 py-0.5 rounded bg-[#231B15] border border-[#6E5333]/70 text-[10px] font-semibold text-[#F6D68B]"
                              >
                                {st.target === 'SELF' ? '자신 ' : st.target === 'ALLY' ? '아군 ' : ''}
                                {st.label}
                                {st.turns ? ` ${st.turns}턴` : ''}
                                {st.chancePct ? ` (${st.chancePct}%)` : ''}
                              </span>
                            ))}
                            {details.extraNotes.map((note, idx) => (
                              <span
                                key={idx}
                                className="px-1.5 py-0.5 rounded bg-[#16232D] border border-[#3E6385]/60 text-[10px] text-[#9ED2FF]"
                              >
                                {note}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="text-[11px] text-[#6AD19E] leading-snug">{sk.scalingDetail}</div>
                      </div>

                      <div className="pt-2 border-t border-[#2E251B] flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#B7A68F]">
                        <span>
                          획득: <strong className="text-[#F5E6C8]">{details.acquisitionLabel}</strong> · 대상: {learnScope}
                        </span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          {sharedCount > 1 && (
                            <span
                              className="px-1.5 py-0.5 rounded bg-[#241B13] border border-[#4E3B29] text-[#DFCAA2] text-[10px] shrink-0"
                              title={`공통 효과군: ${details.sharedTemplateId}`}
                            >
                              유사 {sharedCount}종
                            </span>
                          )}
                          {ownerHeroes.length > 0 && (
                            <span className="text-[#D4A853] truncate max-w-[140px]" title={ownerHeroes.join(', ')}>
                              보유: {ownerHeroes.join('·')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {filteredCombos.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <h3 className="text-sm font-bold text-[#F5D68E]">인연 합동 궁극기 ({filteredCombos.length}종)</h3>
              <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-3">
                {filteredCombos.map((c) => {
                  const elem = ELEMENT_INFO[c.element] ?? ELEMENT_INFO.FIRE;
                  return (
                    <div
                      key={c.id}
                      onClick={() => inspectComboSkill(c.id)}
                      title={`${c.name} 합동기 상세정보 보기`}
                      className="p-3.5 rounded-xl bg-gradient-to-b from-[#2A2013] to-[#17110C] border border-[#D4A853]/65 hover:border-[#F5D68E] space-y-1.5 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#F5D68E]">{c.name}</span>
                        <span className="text-[11px] font-bold text-[#4CA97E]">
                          {HERO_TEMPLATES[c.heroPair[0]]?.name} + {HERO_TEMPLATES[c.heroPair[1]]?.name}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[10.5px] font-mono-num">
                        <span className="px-1.5 py-0.5 rounded bg-black/35" style={{ color: elem.color }}>
                          {elem.name}({elem.hanja})
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-black/35 text-[#7CC3F7]">
                          SP {c.spCost} · 인연 Lv.{c.requiredBondLevel}+
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-black/35 text-[#DFD1BC]">
                          배율 ×{c.powerRatio} · 범위 {c.aoeRadius}
                        </span>
                      </div>
                      <p className="text-xs text-[#DFD1BC] leading-relaxed">{c.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {filteredSkills.length === 0 && filteredCombos.length === 0 && (
            <div className="py-12 text-center text-xs text-[#A2937E] rounded-xl bg-[#16100C] border border-[#443325]">
              조건에 일치하는 스킬이 없습니다.
            </div>
          )}
        </div>
      )}

      {/* Section 2B: Comprehensive Tactical Guide (Weakness, Counterplay, Terrain, Traits & Book EXP) */}
      {sectionTab === 'WEAKNESS' && (
        <div className="space-y-6">
          {/* 1. Weakness Management & Counterplay Matrix */}
          <div className="rounded-xl bg-[#1C140E] border-2 border-[#E05A47]/55 p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#E87664]" />
                약점 관리와 전장 대응법
              </h2>
              <p className="text-xs text-[#C5B49C] mt-1">
                10대 정규 병종 상성, 기상 역전, 진법 열세, 장수 개별 능력치 편차(예: 여포의 낮은 지력·친화 한계)를 보완하는 실전 지침입니다.
              </p>
            </div>

            <div className="grid grid-cols-1 @lg:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-lg bg-[#140F0B] border border-[#4E3B29] space-y-1.5">
                <div className="font-bold text-[#F5B041]">1. 방패병·중기병의 책략 약점 & 화공 대응</div>
                <p className="text-[#DFD1BC] leading-relaxed">
                  「방패병」과 「도보병」은 물리·원거리 방어가 뛰어나지만 책략(책사·공성병) 공격에 취약합니다. 적에 주유·육손·제갈량 등 화계 책사가 있을 때는{' '}
                  <strong className="text-[#7CC4FA]">우천(비) 기상</strong> 출정이나 수계 아군 엄호,{' '}
                  <strong className="text-[#65D16E]">방원진</strong> 후열 배치로 화공 피해를 상쇄하세요.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#140F0B] border border-[#4E3B29] space-y-1.5">
                <div className="font-bold text-[#F5B041]">2. 노병·공성병 화력 지원 & 전열 엄호</div>
                <p className="text-[#DFD1BC] leading-relaxed">
                  「노병(사거리 3 관통)」과 「공성병(원거리 포격·성벽 붕괴)」은 원거리에서 막강한 화력을 발휘하지만 기병의 기습 접근에 약합니다.{' '}
                  전열에 <strong className="text-[#65D16E]">창병·극병</strong> 엄호망을 세워 기병 돌파를 막고,{' '}
                  원거리 「제사」와 책략 연계를 집중시켜 전선을 돌파하세요.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#140F0B] border border-[#4E3B29] space-y-1.5">
                <div className="font-bold text-[#F5B041]">3. 무력 특화 맹장(여포 등)의 지력·책략 약점 보완</div>
                <p className="text-[#DFD1BC] leading-relaxed">
                  여포처럼 <strong className="text-[#E87664]">초기 지력(4)·지력 성장(0)·친화 한계(45)</strong>가 낮은 맹장은 적 책략과 기절에 취약합니다.{' '}
                  <strong className="text-[#7CC4FA]">병서 EXP 수련(장수 육성·창고)</strong>으로 지력/통솔 상한을 채우고,{' '}
                  <strong className="text-[#65D16E]">초선·여준·여린</strong> 가족 시너지 및 책사(제갈량/진정/철벽)로 보완하세요.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#140F0B] border border-[#4E3B29] space-y-1.5">
                <div className="font-bold text-[#F5B041]">4. 팔진 8대 진법 & 오행 상극 열세 역전</div>
                <p className="text-[#DFD1BC] leading-relaxed">
                  적 장수의 진법(우위 +24% vs 불리 -20%)과 오행(우위 +30% vs 불리 -20%)을 전투 전 출정 브리핑에서 확인하고, 장수별 개별 진형을 변경해 역상성을 맞히세요.
                </p>
              </div>
            </div>
          </div>

          {/* 2. Terrain & Weather Features */}
          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 @2xl:p-6 space-y-4">
            <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#4CA97E]" />
              지형 · 기상 특징 및 병종 활용법
            </h2>
            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-3 text-xs">
              {Object.entries(TERRAIN_INFO).map(([k, t]) => (
                <div key={k} className="p-3.5 rounded-lg bg-[#140F0B] border border-[#4B392A] space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-[#4CA97E]">{t.name}</span>
                    <span className="font-mono-num text-[#D4A853]">
                      이동 {t.moveCost} · 회피+{t.evadeBonus}% · 방+{t.defBonus}%
                    </span>
                  </div>
                  <p className="text-[#DFD1BC] leading-relaxed">{t.desc}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-5 gap-3 text-xs pt-2 border-t border-[#3E3022]">
              {Object.entries(WEATHER_INFO).map(([k, w]) => (
                <div key={k} className="p-3.5 rounded-lg bg-[#140F0B] border border-[#4B392A] space-y-1">
                  <div className="font-bold text-[#D4A853]">{w.name}</div>
                  <p className="text-[#DFD1BC] leading-relaxed">{w.effectDesc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Book EXP Training & Attribute Caps + Traits Summary */}
          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 @2xl:p-6 space-y-4">
            <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">
              병서 EXP 전용 속성 육성({BOOK_EXP_PER_GAIN.toLocaleString()} EXP) · 속성 상한 · 명장(4인) · 특징 정리
            </h2>
            <div className="grid grid-cols-2 @xl:grid-cols-4 gap-2.5 text-xs">
              {(['LOW', 'MID', 'HIGH', 'LEGEND'] as MilitaryBookGrade[]).map((g) => {
                const b = MILITARY_BOOK_DROPS[g];
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() =>
                      inspectGeneric({
                        title: `병서 · ${b.name}`,
                        subtitle: `경험치 병서 · +${b.expGain.toLocaleString()} EXP`,
                        badge: '육성 병서',
                        imageUrl: SUPPLY_ART.book,
                        summary: b.description,
                        details: ['전투 승리로 획득하며, 창고 또는 장수 육성 [병서] 탭에서 사용해 통솔·무력·지력·민첩을 성장시킵니다.'],
                      })
                    }
                    className="text-left p-3 rounded-lg bg-[#140F0B] hover:bg-[#1E160F] border border-[#4B392A] hover:border-[#D4A853] flex items-start gap-2.5 cursor-pointer transition-colors"
                  >
                    <ItemArt src={SUPPLY_ART.book} name={b.name} rarity={b.rarity} size="xs" />
                    <div className="min-w-0 space-y-1">
                      <div className="font-bold" style={{ color: b.color }}>
                        {b.name}
                      </div>
                      <div className="font-mono-num text-[#65D16E]">+{b.expGain.toLocaleString()} EXP</div>
                      <div className="text-[11px] text-[#C2B097]">{b.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#DFD1BC] leading-relaxed">
              • <strong className="text-[#D4A853]">병서 경험치 전용 속성 성장</strong>: 전장에서는 경험치가 오르지 않으며, 전투 승리로 획득한{' '}
              <strong>병서</strong>를 사용해 <strong>10,000 EXP</strong>를 채울 때마다 상한에 도달하지 않은 속성(통솔·무력·지력·민첩) 중 1종이 랜덤으로 <strong>+1~2 상승</strong>합니다.
              <br />• <strong className="text-[#4CA97E]">직업·등급별 속성 최고치 & 명장 전용 대상</strong>: 명장 시스템은 설정된 <strong>공손찬·장량·곽가·소연화</strong> 4인 전용이며, 승급할수록 속성 상한이 +8씩 열립니다.
              <br />• <strong className="text-[#7CC4FA]">10대 정규 병종 군기 & 등급 스킬 시스템</strong>: 모든 장수는 6개의 기본 스킬을 보유하며, 상점 랜덤 룰렛에서 전술 비서와 등급 슬롯 확장권을 획득해 총 6칸까지 등급 스킬을 학습·장착할 수 있습니다.
            </p>
            <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-2.5 text-xs pt-2 border-t border-[#3E3022]">
              {Object.values(TRAITS).map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() =>
                    inspectGeneric({
                      title: tr.name,
                      subtitle: tr.combatEffectLabel,
                      badge: '장수 특성',
                      accentColor: '#4CA97E',
                      summary: tr.description,
                      details: [`전투 효과: ${tr.combatEffectLabel}`],
                    })
                  }
                  className="text-left p-3 rounded-lg bg-[#140F0B] hover:bg-[#1E160F] border border-[#4B392A] hover:border-[#4CA97E] cursor-pointer transition-colors"
                >
                  <div className="font-bold text-[#FAF0DC]">{tr.name}</div>
                  <div className="text-[11px] text-[#4CA97E] mt-0.5">{tr.combatEffectLabel}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Section 2: Formations + Crit Cap Rules + Five Elements */}
      {sectionTab === 'TACTICS' && (
        <div className="space-y-6">
          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">치명타 확률 기본 상한(40%) 및 특수 돌파 규칙</h2>
              <p className="text-xs text-[#C5B49C] mt-1 leading-relaxed">
                치명타 확률은 <strong className="text-[#FAF0DC]">민첩 · 아이템 · 병종 · 언월진</strong>으로 높일 수 있으며 기본적으로{' '}
                <strong className="text-[#D4A853]">최대 40%</strong>까지만 적용됩니다. 단, 아래의 특수 조건을 달성하면 고유 명칭 효과와 함께 상한을 돌파합니다.
              </p>
            </div>
            <div className="grid grid-cols-2 @3xl:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#140F0B] border border-[#4B392A] space-y-1">
                <div className="font-bold text-[#C2B097]">기본 치명타 상한 (40%)</div>
                <div className="text-[#DFD1BC]">일반 조건에서의 치명타 발동 확률 최대치 40% 제한.</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#141A24] border border-[#4F94D4]/55 space-y-1">
                <div className="font-bold text-[#4F94D4]">파죽지세 · 월영쇄 (상한 55%)</div>
                <div className="text-[#DFD1BC]">언월진 진형에서 S등급 또는 2차 정예 병종(극병·중기병·노병·도보병·공성병) 운용 시 상한 55% 확장.</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#231413] border border-[#E05A47]/55 space-y-1">
                <div className="font-bold text-[#E05A47]">사생결단 · 배수진 (상한 60%)</div>
                <div className="text-[#DFD1BC]">「불굴의 투지」 보유 장수가 체력 50% 이하일 때 치명 +25% & 상한 60%.</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#241A10] border border-[#D4A853] space-y-1">
                <div className="font-bold text-[#D4A853]">천하무쌍 · 월아천충 (80% 고정)</div>
                <div className="text-[#F5E6C8]">
                  여포가 <strong>2차 정예 병종(도보병 등)</strong>으로 <strong>언월진</strong> 사용 시 치명타 확률 <strong>80% 고정</strong>!
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">장수 육성 · 진형 등급제(C→SS) · 스킬 6슬롯 · 숙적 시너지</h2>
              <p className="text-xs text-[#C5B49C] mt-1 leading-relaxed">
                모든 일반 아군 영웅은 <strong className="text-[#FAF0DC]">무조건 D등급</strong>부터 출발해{' '}
                <strong className="text-[#D4A853]">D → C → B → A → S</strong>까지 승급하며,
                장수 육성의 <strong className="text-[#FAF0DC]">[스킬] 창에서 최대 6개</strong>의 뽑기 스킬을 장착하고{' '}
                <strong className="text-[#66A6E3]">[진형] 창에서 등급제(C→SS)</strong>로 진형을 강화합니다.
              </p>
            </div>
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">팔진 8대 진법 및 상호 상성 체계 (우위 +24%·치명 +8%·방어관통 10% / 불리 -20%·치명 -5%)</h2>
              <p className="text-xs text-[#C5B49C] mt-0.5">
                각 장수별로 8대 진법을 자유롭게 선택할 수 있으며, 모든 진법은 각각 3종 진법에 우위, 3종 진법에 열세를 갖는 대칭 상성망을 이룹니다.
              </p>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-3.5">
              {Object.values(FORMATIONS).map((f) => (
                <div
                  key={f.id}
                  onClick={() => inspectFormation(f.id)}
                  title={`${f.name} 상세정보 보기`}
                  className="p-4 rounded-lg bg-[#140F0B] border border-[#4E3B29] hover:border-[#D4A853] space-y-2 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg bg-[#0F161D] border border-[#4A759E]/70 flex items-center justify-center shrink-0">
                      <FormationShapeIcon formationId={f.id} active className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#FAF0DC] truncate">{f.name}</div>
                      <div className="text-[11px] font-semibold text-[#D4A853]">{f.roleTag}</div>
                    </div>
                  </div>
                  <div className="text-xs text-[#C8B89A]">{f.subtitle}</div>
                  <p className="text-xs text-[#B7A68F] leading-relaxed">{f.detailedDescription}</p>
                  <div className="pt-2 border-t border-[#2E251B] space-y-1 text-[11px]">
                    <div className="text-[#4CA97E]">{f.frontBonusLabel}</div>
                    <div className="text-[#4F94D4]">{f.backBonusLabel}</div>
                    <div className="text-[#7BE38D]">
                      유리: {f.beatsList.map((id) => FORMATIONS[id].name).join(' · ')}
                    </div>
                    <div className="text-[#E05A47]">
                      불리: {f.weakToList.map((id) => FORMATIONS[id].name).join(' · ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">오행 속성 상극 및 기상 시너지</h2>
              <p className="text-xs text-[#C5B49C] mt-0.5">
                상극 우위 공격 시 피해 +30%, 열세 시 -20% 적용됩니다. (화 → 금 → 목 → 토 → 수 → 화)
              </p>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              {elementOrder.map((el) => {
                const info = ELEMENT_INFO[el];
                const beats = ELEMENT_INFO[info.beats];
                const weak = ELEMENT_INFO[info.weakTo];
                return (
                  <div key={el} className="p-3.5 rounded-lg bg-[#140F0B] border border-[#4B392A] flex items-start gap-3">
                    <div
                      className="w-9 h-9 rounded-lg bg-[#1A130D] border flex items-center justify-center font-display text-sm font-black shrink-0"
                      style={{ borderColor: info.color, color: info.color }}
                    >
                      {info.hanja}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                        <span className="text-sm font-bold" style={{ color: info.color }}>
                          {info.name}({info.hanja})
                        </span>
                        <div className="font-mono-num text-[#DFD1BC]">
                          우위: <span style={{ color: beats.color }}>{beats.name}({beats.hanja})</span>
                          <span className="mx-2 text-[#6E5D4A]">·</span>
                          약점: <span style={{ color: weak.color }}>{weak.name}({weak.hanja})</span>
                        </div>
                      </div>
                      <p className="text-xs text-[#B7A68F] mt-1">{info.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#3E3022] pt-4">
              <h3 className="text-sm font-bold text-[#F7E6C4] mb-2">전장 지형 및 기상 효과</h3>
              <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-2.5 text-xs mb-3">
                {Object.entries(TERRAIN_INFO).map(([k, t]) => (
                  <div key={k} className="p-3 rounded-lg bg-[#140F0B] border border-[#4B392A]">
                    <div className="font-semibold text-[#4CA97E]">
                      {t.name} (이동소모 {t.moveCost} · 회피 +{t.evadeBonus}% · 방어 +{t.defBonus}%)
                    </div>
                    <div className="text-[#C2B097] mt-0.5">{t.desc}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-5 gap-2.5 text-xs">
                {Object.entries(WEATHER_INFO).map(([k, w]) => (
                  <div key={k} className="p-3 rounded-lg bg-[#140F0B] border border-[#4B392A]">
                    <div className="font-semibold text-[#D4A853]">{w.name}</div>
                    <div className="text-[#C2B097] mt-0.5">{w.effectDesc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 3: 10 Authentic Troop Classes & Military Books */}
      {sectionTab === 'TROOPS' && (
        <div className="space-y-6">
          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">
                삼국지 10대 정규 병종 · 깃발(군기) 장비 체계
              </h2>
              <p className="text-xs text-[#C5B49C] mt-0.5">
                창병·극병·경기병·중기병·궁병·노병·방패병·도보병·책사·공성병 10대 정규 병종은 장수 육성 [병종] 탭에서 상시 전직할 수 있으며, [출정] 전투 전리품으로 정예 2차 군기 3종과 전설 사신수 군기 5종(총 8종)을 획득해 [장비] 탭에서 장착할 수 있습니다.
              </p>
            </div>
            <div className="grid grid-cols-1 @lg:grid-cols-2 gap-3">
              {Object.values(TROOP_CLASSES).map((c) => (
                <div
                  key={c.id}
                  onClick={() => inspectTroopClass(c.id)}
                  title={`${c.name} 병종 상세정보 보기`}
                  className={`p-3.5 rounded-lg border flex items-start gap-3 cursor-pointer hover:brightness-110 transition-all ${
                    c.tier === 2
                      ? 'bg-[#221A11] border-[#D4A853]/65'
                      : 'bg-[#140F0B] border-[#4B392A]'
                  }`}
                >
                  <div className="w-12 h-14 rounded-lg overflow-hidden border border-[#8F7043] bg-[#0F0B08] shrink-0 shadow">
                    <SmartImg
                      src={TROOP_ART_BY_CLASS[c.id]}
                      alt={c.name}
                      style={getPortraitImgStyle(TROOP_ART_BY_CLASS[c.id], 'tall')}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="text-sm font-bold text-[#FAF0DC]">
                        {c.name} <span className="text-xs font-normal text-[#BDA884]">({c.hanja})</span>{' '}
                        <span className="text-xs font-normal text-[#A2937E]">
                          · {c.tier === 2 ? '2차 정예' : '1차 기본'} ·{' '}
                          {c.recommendedRow === 'FRONT' ? '전열' : '후열'}
                        </span>
                      </div>
                      <div className="text-xs font-mono-num text-[#D4A853] shrink-0">
                        이동 {c.moveRange} · 사거리 {c.attackRange} · 치명 +{c.statBonuses.critBonus ?? 0}%
                      </div>
                    </div>
                    <div className="text-xs text-[#4CA97E]">{c.uniqueMechanic}</div>
                    <p className="text-[11px] text-[#C2B097]">{c.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">경험치 병서 4등급 (속성 수련 전용)</h2>
              <p className="text-xs text-[#C5B49C] mt-0.5">
                전투로 획득한 경험치 병서를 창고나 장수 육성 [병서] 탭에서 수련해 통솔·무력·지력·민첩을 성장시킵니다.
              </p>
            </div>
            <div className="grid grid-cols-1 @sm:grid-cols-2 gap-3">
              {(['LOW', 'MID', 'HIGH', 'LEGEND'] as MilitaryBookGrade[]).map((g) => {
                const bk = MILITARY_BOOK_DROPS[g];
                return (
                  <div
                    key={bk.grade}
                    onClick={() =>
                      inspectGeneric({
                        title: `병서 · ${bk.name}`,
                        subtitle: `경험치 병서 · +${bk.expGain.toLocaleString()} EXP`,
                        badge: '육성 병서',
                        imageUrl: SUPPLY_ART.book,
                        summary: bk.description,
                        details: ['10,000 EXP 달성 시 상한에 도달하지 않은 핵심 속성(무력·지력·통솔·민첩)이 +1~2 성장합니다.'],
                      })
                    }
                    title={`병서 · ${bk.name} 상세정보 보기`}
                    className="p-3.5 rounded-lg bg-[#140F0B] border border-[#D4A853]/45 hover:border-[#D4A853] flex items-start gap-3 cursor-pointer transition-colors"
                  >
                    <ItemArt src={SUPPLY_ART.book} name={bk.name} rarity={bk.rarity} size="sm" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between text-sm font-bold" style={{ color: bk.color }}>
                        <span>병서 · {bk.name}</span>
                        <span className="text-[11px] font-mono-num text-[#65D16E]">+{bk.expGain.toLocaleString()} EXP</span>
                      </div>
                      <div className="text-xs text-[#F2E6D2]">10,000 EXP 달성 시 랜덤 속성 +1~2 성장</div>
                      <div className="text-[11px] text-[#C2B097]">{bk.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Combo Ultimates & Traits */}
      {sectionTab === 'BONDS' && (
        <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-4 @2xl:gap-6">
          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 @2xl:p-6 space-y-3">
            <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">장수 인연 합동기 목록</h2>
            <p className="text-xs text-[#C5B49C]">
              해당 두 장수가 인연 Lv.2 이상이고 전장에서 2칸 이내에 인접해 있을 때 발동할 수 있습니다.
            </p>
            <div className="space-y-2.5 pt-1">
              {COMBO_SKILLS.map((c) => (
                <div
                  key={c.id}
                  onClick={() => inspectComboSkill(c.id)}
                  title={`${c.name} 상세정보 보기`}
                  className="p-3.5 rounded-lg bg-[#140F0B] border border-[#4B392A] hover:border-[#D4A853] flex items-start gap-2.5 cursor-pointer transition-colors"
                >
                  <ItemArt src={SUPPLY_ART.scroll} name={c.name} rarity="LEGENDARY" size="xs" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="text-sm font-bold text-[#D4A853]">{c.name}</span>
                      <span className="text-[#4CA97E] shrink-0">
                        {HERO_TEMPLATES[c.heroPair[0]]?.name} + {HERO_TEMPLATES[c.heroPair[1]]?.name}
                      </span>
                    </div>
                    <p className="text-xs text-[#DFD1BC] mt-1">{c.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#1C140E] border border-[#6E5333] p-4 @2xl:p-6 space-y-3">
            <h2 className="text-base @2xl:text-lg font-bold text-[#F7E6C4]">장수 고유 특징 도감</h2>
            <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2.5 pt-1">
              {Object.values(TRAITS).map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() =>
                    inspectGeneric({
                      title: tr.name,
                      subtitle: tr.combatEffectLabel,
                      badge: '장수 고유 특징',
                      accentColor: '#4CA97E',
                      summary: tr.description,
                      details: [`전투 효과: ${tr.combatEffectLabel}`],
                    })
                  }
                  className="text-left p-3 rounded-lg bg-[#140F0B] hover:bg-[#1E160F] border border-[#4B392A] hover:border-[#4CA97E] cursor-pointer transition-colors"
                >
                  <div className="text-xs font-bold text-[#FAF0DC]">{tr.name}</div>
                  <div className="text-[11px] text-[#4CA97E] mt-0.5">{tr.combatEffectLabel}</div>
                  <p className="text-[11px] text-[#C2B097] mt-1 leading-relaxed">{tr.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      </div>

      {detailTemplate && (
        <TreasureDetailModal
          template={detailTemplate}
          ownedCount={ownedTemplateCounts[detailTemplate.id] ?? 0}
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
