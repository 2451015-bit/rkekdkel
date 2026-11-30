import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Sparkles,
  Swords,
  Shield,
  Compass,
  Flag,
  Users,
  Layers,
  Wand2,
  X,
  Crown,
  Scroll,
  ArrowLeft,
  ArrowRight,
  Flame,
  ChevronLeft,
  ChevronRight,
  Search,
  RotateCcw,
  ChevronsLeft,
  ChevronsRight,
  Dices,
  Star,
} from 'lucide-react';
import {
  ELEMENT_INFO,
  FORMATIONS,
  GONGSUNZAN_BASE_MASTER_TRAIT,
  GONGSUNZAN_BIOGRAPHY,
  GONGSUNZAN_MASTER_RANKS,
  GONGSUNZAN_MASTER_SKILL_META,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MILITARY_BOOK_DROPS,
  SKILLS,
  TRAITS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
  getGongsunSkillLevelDef,
  isMasterEligibleHero,
} from '../data/gameData';
import {
  BondState,
  BuildingId,
  Faction,
  FormationId,
  FormationSlot,
  HeroInstance,
  HeroPromotionTier,
  HorseInstance,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  MilitaryBookGrade,
  SkillDef,
  SpecialRegimentState,
  TroopClassId,
} from '../types/game';
import {
  BOOK_EXP_PER_GAIN,
  CitadelGovernanceOptions,
  GONGSUNZAN_MAX_RANK,
  GONGSUNZAN_MAX_SKILL_LEVEL,
  MAX_ELEMENT_LEVEL,
  MAX_EQUIPPED_SKILLS,
  MAX_FORMATION_LEVEL,
  calculateHeroCoreAndDerived,
  canHeroUseExclusiveItem,
  canHeroUseExclusiveTroopClass,
  HORSE_GRADE_META,
  HORSE_SKILL_MAP,
  MAX_HOOF_LEVEL,
  evaluateCollections,
  getElementMasteryBonusPct,
  getElementTrainCost,
  getFormationGradeDef,
  getFormationUpgradeCost,
  getGongsunFastUpgradePlan,
  getGongsunMasterDerivedBonuses,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getGongsunSkillCap,
  getGongsunSkillUpgradeCost,
  getHeroActiveTroopClass,
  getHeroAffectionCap,
  getHeroArmorSkillIds,
  getHeroAssignedHorse,
  getHeroAssignedSpecialRegiment,
  getHeroBaseTrainedStats,
  getHeroEquippedArmor,
  getHeroEquippedTreasure,
  getHeroEquippedWeapon,
  getHeroHorseBonuses,
  getHeroTreasureSkillIds,
  getHeroSpecialRegimentSkillIds,
  getHeroWeaponSkillIds,
  getItemStatsWithUpgrade,
  getNextGongsunMasterRankDef,
  getNextPromotionCost,
  getPromotionLabel,
  getSkillDisplayName,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillLevelBadgeText,
  getSkillLevelSystem,
  getSkillPowerMultiplier,
  getSkillPromoteCost,
  getSkillScalingTable,
  getSquadSynergySummary,
  hasSkillLevelSystem,
} from '../utils/combatMath';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { PromotionTierBadge } from './PromotionTierBadge';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';

interface HeroRosterViewProps {
  roster: Record<string, HeroInstance>;
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  bonds: Record<string, BondState>;
  formationId: FormationId;
  formationSlots: FormationSlot[];
  formationLevels: Record<FormationId, number>;
  gold: number;
  wood: number;
  stone: number;
  stones: number;
  classManuals?: number;
  promotionSeals: number;
  heroMaterials: Record<string, number>;
  masterBooks?: number;
  warlordFactionTokens?: number;
  droppedMilitaryBooks?: Record<MilitaryBookGrade, number>;
  specialRegiments?: Record<string, SpecialRegimentState>;
  horses?: HorseInstance[];
  citadelGovernance?: CitadelGovernanceOptions;
  compact?: boolean;
  onChangeOrPromoteClass: (heroId: string, classId: TroopClassId) => void;
  onPromoteHero: (heroId: string, useSeals?: boolean) => void;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onTrainElement: (heroId: string) => void;
  onToggleSkill: (heroId: string, skillId: string) => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onAwakenTrait: (heroId: string, traitId: string) => void;
  onChangeFormation: (id: FormationId) => void;
  onChangeHeroFormation: (heroId: string, id: FormationId) => void;
  onAssignSlot: (heroId: string, row: 'FRONT' | 'BACK', lane: number) => void;
  onRemoveFromFormation: (heroId: string) => void;
  onAutoFillFormation: () => void;
  onUpgradeFormationDoctrine: (id: FormationId) => void;
  onUpgradeGongsunSkill?: (mode: 'ONE' | 'FAST') => string;
  onPromoteGongsunRank?: () => string;
  onResetGongsunMaster?: () => string;
  onConsumeMilitaryBook?: (heroId: string, grade: MilitaryBookGrade) => string;
  onOpenSkillCodex?: () => void;
  onOpenSkillGacha?: () => void;
}

type MainTab = 'ABILITY' | 'TREASURE' | 'MASTER' | 'BOOK';
type AbilitySubTab = 'BASIC' | 'TRAIT' | 'SKILL' | 'FORMATION';
type MasterSubView = 'SKILL' | 'RANK';

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#B8B0A2',
  RARE: '#66A6E3',
  EPIC: '#BA85E8',
  LEGENDARY: '#E5BC66',
  MYTHIC: '#FF6B4A',
};

const RARITY_KO: Record<string, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
};

const SKILL_TYPE_KO: Record<SkillDef['type'], string> = {
  PHYSICAL: '물리 필살',
  STRATAGEM: '오행 책략',
  HEAL: '치유 · 회복',
  SUPPORT: '전술 지원',
};

const TIER_COLORS: Record<HeroPromotionTier, string> = {
  0: '#B8AFA0',
  1: '#63B3ED',
  2: '#B589F2',
  3: '#E2B75B',
  4: '#F5B041',
  5: '#FF6B4A',
};

const FACTION_BADGE: Record<Faction, { label: string; bg: string; border: string; text: string }> = {
  SHU: { label: '촉', bg: '#215B34', border: '#54B974', text: '#E7FFF0' },
  WEI: { label: '위', bg: '#1E467A', border: '#569BE8', text: '#EBF5FF' },
  WU: { label: '오', bg: '#7E2424', border: '#DF6458', text: '#FFECEB' },
  WARLORD: { label: '군', bg: '#6E5120', border: '#DFB658', text: '#FFF5DA' },
};

const FORMATION_ORDER: FormationId[] = [
  'PURSUIT',
  'SQUARE',
  'FISH',
  'ANHANG',
  'CRANE',
  'SNAKE',
  'ARROW',
  'CRESCENT',
];

const FORMATION_SHORT_NAME: Record<FormationId, { label: string; glyph: string }> = {
  PURSUIT: { label: '추행', glyph: '▲' },
  SQUARE: { label: '방원', glyph: '◯' },
  FISH: { label: '어린', glyph: '︽' },
  ANHANG: { label: '안행', glyph: '∨' },
  CRANE: { label: '학익', glyph: 'Ψ' },
  SNAKE: { label: '장사', glyph: '§' },
  ARROW: { label: '봉시', glyph: '⬆' },
  CRESCENT: { label: '언월', glyph: '☽' },
};

export const HeroRosterView: React.FC<HeroRosterViewProps> = ({
  roster,
  inventory,
  buildings,
  bonds,
  formationId,
  formationSlots,
  formationLevels,
  gold,
  wood,
  stone,
  stones,
  classManuals = 0,
  promotionSeals,
  heroMaterials,
  masterBooks = 0,
  warlordFactionTokens = 0,
  droppedMilitaryBooks = { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
  specialRegiments,
  horses = [],
  citadelGovernance,
  compact = false,
  onChangeOrPromoteClass,
  onPromoteHero,
  onEquipItem,
  onTrainElement,
  onToggleSkill,
  onUpgradeSkill,
  onAwakenTrait,
  onChangeHeroFormation,
  onAssignSlot,
  onRemoveFromFormation,
  onAutoFillFormation,
  onUpgradeFormationDoctrine,
  onUpgradeGongsunSkill,
  onPromoteGongsunRank,
  onResetGongsunMaster,
  onConsumeMilitaryBook,
  onOpenSkillCodex,
  onOpenSkillGacha,
}) => {
  const heroes = useMemo(() => Object.values(roster), [roster]);
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroes[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<MainTab>('ABILITY');
  const [abilitySubTab, setAbilitySubTab] = useState<AbilitySubTab>('BASIC');
  const [masterSubView, setMasterSubView] = useState<MasterSubView>('SKILL');
  const [showSkillPreviewModal, setShowSkillPreviewModal] = useState(false);
  const [skillPreviewPage, setSkillPreviewPage] = useState<number>(1);
  const [showRankPreviewModal, setShowRankPreviewModal] = useState(false);
  const [skillModalId, setSkillModalId] = useState<string | null>(null);
  const [showSquadModal, setShowSquadModal] = useState(false);
  const [pickingSlotCoord, setPickingSlotCoord] = useState<{ row: 'FRONT' | 'BACK'; lane: number } | null>(null);
  const [showBioModal, setShowBioModal] = useState(false);
  const [showExpInfo, setShowExpInfo] = useState(false);
  const [masterFeedback, setMasterFeedback] = useState<string | null>(null);
  const [bookFeedback, setBookFeedback] = useState<string | null>(null);
  const [failedPortraitSrc, setFailedPortraitSrc] = useState<string | null>(null);
  const [treasureDetailTpl, setTreasureDetailTpl] = useState<ItemTemplate | null>(null);
  const [treasureSkillState, setTreasureSkillState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);
  const [justPromotedHeroId, setJustPromotedHeroId] = useState<string | null>(null);

  useEffect(() => {
    if (!justPromotedHeroId) return;
    const timer = window.setTimeout(() => setJustPromotedHeroId(null), 900);
    return () => window.clearTimeout(timer);
  }, [justPromotedHeroId]);

  const hero = roster[selectedHeroId] ?? heroes[0];
  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);

  if (!hero) return null;

  const currentIndex = Math.max(0, heroes.findIndex((h) => h.id === hero.id));
  const tpl = HERO_TEMPLATES[hero.id];
  const factionMeta = FACTION_BADGE[tpl.faction];
  const activeTroopClass = getHeroActiveTroopClass(hero, inventory);
  const cls = TROOP_CLASSES[activeTroopClass];
  const elem = ELEMENT_INFO[tpl.element];
  const elemLv = hero.elementLevel ?? 1;
  const elemBonusPct = getElementMasteryBonusPct(elemLv);
  const elemCost = getElementTrainCost(elemLv);

  const promoTier: HeroPromotionTier = hero.promotionTier ?? 0;
  const mats = heroMaterials[hero.id] ?? 0;
  const nextPromoCost = getNextPromotionCost(promoTier);
  const canPromoteMat =
    nextPromoCost !== null && mats >= nextPromoCost.materialCost && gold >= nextPromoCost.goldCost;
  const canPromoteSeal =
    nextPromoCost !== null && promotionSeals >= nextPromoCost.sealCost && gold >= nextPromoCost.goldCost;

  const heroFormId: FormationId = hero.formationId ?? formationId;
  const docLv = formationLevels?.[heroFormId] ?? 1;
  const heroSlot = formationSlots.find((s) => s.heroId === hero.id);
  const deployedIds = formationSlots.map((s) => s.heroId);

  const { core, castleBuffs, rivalSynergy } = calculateHeroCoreAndDerived(
    hero,
    inventory,
    buildings,
    {
      formationId: heroFormId,
      formationLevel: docLv,
      row: heroSlot?.row ?? cls.recommendedRow,
      collectionBonuses: colEval.bonuses,
      roster,
      bonds,
      deployedIds,
      specialRegiments,
      horses,
      citadelGovernance,
    }
  );
  const assignedSpecialReg = useMemo(
    () => getHeroAssignedSpecialRegiment(hero.id, specialRegiments),
    [hero.id, specialRegiments]
  );
  const assignedHorse = useMemo(
    () => getHeroAssignedHorse(hero.id, horses),
    [hero.id, horses]
  );
  const assignedHorseBonuses = useMemo(
    () => getHeroHorseBonuses(assignedHorse),
    [assignedHorse]
  );

  const bookExpCur = hero.bookExp ?? 0;
  const bookExpPct = Math.min(100, Math.round((bookExpCur / BOOK_EXP_PER_GAIN) * 100));
  const heroFormGrade = getFormationGradeDef(docLv);

  const equippedOwnerMap = new Map<string, string>();
  for (const h of heroes) {
    for (const instId of Object.values(h.equippedItems)) {
      if (instId) equippedOwnerMap.set(instId, h.id);
    }
  }

  const heroBonds = Object.values(bonds).filter(
    (b) =>
      (b.heroes[0] === hero.id || b.heroes[1] === hero.id) &&
      (b.level >= 1 || b.isHistoricalRival) &&
      roster[b.heroes[0]] &&
      roster[b.heroes[1]]
  );

  const activeSynergies = getSquadSynergySummary(deployedIds);

  const affCap = getHeroAffectionCap(hero.id);
  const affVal = Math.min(affCap, hero.affection ?? 0);
  const trained = getHeroBaseTrainedStats(hero, activeTroopClass);
  const masterEligible = isMasterEligibleHero(hero.id);
  const gongsunRank = masterEligible ? getGongsunMasterRank(hero) : 0;
  const gongsunSkillLv = masterEligible ? getGongsunMasterSkillLevel(hero) : 1;
  const gongsunSkillCap = masterEligible ? getGongsunSkillCap(gongsunRank) : 10;
  const gongsunSkillDef = getGongsunSkillLevelDef(gongsunSkillLv);
  const gongsunNextRankDef = masterEligible ? getNextGongsunMasterRankDef(gongsunRank) : null;
  const gongsunBonuses = masterEligible
    ? getGongsunMasterDerivedBonuses(hero, activeTroopClass, trained.capped)
    : null;
  const gongsunNextBookCost =
    gongsunSkillLv < gongsunSkillCap ? getGongsunSkillUpgradeCost(gongsunSkillLv + 1) : 0;
  const gongsunFastPlan = masterEligible
    ? getGongsunFastUpgradePlan(hero, masterBooks)
    : { levelsGained: 0, targetLevel: gongsunSkillLv, totalBooksCost: 0 };

  const regimentSkillIds = useMemo(
    () => getHeroSpecialRegimentSkillIds(assignedSpecialReg?.def.id, hero.id),
    [assignedSpecialReg?.def.id, hero.id]
  );

  const equippedWeaponTpl = useMemo(
    () => getHeroEquippedWeapon(hero, inventory),
    [hero, inventory]
  );
  const weaponSkillIds = useMemo(
    () => getHeroWeaponSkillIds(equippedWeaponTpl?.id),
    [equippedWeaponTpl?.id]
  );

  const equippedArmorTpl = useMemo(
    () => getHeroEquippedArmor(hero, inventory),
    [hero, inventory]
  );
  const armorSkillIds = useMemo(
    () => getHeroArmorSkillIds(equippedArmorTpl?.id),
    [equippedArmorTpl?.id]
  );

  const extraTreasureSkillIds = useMemo(() => {
    const out: string[] = [];
    for (const eqSlot of ['HELMET', 'GAUNTLET', 'BOOK', 'SHIP', 'HORSE'] as const) {
      const tTpl = getHeroEquippedTreasure(hero, inventory, eqSlot);
      for (const sid of getHeroTreasureSkillIds(tTpl?.id)) {
        if (!out.includes(sid)) out.push(sid);
      }
    }
    return out;
  }, [hero, inventory]);

  const heroSkillIds = [
    tpl.signatureSkillId,
    ...(masterEligible ? [GONGSUNZAN_MASTER_SKILL_META.id] : []),
    ...regimentSkillIds,
    ...weaponSkillIds,
    ...armorSkillIds,
    ...extraTreasureSkillIds,
    ...hero.learnedSkillIds,
  ].filter((id, idx, arr) => Boolean(SKILLS[id]) && arr.indexOf(id) === idx);

  const inspectedSkill = skillModalId ? SKILLS[skillModalId] : null;
  const primaryRivalMeta = HERO_PRIMARY_RIVAL[hero.id];
  const primaryRivalTpl = primaryRivalMeta ? HERO_TEMPLATES[primaryRivalMeta.rivalId] : undefined;

  const ownedTroopFlags = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'TROOP');
  const ownedWeapons = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'WEAPON');
  const ownedArmors = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'ARMOR');

  const bottomTabs: { id: MainTab; label: string }[] = [
    { id: 'ABILITY', label: '능력' },
    { id: 'TREASURE', label: '장비' },
    ...(masterEligible ? [{ id: 'MASTER' as const, label: '명장' }] : []),
    { id: 'BOOK', label: '병서' },
  ];

  const resolvedActiveTab: MainTab =
    !masterEligible && activeTab === 'MASTER' ? 'ABILITY' : activeTab;

  const handleSelectHero = (hid: string) => {
    setSelectedHeroId(hid);
    if (!isMasterEligibleHero(hid) && activeTab === 'MASTER') {
      setActiveTab('ABILITY');
    }
    setSkillModalId(null);
    setMasterFeedback(null);
    setBookFeedback(null);
  };

  const handleCycleHero = (dir: -1 | 1) => {
    if (heroes.length <= 1) return;
    const nextIdx = (currentIndex + dir + heroes.length) % heroes.length;
    handleSelectHero(heroes[nextIdx].id);
  };

  const handleSwitchMainTab = (tab: MainTab) => {
    if (tab === 'MASTER' && !masterEligible) return;
    setActiveTab(tab);
  };

  const handleTriggerPromote = (useSeals: boolean) => {
    onPromoteHero(hero.id, useSeals);
    setJustPromotedHeroId(hero.id);
  };

  return (
    <div className="w-full flex-1 min-h-0 h-full @xl:max-h-[750px] flex flex-col">
      {/* Unified Framed "무장 정보" Window (휘하 무장 목록 통합 + 큰 공백 없는 초상화 + 우측 육성 작업창) */}
      <div className="flex-1 min-h-0 h-full rounded-lg bg-gradient-to-b from-[#33261C] via-[#281E16] to-[#1F1711] border-2 border-[#8F7043] shadow-2xl overflow-hidden flex flex-col">
        {/* Top Window Header Bar */}
        <div
          className={`shrink-0 bg-gradient-to-r from-[#241A13] via-[#3E2E20] to-[#241A13] border-b border-[#8F7043]/80 flex items-center justify-between ${
            compact ? 'px-3 py-0.5' : 'px-4 py-1.5 @2xl:py-2'
          }`}
        >
          <span className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-mono-num text-[#B7A68F]`}>
            휘하 {heroes.length}명
          </span>
          <h1 className={`${compact ? 'text-xs' : 'text-sm @2xl:text-base'} font-bold text-[#F3DFB1] tracking-[0.18em]`}>
            무장 정보
          </h1>
          <span className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-mono-num text-[#DFB658]`}>
            {currentIndex + 1} / {heroes.length}
          </span>
        </div>

        {/* 3-Zone Unified Interior: [휘하 무장 목록] | [큰 공백없는 초상화] | [능력/보물/명장/병서] */}
        <div className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain @xl:flex-row @xl:overflow-hidden">
          {/* INNER LIST: 휘하 무장 목록 (Inside 무장 정보) */}
          <aside
            data-testid="integrated-hero-list"
            className={`shrink-0 w-full ${
              compact ? '@xl:w-[134px]' : '@xl:w-[164px] @2xl:w-[196px]'
            } border-b @xl:border-b-0 @xl:border-r border-[#4B392A] bg-[#19120D] flex flex-col @xl:min-h-0`}
          >
            <div
              className={`shrink-0 flex items-center justify-between border-b border-[#3D2E21] bg-[#221912] ${
                compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
              }`}
            >
              <span className={`${compact ? 'text-[10px]' : 'text-[11px] @2xl:text-xs'} font-bold text-[#EBD39D] tracking-wide`}>
                휘하 무장 목록
              </span>
              <span className="text-[10px] font-mono-num text-[#A89680]">{heroes.length}</span>
            </div>

            <div
              className={`flex flex-row overflow-x-auto no-scrollbar @xl:flex-col @xl:flex-1 @xl:min-h-0 @xl:overflow-y-auto overscroll-contain ${
                compact ? 'p-1.5 gap-1.5 @xl:p-1 @xl:gap-1' : 'p-2 gap-1.5 @xl:p-1.5 @xl:gap-1'
              }`}
            >
              {heroes.map((h) => {
                const ht = HERO_TEMPLATES[h.id];
                const hCls = TROOP_CLASSES[getHeroActiveTroopClass(h, inventory)];
                const hTier = h.promotionTier ?? 0;
                const active = h.id === hero.id;
                const hMasterEligible = isMasterEligibleHero(h.id);
                const hGongsunRank = hMasterEligible ? getGongsunMasterRank(h) : 0;

                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => handleSelectHero(h.id)}
                    aria-pressed={active}
                    className={`shrink-0 w-[132px] @xl:w-full flex items-center ${compact ? 'gap-1 p-1' : 'gap-2 p-1.5'} rounded border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#4B3623] to-[#312317] border-[#D4A853] shadow-sm'
                        : 'bg-[#1F1711] border-[#35281D] hover:border-[#7B5F3C]'
                    }`}
                  >
                    <HeroPortrait
                      src={ht.portraitUrl}
                      name={ht.name}
                      element={ht.element}
                      promotionTier={hTier}
                      gongsunMasterRank={hGongsunRank}
                      size="xs"
                      className={compact ? '!w-6 !h-6' : '!w-8 !h-8'}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 leading-tight">
                        <span className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-[#F5ECD9] truncate`}>
                          {ht.name}
                        </span>
                        <PromotionTierBadge tier={hTier} variant="compact" compact={compact} />
                      </div>
                      <div className="text-[10px] text-[#B7A68F] flex items-center justify-between gap-1 mt-0.5 leading-tight">
                        <span className="truncate">
                          {hCls.name} · {FORMATIONS[h.formationId ?? formationId].name.split(' ')[0]}
                        </span>
                        {hMasterEligible && (
                          <span className="font-mono-num font-bold text-[#E5BC66] shrink-0">
                            명장{hGongsunRank > 0 ? ` ${hGongsunRank}` : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* CENTER COLUMN: Large Edge-to-Edge Portrait Showcase */}
          <div
            data-testid="hero-portrait-showcase"
            className={`${
              compact
                ? 'w-full h-[215px] @xl:h-auto @xl:w-[34%] @xl:min-w-[180px] p-1.5 gap-1'
                : 'w-full h-[230px] sm:h-[260px] @xl:h-auto @xl:w-[37%] @xl:min-w-[250px] @xl:max-w-[400px] p-2 @2xl:p-2.5 gap-1.5'
            } shrink-0 flex flex-col justify-between border-b @xl:border-b-0 @xl:border-r border-[#4B392A] bg-gradient-to-b from-[#2B2017] via-[#211811] to-[#17110C] min-h-0 relative overflow-hidden`}
          >
            {(() => {
              const masterBorder = !masterEligible
                ? 'border-[#7A6140]/85 shadow-[0_10px_28px_rgba(0,0,0,0.55)]'
                : gongsunRank >= 7
                ? 'border-[#E05A47] ring-1 ring-[#F5B041]/80 shadow-[0_12px_32px_rgba(224,90,71,0.34)]'
                : gongsunRank >= 4
                ? 'border-[#E5BC66]/90 shadow-[0_10px_28px_rgba(229,188,102,0.28)]'
                : 'border-[#C8844A]/85 shadow-[0_10px_24px_rgba(200,132,74,0.22)]';
              const customTallStyle = getPortraitImgStyle(tpl.portraitUrl, 'tall');

              return (
                <div
                  data-testid="hero-portrait-card"
                  className={`group/showcase relative flex-1 min-h-0 w-full rounded-lg border bg-[#100C09] overflow-hidden ${masterBorder}`}
                >
                  {tpl.portraitUrl && failedPortraitSrc !== tpl.portraitUrl ? (
                    <img
                      src={tpl.portraitUrl}
                      alt={tpl.name}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedPortraitSrc(tpl.portraitUrl)}
                      style={customTallStyle}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover/showcase:scale-[1.025]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#16110D]">
                      <Shield className="w-10 h-10 text-[#D4A853]" />
                      <span className="text-sm font-bold text-[#F5ECD9]">{tpl.name}</span>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-inset ring-white/10" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/65 via-black/20 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                  {/* Master Aura, Metallic Inner Bevel & Ornate Corner Filigree (공손찬 전용) */}
                  {masterEligible && (
                    <>
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            gongsunRank >= 7
                              ? 'radial-gradient(circle at 50% 35%, rgba(245,176,65,0.18), transparent 62%), linear-gradient(135deg, rgba(224,90,71,0.18) 0%, transparent 45%, rgba(245,176,65,0.18) 100%)'
                              : gongsunRank >= 4
                              ? 'radial-gradient(circle at 50% 35%, rgba(229,188,102,0.15), transparent 62%), linear-gradient(155deg, rgba(229,188,102,0.12) 0%, transparent 50%)'
                              : 'radial-gradient(circle at 50% 35%, rgba(200,132,74,0.12), transparent 62%), linear-gradient(155deg, rgba(200,132,74,0.09) 0%, transparent 50%)',
                          boxShadow:
                            gongsunRank >= 7
                              ? 'inset 0 0 22px rgba(245,176,65,0.42), inset 0 0 8px rgba(224,90,71,0.65)'
                              : gongsunRank >= 4
                              ? 'inset 0 0 14px rgba(229,188,102,0.3)'
                              : 'inset 0 0 12px rgba(200,132,74,0.22)',
                        }}
                      />

                      <div
                        className={`pointer-events-none absolute inset-[4px] rounded-md border ${
                          gongsunRank >= 7
                            ? 'border-[#FFE08A]/70'
                            : gongsunRank >= 4
                            ? 'border-[#E8C16A]/55'
                            : 'border-[#C89F54]/40'
                        }`}
                      />

                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 w-full h-full opacity-80"
                      >
                        <path
                          d="M2.5,12 L2.5,2.5 L12,2.5 M97.5,12 L97.5,2.5 L88,2.5 M2.5,88 L2.5,97.5 L12,97.5 M97.5,88 L97.5,97.5 L88,97.5"
                          fill="none"
                          stroke={gongsunRank >= 7 ? '#FF8B6B' : gongsunRank >= 4 ? '#F5D07B' : '#D49A62'}
                          strokeWidth="1.2"
                        />
                      </svg>
                    </>
                  )}

                  {/* Top Overlaid Faction + Hero Name + Promotion Badge */}
                  <div className="absolute top-2 inset-x-2 z-10 flex items-center justify-between gap-1">
                    <div
                      className={`inline-flex items-center rounded-md border border-[#C89F54]/60 bg-[#140E09]/80 backdrop-blur-md shadow-md ${
                        compact ? 'gap-1 px-1.5 py-0.5' : 'gap-1.5 px-2.5 py-1'
                      }`}
                    >
                      <span
                        className={`${
                          compact ? 'w-3.5 h-3.5 text-[9px]' : 'w-4 h-4 @2xl:w-5 @2xl:h-5 text-[10px]'
                        } rounded-full border flex items-center justify-center font-extrabold shrink-0`}
                        style={{
                          backgroundColor: factionMeta.bg,
                          borderColor: factionMeta.border,
                          color: factionMeta.text,
                        }}
                      >
                        {factionMeta.label}
                      </span>
                      <span className={`${compact ? 'text-[11px]' : 'text-xs @2xl:text-sm'} font-bold text-[#FFF2D8] tracking-wide truncate`}>
                        {tpl.name}
                      </span>
                    </div>

                    <PromotionTierBadge
                      tier={promoTier}
                      variant="showcase"
                      justPromoted={justPromotedHeroId === hero.id}
                      compact={compact}
                    />
                  </div>

                  {/* Left & Right Cycle Buttons overlaid neatly at portrait side edges */}
                  <button
                    type="button"
                    onClick={() => handleCycleHero(-1)}
                    disabled={heroes.length <= 1}
                    className={`absolute left-1.5 top-1/2 -translate-y-1/2 z-10 ${
                      compact ? 'w-5 h-7' : 'w-7 h-9'
                    } flex items-center justify-center rounded-md border border-[#C89F54]/45 bg-black/45 hover:bg-[#3A2A1C]/90 hover:border-[#F2D492]/80 text-[#F2D492] disabled:opacity-30 cursor-pointer transition-all backdrop-blur-md`}
                    aria-label="이전 무장"
                  >
                    <ChevronLeft className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCycleHero(1)}
                    disabled={heroes.length <= 1}
                    className={`absolute right-1.5 top-1/2 -translate-y-1/2 z-10 ${
                      compact ? 'w-5 h-7' : 'w-7 h-9'
                    } flex items-center justify-center rounded-md border border-[#C89F54]/45 bg-black/45 hover:bg-[#3A2A1C]/90 hover:border-[#F2D492]/80 text-[#F2D492] disabled:opacity-30 cursor-pointer transition-all backdrop-blur-md`}
                    aria-label="다음 무장"
                  >
                    <ChevronRight className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                  </button>

                  {/* Bottom Minimal Class & Element Caption */}
                  <div className={`absolute bottom-2 inset-x-2 z-10 flex flex-col items-center ${compact ? 'gap-0.5' : 'gap-1'}`}>
                    <div className="w-full flex items-center justify-between px-2 py-1 rounded-md bg-black/45 backdrop-blur-sm border border-white/10 text-[10px] text-[#EDE0C8]">
                      <span className="font-semibold truncate">{cls.name}</span>
                      <span className="font-semibold shrink-0" style={{ color: elem.color }}>
                        {elem.name}({elem.hanja})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Flush Bottom Bar: '전기' + ('명장 UI' for 명장 8인) + '병서 EXP' */}
            <div className="relative z-10 w-full shrink-0 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => setShowBioModal(true)}
                  className={`inline-flex items-center gap-1 rounded border border-[#6E5333] bg-[#241A13]/95 hover:bg-[#34261B] hover:border-[#C9A462] font-semibold text-[#E8D5B3] transition-colors cursor-pointer whitespace-nowrap ${
                    compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
                  }`}
                >
                  <Scroll className={compact ? 'w-3 h-3 text-[#D4A853]' : 'w-3.5 h-3.5 text-[#D4A853]'} />
                  <span>전기</span>
                </button>

                {masterEligible ? (
                  <button
                    type="button"
                    onClick={() => handleSwitchMainTab('MASTER')}
                    className={`inline-flex items-center gap-1 rounded border border-[#8F7043] bg-gradient-to-r from-[#2B1F14] to-[#44301D] hover:brightness-110 font-bold text-[#F3DFB1] transition-colors cursor-pointer whitespace-nowrap ${
                      compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
                    }`}
                  >
                    <Crown className="w-3 h-3 text-[#E5BC66]" />
                    <span className="text-[#F5D689]">명장 정보로 이동</span>
                    {!compact && (
                      <span className="font-mono-num text-[#87D674]">
                        LV.{gongsunSkillLv} · {gongsunRank}/{GONGSUNZAN_MAX_RANK}
                      </span>
                    )}
                    <ChevronRight className="w-3 h-3 text-[#D4A853]" />
                  </button>
                ) : (
                  <span
                    className={`rounded border border-[#4E3C2A] bg-[#1F1711] font-semibold text-[#C8B8A0] ${
                      compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
                    }`}
                  >
                    {getPromotionLabel(promoTier)} · 스킬 {hero.equippedSkillIds.length}/{MAX_EQUIPPED_SKILLS}
                  </span>
                )}
              </div>

              {/* Book EXP Progress Bar (Attributes grow ONLY via Military Books) */}
              <div
                className={`rounded border border-[#6E5333] bg-gradient-to-r from-[#241A12] via-[#34261B] to-[#241A12] flex items-center gap-1.5 ${
                  compact ? 'px-1.5 py-0.5' : 'px-2 py-1'
                }`}
              >
                <span className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-bold text-[#F3DFB1] whitespace-nowrap shrink-0`}>
                  {compact ? '병서' : '병서 EXP'}
                </span>
                <div className="flex-1 h-1.5 rounded-sm bg-[#120D09] border border-[#54402C] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#A67832] via-[#E9C162] to-[#65D16E] transition-all duration-200"
                    style={{ width: `${Math.max(bookExpCur > 0 ? 4 : 0, bookExpPct)}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowExpInfo((v) => !v)}
                  className="w-4 h-4 rounded-full border border-[#8D6E42] bg-[#2B2017] hover:bg-[#3C2D21] flex items-center justify-center text-[#E5BC66] cursor-pointer shrink-0"
                  title={`병서 경험치 ${bookExpCur.toLocaleString()}/${BOOK_EXP_PER_GAIN.toLocaleString()}`}
                  aria-label="병서 경험치 상세"
                >
                  <Search className="w-2.5 h-2.5" />
                </button>
              </div>
              {showExpInfo && (
                <div className="text-center text-[10px] font-mono-num text-[#C8B8A0]">
                  병서 EXP {bookExpCur.toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()} ({bookExpPct}%)
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Workspace + Pinned Bottom 4-Tab Bar */}
          <div
            className={`flex-1 min-w-0 ${
              compact ? 'p-2 gap-1.5' : 'p-2.5 @2xl:p-3.5 gap-2'
            } flex flex-col justify-between @xl:min-h-0 @xl:overflow-hidden bg-[#231A13]/65`}
          >
            {/* TAB 1: 능력 ([기본 | 특성 | 스킬 | 진형]) */}
            {resolvedActiveTab === 'ABILITY' && (
              <div className={`flex-1 min-h-0 flex flex-col ${compact ? 'gap-1' : 'gap-2.5'} overflow-y-auto pr-0.5 overscroll-contain`}>
                {/* Top Row: 기본 | 특성 | 스킬 | 진형 */}
                <div className={`shrink-0 flex flex-wrap items-center justify-between gap-1.5 border-b border-[#5C4532] ${compact ? 'pb-1' : 'pb-1.5'}`}>
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: 'BASIC', label: '기본' },
                        { id: 'TRAIT', label: '특성' },
                        { id: 'SKILL', label: `스킬 ${hero.equippedSkillIds.length}/${MAX_EQUIPPED_SKILLS}` },
                        { id: 'FORMATION', label: `진형 (${heroFormGrade.grade})` },
                      ] as { id: AbilitySubTab; label: string }[]
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setAbilitySubTab(st.id)}
                        className={`${
                          compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-3 py-1 text-xs @2xl:text-sm'
                        } rounded-t border font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          abilitySubTab === st.id
                            ? 'bg-gradient-to-b from-[#6B5434] to-[#4A3822] border-[#C89F54] text-[#FFF3D6]'
                            : 'bg-[#2A2018] border-[#53402E] text-[#B7A68F] hover:text-[#EAE0D0]'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSwitchMainTab('BOOK')}
                    className={`inline-flex items-center gap-1 ${
                      compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
                    } rounded border border-[#8F7043] bg-[#2D2116] hover:bg-[#3F2E1F] font-bold text-[#F3DFB1] whitespace-nowrap cursor-pointer shrink-0`}
                  >
                    <BookOpen className="w-3 h-3 text-[#D4A853]" />
                    <span>병서 수련</span>
                  </button>
                </div>

                {abilitySubTab === 'BASIC' && (
                  <div className={`flex flex-col ${compact ? 'gap-1 pb-1' : 'flex-1 justify-between gap-2.5'}`}>
                    {/* Section 1: 속성 (병서 EXP 전용 성장) */}
                    <div className={compact ? 'space-y-0.5' : 'space-y-1.5'}>
                      <div className={`${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2`}>
                        <span className={`${compact ? 'text-[10.5px]' : 'text-xs @2xl:text-sm'} font-bold text-[#E6CE9E]`}>속성</span>
                        <span className="text-[10px] text-[#75D488] font-semibold">
                          병서 EXP 수련으로만 성장
                        </span>
                      </div>

                      <div className={`grid grid-cols-3 ${compact ? 'gap-x-1.5 gap-y-0.5 px-1.5 py-0 text-[10.5px]' : 'gap-x-3 gap-y-2 px-2 py-1 text-xs @2xl:text-sm'}`}>
                        {(
                          [
                            { key: 'ldr', label: '통솔', val: core.ldr },
                            { key: 'str', label: '무력', val: core.str },
                            { key: 'int', label: '지력', val: core.int },
                            { key: 'agi', label: '민첩', val: core.agi },
                          ] as const
                        ).map((item) => (
                          <div key={item.key} className="flex items-center gap-1 min-w-0">
                            <span className="text-[#C8B18B] font-semibold shrink-0">{item.label}</span>
                            <span className="font-mono-num font-bold text-[#F5ECD9] tabular-nums">
                              {item.val}
                            </span>
                            {!compact && (
                              <span
                                className="text-[10px] font-mono-num text-[#9F8F77] shrink-0"
                                title={`기초 육성 ${trained.capped[item.key]} / 상한 ${trained.caps[item.key]} (병서 +${hero.bookBonusStats?.[item.key] ?? 0})`}
                              >
                                ({trained.capped[item.key]}/{trained.caps[item.key]})
                              </span>
                            )}
                          </div>
                        ))}

                        <div className="flex items-center gap-1">
                          <span className="text-[#C8B18B] font-semibold shrink-0">친화</span>
                          <span className="font-mono-num font-bold text-[#F5ECD9] tabular-nums">
                            {affVal}/{affCap}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-[#C8B18B] font-semibold shrink-0">병서</span>
                          <span className="font-mono-num font-bold text-[#65D16E] tabular-nums">
                            {bookExpCur.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Section 2: 스킬 (6슬롯 장착 요약 + 스킬창 바로가기) */}
                    <div className={compact ? 'space-y-0.5' : 'space-y-1.5'}>
                      <div className={`${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2`}>
                        <span className={`${compact ? 'text-[10.5px]' : 'text-xs @2xl:text-sm'} font-bold text-[#E6CE9E]`}>
                          스킬 ({hero.equippedSkillIds.length}/{MAX_EQUIPPED_SKILLS})
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setAbilitySubTab('SKILL')}
                            className="px-2 py-0.5 rounded border border-[#8F7043] bg-[#362718] hover:bg-[#4A3520] text-[10px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                          >
                            스킬창 편성
                          </button>
                          {onOpenSkillCodex && (
                            <button
                              type="button"
                              onClick={onOpenSkillCodex}
                              className="px-2 py-0.5 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[10px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                            >
                              스킬 도감
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 px-1">
                        {heroSkillIds.map((sid) => {
                          const sk = SKILLS[sid];
                          if (!sk) return null;
                          const isSignature = sid === tpl.signatureSkillId;
                          const isMasterSkill = masterEligible && sid === GONGSUNZAN_MASTER_SKILL_META.id;
                          const isRegimentSkill = regimentSkillIds.includes(sid);
                          const isEquipped =
                            isSignature ||
                            isMasterSkill ||
                            isRegimentSkill ||
                            hero.equippedSkillIds.includes(sid);

                          return (
                            <button
                              key={sid}
                              type="button"
                              onClick={() => setSkillModalId(sid)}
                              className={`${compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'} rounded border font-bold tracking-wide transition-all cursor-pointer shadow-sm ${
                                isMasterSkill
                                  ? 'bg-gradient-to-b from-[#A36D23] to-[#6B4111] border-[#F5D689] text-[#FFF5DC] hover:brightness-110'
                                  : isEquipped
                                  ? sk.isPassive
                                    ? 'bg-gradient-to-b from-[#6A3F8E] to-[#44235E] border-[#BA85E8] text-[#F7EBFF] hover:brightness-110'
                                    : 'bg-gradient-to-b from-[#9E461F] to-[#6B2B11] border-[#D98245] text-[#FFF1E5] hover:brightness-110'
                                  : 'bg-gradient-to-b from-[#6C4227] to-[#4A2B18] border-[#9E6B47] text-[#F5DEC8] hover:brightness-110'
                              }`}
                            >
                              {sk.name}
                              {isMasterSkill ? ` LV.${gongsunSkillLv}` : sk.gradeLabel ? ` (${sk.gradeLabel})` : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Section 3: 진형 (2-Row Formation Tiles + 진형창 바로가기) */}
                    <div className={compact ? 'space-y-0.5' : 'space-y-1.5'}>
                      <div className={`${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2`}>
                        <span className={`${compact ? 'text-[10.5px]' : 'text-xs @2xl:text-sm'} font-bold text-[#E6CE9E]`}>
                          진형 · {heroFormGrade.grade}등급
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setAbilitySubTab('FORMATION')}
                            className="px-2 py-0.5 rounded border border-[#8F7043] bg-[#362718] hover:bg-[#4A3520] text-[10px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                          >
                            진형 등급 승급
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowSquadModal(true)}
                            className="px-2 py-0.5 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[10px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                          >
                            출정 배치
                          </button>
                        </div>
                      </div>

                      <div className={`grid grid-cols-4 ${compact ? 'gap-1' : 'gap-1.5'} px-1`}>
                        {FORMATION_ORDER.map((fid) => {
                          const f = FORMATIONS[fid];
                          const active = heroFormId === fid;
                          const meta = FORMATION_SHORT_NAME[fid];
                          const fGrade = getFormationGradeDef(formationLevels?.[fid] ?? 1);
                          return (
                            <button
                              key={fid}
                              type="button"
                              onClick={() => onChangeHeroFormation(hero.id, fid)}
                              title={`${f.name} [${fGrade.grade}등급] (${f.roleTag})`}
                              className={`${compact ? 'px-1 py-0.5 text-[10px] gap-0.5' : 'px-2 py-1.5 text-xs gap-1'} rounded border font-bold flex items-center justify-center transition-all cursor-pointer ${
                                active
                                  ? 'bg-gradient-to-b from-[#0E8AE0] to-[#0A5FA3] border-[#66C7FF] text-white shadow-[0_0_10px_rgba(40,178,255,0.45)]'
                                  : 'bg-gradient-to-b from-[#233E58] to-[#172B3F] border-[#385E84] text-[#98B4CE] hover:text-white hover:border-[#5D8EC0]'
                              }`}
                            >
                              <span className="text-[10px] opacity-90">{meta.glyph}</span>
                              <span>{meta.label}</span>
                              <span className="text-[9px] font-mono-num opacity-90" style={{ color: active ? '#FFF4C8' : fGrade.color }}>
                                {fGrade.grade}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Section 4: 등급 승급 (D → S) & 전담 특수 병종 */}
                    <div className="space-y-1.5">
                      <PromotionTierBadge
                        tier={promoTier}
                        variant="ladder"
                        justPromoted={justPromotedHeroId === hero.id}
                        canPromote={canPromoteMat || canPromoteSeal}
                        compact={compact}
                      />

                      <div className={`px-2 py-1 rounded border border-[#4B392A] bg-[#1C140F] flex flex-wrap items-center justify-between gap-1.5 ${compact ? 'text-[10px]' : 'text-[11px]'}`}>
                        <div className="flex items-center gap-2">
                          <span className="text-[#C8B18B] font-semibold">보유 재화</span>
                          <span className="text-[#E6CE9E] font-mono-num">
                            장수 조각 <strong className="text-[#F5D689]">{mats}</strong> · 승급 인장{' '}
                            <strong className="text-[#65D16E]">{promotionSeals}</strong>
                          </span>
                        </div>
                        {nextPromoCost ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              data-testid="promote-material-btn"
                              disabled={!canPromoteMat}
                              onClick={() => handleTriggerPromote(false)}
                              className={`px-2.5 py-0.5 rounded font-bold whitespace-nowrap transition-colors ${
                                canPromoteMat
                                  ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer shadow-sm'
                                  : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                              }`}
                            >
                              조각 승급 ({nextPromoCost.materialCost}·{nextPromoCost.goldCost}은)
                            </button>
                            <button
                              type="button"
                              data-testid="promote-seal-btn"
                              disabled={!canPromoteSeal}
                              onClick={() => handleTriggerPromote(true)}
                              className={`px-2.5 py-0.5 rounded font-bold whitespace-nowrap transition-colors ${
                                canPromoteSeal
                                  ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer shadow-sm'
                                  : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                              }`}
                            >
                              인장 승급 ({nextPromoCost.sealCost}·{nextPromoCost.goldCost}은)
                            </button>
                          </div>
                        ) : (
                          <span className="font-bold text-[#FF6B4A]">S등급 최고 등급 달성</span>
                        )}
                      </div>

                      {assignedSpecialReg && (
                        <div className={`px-1.5 py-1 rounded border flex flex-wrap items-center justify-between gap-1.5 ${compact ? 'text-[10px]' : 'text-[11px]'} ${assignedSpecialReg.isHeirloom ? 'border-[#55B985]/70 bg-[#122218]' : 'border-[#7E613B] bg-[#1C140F]'}`}>
                          <span className="font-bold text-[#F3CA67] truncate">
                            특수 병종: {assignedSpecialReg.def.name} Lv.{assignedSpecialReg.state.level}
                          </span>
                          <span className={assignedSpecialReg.isHeirloom ? 'text-[#75E2A6] font-semibold' : 'text-[#B7A68F]'}>
                            {assignedSpecialReg.isHeirloom
                              ? `전승 발동 · ${assignedSpecialReg.def.heirloomFeatureName}`
                              : '전담 지휘 중 (능력치 적용)'}
                          </span>
                        </div>
                      )}

                      {assignedHorse ? (
                        <div
                          data-testid="hero-assigned-horse"
                          className={`px-1.5 py-1 rounded border border-[#7A5B32]/85 bg-[#1B140E] space-y-0.5 ${
                            compact ? 'text-[10px]' : 'text-[11px]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-bold text-[#F5D37E] truncate">
                              군마: {assignedHorse.name} · {assignedHorse.breedName} (Lv.{assignedHorse.level} · 편자 +{assignedHorse.hoofLevel}/{MAX_HOOF_LEVEL})
                            </span>
                            <span
                              className="text-[10px] font-bold"
                              style={{ color: HORSE_GRADE_META[assignedHorse.grade].color }}
                            >
                              {HORSE_GRADE_META[assignedHorse.grade].label} · 공+{assignedHorseBonuses.atkPct}% 방+{assignedHorseBonuses.defPct}% 체+{assignedHorseBonuses.hpPct}%
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {assignedHorse.skillIds.map((sid) => {
                              const sk = HORSE_SKILL_MAP[sid];
                              if (!sk) return null;
                              return (
                                <span
                                  key={sid}
                                  title={sk.summary}
                                  className="px-1.5 py-0.5 rounded bg-[#2A1F15] border border-[#684F30] text-[10px] font-semibold text-[#EAD5AC]"
                                >
                                  {sk.name}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`px-1.5 py-1 rounded border border-dashed border-[#4B392A] bg-[#17110C] flex items-center justify-between gap-1.5 ${
                            compact ? 'text-[10px]' : 'text-[11px]'
                          }`}
                        >
                          <span className="text-[#9E8B74]">배치된 군마 없음</span>
                          <span className="text-[#C8A464]">성채 경영 → 마구간에서 편성</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {abilitySubTab === 'TRAIT' && (
                  /* ABILITY -> '특성' Sub-Tab (Element + Innate/Awakened Traits) */
                  <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto pr-1 overscroll-contain">
                    <div className="p-2 rounded border border-[#4B392A] bg-[#1C140F] flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs space-y-0.5">
                        <div className="font-bold flex items-center gap-1.5" style={{ color: elem.color }}>
                          <Wand2 className="w-3.5 h-3.5" />
                          오행 속성: {elem.name}({elem.hanja}) Lv.{elemLv}/{MAX_ELEMENT_LEVEL}
                        </div>
                        <div className="text-[11px] text-[#C8B8A0]">
                          유리: {ELEMENT_INFO[elem.beats].name} · 약점: {ELEMENT_INFO[elem.weakTo].name} · 공·책·방 +{elemBonusPct}%
                        </div>
                      </div>
                      {elemCost ? (
                        <button
                          type="button"
                          disabled={gold < elemCost.gold || stones < elemCost.stones}
                          onClick={() => onTrainElement(hero.id)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                            gold >= elemCost.gold && stones >= elemCost.stones
                              ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                              : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                          }`}
                        >
                          단련 +1 ({elemCost.gold}은·{elemCost.stones}석)
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#FF6B4A]">MAX</span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-[#E6CE9E] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>활성 고유 특징 ({hero.activeTraits.length}개)</span>
                      </div>
                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5">
                        {hero.activeTraits.map((tid) => {
                          const tr = TRAITS[tid];
                          if (!tr) return null;
                          return (
                            <div key={tid} className="p-2 rounded border border-[#5B4532] bg-[#221912]">
                              <div className="flex items-center justify-between gap-1 text-xs">
                                <span className="font-bold text-[#E8C987]">{tr.name}</span>
                                <span className="text-[10px] text-[#6ED484]">{tr.combatEffectLabel}</span>
                              </div>
                              <p className="text-[10.5px] text-[#C5B6A2] mt-0.5">{tr.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {!hero.awakenedTraitUnlocked && (
                      <div className="p-2 rounded border border-dashed border-[#6E5333] bg-[#1A130E] space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#E8D5B3]">
                          <span>추가 특징 각성 (B등급 이상 해금)</span>
                          <span className="font-mono-num text-[#B7A68F]">{getPromotionLabel(promoTier)}</span>
                        </div>
                        <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5">
                          {tpl.awakenableTraits.map((tid) => {
                            const tr = TRAITS[tid];
                            const canUnlock = promoTier >= 1 || hero.level >= 4;
                            return (
                              <div
                                key={tid}
                                className="p-2 rounded border border-[#4B392A] bg-[#221912] flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#F5E8CE]">{tr.name}</div>
                                  <div className="text-[10px] text-[#B7A68F] truncate">{tr.description}</div>
                                </div>
                                <button
                                  type="button"
                                  disabled={!canUnlock}
                                  onClick={() => onAwakenTrait(hero.id, tid)}
                                  className={`px-2 py-1 rounded text-[11px] font-bold shrink-0 ${
                                    canUnlock
                                      ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                                      : 'bg-[#281F18] text-[#6A5A49] cursor-not-allowed'
                                  }`}
                                >
                                  {canUnlock ? '각성' : 'B등급'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Rival Synergy Card for All Generals */}
                    <div className="p-2 rounded border border-[#4B392A] bg-[#1C140F] space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#F3D283] flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-[#E87664]" />
                          숙적 상시 시너지
                        </span>
                        <span className="font-mono-num font-bold text-[#65D16E]">
                          핵심+{rivalSynergy.coreBonus} · 공+{rivalSynergy.atkPct}% · 치명+{rivalSynergy.critBonus}%
                        </span>
                      </div>
                      {primaryRivalMeta && primaryRivalTpl && (
                        <div className="text-[10.5px] text-[#C5B6A2] flex items-center justify-between gap-2">
                          <span className="truncate">
                            지정 숙적: {primaryRivalTpl.name} ({primaryRivalMeta.title})
                          </span>
                          <span className={roster[primaryRivalTpl.id] ? 'text-[#65D16E] shrink-0' : 'text-[#8E7C68] shrink-0'}>
                            {roster[primaryRivalTpl.id] ? '발동 중' : '미보유'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {abilitySubTab === 'SKILL' && (
                  /* ABILITY -> '스킬' Sub-Tab (6-Slot Gacha Skill Loadout) */
                  <div data-testid="hero-skill-tab" className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto pr-1 overscroll-contain">
                    <div className="p-2 rounded border border-[#6E5333] bg-[#1C140F] flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#F5D689]">
                          전술 스킬 편성 ({hero.equippedSkillIds.length} / {MAX_EQUIPPED_SKILLS}슬롯 장착)
                        </div>
                        <div className="text-[10.5px] text-[#B7A68F]">
                          비서 뽑기에서 얻은 비서를 최대 6개까지 자유롭게 장착·교체하고 C→SS 승급하세요.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {onOpenSkillGacha && (
                          <button
                            type="button"
                            onClick={onOpenSkillGacha}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-gradient-to-b from-[#E3B860] to-[#C29237] hover:brightness-110 text-[#14100A] text-[11px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            <Dices className="w-3.5 h-3.5" />
                            <span>비서 뽑기</span>
                          </button>
                        )}
                        {onOpenSkillCodex && (
                          <button
                            type="button"
                            onClick={onOpenSkillCodex}
                            className="px-2 py-1 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[11px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                          >
                            전체 도감
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Active 6 Equipped Slots Summary */}
                    <div className="grid grid-cols-3 @xl:grid-cols-6 gap-1.5">
                      {Array.from({ length: MAX_EQUIPPED_SKILLS }).map((_, slotIdx) => {
                        const sid = hero.equippedSkillIds[slotIdx];
                        const sk = sid ? SKILLS[sid] : null;
                        const lv = sid ? hero.skillLevels[sid] ?? 1 : 1;
                        const grade = getSkillGrade(lv);
                        const slotMode = sk ? getSkillLevelSystem(sk) : 'NONE';
                        const slotBadge = sk
                          ? getSkillLevelBadgeText(sk, lv, {
                              gongsunSkillLv: masterEligible ? gongsunSkillLv : undefined,
                            })
                          : null;
                        const slotBadgeColor =
                          slotMode === 'STAGE' ? '#F5D07B' : getSkillGradeColor(grade);
                        return (
                          <button
                            key={slotIdx}
                            type="button"
                            disabled={!sk}
                            onClick={() => sk && setSkillModalId(sk.id)}
                            className={`p-1.5 rounded border text-left transition-colors ${
                              sk
                                ? 'bg-[#2B2017] border-[#D4A853]/80 hover:border-[#FFE08A] cursor-pointer'
                                : 'bg-[#15100C] border-dashed border-[#443325] cursor-default'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] font-mono-num">
                              <span className="text-[#9E8B74]">슬롯 {slotIdx + 1}</span>
                              {sk && slotBadge && (
                                <span style={{ color: slotBadgeColor }} className="font-bold">
                                  {slotBadge}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-bold text-[#F5ECD9] truncate mt-0.5">
                              {sk ? getSkillDisplayName(sk, lv) : '빈 슬롯'}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Learned Tactical & Signature Skills List */}
                    <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
                      {heroSkillIds.map((sid) => {
                        const sk = SKILLS[sid];
                        if (!sk) return null;
                        const isSig = sid === tpl.signatureSkillId;
                        const isMasterSkill = masterEligible && sid === GONGSUNZAN_MASTER_SKILL_META.id;
                        const isRegSk = regimentSkillIds.includes(sid);
                        const lv = isMasterSkill ? 5 : hero.skillLevels[sid] ?? 1;
                        const levelMode = getSkillLevelSystem(sk);
                        const hasLvSys = hasSkillLevelSystem(sk);
                        const isStageSkill = levelMode === 'STAGE';
                        const grade = getSkillGrade(lv);
                        const badgeText = getSkillLevelBadgeText(sk, lv, {
                          gongsunSkillLv: masterEligible ? gongsunSkillLv : undefined,
                        }) ?? sk.gradeLabel ?? null;
                        const gradeColor = isMasterSkill
                          ? '#F5D689'
                          : isStageSkill
                          ? '#F5D07B'
                          : sk.gradeLabel
                          ? '#BA85E8'
                          : hasLvSys
                          ? getSkillGradeColor(grade)
                          : '#9FD8B4';
                        const equipped = isSig || isMasterSkill || isRegSk || hero.equippedSkillIds.includes(sid);
                        const compatible =
                          sk.learnableFamilies === 'ALL' || sk.learnableFamilies.includes(cls.family);
                        const promoCost = !isMasterSkill && !isRegSk ? getSkillPromoteCost(lv, sk) : null;
                        const nextBadge = promoCost ? getSkillLevelBadgeText(sk, lv + 1) : null;
                        const canPromo =
                          promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;

                        return (
                          <div
                            key={sid}
                            className={`p-2 rounded border flex flex-col justify-between gap-1.5 ${
                              equipped
                                ? 'bg-[#281E15] border-[#D4A853]/85'
                                : 'bg-[#19120D] border-[#443326]'
                            }`}
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between gap-1.5 text-xs">
                                <button
                                  type="button"
                                  onClick={() => setSkillModalId(sid)}
                                  className="font-bold text-[#F5ECD9] hover:text-[#F5D07B] truncate text-left cursor-pointer"
                                >
                                  {getSkillDisplayName(sk, lv)}
                                </button>
                                <div className="flex items-center gap-1 shrink-0">
                                  {sk.isPassive && (
                                    <span className="px-1 rounded bg-[#2A1D3D] text-[#D7BDF2] text-[10px] font-bold">
                                      패시브
                                    </span>
                                  )}
                                  {badgeText ? (
                                    <span className="font-mono-num text-[10.5px] font-bold" style={{ color: gradeColor }}>
                                      {badgeText}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold text-[#8FD1A9]">고정</span>
                                  )}
                                </div>
                              </div>
                              <p className="text-[10.5px] text-[#C5B6A2] line-clamp-2">{sk.description}</p>
                            </div>

                            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#3B2C20]">
                              {isSig || isMasterSkill || isRegSk ? (
                                <span className="text-[10px] font-bold text-[#E5BC66]">
                                  {isMasterSkill
                                    ? '명장 전용 스킬'
                                    : isRegSk
                                    ? `${assignedSpecialReg?.def.name ?? '병종'} Lv.1+ 습득`
                                    : '고유 상시 장착'}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={!compatible && !equipped}
                                  onClick={() => onToggleSkill(hero.id, sid)}
                                  className={`px-2 py-0.5 rounded text-[10.5px] font-bold cursor-pointer ${
                                    equipped
                                      ? 'bg-[#2E7D46] hover:bg-[#C93B3B] text-white'
                                      : compatible
                                      ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A]'
                                      : 'bg-[#241B14] text-[#6E5C4A] cursor-not-allowed'
                                  }`}
                                >
                                  {equipped ? '장착 중 (해제)' : compatible ? '장착' : '병종 불일치'}
                                </button>
                              )}

                              {isMasterSkill ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMasterSubView('SKILL');
                                    handleSwitchMainTab('MASTER');
                                  }}
                                  className="px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap bg-[#36291D] hover:bg-[#493727] border border-[#8F7043] text-[#F3DFB1] cursor-pointer"
                                >
                                  명장 강화 이동 →
                                </button>
                              ) : !isRegSk && promoCost ? (
                                <button
                                  type="button"
                                  disabled={!canPromo}
                                  onClick={() => onUpgradeSkill(hero.id, sid)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                                    canPromo
                                      ? 'bg-[#36291D] hover:bg-[#493727] border border-[#8F7043] text-[#F3DFB1] cursor-pointer'
                                      : 'bg-[#221A13] text-[#6A5A49] cursor-not-allowed'
                                  }`}
                                >
                                  {nextBadge ?? getSkillGradeBadgeLabel(lv + 1)} {isStageSkill ? '연마' : '승급'} ({promoCost.gold}은{promoCost.books > 0 ? `·${promoCost.books}석` : ''})
                                </button>
                              ) : (
                                <span
                                  className="text-[10px] font-bold"
                                  style={{ color: !hasLvSys ? '#8FD1A9' : isStageSkill ? '#F5D07B' : '#BA85E8' }}
                                >
                                  {isRegSk
                                    ? '특수 병종 전용'
                                    : !hasLvSys
                                    ? '레벨 없음 (고정)'
                                    : isStageSkill
                                    ? `${lv}단계 극의`
                                    : '전설 Lv.5 극의'}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {abilitySubTab === 'FORMATION' && (
                  /* ABILITY -> '진형' Sub-Tab (8 Formations + Grade System C -> B -> A -> S -> SS) */
                  <div data-testid="hero-formation-tab" className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto pr-1 overscroll-contain">
                    <div className="p-2.5 rounded border border-[#6E5333] bg-[#1C140F] flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5">
                          <span>현재 진형: {FORMATIONS[heroFormId].name}</span>
                          <span
                            className="px-1.5 py-0.5 rounded bg-[#140F0B] border text-[10px] font-mono-num"
                            style={{ color: heroFormGrade.color, borderColor: `${heroFormGrade.color}88` }}
                          >
                            {heroFormGrade.label}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-[#C8B8A0]">
                          {heroSlot?.row === 'BACK'
                            ? FORMATIONS[heroFormId].backBonusLabel
                            : FORMATIONS[heroFormId].frontBonusLabel}{' '}
                          · {heroFormGrade.bonusDesc}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowSquadModal(true)}
                        className="px-2.5 py-1 rounded border border-[#8F7043] bg-[#2D2117] hover:bg-[#3E2E20] text-[11px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                      >
                        8인 출정 배치판
                      </button>
                    </div>

                    <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2">
                      {FORMATION_ORDER.map((fid) => {
                        const f = FORMATIONS[fid];
                        const fLv = formationLevels?.[fid] ?? 1;
                        const gradeDef = getFormationGradeDef(fLv);
                        const nextGradeDef = fLv < MAX_FORMATION_LEVEL ? getFormationGradeDef(fLv + 1) : null;
                        const upCost = getFormationUpgradeCost(fLv);
                        const canUp =
                          upCost !== null &&
                          gold >= upCost.gold &&
                          wood >= upCost.wood &&
                          stone >= upCost.stone;
                        const isSelected = heroFormId === fid;

                        return (
                          <div
                            key={fid}
                            className={`p-2.5 rounded border flex flex-col justify-between gap-1.5 ${
                              isSelected
                                ? 'bg-[#1A293B] border-[#66C7FF]'
                                : 'bg-[#19120D] border-[#4A3829]'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-xs font-bold text-[#F5ECD9] truncate">
                                    {FORMATION_SHORT_NAME[fid].glyph} {f.name}
                                  </span>
                                  <span
                                    className="px-1.5 py-0.5 rounded bg-[#120D09] border text-[10px] font-mono-num font-bold shrink-0"
                                    style={{ color: gradeDef.color, borderColor: `${gradeDef.color}88` }}
                                  >
                                    {gradeDef.grade}등급
                                  </span>
                                </div>
                                <span className="text-[10px] text-[#D4A853] shrink-0">{f.roleTag}</span>
                              </div>
                              <div className="text-[10px] text-[#B7A68F]">{f.subtitle}</div>
                              <div className="text-[10px] font-mono-num text-[#75D488]">
                                전열: {f.frontBonusLabel}
                              </div>
                              <div className="text-[10px] font-mono-num text-[#7CC4FA]">
                                후열: {f.backBonusLabel}
                              </div>
                              <div className="text-[10px] text-[#9E8B74]">
                                유리: {f.beatsList.map((id) => FORMATIONS[id].name.split(' ')[0]).join('·')} / 불리:{' '}
                                {f.weakToList.map((id) => FORMATIONS[id].name.split(' ')[0]).join('·')}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                              <button
                                type="button"
                                onClick={() => onChangeHeroFormation(hero.id, fid)}
                                className={`px-2.5 py-1 rounded text-[10.5px] font-bold cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#0E8AE0] text-white'
                                    : 'bg-[#2C2117] hover:bg-[#3F2E1F] text-[#F3DFB1] border border-[#6E5333]'
                                }`}
                              >
                                {isSelected ? '적용 중' : '진형 선택'}
                              </button>

                              {upCost && nextGradeDef ? (
                                <button
                                  type="button"
                                  disabled={!canUp}
                                  onClick={() => onUpgradeFormationDoctrine(fid)}
                                  className={`px-2.5 py-1 rounded text-[10px] font-bold whitespace-nowrap ${
                                    canUp
                                      ? 'bg-[#2E7D46] hover:bg-[#399756] text-white cursor-pointer'
                                      : 'bg-[#261D15] text-[#6E5C4B] cursor-not-allowed'
                                  }`}
                                >
                                  {nextGradeDef.grade}등급 승급 ({upCost.gold}은·{upCost.wood}목·{upCost.stone}석)
                                </button>
                              ) : (
                                <span className="text-[10.5px] font-bold text-[#FF6B4A]">SS 최고등급</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: 장비 (깃발 · 무기 장착 & 10대 정규 병종 편성) */}
            {resolvedActiveTab === 'TREASURE' && (() => {
              const eqFlagInst = hero.equippedItems.TROOP
                ? inventory.find((i) => i.instanceId === hero.equippedItems.TROOP)
                : undefined;
              const eqFlagTpl = eqFlagInst ? ITEM_TEMPLATES[eqFlagInst.templateId] : undefined;
              const eqFlagStats = eqFlagTpl ? getItemStatsWithUpgrade(eqFlagTpl.id) : null;

              const eqWeaponInst = hero.equippedItems.WEAPON
                ? inventory.find((i) => i.instanceId === hero.equippedItems.WEAPON)
                : undefined;
              const eqWeaponTpl = eqWeaponInst ? ITEM_TEMPLATES[eqWeaponInst.templateId] : undefined;
              const eqWeaponStats = eqWeaponTpl ? getItemStatsWithUpgrade(eqWeaponTpl.id) : null;

              const eqArmorInst = hero.equippedItems.ARMOR
                ? inventory.find((i) => i.instanceId === hero.equippedItems.ARMOR)
                : undefined;
              const eqArmorTpl = eqArmorInst ? ITEM_TEMPLATES[eqArmorInst.templateId] : undefined;
              const eqArmorStats = eqArmorTpl ? getItemStatsWithUpgrade(eqArmorTpl.id) : null;

              return (
                <div className={`flex-1 min-h-0 flex flex-col ${compact ? 'gap-1.5' : 'gap-2'} overflow-hidden`}>
                  {/* Header with Troop Aptitude */}
                  <div className="px-2 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex flex-wrap items-center justify-between gap-1 shrink-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#E6CE9E]">
                      <Flag className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>장비 · 무기 · 방어구 · 서적 · 투구 · 장갑 · 배 · 전마 &amp; 군기</span>
                    </div>
                    <div className="text-[10px] text-[#C5B49C] flex items-center gap-1.5 font-mono-num">
                      <span>적성:</span>
                      {(['SPEAR', 'CAVALRY', 'ARCHER', 'STRATEGIST', 'GUARDIAN'] as const).map((fam) => (
                        <span key={fam}>
                          {TROOP_FAMILY_NAMES[fam].replace('계', '')}
                          <strong
                            className={
                              tpl.aptitude[fam] === 'S' ? 'text-[#F0C869] ml-0.5' : 'text-[#EAE2D3] ml-0.5'
                            }
                          >
                            {tpl.aptitude[fam]}
                          </strong>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Scrollable Flag Equipment + 10-Class Switcher Body */}
                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-2.5 pr-1">
                    {/* Equipped Flag Showcase */}
                    <div className="rounded-lg border border-[#7E613B] bg-[#1C140F] p-2.5 flex items-center justify-between gap-2.5">
                      {eqFlagInst && eqFlagTpl && eqFlagStats ? (
                        <>
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <ItemArt
                              src={eqFlagTpl.imageUrl}
                              slot="TROOP"
                              isFlag
                              name={eqFlagTpl.name}
                              rarity={eqFlagTpl.rarity}
                              size={compact ? 'xs' : 'sm'}
                            />
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="text-xs font-bold truncate"
                                  style={{ color: RARITY_COLORS[eqFlagTpl.rarity] }}
                                >
                                  {eqFlagTpl.name}
                                </span>
                                <span className="text-[10px] text-[#D4A853] font-semibold shrink-0">
                                  · {cls.name}({cls.hanja})
                                </span>
                              </div>
                              <div className="text-[10px] font-mono-num text-[#DFD1BC] flex flex-wrap gap-1">
                                {Object.entries(eqFlagStats).map(([k, v]) => (
                                  <span key={k} className="px-1 py-0.5 rounded bg-black/35 border border-white/10">
                                    {k.toUpperCase()}+{v}
                                  </span>
                                ))}
                              </div>
                              {eqFlagTpl.specialEffect && (
                                <div className="text-[10px] text-[#6AD19E] truncate">{eqFlagTpl.specialEffect}</div>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onEquipItem(hero.id, 'TROOP', undefined)}
                            className="px-2.5 py-1 rounded border border-[#5C3A38] bg-[#291717] hover:bg-[#3B1E1E] text-[10.5px] font-semibold text-[#F0A095] cursor-pointer shrink-0"
                          >
                            해제
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center justify-between gap-2 w-full">
                          <div className="flex items-center gap-2 text-[11px] text-[#B7A68F]">
                            <Flag className="w-4 h-4 text-[#8D6E42] shrink-0" />
                            <span>
                              장착된 깃발 없음 · 기본 편성 <strong className="text-[#F3DFB1]">{cls.name}({cls.hanja})</strong>
                            </span>
                          </div>
                          <span className="text-[10px] text-[#8C7B65] shrink-0">아래에서 깃발 선택</span>
                        </div>
                      )}
                    </div>

                    {/* Equipped Weapon Showcase + Owned Weapons */}
                    <div
                      data-testid="hero-weapon-equip-section"
                      className="rounded-lg border border-[#7E613B] bg-[#1A130E] p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        {eqWeaponInst && eqWeaponTpl && eqWeaponStats ? (
                          <>
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => setTreasureDetailTpl(eqWeaponTpl)}
                                title={`${eqWeaponTpl.name} 보물 정보 보기`}
                                className="shrink-0 cursor-pointer hover:scale-[1.05] transition-transform"
                              >
                                <ItemArt
                                  src={eqWeaponTpl.imageUrl}
                                  slot="WEAPON"
                                  weaponType={eqWeaponTpl.weaponType}
                                  name={eqWeaponTpl.name}
                                  rarity={eqWeaponTpl.rarity}
                                  size={compact ? 'xs' : 'sm'}
                                />
                              </button>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => setTreasureDetailTpl(eqWeaponTpl)}
                                    className="text-xs font-bold truncate hover:underline cursor-pointer"
                                    style={{ color: RARITY_COLORS[eqWeaponTpl.rarity] }}
                                  >
                                    {eqWeaponTpl.name}
                                  </button>
                                  <span className="text-[10px] text-[#F3CA67] font-semibold shrink-0">
                                    · 장착 무기
                                  </span>
                                </div>
                                <div className="text-[10px] font-mono-num text-[#DFD1BC] flex flex-wrap gap-1">
                                  {Object.entries(eqWeaponStats).map(([k, v]) => (
                                    <span key={k} className="px-1 py-0.5 rounded bg-black/35 border border-white/10">
                                      {k.toUpperCase()}+{v}
                                    </span>
                                  ))}
                                </div>
                                {eqWeaponTpl.treasureSkills && eqWeaponTpl.treasureSkills.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1">
                                    {eqWeaponTpl.treasureSkills.map((sk) => (
                                      <button
                                        key={sk.id}
                                        type="button"
                                        onClick={() =>
                                          setTreasureSkillState({ template: eqWeaponTpl, skillId: sk.id })
                                        }
                                        className="px-2 py-0.5 rounded text-[10px] font-extrabold text-[#F5FFF7] border border-[#4FA872] hover:brightness-110 cursor-pointer"
                                        style={{
                                          background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                        }}
                                      >
                                        {sk.name}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onEquipItem(hero.id, 'WEAPON', undefined)}
                              className="px-2.5 py-1 rounded border border-[#5C3A38] bg-[#291717] hover:bg-[#3B1E1E] text-[10.5px] font-semibold text-[#F0A095] cursor-pointer shrink-0"
                            >
                              해제
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center justify-between gap-2 w-full">
                            <div className="flex items-center gap-2 text-[11px] text-[#B7A68F]">
                              <Swords className="w-4 h-4 text-[#D4A853] shrink-0" />
                              <span>장착된 무기 없음 · 명품 병기 착용 시 능력치 &amp; 고유 효과 발동</span>
                            </div>
                            <span className="text-[10px] text-[#8C7B65] shrink-0">보유 {ownedWeapons.length}점</span>
                          </div>
                        )}
                      </div>

                      {ownedWeapons.length > 0 ? (
                        <div className="grid grid-cols-1 @md:grid-cols-2 gap-1.5 pt-1.5 border-t border-[#3B2C1F]">
                          {ownedWeapons.map((wItem) => {
                            const wTpl = ITEM_TEMPLATES[wItem.templateId];
                            if (!wTpl) return null;
                            const ownerId = equippedOwnerMap.get(wItem.instanceId);
                            const isEquippedHere = ownerId === hero.id;
                            const ownerName = ownerId ? HERO_TEMPLATES[ownerId]?.name : null;
                            const wStats = getItemStatsWithUpgrade(wTpl.id);

                            return (
                              <div
                                key={wItem.instanceId}
                                className={`flex items-center gap-2 p-1.5 rounded-md border text-left transition-all ${
                                  isEquippedHere
                                    ? 'bg-[#362717] border-[#F2CE74] ring-1 ring-[#F2CE74]/40'
                                    : 'bg-[#221912] border-[#4A3829] hover:border-[#D4A853]'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setTreasureDetailTpl(wTpl)}
                                  title={`${wTpl.name} 보물 정보 보기`}
                                  className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                                >
                                  <ItemArt
                                    src={wTpl.imageUrl}
                                    slot="WEAPON"
                                    weaponType={wTpl.weaponType}
                                    name={wTpl.name}
                                    rarity={wTpl.rarity}
                                    size="xs"
                                  />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onEquipItem(
                                      hero.id,
                                      'WEAPON',
                                      isEquippedHere ? undefined : wItem.instanceId
                                    )
                                  }
                                  className="min-w-0 flex-1 text-left cursor-pointer"
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span
                                      className="text-[11px] font-bold truncate"
                                      style={{ color: RARITY_COLORS[wTpl.rarity] }}
                                    >
                                      {wTpl.name}
                                    </span>
                                    <span className="text-[10px] font-semibold text-[#DFD1BC] shrink-0">
                                      {isEquippedHere ? '해제' : ownerName ? `${ownerName} 착용` : '장착'}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-[#F5C469] truncate">
                                    {wTpl.weaponFeatureTitle ?? wTpl.specialEffect}
                                  </div>
                                  <div className="text-[10px] font-mono-num text-[#B7A68F] truncate">
                                    {Object.entries(wStats)
                                      .map(([k, v]) => `${k.toUpperCase()}+${v}`)
                                      .join(' ')}
                                  </div>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-[10.5px] text-[#8C7B65] pt-1 border-t border-[#3B2C1F]">
                          보유 중인 무기가 없습니다. [상점 → 보물 상점]에서 근접·원거리·지력 무기를 구입해 장착하세요.
                        </div>
                      )}
                    </div>

                    {/* Equipped Armor Showcase + Owned Armors */}
                    <div
                      data-testid="hero-armor-equip-section"
                      className="rounded-lg border border-[#5D7B8F]/70 bg-[#14181E] p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        {eqArmorInst && eqArmorTpl && eqArmorStats ? (
                          <>
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => setTreasureDetailTpl(eqArmorTpl)}
                                title={`${eqArmorTpl.name} 보물 정보 보기`}
                                className="shrink-0 cursor-pointer hover:scale-[1.05] transition-transform"
                              >
                                <ItemArt
                                  src={eqArmorTpl.imageUrl}
                                  slot="ARMOR"
                                  weaponType={eqArmorTpl.weaponType}
                                  name={eqArmorTpl.name}
                                  rarity={eqArmorTpl.rarity}
                                  size={compact ? 'xs' : 'sm'}
                                />
                              </button>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => setTreasureDetailTpl(eqArmorTpl)}
                                    className="text-xs font-bold truncate hover:underline cursor-pointer"
                                    style={{ color: RARITY_COLORS[eqArmorTpl.rarity] }}
                                  >
                                    {eqArmorTpl.name}
                                  </button>
                                  <span className="text-[10px] text-[#7DD3FC] font-semibold shrink-0">
                                    · 장착 방어구
                                  </span>
                                </div>
                                <div className="text-[10px] font-mono-num text-[#DFD1BC] flex flex-wrap gap-1">
                                  {Object.entries(eqArmorStats).map(([k, v]) => (
                                    <span key={k} className="px-1 py-0.5 rounded bg-black/35 border border-white/10">
                                      {k.toUpperCase()}+{v}
                                    </span>
                                  ))}
                                </div>
                                {eqArmorTpl.treasureSkills && eqArmorTpl.treasureSkills.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1">
                                    {eqArmorTpl.treasureSkills.map((sk) => (
                                      <button
                                        key={sk.id}
                                        type="button"
                                        onClick={() =>
                                          setTreasureSkillState({ template: eqArmorTpl, skillId: sk.id })
                                        }
                                        className="px-2 py-0.5 rounded text-[10px] font-extrabold text-[#F5FFF7] border border-[#4FA872] hover:brightness-110 cursor-pointer"
                                        style={{
                                          background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                        }}
                                      >
                                        {sk.name}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onEquipItem(hero.id, 'ARMOR', undefined)}
                              className="px-2.5 py-1 rounded border border-[#5C3A38] bg-[#291717] hover:bg-[#3B1E1E] text-[10.5px] font-semibold text-[#F0A095] cursor-pointer shrink-0"
                            >
                              해제
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center justify-between gap-2 w-full">
                            <div className="flex items-center gap-2 text-[11px] text-[#B7A68F]">
                              <Shield className="w-4 h-4 text-[#7DD3FC] shrink-0" />
                              <span>장착된 방어구 없음 · 중갑·경갑·도포·방패갑 착용 시 피격 경감 &amp; 호신술 개방</span>
                            </div>
                            <span className="text-[10px] text-[#8C7B65] shrink-0">보유 {ownedArmors.length}점</span>
                          </div>
                        )}
                      </div>

                      {ownedArmors.length > 0 ? (
                        <div className="grid grid-cols-1 @md:grid-cols-2 gap-1.5 pt-1.5 border-t border-[#283340]">
                          {ownedArmors.map((aItem) => {
                            const aTpl = ITEM_TEMPLATES[aItem.templateId];
                            if (!aTpl) return null;
                            const ownerId = equippedOwnerMap.get(aItem.instanceId);
                            const isEquippedHere = ownerId === hero.id;
                            const ownerName = ownerId ? HERO_TEMPLATES[ownerId]?.name : null;
                            const aStats = getItemStatsWithUpgrade(aTpl.id);

                            return (
                              <div
                                key={aItem.instanceId}
                                className={`flex items-center gap-2 p-1.5 rounded-md border text-left transition-all ${
                                  isEquippedHere
                                    ? 'bg-[#1D2D3B] border-[#7DD3FC] ring-1 ring-[#7DD3FC]/40'
                                    : 'bg-[#182028] border-[#313D4C] hover:border-[#7DD3FC]'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setTreasureDetailTpl(aTpl)}
                                  title={`${aTpl.name} 보물 정보 보기`}
                                  className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                                >
                                  <ItemArt
                                    src={aTpl.imageUrl}
                                    slot="ARMOR"
                                    weaponType={aTpl.weaponType}
                                    name={aTpl.name}
                                    rarity={aTpl.rarity}
                                    size="xs"
                                  />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onEquipItem(
                                      hero.id,
                                      'ARMOR',
                                      isEquippedHere ? undefined : aItem.instanceId
                                    )
                                  }
                                  className="min-w-0 flex-1 text-left cursor-pointer"
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span
                                      className="text-[11px] font-bold truncate"
                                      style={{ color: RARITY_COLORS[aTpl.rarity] }}
                                    >
                                      {aTpl.name}
                                    </span>
                                    <span className="text-[10px] font-semibold text-[#DFD1BC] shrink-0">
                                      {isEquippedHere ? '해제' : ownerName ? `${ownerName} 착용` : '장착'}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-[#7DD3FC] truncate">
                                    {aTpl.weaponFeatureTitle ?? aTpl.specialEffect}
                                  </div>
                                  <div className="text-[10px] font-mono-num text-[#B7A68F] truncate">
                                    {Object.entries(aStats)
                                      .map(([k, v]) => `${k.toUpperCase()}+${v}`)
                                      .join(' ')}
                                  </div>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-[10.5px] text-[#8C7B65] pt-1 border-t border-[#283340]">
                          보유 중인 방어구가 없습니다. [상점 → 보물 상점 → 방어구]에서 중갑·경갑·도포 등을 구입해 장착하세요.
                        </div>
                      )}
                    </div>

                    {/* 5 New Treasure Slots: 서적 · 투구 · 장갑 · 배 · 전마 */}
                    {(
                      [
                        {
                          slot: 'BOOK' as const,
                          title: '서적',
                          emptyText: '장착된 서적 없음 · 책략·치유 강화 & 턴 기력 회복',
                          accent: '#7DD3FC',
                          borderClass: 'border-[#4D6D8C]/70 bg-[#131922]',
                          icon: <BookOpen className="w-3.5 h-3.5 text-[#7DD3FC] shrink-0" />,
                        },
                        {
                          slot: 'HELMET' as const,
                          title: '투구',
                          emptyText: '장착된 투구 없음 · 피격·치명 피해 경감 & 상태이상 저항',
                          accent: '#F5C469',
                          borderClass: 'border-[#7E613B]/75 bg-[#1B1510]',
                          icon: <Crown className="w-3.5 h-3.5 text-[#F5C469] shrink-0" />,
                        },
                        {
                          slot: 'GAUNTLET' as const,
                          title: '장갑',
                          emptyText: '장착된 장갑 없음 · 방어 관통·치명·반격·흡혈 강화',
                          accent: '#FCA5A5',
                          borderClass: 'border-[#7D4A42]/75 bg-[#1C1414]',
                          icon: <Flame className="w-3.5 h-3.5 text-[#FCA5A5] shrink-0" />,
                        },
                        {
                          slot: 'SHIP' as const,
                          title: '배',
                          emptyText: '장착된 배 없음 · 여울 도하 이동1 & 수전 공방 상승',
                          accent: '#60A5FA',
                          borderClass: 'border-[#3E648A]/75 bg-[#121924]',
                          icon: <Compass className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />,
                        },
                        {
                          slot: 'HORSE' as const,
                          title: '전마',
                          emptyText: '장착된 전마 없음 · 기동력·험지 돌파 & 평지 돌격 강화',
                          accent: '#F5B041',
                          borderClass: 'border-[#8B5E34]/80 bg-[#1D140E]',
                          icon: <Sparkles className="w-3.5 h-3.5 text-[#F5B041] shrink-0" />,
                        },
                      ] as const
                    ).map((cfg) => {
                      const eqInst = hero.equippedItems[cfg.slot]
                        ? inventory.find((i) => i.instanceId === hero.equippedItems[cfg.slot])
                        : undefined;
                      const eqTpl = eqInst ? ITEM_TEMPLATES[eqInst.templateId] : undefined;
                      const eqStats = eqTpl ? getItemStatsWithUpgrade(eqTpl.id) : null;
                      const ownedSlotItems = inventory.filter(
                        (i) => ITEM_TEMPLATES[i.templateId]?.slot === cfg.slot
                      );

                      return (
                        <div
                          key={cfg.slot}
                          data-testid={`hero-${cfg.slot.toLowerCase()}-equip-section`}
                          className={`rounded-lg border ${cfg.borderClass} ${ownedSlotItems.length === 0 && !eqTpl ? 'px-2.5 py-1.5' : 'p-2.5 space-y-2'}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            {eqInst && eqTpl && eqStats ? (
                              <>
                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                  <button
                                    type="button"
                                    onClick={() => setTreasureDetailTpl(eqTpl)}
                                    title={`${eqTpl.name} 보물 정보 보기`}
                                    className="shrink-0 cursor-pointer hover:scale-[1.05] transition-transform"
                                  >
                                    <ItemArt
                                      src={eqTpl.imageUrl}
                                      slot={cfg.slot}
                                      weaponType={eqTpl.weaponType}
                                      name={eqTpl.name}
                                      rarity={eqTpl.rarity}
                                      size={compact ? 'xs' : 'sm'}
                                    />
                                  </button>
                                  <div className="min-w-0 flex-1 space-y-1">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <button
                                        type="button"
                                        onClick={() => setTreasureDetailTpl(eqTpl)}
                                        className="text-xs font-bold truncate hover:underline cursor-pointer"
                                        style={{ color: RARITY_COLORS[eqTpl.rarity] }}
                                      >
                                        {eqTpl.name}
                                      </button>
                                      <span className="text-[10px] font-semibold shrink-0" style={{ color: cfg.accent }}>
                                        · 장착 {cfg.title}
                                      </span>
                                    </div>
                                    <div className="text-[10px] font-mono-num text-[#DFD1BC] flex flex-wrap gap-1">
                                      {Object.entries(eqStats).map(([k, v]) => (
                                        <span key={k} className="px-1 py-0.5 rounded bg-black/35 border border-white/10">
                                          {k.toUpperCase()}+{v}
                                        </span>
                                      ))}
                                    </div>
                                    {eqTpl.treasureSkills && eqTpl.treasureSkills.length > 0 && (
                                      <div className="flex flex-wrap items-center gap-1">
                                        {eqTpl.treasureSkills.map((sk) => (
                                          <button
                                            key={sk.id}
                                            type="button"
                                            onClick={() =>
                                              setTreasureSkillState({ template: eqTpl, skillId: sk.id })
                                            }
                                            className="px-2 py-0.5 rounded text-[10px] font-extrabold text-[#F5FFF7] border border-[#4FA872] hover:brightness-110 cursor-pointer"
                                            style={{
                                              background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                            }}
                                          >
                                            {sk.name}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onEquipItem(hero.id, cfg.slot, undefined)}
                                  className="px-2.5 py-1 rounded border border-[#5C3A38] bg-[#291717] hover:bg-[#3B1E1E] text-[10.5px] font-semibold text-[#F0A095] cursor-pointer shrink-0"
                                >
                                  해제
                                </button>
                              </>
                            ) : (
                              <div className="flex items-center justify-between gap-2 w-full">
                                <div className="flex items-center gap-2 text-[11px] text-[#B7A68F] min-w-0">
                                  {cfg.icon}
                                  <span className="truncate">{cfg.emptyText}</span>
                                </div>
                                <span className="text-[10px] text-[#8C7B65] shrink-0">보유 {ownedSlotItems.length}점</span>
                              </div>
                            )}
                          </div>

                          {ownedSlotItems.length > 0 && (
                            <div className="grid grid-cols-1 @md:grid-cols-2 gap-1.5 pt-1.5 border-t border-white/10">
                              {ownedSlotItems.map((sItem) => {
                                const sTpl = ITEM_TEMPLATES[sItem.templateId];
                                if (!sTpl) return null;
                                const ownerId = equippedOwnerMap.get(sItem.instanceId);
                                const isEquippedHere = ownerId === hero.id;
                                const ownerName = ownerId ? HERO_TEMPLATES[ownerId]?.name : null;
                                const sStats = getItemStatsWithUpgrade(sTpl.id);

                                return (
                                  <div
                                    key={sItem.instanceId}
                                    className={`flex items-center gap-2 p-1.5 rounded-md border text-left transition-all ${
                                      isEquippedHere
                                        ? 'bg-[#2C2518] border-[#F2CE74] ring-1 ring-[#F2CE74]/40'
                                        : 'bg-[#171A21] border-[#343B49] hover:border-[#D4A853]'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => setTreasureDetailTpl(sTpl)}
                                      title={`${sTpl.name} 보물 정보 보기`}
                                      className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                                    >
                                      <ItemArt
                                        src={sTpl.imageUrl}
                                        slot={cfg.slot}
                                        weaponType={sTpl.weaponType}
                                        name={sTpl.name}
                                        rarity={sTpl.rarity}
                                        size="xs"
                                      />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onEquipItem(
                                          hero.id,
                                          cfg.slot,
                                          isEquippedHere ? undefined : sItem.instanceId
                                        )
                                      }
                                      className="min-w-0 flex-1 text-left cursor-pointer"
                                    >
                                      <div className="flex items-center justify-between gap-1">
                                        <span
                                          className="text-[11px] font-bold truncate"
                                          style={{ color: RARITY_COLORS[sTpl.rarity] }}
                                        >
                                          {sTpl.name}
                                        </span>
                                        <span className="text-[10px] font-semibold text-[#DFD1BC] shrink-0">
                                          {isEquippedHere ? '해제' : ownerName ? `${ownerName} 착용` : '장착'}
                                        </span>
                                      </div>
                                      <div className="text-[10px] truncate" style={{ color: cfg.accent }}>
                                        {sTpl.weaponFeatureTitle ?? sTpl.specialEffect}
                                      </div>
                                      <div className="text-[10px] font-mono-num text-[#B7A68F] truncate">
                                        {Object.entries(sStats)
                                          .map(([k, v]) => `${k.toUpperCase()}+${v}`)
                                          .join(' ')}
                                      </div>
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {/* Assigned Special Regiment Readout */}
                    <div
                      className={`rounded-lg border p-2.5 space-y-1 ${
                        assignedSpecialReg?.isHeirloom
                          ? 'border-[#55B985]/80 bg-[#122218]'
                          : 'border-[#5D4632] bg-[#18120D]/95'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-[#D4A853]" />
                          <span>
                            전담 특수 병종:{' '}
                            {assignedSpecialReg
                              ? `${assignedSpecialReg.def.name} (${assignedSpecialReg.def.hanja}) Lv.${assignedSpecialReg.state.level}`
                              : '미배속 ([병종] 탭에서 1인 전담 배속)'}
                          </span>
                        </span>
                        {assignedSpecialReg && (
                          <span
                            className={`text-[10px] font-bold ${
                              assignedSpecialReg.isHeirloom ? 'text-[#75E2A6]' : 'text-[#C8B290]'
                            }`}
                          >
                            {assignedSpecialReg.isHeirloom ? '전승 특수 전략 발동' : '일반 공용 지휘'}
                          </span>
                        )}
                      </div>
                      {assignedSpecialReg && (
                        <div className="text-[10.5px] text-[#C8B79E]">
                          {assignedSpecialReg.isHeirloom
                            ? `${assignedSpecialReg.def.heirloomFeatureName} — ${assignedSpecialReg.def.heirloomFeatureDesc}`
                            : `${assignedSpecialReg.def.bonusSummary} (전담 배속은 1장수 1병종만 가능)`}
                        </div>
                      )}
                    </div>

                    {/* Owned Troop Flags Grid */}
                    <div className="rounded-lg border border-[#5D4632] bg-[#18120D]/95 p-2 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#F3DFB1] flex items-center gap-1.5">
                          <Flag className="w-3.5 h-3.5 text-[#D4A853]" />
                          보유 군기(깃발) 장착 ({ownedTroopFlags.length})
                        </span>
                        <span className="text-[10px] text-[#B7A68F]">
                          장착 시 해당 군기 병종으로 편성됩니다
                        </span>
                      </div>

                      {ownedTroopFlags.length === 0 ? (
                        <div className="text-[10.5px] text-[#8C7B65] py-2 text-center">
                          보유 중인 병종 군기(깃발)가 없습니다. [출정] 전투 전리품으로 정예·전설 군기를 획득할 수 있습니다.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 @md:grid-cols-2 gap-1.5">
                          {ownedTroopFlags.map((flagItem) => {
                            const flagTpl = ITEM_TEMPLATES[flagItem.templateId];
                            if (!flagTpl) return null;
                            const allowedForHero = canHeroUseExclusiveItem(hero.id, flagTpl.id);
                            const exclusiveName = flagTpl.exclusiveHeroId
                              ? HERO_TEMPLATES[flagTpl.exclusiveHeroId]?.name ?? flagTpl.exclusiveHeroId
                              : null;
                            const ownerId = equippedOwnerMap.get(flagItem.instanceId);
                            const isEquippedHere = ownerId === hero.id;
                            const ownerName = ownerId ? HERO_TEMPLATES[ownerId]?.name : null;
                            const flagStats = getItemStatsWithUpgrade(flagTpl.id);
                            const grantedCls = flagTpl.grantsTroopClass ? TROOP_CLASSES[flagTpl.grantsTroopClass] : null;

                            return (
                              <button
                                key={flagItem.instanceId}
                                type="button"
                                disabled={!allowedForHero && !isEquippedHere}
                                onClick={() =>
                                  onEquipItem(
                                    hero.id,
                                    'TROOP',
                                    isEquippedHere ? undefined : flagItem.instanceId
                                  )
                                }
                                className={`flex items-center gap-2 p-1.5 rounded-md border text-left transition-all ${
                                  !allowedForHero && !isEquippedHere
                                    ? 'bg-[#19130E] border-[#382B20] opacity-55 cursor-not-allowed'
                                    : isEquippedHere
                                    ? 'bg-[#362717] border-[#F2CE74] ring-1 ring-[#F2CE74]/40 cursor-pointer'
                                    : 'bg-[#221912] border-[#4A3829] hover:border-[#D4A853] cursor-pointer'
                                }`}
                              >
                                <ItemArt
                                  src={flagTpl.imageUrl}
                                  slot="TROOP"
                                  isFlag
                                  name={flagTpl.name}
                                  rarity={flagTpl.rarity}
                                  size="xs"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <span
                                      className="text-[11px] font-bold truncate"
                                      style={{ color: RARITY_COLORS[flagTpl.rarity] }}
                                    >
                                      {flagTpl.name}
                                    </span>
                                    <span className="text-[10px] font-semibold text-[#DFD1BC] shrink-0">
                                      {!allowedForHero && exclusiveName
                                        ? `${exclusiveName} 전용`
                                        : isEquippedHere
                                        ? '해제'
                                        : ownerName
                                        ? `${ownerName} 착용`
                                        : '장착'}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-[#E5BC66] truncate">
                                    {grantedCls ? `${grantedCls.name}(${grantedCls.hanja})` : '전술 군기'}
                                  </div>
                                  <div className="text-[10px] font-mono-num text-[#B7A68F] truncate">
                                    {Object.entries(flagStats)
                                      .map(([k, v]) => `${k.toUpperCase()}+${v}`)
                                      .join(' ')}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Quick 10-Troop Class Switcher */}
                    <div className="rounded-lg border border-[#4D3A2A] bg-[#16100C] p-2 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="font-bold text-[#E6CE9E]">10대 정규 병종 전환 · 해금</span>
                        <span className="font-mono-num text-[#B7A68F]">
                          은화 <strong className="text-[#F0C562]">{gold.toLocaleString()}</strong> · 교본{' '}
                          <strong className="text-[#5ED098]">{classManuals}</strong>
                        </span>
                      </div>
                      <div className="grid grid-cols-2 @xl:grid-cols-5 gap-1">
                        {Object.values(TROOP_CLASSES).map((c) => {
                          const isCurrent = activeTroopClass === c.id;
                          const isUnlocked = hero.unlockedClasses.includes(c.id);
                          const allowed = canHeroUseExclusiveTroopClass(hero.id, c.id);
                          const canAfford = gold >= c.goldCost && classManuals >= c.manualCost;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              disabled={isCurrent || !allowed || (!isUnlocked && !canAfford)}
                              onClick={() => onChangeOrPromoteClass(hero.id, c.id)}
                              className={`px-2 py-1 rounded border text-left transition-colors ${
                                isCurrent
                                  ? 'bg-[#362717] border-[#F2CE74] text-[#F5E6C8] cursor-default'
                                  : isUnlocked
                                  ? 'bg-[#211811] border-[#5D4632] hover:border-[#D4A853] text-[#DFD1BC] cursor-pointer'
                                  : canAfford && allowed
                                  ? 'bg-[#1D1712] border-[#6E5333] hover:border-[#E5BC66] text-[#D4A853] cursor-pointer'
                                  : 'bg-[#15110E] border-[#33271D] text-[#766654] cursor-not-allowed'
                              }`}
                              title={`${c.name} (${c.hanja}) · ${c.uniqueMechanic}`}
                            >
                              <div className="text-[10.5px] font-bold truncate">
                                {c.name}
                              </div>
                              <div className="text-[9px] font-mono-num truncate opacity-85">
                                {isCurrent ? '적용 중' : isUnlocked ? '전환' : `${c.goldCost}은·교${c.manualCost}`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* TAB 3: 명장 (공손찬 전용 명장 시스템) */}
            {resolvedActiveTab === 'MASTER' && masterEligible && (
              <div data-testid="master-ui-panel" className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                {/* Top Sub-tabs ('명장 스킬' | '등급') + Book Count + '초기화' */}
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#5C4532]">
                  <div className="flex items-center gap-1 p-0.5 rounded bg-[#18120D] border border-[#4B392A]">
                    {(
                      [
                        { id: 'SKILL', label: '명장 스킬' },
                        { id: 'RANK', label: '등급' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMasterSubView(m.id)}
                        className={`px-3.5 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                          masterSubView === m.id
                            ? 'bg-gradient-to-b from-[#6B502C] to-[#49351C] border border-[#D4A853] text-[#FAF0DC]'
                            : 'text-[#C8B8A0] hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-mono-num">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#15100C] border border-[#4E3C2B] text-[#F5D689]">
                      <BookOpen className="w-3.5 h-3.5 text-[#7CB7F2]" />
                      <span>명장비결 {masterBooks.toLocaleString()}</span>
                    </span>
                    <button
                      type="button"
                      disabled={gongsunRank === 0 && gongsunSkillLv === 1}
                      onClick={() => {
                        if (!onResetGongsunMaster) return;
                        setMasterFeedback(onResetGongsunMaster());
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                        gongsunRank > 0 || gongsunSkillLv > 1
                          ? 'border-[#8F7043] bg-[#2D2218] hover:bg-[#3F2F20] text-[#F3DFB1] cursor-pointer'
                          : 'border-[#3A2D21] bg-[#19120D] text-[#6E5C4A] cursor-not-allowed'
                      }`}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>초기화</span>
                    </button>
                  </div>
                </div>

                {masterFeedback && (
                  <div className="shrink-0 px-3 py-1.5 rounded border border-[#D4A853]/65 bg-[#241B12] text-xs font-semibold text-[#F6E4BA]">
                    {masterFeedback}
                  </div>
                )}

                {masterSubView === 'SKILL' && (
                  <div data-testid="gongsun-master-skill-panel" className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-y-auto pr-1">
                    <div className="space-y-3">
                      {/* Ornamental Skill Header */}
                      <div className="flex items-center justify-center gap-3 py-1">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#9A7A49] to-[#D4A853]" />
                        <div className="flex items-center gap-2 text-sm font-bold text-[#F5D689] tracking-wide">
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                          <span>
                            {GONGSUNZAN_MASTER_SKILL_META.name} Lv.{gongsunSkillLv}
                          </span>
                          <span className="text-xs font-mono-num text-[#B7A68F]">/ {gongsunSkillCap}</span>
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#9A7A49] to-[#D4A853]" />
                      </div>

                      {/* Skill Description Card */}
                      <div className="p-3.5 rounded-lg border border-[#5B4532] bg-[#18120D]/90 space-y-2 text-center">
                        <div className="text-xs font-semibold text-[#A89680]">
                          (분노치 소모: {GONGSUNZAN_MASTER_SKILL_META.spCost})
                        </div>
                        <p className="text-xs @2xl:text-[13px] text-[#EDE1CB] leading-relaxed">
                          3칸 내 타깃에 시전하며 타깃 주변 2칸 내 적군에게 근접 공격(비적응 지형{' '}
                          <span className="font-mono-num font-bold text-[#4BE07A]">
                            {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                          </span>
                          /적응 지형{' '}
                          <span className="font-mono-num font-bold text-[#4BE07A]">
                            {gongsunSkillDef.adaptivePct.toFixed(1)}%
                          </span>
                          )을 발동합니다.
                        </p>
                        {gongsunSkillLv >= gongsunSkillCap && gongsunRank < GONGSUNZAN_MAX_RANK && (
                          <p className="text-[11px] font-semibold text-[#F5B041]">
                            현재 등급 레벨 상한(LV.{gongsunSkillCap}) 도달 — [등급] 승급 시 상한 확장
                          </p>
                        )}
                      </div>

                      {/* Ornamental Passive Divider */}
                      <div className="flex items-center justify-center gap-3 py-1">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#7E633B] to-[#C8A15A]" />
                        <div className="flex items-center gap-2 text-xs font-bold text-[#E6CE9E] tracking-wide">
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                          <span>패시브 효과</span>
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#7E633B] to-[#C8A15A]" />
                      </div>

                      <div className="p-3 rounded-lg border border-[#4E3C2B] bg-[#16100B] text-center space-y-1.5">
                        {gongsunSkillLv < 10 ? (
                          <div className="text-xs font-semibold text-[#9E8B74]">
                            미해금 (LV.10 달성 시 분노치 상한 +10 해금 · 10레벨 단위 누적 최대 +90)
                          </div>
                        ) : (
                          <>
                            <div className="text-xs font-bold text-[#4BE07A]">
                              분노치 상한 +{gongsunBonuses?.maxSpBonus ?? 0} 적용 중
                            </div>
                            <div className="text-[11px] text-[#C8B8A0]">
                              10레벨 단위 해금 ({Math.floor(gongsunSkillLv / 10)}/9단계 달성
                              {gongsunSkillLv < 90
                                ? ` · 다음 패시브: LV.${(Math.floor(gongsunSkillLv / 10) + 1) * 10}`
                                : ' · 전 단계 완료'}
                              )
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Bottom Action Controls */}
                    <div className="shrink-0 pt-2 border-t border-[#4B392A] flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSkillPreviewPage(Math.min(9, Math.max(1, Math.ceil(gongsunSkillLv / 10))));
                          setShowSkillPreviewModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
                      >
                        <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>미리보기</span>
                      </button>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          disabled={
                            !onUpgradeGongsunSkill ||
                            gongsunSkillLv >= gongsunSkillCap ||
                            masterBooks < gongsunNextBookCost
                          }
                          onClick={() => {
                            if (!onUpgradeGongsunSkill) return;
                            setMasterFeedback(onUpgradeGongsunSkill('ONE'));
                          }}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                            gongsunSkillLv < gongsunSkillCap && masterBooks >= gongsunNextBookCost
                              ? 'border-[#D4A853] bg-gradient-to-b from-[#7E5D30] to-[#563D1C] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                              : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#7CB7F2]" />
                          <span>
                            {gongsunSkillLv >= GONGSUNZAN_MAX_SKILL_LEVEL
                              ? '최대 레벨'
                              : gongsunSkillLv >= gongsunSkillCap
                              ? `상한 LV.${gongsunSkillCap}`
                              : `${gongsunNextBookCost} 1회 업그레이드`}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={!onUpgradeGongsunSkill || gongsunFastPlan.levelsGained <= 0}
                          onClick={() => {
                            if (!onUpgradeGongsunSkill) return;
                            setMasterFeedback(onUpgradeGongsunSkill('FAST'));
                          }}
                          className={`px-3.5 py-1.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                            gongsunFastPlan.levelsGained > 0
                              ? 'border-[#C89C4A] bg-gradient-to-b from-[#986B29] to-[#6E4917] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                              : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          {gongsunFastPlan.levelsGained > 0
                            ? `빠른 업그레이드 (+${gongsunFastPlan.levelsGained}LV)`
                            : '빠른 업그레이드'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {masterSubView === 'RANK' && (
                  <div data-testid="gongsun-master-rank-panel" className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-y-auto pr-1">
                    <div className="space-y-2.5">
                      {/* Promotion Preview Block */}
                      <div className="flex items-center justify-center gap-3 py-0.5">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#9A7A49] to-[#D4A853]" />
                        <div className="flex items-center gap-2 text-xs font-bold text-[#F5D689]">
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                          <span>{gongsunNextRankDef ? '승급 미리보기' : '최고 명장 등급 달성'}</span>
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#9A7A49] to-[#D4A853]" />
                      </div>

                      {gongsunNextRankDef ? (
                        <div className="p-3 rounded-lg border border-[#5B4532] bg-[#18120D] flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0 space-y-1.5 text-xs">
                            <div className="flex items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-[#2B2015] border border-[#7A5E39] text-[10px] font-bold text-[#E6CE9E] shrink-0">
                                명장 {gongsunNextRankDef.rank}/8
                              </span>
                              <span className="font-bold text-[#F5D689] truncate">
                                {gongsunNextRankDef.displayName}
                              </span>
                            </div>
                            <div className="text-[#EDE1CB]">
                              <span className="text-[#E6CE9E] font-semibold">명장 스킬: </span>
                              레벨 상한{' '}
                              <span className="font-mono-num">LV.{gongsunNextRankDef.prevSkillCap}</span> →{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                LV.{gongsunNextRankDef.nextSkillCap}
                              </span>
                            </div>
                            <div className="text-[#DFD1BC] leading-relaxed">
                              <span className="text-[#E6CE9E] font-semibold">새로운 특성: </span>
                              {gongsunNextRankDef.traitDescription}
                            </div>
                          </div>

                          {/* Required Shard / Faction Token Card */}
                          <div className="shrink-0 w-20 p-1.5 rounded border border-[#8F7043] bg-[#221912] flex flex-col items-center gap-1 text-center">
                            {gongsunNextRankDef.costType === 'SHARD' ? (
                              <>
                                <HeroPortrait
                                  src={tpl.portraitUrl}
                                  name={tpl.name}
                                  element={tpl.element}
                                  promotionTier={promoTier}
                                  gongsunMasterRank={gongsunRank}
                                  size="xs"
                                />
                                <div className="text-[10px] font-bold text-[#F3DFB1]">공손찬</div>
                                <div
                                  className={`text-[10.5px] font-mono-num font-bold ${
                                    mats >= gongsunNextRankDef.costCount ? 'text-[#4BE07A]' : 'text-[#E06A5A]'
                                  }`}
                                >
                                  {mats} / {gongsunNextRankDef.costCount}
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="w-9 h-9 rounded border border-[#D4A853] bg-gradient-to-b from-[#4B391E] to-[#241A0D] flex items-center justify-center text-[#F5D689]">
                                  <Shield className="w-5 h-5" />
                                </div>
                                <div className="text-[10px] font-bold text-[#F3DFB1]">동일 진영(군)</div>
                                <div
                                  className={`text-[10.5px] font-mono-num font-bold ${
                                    warlordFactionTokens >= gongsunNextRankDef.costCount
                                      ? 'text-[#4BE07A]'
                                      : 'text-[#E06A5A]'
                                  }`}
                                >
                                  {warlordFactionTokens} / {gongsunNextRankDef.costCount}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg border border-[#D4A853]/70 bg-[#251C12] text-center text-xs font-bold text-[#F5D689]">
                          공손찬 적 2성 (8/8단계 · 스킬 상한 LV.90) 최고 등급에 도달했습니다.
                        </div>
                      )}

                      {/* Master Trait Section */}
                      <div className="flex items-center justify-center gap-3 py-0.5">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#7E633B] to-[#C8A15A]" />
                        <div className="flex items-center gap-2 text-xs font-bold text-[#E6CE9E]">
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                          <span>명장 특성</span>
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#7E633B] to-[#C8A15A]" />
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="p-2.5 rounded border border-[#D4A853]/65 bg-[#211811] text-[#F5ECD9] flex items-center justify-between gap-2">
                          <span>{GONGSUNZAN_BASE_MASTER_TRAIT.description}</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#1A2F20] text-[#4BE07A] text-[10px] font-bold shrink-0">
                            기본 활성
                          </span>
                        </div>

                        {GONGSUNZAN_MASTER_RANKS.map((rk) => {
                          const unlocked = gongsunRank >= rk.rank;
                          return (
                            <div
                              key={rk.rank}
                              className={`p-2 rounded border flex items-start justify-between gap-2 text-[11px] ${
                                unlocked
                                  ? 'bg-[#251D13] border-[#C89C4A]/70 text-[#F3E9D4]'
                                  : 'bg-[#15100B] border-[#382A1F] text-[#8E7C68]'
                              }`}
                            >
                              <div className="min-w-0 leading-relaxed">
                                <span className={`font-bold mr-1.5 ${unlocked ? 'text-[#F5D689]' : 'text-[#7C6B59]'}`}>
                                  [{rk.displayName}]
                                </span>
                                <span>{rk.traitDescription}</span>
                              </div>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                  unlocked
                                    ? 'bg-[#1A2F20] text-[#4BE07A]'
                                    : 'bg-[#1F1711] text-[#7D6C58]'
                                }`}
                              >
                                {unlocked ? '해금됨' : '미해금'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom Action Controls */}
                    <div className="shrink-0 pt-2 border-t border-[#4B392A] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRankPreviewModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
                      >
                        <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>미리보기</span>
                      </button>

                      {gongsunNextRankDef ? (
                        (() => {
                          const canPromoteRank =
                            gongsunNextRankDef.costType === 'SHARD'
                              ? mats >= gongsunNextRankDef.costCount
                              : warlordFactionTokens >= gongsunNextRankDef.costCount;
                          return (
                            <button
                              type="button"
                              disabled={!onPromoteGongsunRank || !canPromoteRank}
                              onClick={() => {
                                if (!onPromoteGongsunRank) return;
                                setMasterFeedback(onPromoteGongsunRank());
                              }}
                              className={`px-5 py-1.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                                canPromoteRank
                                  ? 'border-[#E2B75B] bg-gradient-to-b from-[#9E6E28] to-[#6E4815] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                                  : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                              }`}
                            >
                              승급
                            </button>
                          );
                        })()
                      ) : (
                        <span className="px-3 py-1 rounded border border-[#D4A853] bg-[#362717] text-xs font-bold text-[#F5D689]">
                          최고 등급 완료
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: 병서 EXP 수련 UI (경험치 전용) */}
            {resolvedActiveTab === 'BOOK' && (
              <div data-testid="hero-book-ui-panel" className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 space-y-1.5">
                  <div className="px-2 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2 text-xs font-bold text-[#E6CE9E]">
                    <span className="flex items-center gap-1.5">
                      <Scroll className="w-3.5 h-3.5 text-[#D4A853]" />
                      병서 경험치 수련 (속성 전용 성장)
                    </span>
                    <span className="font-mono-num text-[#75D488]">
                      {bookExpCur.toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()} EXP
                    </span>
                  </div>

                  <div className="px-1 text-[11px] font-mono-num font-bold text-[#E6BF6B] flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>통솔 {core.ldr} ({trained.capped.ldr}/{trained.caps.ldr})</span>
                    <span>무력 {core.str} ({trained.capped.str}/{trained.caps.str})</span>
                    <span>지력 {core.int} ({trained.capped.int}/{trained.caps.int})</span>
                    <span>민첩 {core.agi} ({trained.capped.agi}/{trained.caps.agi})</span>
                    <span>공격+{castleBuffs.atkPct + rivalSynergy.atkPct}%</span>
                    <span>책략+{castleBuffs.magPct + rivalSynergy.magPct}%</span>
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2 px-1 text-[11px] leading-relaxed text-[#E3DAC8]">
                  {/* 전장 드랍 병서 10,000 EXP 수련 UI */}
                  <div className="p-2.5 rounded border border-[#9E7C48]/75 bg-gradient-to-br from-[#281E14] via-[#1F1710] to-[#17110C] space-y-1.5">
                    {bookFeedback && (
                      <div className="px-2 py-1 rounded border border-[#D4A853]/60 bg-[#231B12] text-[10.5px] font-semibold text-[#F6E4BA]">
                        {bookFeedback}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-bold text-[#F5D689] flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-[#D4A853] shrink-0" />
                        병서 EXP 수련 ({BOOK_EXP_PER_GAIN.toLocaleString()} 달성 시 랜덤 속성 +1~2)
                      </span>
                      <span className="font-mono-num font-bold text-[#75D488]">
                        {bookExpCur.toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()} EXP
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded bg-[#110C08] border border-[#4E3B29] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#C99C4A] via-[#E5BC66] to-[#65D16E] transition-all duration-300"
                        style={{
                          width: `${bookExpPct}%`,
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-[#CBBAA0] font-mono-num">
                      병서 누적 상승: 무력+{hero.bookBonusStats?.str ?? 0} · 지력+{hero.bookBonusStats?.int ?? 0} · 통솔+{hero.bookBonusStats?.ldr ?? 0} · 민첩+{hero.bookBonusStats?.agi ?? 0}
                    </div>
                    <div className="grid grid-cols-2 @xl:grid-cols-4 gap-1.5 pt-0.5">
                      {(['LOW', 'MID', 'HIGH', 'LEGEND'] as MilitaryBookGrade[]).map((grade) => {
                        const def = MILITARY_BOOK_DROPS[grade];
                        const count = droppedMilitaryBooks[grade] ?? 0;
                        const canUse = count > 0 && Boolean(onConsumeMilitaryBook);
                        return (
                          <div
                            key={grade}
                            className={`p-1.5 rounded border flex flex-col justify-between gap-1 ${
                              count > 0
                                ? 'bg-[#251C14] border-[#8F7043]/80'
                                : 'bg-[#17110C] border-[#3B2C20] opacity-70'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-[10.5px]">
                              <span className="font-bold truncate" style={{ color: def.color }}>
                                {def.name}
                              </span>
                              <span className="font-mono-num font-bold text-[#F3E5C8] shrink-0">
                                {count}권
                              </span>
                            </div>
                            <div className="text-[10px] font-mono-num text-[#75D488]">
                              +{def.expGain.toLocaleString()} EXP
                            </div>
                            <button
                              type="button"
                              disabled={!canUse}
                              onClick={() => {
                                if (!onConsumeMilitaryBook) return;
                                const msg = onConsumeMilitaryBook(hero.id, grade);
                                setBookFeedback(msg);
                              }}
                              className={`w-full py-0.5 rounded text-[10px] font-bold transition-colors ${
                                canUse
                                  ? 'bg-[#C99C4A] hover:bg-[#E0B35E] text-[#1A120A] cursor-pointer'
                                  : 'bg-[#261D15] text-[#6E5C4B] cursor-not-allowed'
                              }`}
                            >
                              수련 사용
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-2 rounded border border-[#4B392A] bg-[#19120D] text-[10.5px] text-[#C8B8A0] space-y-1">
                    <div className="font-bold text-[#E6CE9E]">속성 육성 안내</div>
                    <p>
                      장수의 통솔·무력·지력·민첩 속성은 전장이나 대화로 오르지 않으며 오직 <strong>병서</strong> 수련으로만 상승합니다.
                      승급(D→S등급)과 상위 병종 장착으로 최대 상한을 넓힐 수 있습니다.
                    </p>
                  </div>

                  {hero.id === 'lubu' && (
                    <div className="flex items-start gap-1.5 px-1">
                      <span className="text-[#C8B18B] shrink-0">◇</span>
                      <span>
                        여포 2차 정예 병종(도보병 등) & 언월진 시{' '}
                        <span className="text-[#59D98E] font-semibold">치명타 80% 고정(월아천충)</span> (
                        {cls.tier === 2 && heroFormId === 'CRESCENT' ? '발동 중' : '미충족'})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pinned Bottom Tab Bar (능력 / 장비 / [명장] / 병서) */}
            <div className={`shrink-0 ${compact ? 'pt-1' : 'pt-1.5'} border-t border-[#4B392A] flex justify-end`}>
              <div
                className={`grid ${bottomTabs.length === 4 ? 'grid-cols-4' : 'grid-cols-3'} ${
                  compact ? 'w-full' : 'w-full @xl:w-[400px]'
                } rounded border border-[#7E613B] bg-[#1C140F] overflow-hidden shadow-inner`}
              >
                {bottomTabs.map((t, idx) => {
                  const isAct = resolvedActiveTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSwitchMainTab(t.id)}
                      className={`${
                        compact ? 'py-1 px-1.5 text-[11px]' : 'py-1.5 px-2 text-xs @2xl:text-sm'
                      } font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                        idx > 0 ? 'border-l border-[#5D4632]' : ''
                      } ${
                        isAct
                          ? 'bg-gradient-to-b from-[#9E7C44] via-[#C39B54] to-[#7D5F2E] text-[#FFF7E2] shadow-inner'
                          : 'bg-[#241A13] text-[#C8B8A0] hover:bg-[#33261C] hover:text-[#F5E6C8]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal 1: Skill Detail / Equip / Stage & Grade Progression */}
      {inspectedSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
          <div className="w-full max-w-md max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            {(() => {
              const isSig = inspectedSkill.id === tpl.signatureSkillId;
              const isMasterSkill = masterEligible && inspectedSkill.id === GONGSUNZAN_MASTER_SKILL_META.id;
              const lv = isMasterSkill ? 5 : hero.skillLevels[inspectedSkill.id] ?? 1;
              const levelMode = getSkillLevelSystem(inspectedSkill);
              const hasLvSys = hasSkillLevelSystem(inspectedSkill);
              const isStageSkill = levelMode === 'STAGE';
              const grade = getSkillGrade(lv);
              const gradeLabel = getSkillLevelBadgeText(inspectedSkill, lv, {
                gongsunSkillLv: masterEligible ? gongsunSkillLv : undefined,
              }) ?? inspectedSkill.gradeLabel ?? null;
              const gradeColor = isMasterSkill
                ? '#F5D689'
                : isStageSkill
                ? '#F5D07B'
                : inspectedSkill.gradeLabel
                ? '#BA85E8'
                : hasLvSys
                ? getSkillGradeColor(grade)
                : '#9FD8B4';
              const effSp = inspectedSkill.isPassive ? 0 : getSkillEffectiveSpCost(inspectedSkill, lv);
              const multPct = Math.round(
                inspectedSkill.powerRatio * getSkillPowerMultiplier(lv, inspectedSkill) * 100
              );
              const promoCost = !isMasterSkill && hasLvSys ? getSkillPromoteCost(lv, inspectedSkill) : null;
              const nextBadge = promoCost ? getSkillLevelBadgeText(inspectedSkill, lv + 1) : null;
              const canPromo =
                promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
              const equipped = hero.equippedSkillIds.includes(inspectedSkill.id);
              const compatible =
                inspectedSkill.learnableFamilies === 'ALL' ||
                inspectedSkill.learnableFamilies.includes(cls.family);
              const elemS = ELEMENT_INFO[inspectedSkill.element];
              const scalingRows = getSkillScalingTable(inspectedSkill);

              return (
                <>
                  <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#F3DFB1]">
                      <Swords className="w-4 h-4 text-[#D4A853]" />
                      <span>{getSkillDisplayName(inspectedSkill, lv)}</span>
                      {gradeLabel && (
                        <span className="font-mono-num" style={{ color: gradeColor }}>
                          [{gradeLabel}]
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSkillModalId(null)}
                      className="text-[#C8B18B] hover:text-white cursor-pointer"
                      aria-label="닫기"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto p-3 @xl:p-4 space-y-2.5 text-xs overscroll-contain">
                    <div className="flex flex-wrap items-center gap-2">
                      <span style={{ color: elemS.color }} className="font-semibold">
                        {elemS.name}({elemS.hanja}) · {inspectedSkill.isPassive ? '지원 패시브' : SKILL_TYPE_KO[inspectedSkill.type]}
                      </span>
                      <span className="font-mono-num text-[#C5B49C]">
                        {isMasterSkill
                          ? `분노치 ${GONGSUNZAN_MASTER_SKILL_META.spCost} · 사거리 3 · 범위 2칸 · 비적응 ${gongsunSkillDef.nonAdaptivePct.toFixed(1)}% / 적응 ${gongsunSkillDef.adaptivePct.toFixed(1)}%`
                          : inspectedSkill.isPassive
                          ? `전투 자동 지원 · 위력 ${Math.round(inspectedSkill.powerRatio * 100)}% (치명타 없음)`
                          : `기력 ${effSp} · 쿨 ${inspectedSkill.cooldown}T · 사거리 ${inspectedSkill.range}${
                              inspectedSkill.powerRatio > 0 ? ` · 위력 ${multPct}%` : ''
                            }`}
                      </span>
                    </div>
                    <p className="text-[#E3DAC8] leading-relaxed">{inspectedSkill.description}</p>
                    {inspectedSkill.isPassive ? (
                      <div className="p-2 rounded bg-[#1E1629] border border-[#6E4A8C] text-[11px] text-[#D7BDF2]">
                        {inspectedSkill.scalingDetail}
                      </div>
                    ) : (
                      <div className="p-2 rounded bg-[#1A130E] border border-[#493728] text-[11px] font-mono-num text-[#74C886]">
                        {isMasterSkill
                          ? `명장비결 강화 (상한 LV.${gongsunSkillCap} / 최대 LV.90) · 10레벨마다 분노치 상한 +10`
                          : scalingRows.length > 0
                          ? scalingRows
                              .map((r) => `${r.stageLabel ?? r.grade}:${r.multiplierText}`)
                              .join(' · ')
                          : '레벨 시스템 없는 고정 효과 스킬 (단계/등급 성장 없음)'}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#4B392A]">
                      {!isSig && !isMasterSkill && (
                        <button
                          type="button"
                          disabled={!compatible && !equipped}
                          onClick={() => onToggleSkill(hero.id, inspectedSkill.id)}
                          className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                            equipped
                              ? 'bg-[#2E7D46] text-white cursor-pointer'
                              : compatible
                              ? 'bg-[#3A2B1F] hover:bg-[#4D3929] border border-[#745939] text-[#F2E4C8] cursor-pointer'
                              : 'bg-[#261D16] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          {equipped ? '장착 중 (해제)' : compatible ? '전술 장착하기' : '병종 불일치'}
                        </button>
                      )}

                      {isMasterSkill ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSkillModalId(null);
                            setMasterSubView('SKILL');
                            handleSwitchMainTab('MASTER');
                          }}
                          className="px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap bg-[#C8943A] text-[#1A120A] cursor-pointer"
                        >
                          공손찬 명장 스킬 강화로 이동
                        </button>
                      ) : !hasLvSys ? (
                        <span className="text-xs font-bold text-[#8FD1A9]">
                          {inspectedSkill.isPassive ? '고정 지원 패시브 (레벨 없음)' : '고정 효과 스킬 (레벨 없음)'}
                        </span>
                      ) : promoCost ? (
                        <button
                          type="button"
                          disabled={!canPromo}
                          onClick={() => onUpgradeSkill(hero.id, inspectedSkill.id)}
                          className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                            canPromo
                              ? 'bg-gradient-to-b from-[#C79E4D] to-[#98722B] hover:brightness-110 text-[#191108] cursor-pointer'
                              : 'bg-[#261D16] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          {nextBadge ?? getSkillGradeBadgeLabel(lv + 1)} {isStageSkill ? '연마' : '승급'} ({promoCost.gold}은
                          {promoCost.books > 0 ? `·${promoCost.books}석` : ''})
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#FF6B4A]">
                          {isStageSkill ? `${lv}단계 최고 연마 달성` : '전설 Lv.5 극의 달성'}
                        </span>
                      )}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Modal 2: 8-Slot Placement & 8-Doctrine Upgrade Board */}
      {showSquadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
          <div className="w-full max-w-3xl max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#F3DFB1] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#D4A853]" />
                출정 8인 진형 배치 · 8대 진법 연마
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onAutoFillFormation}
                  className="px-2.5 py-1 rounded border border-[#745939] bg-[#2D2118] hover:bg-[#3C2D21] text-xs font-semibold text-[#F0D9AC] cursor-pointer"
                >
                  적성 자동 편성
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSquadModal(false);
                    setPickingSlotCoord(null);
                  }}
                  className="text-[#C8B18B] hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 p-2.5 @xl:p-4 space-y-3 overflow-y-auto overscroll-contain">
              <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                {(['FRONT', 'BACK'] as const).map((row) => (
                  <div key={row} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className={row === 'FRONT' ? 'text-[#E87664]' : 'text-[#6FAEE8]'}>
                        {row === 'FRONT' ? '전열 (선봉)' : '후열 (지원)'}
                      </span>
                      <span className="font-mono-num text-[#A3917B]">
                        {formationSlots.filter((s) => s.row === row).length}/4
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[0, 1, 2, 3].map((lane) => {
                        const slot = formationSlots.find((s) => s.row === row && s.lane === lane);
                        const slotHero = slot ? roster[slot.heroId] : undefined;
                        const slotTpl = slotHero ? HERO_TEMPLATES[slotHero.id] : undefined;
                        const isPicking =
                          pickingSlotCoord?.row === row && pickingSlotCoord?.lane === lane;
                        return (
                          <div
                            key={`${row}-${lane}`}
                            className={`rounded border text-xs transition-colors flex items-center justify-between gap-1 ${
                              isPicking
                                ? 'bg-[#36281C] border-[#D4A853]'
                                : slotHero
                                ? 'bg-[#241B14] border-[#574230] hover:border-[#C89E54]'
                                : 'bg-[#17110C] border-dashed border-[#443427] hover:border-[#7B5F3F]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setPickingSlotCoord(isPicking ? null : { row, lane })}
                              className="flex-1 min-w-0 p-2 text-left cursor-pointer"
                            >
                              {slotHero && slotTpl ? (
                                <div className="min-w-0">
                                  <div className="font-bold text-[#F3E9D4] truncate">{slotTpl.name}</div>
                                  <div className="text-[10px] text-[#C8A86C] truncate">
                                    {FORMATIONS[slotHero.formationId ?? formationId].name}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center text-[11px] text-[#7D6C58] py-1">
                                  {row === 'FRONT' ? '전열' : '후열'} {lane + 1}
                                </div>
                              )}
                            </button>
                            {slotHero && slotTpl && (
                              <button
                                type="button"
                                onClick={() => onRemoveFromFormation(slotHero.id)}
                                className="p-1.5 mr-1 text-[#9C8B76] hover:text-[#E86B5A] cursor-pointer shrink-0"
                                aria-label={`${slotTpl.name} 제외`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {pickingSlotCoord && (
                <div className="p-2.5 rounded border border-[#A6844E] bg-[#241B14] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#F0D9AC]">
                    <span>
                      {pickingSlotCoord.row === 'FRONT' ? '전열' : '후열'} {pickingSlotCoord.lane + 1}번 칸 배치
                    </span>
                    <button
                      type="button"
                      onClick={() => setPickingSlotCoord(null)}
                      className="text-[#9E8B74] hover:text-white cursor-pointer"
                    >
                      닫기
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {heroes.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => {
                          onAssignSlot(h.id, pickingSlotCoord.row, pickingSlotCoord.lane);
                          setPickingSlotCoord(null);
                        }}
                        className="px-2 py-1 rounded border border-[#5B4532] bg-[#19120D] hover:border-[#D4A853] text-[11px] font-semibold text-[#EDE1CB] cursor-pointer"
                      >
                        {HERO_TEMPLATES[h.id].name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-[#423225] grid grid-cols-1 @lg:grid-cols-2 gap-2">
                {Object.values(FORMATIONS).map((f) => {
                  const fLv = formationLevels?.[f.id] ?? 1;
                  const fGrade = getFormationGradeDef(fLv);
                  const nextGrade = fLv < MAX_FORMATION_LEVEL ? getFormationGradeDef(fLv + 1) : null;
                  const upCost = getFormationUpgradeCost(fLv);
                  const canUp =
                    upCost !== null &&
                    gold >= upCost.gold &&
                    wood >= upCost.wood &&
                    stone >= upCost.stone;
                  return (
                    <div
                      key={f.id}
                      className="p-2.5 rounded border border-[#473628] bg-[#211812] flex flex-col @sm:flex-row @sm:items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#EBD39D] flex items-center gap-1.5">
                          <span>{f.name} ({f.roleTag})</span>
                          <span className="font-mono-num" style={{ color: fGrade.color }}>
                            {fGrade.grade}등급
                          </span>
                        </div>
                        <div className="text-[10px] text-[#7BE38D] truncate">
                          우위: {f.beatsList.map((id) => FORMATIONS[id].name).join('·')}
                        </div>
                      </div>
                      {upCost && nextGrade ? (
                        <button
                          type="button"
                          disabled={!canUp}
                          onClick={() => onUpgradeFormationDoctrine(f.id)}
                          className={`px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap shrink-0 ${
                            canUp
                              ? 'bg-[#2E7D46] hover:bg-[#399756] text-white cursor-pointer'
                              : 'bg-[#2A2018] text-[#6E5D4C] cursor-not-allowed'
                          }`}
                        >
                          {nextGrade.grade} 승급 ({upCost.gold}은·{upCost.wood}목·{upCost.stone}석)
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-[#F5B041]">SS 최고등급</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: '전기' Biography, Bonds & Synergies Modal */}
      {showBioModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
          <div className="w-full max-w-lg max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F3DFB1] flex items-center gap-1.5">
                <Scroll className="w-4 h-4 text-[#D4A853]" />
                {tpl.name} · 전기 및 인연 ({tpl.title} · 자 {tpl.courtesyName})
              </h3>
              <button
                type="button"
                onClick={() => setShowBioModal(false)}
                className="text-[#C8B18B] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 p-3 @xl:p-4 space-y-3 overflow-y-auto text-xs overscroll-contain">
              <div className="p-3 rounded border border-[#5B4532] bg-[#1C140F] italic text-[#E6D6B8]">
                “{tpl.quote}”
              </div>
              <p className="text-[#D8CBB8] leading-relaxed">{tpl.bio}</p>
              {hero.id === 'gongsunzan' && (
                <div className="p-3 rounded border border-[#8F7043]/80 bg-[#231910] space-y-1.5">
                  <div className="font-bold text-[#F5D689]">{GONGSUNZAN_BIOGRAPHY.title}</div>
                  <div className="text-[11px] text-[#C8B8A0]">{GONGSUNZAN_BIOGRAPHY.era}</div>
                  {GONGSUNZAN_BIOGRAPHY.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-[#E3DAC8] leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>
              )}

              {primaryRivalMeta && primaryRivalTpl && (
                <div className="p-3 rounded border border-[#E05A47]/50 bg-[#231814] space-y-1">
                  <div className="flex items-center justify-between font-bold text-[#E8C987]">
                    <span>지정 숙적: {primaryRivalTpl.name} ({primaryRivalMeta.title})</span>
                    <span className={roster[primaryRivalTpl.id] ? 'text-[#65D16E]' : 'text-[#8E7C68]'}>
                      {roster[primaryRivalTpl.id] ? '미출정 상시 발동' : '미보유'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#C5B6A2]">{primaryRivalMeta.offFieldFlavor}</p>
                </div>
              )}

              <div className="space-y-2">
                <div className="font-bold text-[#EBD39D]">활성 인연 관계 ({heroBonds.length})</div>
                {heroBonds.length === 0 ? (
                  <p className="text-[#A89680]">
                    아직 아군과 깊은 인연이 형성되지 않았습니다. 인연 교류 탭에서 친밀도를 쌓아보세요.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 @lg:grid-cols-2 gap-2">
                    {heroBonds.map((b) => {
                      const otherId = b.heroes[0] === hero.id ? b.heroes[1] : b.heroes[0];
                      const other = HERO_TEMPLATES[otherId];
                      if (!other) return null;
                      return (
                        <div key={b.pairKey} className="p-2.5 rounded border border-[#4B392A] bg-[#211812]">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#F5E8CE]">
                              {other.name} · {b.title}
                            </span>
                            <span className="font-mono-num text-[#E5BC66]">Lv.{b.level}</span>
                          </div>
                          <p className="text-[11px] text-[#B7A68F] mt-1">{b.bonusLabel}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeSynergies.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#4B392A]">
                  <div className="font-bold text-[#75D488]">
                    출정 편성 시너지 ({activeSynergies.length}개)
                  </div>
                  <div className="space-y-1.5">
                    {activeSynergies.map((syn) => (
                      <div key={syn.id} className="p-2 rounded border border-[#3E5840] bg-[#1B261C]">
                        <div className="font-bold text-[#E8F5E9]">{syn.name}</div>
                        <div className="text-[11px] text-[#A8C9AC]">{syn.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {treasureDetailTpl && (
        <TreasureDetailModal
          template={treasureDetailTpl}
          ownedCount={inventory.filter((i) => i.templateId === treasureDetailTpl.id).length}
          onInspectSkill={(skillId) =>
            setTreasureSkillState({ template: treasureDetailTpl, skillId })
          }
          onClose={() => setTreasureDetailTpl(null)}
          compact={compact}
        />
      )}

      {treasureSkillState && (
        <TreasureSkillModal
          template={treasureSkillState.template}
          initialSkillId={treasureSkillState.skillId}
          onClose={() => setTreasureSkillState(null)}
          compact={compact}
        />
      )}

      {/* Modal 4: 공손찬 명장 스킬 '레벨 미리보기' (LV.2..90, 9페이지) */}
      {showSkillPreviewModal && masterEligible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 @xl:p-4">
          <div className="w-full max-w-2xl max-h-[92%] flex flex-col rounded-lg bg-[#241A12] border-2 border-[#9A7A49] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D2016] via-[#402D1E] to-[#2D2016] border-b border-[#7C603A] flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#F5D689]">레벨 미리보기</span>
              <div className="flex items-center gap-3 text-xs font-mono-num">
                <span className="text-[#E6CE9E]">
                  현재 레벨: <strong className="text-[#4BE07A]">LV.{gongsunSkillLv}</strong>
                </span>
                <span className="text-[#7CB7F2]">명장비결 {masterBooks.toLocaleString()}</span>
                <button
                  type="button"
                  onClick={() => setShowSkillPreviewModal(false)}
                  className="text-[#D4B88A] hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="shrink-0 grid grid-cols-[72px_84px_1fr] px-4 py-2 bg-[#1B130D] border-b border-[#4E3C2B] text-xs font-bold text-[#D9BE89]">
              <span className="text-center">레벨</span>
              <span className="text-center">필요</span>
              <span className="text-center">해금</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#3D2E21] px-2 overscroll-contain">
              {(() => {
                const startLv = (skillPreviewPage - 1) * 10 + 2;
                const endLv = Math.min(GONGSUNZAN_MAX_SKILL_LEVEL, startLv + 9);
                const rows = [];
                for (let lv = startLv; lv <= endLv; lv++) {
                  rows.push(getGongsunSkillLevelDef(lv));
                }
                return rows.map((row) => {
                  const reached = gongsunSkillLv >= row.level;
                  return (
                    <div
                      key={row.level}
                      className={`grid grid-cols-[72px_84px_1fr] items-center gap-2 py-2.5 px-2 text-xs ${
                        reached ? 'bg-[#261D13]/70' : ''
                      }`}
                    >
                      <div className="text-center font-mono-num font-bold">
                        <span className={reached ? 'text-[#4BE07A]' : 'text-[#EDE1CB]'}>
                          LV.{row.level}
                        </span>
                      </div>
                      <div className="flex items-center justify-center">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#5B4532] bg-[#17110C] font-mono-num text-[11px] font-bold text-[#F5ECD9]">
                          <BookOpen className="w-3 h-3 text-[#7CB7F2]" />
                          {row.bookCost}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-[#EDE1CB] leading-snug space-y-1">
                        <div>
                          비적응 지형{' '}
                          <span className="font-mono-num font-bold text-[#4BE07A]">
                            {row.nonAdaptivePct.toFixed(1)}%
                          </span>
                          <span className="font-mono-num text-[#7CC4FA] ml-1">
                            (+{row.deltaNonAdaptivePct.toFixed(1)}%)
                          </span>{' '}
                          / 적응 지형{' '}
                          <span className="font-mono-num font-bold text-[#4BE07A]">
                            {row.adaptivePct.toFixed(1)}%
                          </span>
                          <span className="font-mono-num text-[#7CC4FA] ml-1">
                            (+{row.deltaAdaptivePct.toFixed(1)}%)
                          </span>
                        </div>
                        {row.isMilestonePassive && (
                          <div className="inline-block px-2 py-0.5 rounded bg-[#2B1F11] border border-[#D4A853]/70 text-[10.5px] font-bold text-[#F5D689]">
                            패시브: {row.milestoneText}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

            <div className="shrink-0 px-4 py-2.5 bg-[#1B130D] border-t border-[#5B4532] flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={skillPreviewPage <= 1}
                  onClick={() => setSkillPreviewPage(1)}
                  className="p-1.5 rounded border border-[#5B4532] bg-[#241B14] disabled:opacity-35 text-[#E6CE9E] cursor-pointer"
                  aria-label="첫 페이지"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={skillPreviewPage <= 1}
                  onClick={() => setSkillPreviewPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded border border-[#5B4532] bg-[#241B14] disabled:opacity-35 text-[#E6CE9E] cursor-pointer"
                  aria-label="이전 페이지"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 font-mono-num font-bold text-[#F5ECD9]">
                  {skillPreviewPage} / 9
                </span>
                <button
                  type="button"
                  disabled={skillPreviewPage >= 9}
                  onClick={() => setSkillPreviewPage((p) => Math.min(9, p + 1))}
                  className="p-1.5 rounded border border-[#5B4532] bg-[#241B14] disabled:opacity-35 text-[#E6CE9E] cursor-pointer"
                  aria-label="다음 페이지"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={skillPreviewPage >= 9}
                  onClick={() => setSkillPreviewPage(9)}
                  className="p-1.5 rounded border border-[#5B4532] bg-[#241B14] disabled:opacity-35 text-[#E6CE9E] cursor-pointer"
                  aria-label="마지막 페이지"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSkillPreviewPage(9)}
                className="px-3.5 py-1 rounded border border-[#9A7A49] bg-[#36281C] hover:bg-[#493727] text-xs font-bold text-[#F5D689] cursor-pointer"
              >
                만
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 5: 공손찬 명장 등급 '승급 미리보기' (1~8등급 전체) */}
      {showRankPreviewModal && masterEligible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 @xl:p-4">
          <div className="w-full max-w-3xl max-h-[92%] flex flex-col rounded-lg bg-[#241A12] border-2 border-[#9A7A49] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D2016] via-[#402D1E] to-[#2D2016] border-b border-[#7C603A] flex items-center justify-between">
              <span className="text-sm font-bold text-[#F5D689]">승급 미리보기</span>
              <button
                type="button"
                onClick={() => setShowRankPreviewModal(false)}
                className="text-[#D4B88A] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="shrink-0 grid grid-cols-[120px_190px_1fr] px-4 py-2 bg-[#1B130D] border-b border-[#4E3C2B] text-xs font-bold text-[#D9BE89]">
              <span className="text-center">등급</span>
              <span className="text-center">필요</span>
              <span className="text-center">해금</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#473626] px-2 overscroll-contain">
              {GONGSUNZAN_MASTER_RANKS.map((rk) => {
                const unlocked = gongsunRank >= rk.rank;
                const bannerBg =
                  rk.tierTone === 'RED'
                    ? 'from-[#9A2525] to-[#6B1515] border-[#F2796B]'
                    : rk.tierTone === 'GOLD'
                    ? 'from-[#B58928] to-[#7D5B14] border-[#F5D689]'
                    : 'from-[#9E5625] to-[#6E3714] border-[#DF8B50]';

                return (
                  <div
                    key={rk.rank}
                    className={`grid grid-cols-1 @md:grid-cols-[120px_190px_1fr] items-center gap-3 py-3 px-2 ${
                      unlocked ? 'bg-[#2A2014]/65' : ''
                    }`}
                  >
                    {/* Col 1: Banner + Stars */}
                    <div className="flex flex-col items-center justify-center gap-1">
                      <div
                        className={`px-3 py-1 rounded-full border bg-gradient-to-b ${bannerBg} text-xs font-bold text-[#FFF5DC] shadow`}
                      >
                        {rk.badgeLabel}
                      </div>
                      <div className="h-4 flex items-center gap-0.5 text-[#F5C542]">
                        {Array.from({ length: rk.starCount }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-[#F5C542]" />
                        ))}
                      </div>
                    </div>

                    {/* Col 2: Cost Cards */}
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      {Array.from({ length: rk.costCount }).map((_, idx) => (
                        <div
                          key={idx}
                          className="w-12 p-1 rounded border border-[#8F7043] bg-[#18120D] flex flex-col items-center gap-0.5 text-center"
                        >
                          {rk.costType === 'SHARD' ? (
                            <>
                              <HeroPortrait
                                src={tpl.portraitUrl}
                                name={tpl.name}
                                element={tpl.element}
                                promotionTier={promoTier}
                                size="xs"
                                className="!w-8 !h-8"
                              />
                              <span className="text-[9px] font-bold text-[#F3DFB1]">공손찬</span>
                            </>
                          ) : (
                            <>
                              <div className="w-8 h-8 rounded border border-[#D4A853] bg-gradient-to-b from-[#4B391E] to-[#241A0D] flex items-center justify-center text-[#F5D689]">
                                <Shield className="w-4 h-4" />
                              </div>
                              <span className="text-[9px] font-bold text-[#F3DFB1] whitespace-nowrap">
                                동일 진영
                              </span>
                            </>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Col 3: Unlocks */}
                    <div className="space-y-1 text-xs leading-relaxed">
                      <div className="text-[#EDE1CB]">
                        <span className="font-bold text-[#E6CE9E]">새로운 특성: </span>
                        {rk.traitDescription}
                      </div>
                      <div className="text-[#EDE1CB]">
                        <span className="font-bold text-[#E6CE9E]">명장 스킬: </span>
                        레벨 상한 <span className="font-mono-num">LV.{rk.prevSkillCap}</span> →{' '}
                        <span className="font-mono-num font-bold text-[#4BE07A]">LV.{rk.nextSkillCap}</span>
                        {unlocked && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-[#1A2F20] text-[#4BE07A] text-[10px] font-bold">
                            해금 완료
                          </span>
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
    </div>
  );
};
