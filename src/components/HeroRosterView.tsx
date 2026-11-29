import React, { useMemo, useState } from 'react';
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
  Dices,
} from 'lucide-react';
import {
  ELEMENT_INFO,
  FORMATIONS,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MASTER_FEATURES,
  MILITARY_BOOK_DROPS,
  SKILLS,
  TRAITS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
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
  BASE_MASTER_FEATURE_CAP,
  BOOK_EXP_PER_GAIN,
  MASTER_MAX_GRADE,
  MAX_ELEMENT_LEVEL,
  MAX_EQUIPPED_SKILLS,
  MAX_FORMATION_LEVEL,
  MAX_MASTER_FEATURE_CAP,
  UNIVERSAL_MASTER_TIERS,
  ZHAOYUN_MASTER_TIERS,
  calculateHeroCoreAndDerived,
  canHeroUseExclusiveItem,
  canHeroUseExclusiveTroopClass,
  canPromoteHeroMasterTier,
  canUnlockMasterFeature,
  HORSE_GRADE_META,
  HORSE_SKILL_MAP,
  MAX_HOOF_LEVEL,
  evaluateCollections,
  getElementMasteryBonusPct,
  getElementTrainCost,
  getFormationGradeDef,
  getFormationUpgradeCost,
  getHeroActiveTroopClass,
  getHeroAffectionCap,
  getHeroAssignedHorse,
  getHeroAssignedSpecialRegiment,
  getHeroBaseTrainedStats,
  getHeroEquippedWeapon,
  getHeroHorseBonuses,
  getHeroSpecialRegimentSkillIds,
  getHeroWeaponSkillIds,
  getHeroMasterFeatureCap,
  getHeroMasterFeatureTotals,
  getHeroMasterGrade,
  getHeroMasterTierDef,
  getItemStatsWithUpgrade,
  getMasterTierRequiredPromotionTier,
  getNextHeroMasterTier,
  getNextPromotionCost,
  getPromotionLabel,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillPowerMultiplier,
  getSkillPromoteCost,
  getSkillScalingTable,
  getSquadSynergySummary,
  isZhaoyunAwakened,
} from '../utils/combatMath';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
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
  droppedMilitaryBooks?: Record<MilitaryBookGrade, number>;
  specialRegiments?: Record<string, SpecialRegimentState>;
  horses?: HorseInstance[];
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
  onPromoteZhaoyunMaster: (heroId: string) => string;
  onPromoteHeroMaster?: (heroId: string) => string;
  onUnlockMasterFeature?: (heroId: string, featureId: string) => string;
  onConsumeMilitaryBook?: (heroId: string, grade: MilitaryBookGrade) => string;
  onOpenSkillCodex?: () => void;
  onOpenSkillGacha?: () => void;
}

type MainTab = 'ABILITY' | 'TREASURE' | 'MASTER' | 'BOOK';
type AbilitySubTab = 'BASIC' | 'TRAIT' | 'SKILL' | 'FORMATION';
type MasterSubView = 'PROMO' | 'ELEMENT' | 'RIVAL';

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#B8B0A2',
  RARE: '#66A6E3',
  EPIC: '#BA85E8',
  LEGENDARY: '#E5BC66',
};

const RARITY_KO: Record<string, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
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
  droppedMilitaryBooks = { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
  specialRegiments,
  horses = [],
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
  onPromoteZhaoyunMaster,
  onPromoteHeroMaster,
  onUnlockMasterFeature,
  onConsumeMilitaryBook,
  onOpenSkillCodex,
  onOpenSkillGacha,
}) => {
  const triggerPromoteMaster = onPromoteHeroMaster ?? onPromoteZhaoyunMaster;
  const heroes = useMemo(() => Object.values(roster), [roster]);
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroes[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<MainTab>('ABILITY');
  const [abilitySubTab, setAbilitySubTab] = useState<AbilitySubTab>('BASIC');
  const [masterSubView, setMasterSubView] = useState<MasterSubView>('PROMO');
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
  const isZhaoyun = hero.id === 'zhaoyun';
  const masterGrade = masterEligible ? getHeroMasterGrade(hero) : 0;
  const zyAwakened = isZhaoyunAwakened(hero);
  const masterTierDef = getHeroMasterTierDef(hero.id, masterGrade);
  const nextMasterTier = getNextHeroMasterTier(hero.id, masterGrade);
  const masterTierList = isZhaoyun ? ZHAOYUN_MASTER_TIERS : UNIVERSAL_MASTER_TIERS;
  const unlockedFeatureIds = masterEligible ? hero.unlockedMasterFeatureIds ?? [] : [];
  const featureCap = masterEligible ? getHeroMasterFeatureCap(promoTier, masterGrade) : 0;
  const featureTotals = getHeroMasterFeatureTotals(unlockedFeatureIds);
  const isFullMasterUnlocked = masterEligible && promoTier >= 5 && masterGrade >= MASTER_MAX_GRADE;

  const regimentSkillIds = useMemo(
    () => getHeroSpecialRegimentSkillIds(assignedSpecialReg?.def.id),
    [assignedSpecialReg?.def.id]
  );

  const equippedWeaponTpl = useMemo(
    () => getHeroEquippedWeapon(hero, inventory),
    [hero, inventory]
  );
  const weaponSkillIds = useMemo(
    () => getHeroWeaponSkillIds(equippedWeaponTpl?.id),
    [equippedWeaponTpl?.id]
  );

  const heroSkillIds = [
    tpl.signatureSkillId,
    ...(isZhaoyun && tpl.awakenedSkillId ? [tpl.awakenedSkillId] : []),
    ...regimentSkillIds,
    ...weaponSkillIds,
    ...hero.learnedSkillIds,
  ].filter((id, idx, arr) => Boolean(SKILLS[id]) && arr.indexOf(id) === idx);

  const inspectedSkill = skillModalId ? SKILLS[skillModalId] : null;
  const primaryRivalMeta = HERO_PRIMARY_RIVAL[hero.id];
  const primaryRivalTpl = primaryRivalMeta ? HERO_TEMPLATES[primaryRivalMeta.rivalId] : undefined;

  const ownedTroopFlags = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'TROOP');
  const ownedWeapons = inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'WEAPON');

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

  return (
    <div className="w-full flex-1 min-h-0 h-full max-h-[750px] flex flex-col">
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
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* INNER LIST: 휘하 무장 목록 (Inside 무장 정보) */}
          <aside
            data-testid="integrated-hero-list"
            className={`shrink-0 ${
              compact ? 'w-[122px]' : 'w-[164px] @2xl:w-[196px]'
            } border-r border-[#4B392A] bg-[#19120D] flex flex-col min-h-0`}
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

            <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${compact ? 'p-1 space-y-1' : 'p-1.5 space-y-1'}`}>
              {heroes.map((h) => {
                const ht = HERO_TEMPLATES[h.id];
                const hCls = TROOP_CLASSES[getHeroActiveTroopClass(h, inventory)];
                const hTier = h.promotionTier ?? 0;
                const active = h.id === hero.id;
                const hMasterGrade = getHeroMasterGrade(h);
                const hZyGrade = h.id === 'zhaoyun' ? hMasterGrade : undefined;

                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => handleSelectHero(h.id)}
                    aria-pressed={active}
                    className={`w-full flex items-center ${compact ? 'gap-1 p-1' : 'gap-2 p-1.5'} rounded border text-left transition-colors cursor-pointer ${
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
                      awakened={isZhaoyunAwakened(h)}
                      masterGrade={hMasterGrade}
                      zhaoyunMasterGrade={hZyGrade}
                      size="xs"
                      className={compact ? '!w-6 !h-6' : '!w-8 !h-8'}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 leading-tight">
                        <span className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-[#F5ECD9] truncate`}>
                          {ht.name}
                        </span>
                        <span
                          className="text-[10px] font-mono-num font-bold shrink-0"
                          style={{ color: TIER_COLORS[hTier] }}
                        >
                          {getPromotionLabel(hTier)}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#B7A68F] flex items-center justify-between gap-1 mt-0.5 leading-tight">
                        <span className="truncate">
                          {hCls.name} · {FORMATIONS[h.formationId ?? formationId].name.split(' ')[0]}
                        </span>
                        {isMasterEligibleHero(h.id) && (
                          <span className="font-mono-num font-bold text-[#E5BC66] shrink-0">
                            명장
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* CENTER COLUMN: Large Edge-to-Edge Portrait Showcase (No Dead Whitespace + Game-Like Zhao Yun Master Frame) */}
          <div
            data-testid="hero-portrait-showcase"
            className={`${
              compact
                ? 'w-[34%] min-w-[180px] p-1 gap-1'
                : 'w-[37%] min-w-[250px] max-w-[400px] p-2 @2xl:p-2.5 gap-1.5'
            } shrink-0 flex flex-col justify-between border-r border-[#4B392A] bg-gradient-to-b from-[#2B2017] via-[#211811] to-[#17110C] min-h-0 relative overflow-hidden`}
          >
            {/* Full-Height Portrait Frame (Sleek Studio Showcase Framing) */}
            {(() => {
              const masterBorder =
                masterGrade >= 5
                  ? 'border-[#F5B041] ring-1 ring-[#E05A47]/75 shadow-[0_12px_32px_rgba(245,176,65,0.34)]'
                  : masterGrade >= 3
                  ? 'border-[#E5BC66]/90 shadow-[0_10px_28px_rgba(229,188,102,0.24)]'
                  : masterGrade >= 1
                  ? 'border-[#7CC4FA]/85 shadow-[0_8px_24px_rgba(124,196,250,0.22)]'
                  : 'border-[#7A6140]/85 shadow-[0_10px_28px_rgba(0,0,0,0.55)]';
              const customTallStyle = getPortraitImgStyle(tpl.portraitUrl, 'tall');

              return (
                <div
                  data-testid="hero-portrait-card"
                  className={`group/showcase relative flex-1 min-h-0 w-full rounded-lg border bg-[#100C09] overflow-hidden ${masterBorder}`}
                >
                  {/* Portrait Image filling the entire showcase card */}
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

                  {/* Subtle Top/Bottom Readability Vignettes + Inner Hairline */}
                  <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-inset ring-white/10" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/65 via-black/20 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                  {/* Master Aura, Metallic Inner Bevel & Ornate Corner Filigree (명장 전용) */}
                  {masterEligible && (masterGrade >= 1 || isZhaoyun) && (
                    <>
                      {masterGrade >= 1 ? (
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              masterGrade >= 5
                                ? 'radial-gradient(circle at 50% 35%, rgba(245,176,65,0.18), transparent 62%), linear-gradient(135deg, rgba(224,90,71,0.16) 0%, transparent 45%, rgba(245,176,65,0.18) 100%)'
                                : masterGrade >= 3
                                ? 'radial-gradient(circle at 50% 35%, rgba(229,188,102,0.14), transparent 62%), linear-gradient(155deg, rgba(229,188,102,0.1) 0%, transparent 50%)'
                                : 'radial-gradient(circle at 50% 35%, rgba(124,196,250,0.14), transparent 62%), linear-gradient(155deg, rgba(124,196,250,0.1) 0%, transparent 50%)',
                            boxShadow:
                              masterGrade >= 5
                                ? 'inset 0 0 22px rgba(245,176,65,0.4), inset 0 0 8px rgba(224,90,71,0.62)'
                                : masterGrade >= 3
                                ? 'inset 0 0 14px rgba(229,188,102,0.28)'
                                : 'inset 0 0 12px rgba(124,196,250,0.24)',
                          }}
                        />
                      ) : (
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              'radial-gradient(circle at 50% 30%, rgba(212,168,83,0.08), transparent 60%)',
                            boxShadow: 'inset 0 0 14px rgba(0,0,0,0.5)',
                          }}
                        />
                      )}

                      {/* Inner Metallic Double-Bevel Frame */}
                      <div
                        className={`pointer-events-none absolute inset-[4px] rounded-md border ${
                          masterGrade >= 5
                            ? 'border-[#FFE08A]/65'
                            : masterGrade >= 3
                            ? 'border-[#E8C16A]/50'
                            : masterGrade >= 1
                            ? 'border-[#8AD0FF]/45'
                            : 'border-[#C89F54]/30'
                        }`}
                      />

                      {/* Corner Ornamental Filigree SVG */}
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 w-full h-full opacity-80"
                      >
                        <path
                          d="M2.5,12 L2.5,2.5 L12,2.5 M97.5,12 L97.5,2.5 L88,2.5 M2.5,88 L2.5,97.5 L12,97.5 M97.5,88 L97.5,97.5 L88,97.5"
                          fill="none"
                          stroke={masterGrade >= 5 ? '#FFE08A' : masterGrade >= 3 ? '#F5D07B' : masterGrade >= 1 ? '#87CEFA' : '#C89F54'}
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

                    <span
                      className="px-2 py-0.5 rounded-md border border-white/15 bg-[#120D09]/80 backdrop-blur-md text-[10px] font-mono-num font-bold shadow"
                      style={{ color: TIER_COLORS[promoTier] }}
                    >
                      {getPromotionLabel(promoTier)}
                    </span>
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
                    className={`inline-flex items-center gap-0.5 rounded border border-[#8F7043] bg-gradient-to-r from-[#281C13] to-[#3B291B] hover:brightness-110 font-bold text-[#F3DFB1] transition-colors cursor-pointer whitespace-nowrap ${
                      compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
                    }`}
                  >
                    <Crown className="w-3 h-3 text-[#E5BC66]" />
                    <span className="text-[#87D674]">
                      명장 {masterGrade}/{MASTER_MAX_GRADE}
                    </span>
                    {!compact && (
                      <span className="text-[#E6CE9E]">
                        · {unlockedFeatureIds.length}/{featureCap}기능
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
              compact ? 'p-1.5 gap-1' : 'p-2.5 @2xl:p-3.5 gap-2'
            } flex flex-col justify-between min-h-0 overflow-hidden bg-[#231A13]/65`}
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
                          const isAwakened = isZhaoyun && sid === tpl.awakenedSkillId;
                          const isRegimentSkill = regimentSkillIds.includes(sid);
                          const lockedAwaken = isAwakened && !zyAwakened;
                          const isEquipped =
                            isSignature ||
                            isRegimentSkill ||
                            (isAwakened && zyAwakened) ||
                            hero.equippedSkillIds.includes(sid);

                          return (
                            <button
                              key={sid}
                              type="button"
                              onClick={() => setSkillModalId(sid)}
                              className={`${compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'} rounded border font-bold tracking-wide transition-all cursor-pointer shadow-sm ${
                                lockedAwaken
                                  ? 'bg-[#36281E] border-[#5B4532] text-[#A28E74] opacity-65'
                                  : isEquipped
                                  ? sk.isPassive
                                    ? 'bg-gradient-to-b from-[#6A3F8E] to-[#44235E] border-[#BA85E8] text-[#F7EBFF] hover:brightness-110'
                                    : 'bg-gradient-to-b from-[#9E461F] to-[#6B2B11] border-[#D98245] text-[#FFF1E5] hover:brightness-110'
                                  : 'bg-gradient-to-b from-[#6C4227] to-[#4A2B18] border-[#9E6B47] text-[#F5DEC8] hover:brightness-110'
                              }`}
                            >
                              {sk.name}
                              {sk.gradeLabel ? ` (${sk.gradeLabel})` : ''}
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

                    {/* Section 4: 등급 승급 (C → S★★) & 전담 특수 병종 */}
                    <div className="space-y-1">
                      <div className={`px-1.5 py-1 rounded border border-[#4B392A] bg-[#1C140F] flex flex-wrap items-center justify-between gap-1.5 ${compact ? 'text-[10px]' : 'text-[11px]'}`}>
                        <div className="flex items-center gap-2">
                          <span className="text-[#C8B18B] font-semibold">등급</span>
                          <span className="font-mono-num font-bold" style={{ color: TIER_COLORS[promoTier] }}>
                            {getPromotionLabel(promoTier)}
                          </span>
                          <span className="text-[#8E7B64] font-mono-num">
                            (조각 {mats} · 인장 {promotionSeals})
                          </span>
                        </div>
                        {nextPromoCost ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={!canPromoteMat}
                              onClick={() => onPromoteHero(hero.id, false)}
                              className={`px-2 py-0.5 rounded font-bold whitespace-nowrap ${
                                canPromoteMat
                                  ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                                  : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                              }`}
                            >
                              조각 ({nextPromoCost.materialCost}·{nextPromoCost.goldCost}은)
                            </button>
                            <button
                              type="button"
                              disabled={!canPromoteSeal}
                              onClick={() => onPromoteHero(hero.id, true)}
                              className={`px-2 py-0.5 rounded font-bold whitespace-nowrap ${
                                canPromoteSeal
                                  ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer'
                                  : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                              }`}
                            >
                              인장 ({nextPromoCost.sealCost}·{nextPromoCost.goldCost}은)
                            </button>
                          </div>
                        ) : (
                          <span className="font-bold text-[#FF6B4A]">S★★ 최고등급</span>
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
                              {sk && (
                                <span style={{ color: getSkillGradeColor(grade) }} className="font-bold">
                                  {grade}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-bold text-[#F5ECD9] truncate mt-0.5">
                              {sk ? sk.name : '빈 슬롯'}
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
                        const isAwk = isZhaoyun && sid === tpl.awakenedSkillId;
                        const isRegSk = regimentSkillIds.includes(sid);
                        const lockedAwaken = isAwk && !zyAwakened;
                        const lv = isAwk ? 5 : hero.skillLevels[sid] ?? 1;
                        const grade = getSkillGrade(lv);
                        const gradeColor = sk.gradeLabel ? '#BA85E8' : getSkillGradeColor(grade);
                        const equipped = isSig || isRegSk || (isAwk && zyAwakened) || hero.equippedSkillIds.includes(sid);
                        const compatible =
                          sk.learnableFamilies === 'ALL' || sk.learnableFamilies.includes(cls.family);
                        const promoCost = !isAwk && !isRegSk ? getSkillPromoteCost(lv) : null;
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
                                  {sk.name}
                                </button>
                                <div className="flex items-center gap-1 shrink-0">
                                  {sk.isPassive && (
                                    <span className="px-1 rounded bg-[#2A1D3D] text-[#D7BDF2] text-[10px] font-bold">
                                      패시브
                                    </span>
                                  )}
                                  <span className="font-mono-num text-[10.5px] font-bold" style={{ color: gradeColor }}>
                                    {sk.gradeLabel ?? getSkillGradeBadgeLabel(lv)}
                                  </span>
                                </div>
                              </div>
                              <p className="text-[10.5px] text-[#C5B6A2] line-clamp-2">{sk.description}</p>
                            </div>

                            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#3B2C20]">
                              {isSig || isAwk || isRegSk ? (
                                <span className="text-[10px] font-bold text-[#E5BC66]">
                                  {isRegSk
                                    ? `${assignedSpecialReg?.def.name ?? '병종'} Lv.1+ 습득`
                                    : lockedAwaken
                                    ? '조운 명장5 해금'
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

                              {!isAwk && !isRegSk && promoCost ? (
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
                                  {getSkillGradeBadgeLabel(lv + 1)} 승급 ({promoCost.gold}은{promoCost.books > 0 ? `·${promoCost.books}석` : ''})
                                </button>
                              ) : (
                                <span className="text-[10px] font-bold text-[#BA85E8]">
                                  {isRegSk ? '특수 병종 전용' : isAwk ? '각성기' : '전설 Lv.5 극의'}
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

              return (
                <div className={`flex-1 min-h-0 flex flex-col ${compact ? 'gap-1.5' : 'gap-2'} overflow-hidden`}>
                  {/* Header with Troop Aptitude */}
                  <div className="px-2 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex flex-wrap items-center justify-between gap-1 shrink-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#E6CE9E]">
                      <Flag className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>장비 · 병기 무기 &amp; 병종 군기 장착</span>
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
                          보유 중인 무기가 없습니다. [상점 → 무기 상점]에서 명품 병기 6종을 구입해 장착하세요.
                        </div>
                      )}
                    </div>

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
                          모든 장비는 병종 깃발로 장착됩니다
                        </span>
                      </div>

                      {ownedTroopFlags.length === 0 ? (
                        <div className="text-[10.5px] text-[#8C7B65] py-2 text-center">
                          보유 중인 병종 깃발이 없습니다. [상점]이나 [병종]에서 깃발을 구입하세요.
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

            {/* TAB 3: 명장 UI (명장 8인 전용) */}
            {resolvedActiveTab === 'MASTER' && masterEligible && (
              <div data-testid="master-ui-panel" className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-1.5 pb-1.5 border-b border-[#5C4532]">
                  <div className="flex items-center gap-1 p-0.5 rounded bg-[#18120D] border border-[#4B392A]">
                    {(
                      [
                        {
                          id: 'PROMO',
                          label: `명장 승격 · 20기능 (${unlockedFeatureIds.length}/${featureCap})`,
                        },
                        { id: 'ELEMENT', label: '오행 · 진형 등급' },
                        {
                          id: 'RIVAL',
                          label: `숙적 (${rivalSynergy.activeOwnedCount > 0 ? '발동 중' : '미발동'})`,
                        },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMasterSubView(m.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                          masterSubView === m.id
                            ? 'bg-[#C99C4A] text-[#1A120A]'
                            : 'text-[#C8B8A0] hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10.5px] font-mono-num text-[#C5B49C]">
                    은화 {gold.toLocaleString()} · 인장 {promotionSeals}
                  </span>
                </div>

                {masterSubView === 'PROMO' && (
                  <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-y-auto pr-1">
                    {masterFeedback && (
                      <div className="px-2.5 py-1.5 rounded border border-[#D4A853]/60 bg-[#231B12] text-[11px] font-semibold text-[#F6E4BA]">
                        {masterFeedback}
                      </div>
                    )}

                    {/* 1. 명장 8인 전용 명장 5단계 승격 패널 */}
                    <div
                      data-testid="universal-master-promotion"
                      className="p-2.5 rounded border border-[#E2B75B]/75 bg-gradient-to-r from-[#2D2115] via-[#3A2918] to-[#231910] space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs">
                            <Crown className="w-4 h-4 text-[#F5D689] shrink-0" />
                            <span className="font-bold text-[#F5D689]">
                              {tpl.name} · 명장 {masterGrade}/{MASTER_MAX_GRADE}등급 · {masterTierDef.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#DFD1BC]">{masterTierDef.summary}</p>
                          <div className="flex items-center gap-1 pt-0.5">
                            {['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'].map((rm, idx) => {
                              const rankNum = idx + 1;
                              const unlocked = masterGrade >= rankNum;
                              return (
                                <span
                                  key={rm}
                                  className={`px-1.5 py-0.5 rounded border text-[10px] font-black leading-none ${
                                    unlocked
                                      ? rankNum === 5
                                        ? 'bg-gradient-to-r from-[#C93B3B] to-[#D4A853] border-[#FFE099] text-white'
                                        : 'bg-[#D4A853] border-[#F5D689] text-[#1A120A]'
                                      : 'bg-[#1D150F] border-[#4B392A] text-[#7D6C58]'
                                  }`}
                                >
                                  {rm}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        {nextMasterTier ? (
                          (() => {
                            const reqPromoTier = getMasterTierRequiredPromotionTier(nextMasterTier.grade);
                            const reqPromoLabel = getPromotionLabel(reqPromoTier);
                            const canUpgrade =
                              canPromoteHeroMasterTier(hero, nextMasterTier) &&
                              gold >= nextMasterTier.goldCost &&
                              promotionSeals >= nextMasterTier.sealCost;
                            return (
                              <button
                                type="button"
                                disabled={!canUpgrade}
                                onClick={() => {
                                  const msg = triggerPromoteMaster(hero.id);
                                  setMasterFeedback(msg);
                                }}
                                className={`px-3 py-1.5 rounded text-[11px] font-bold whitespace-nowrap shrink-0 ${
                                  canUpgrade
                                    ? 'bg-gradient-to-r from-[#C99C4A] to-[#E2B75B] hover:brightness-110 text-[#1A120A] cursor-pointer shadow'
                                    : 'bg-[#261D16] text-[#6E5C4A] cursor-not-allowed'
                                }`}
                              >
                                명장 {nextMasterTier.grade}등급 승격 ({reqPromoLabel}+ · {nextMasterTier.goldCost}은 · {nextMasterTier.sealCost}인장)
                              </button>
                            );
                          })()
                        ) : (
                          <span className="px-2.5 py-1 rounded bg-[#46311A] border border-[#D4A853] text-[11px] font-bold text-[#F5D689] shrink-0">
                            명장 Ⅴ 풀만랩 달성
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 @xl:grid-cols-5 gap-1">
                        {masterTierList.slice(1).map((tier) => {
                          const unlocked = masterGrade >= tier.grade;
                          const isNext = nextMasterTier?.grade === tier.grade;
                          const tierPromoLabel = getPromotionLabel(getMasterTierRequiredPromotionTier(tier.grade));
                          return (
                            <div
                              key={tier.grade}
                              className={`p-1.5 rounded border text-[10px] space-y-0.5 ${
                                unlocked
                                  ? 'bg-[#2E2316] border-[#D4A853]/80'
                                  : isNext
                                  ? 'bg-[#211A14] border-[#8F7043]'
                                  : 'bg-[#19120D] border-[#3C2D21] opacity-70'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 font-bold">
                                <span className={unlocked ? 'text-[#F5D689]' : 'text-[#C8B9A3]'}>
                                  {tier.grade}등급
                                </span>
                                <span className={unlocked ? 'text-[#65D16E]' : 'text-[#9A8A76]'}>
                                  {unlocked ? '완료' : `${tierPromoLabel}+`}
                                </span>
                              </div>
                              <div className="text-[#E6CE9E] font-semibold truncate" title={tier.title}>
                                {tier.title}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. 명장 20기능 개방 보드 (기본 10개 한도 -> S★★ 등급 + 명장 Ⅴ 풀만랩 달성 시 20개 전체 개방) */}
                    <div
                      data-testid="master-20-features-board"
                      className="p-2.5 rounded border border-[#8F7043]/80 bg-[#1B140E] space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#F5D689]">
                          <Sparkles className="w-3.5 h-3.5 text-[#E5BC66] shrink-0" />
                          <span>명장 20기능 개방 보드</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded border text-[10.5px] font-mono-num font-bold ${
                            isFullMasterUnlocked
                              ? 'bg-[#3C2714] border-[#F5B041] text-[#FFE08A]'
                              : 'bg-[#241B14] border-[#6E5333] text-[#C8B8A0]'
                          }`}
                        >
                          {isFullMasterUnlocked
                            ? `S★★ + 명장 Ⅴ 풀만랩 — 전체 ${unlockedFeatureIds.length}/${MAX_MASTER_FEATURE_CAP} 개방 가능`
                            : `기본 ${BASE_MASTER_FEATURE_CAP}개 한정 · 현재 한도 ${unlockedFeatureIds.length}/${featureCap} (S★★+명장Ⅴ 시 20개)`}
                        </span>
                      </div>

                      <div className="px-2 py-1.5 rounded bg-[#140F0B] border border-[#3B2C20] flex flex-wrap gap-x-3 gap-y-0.5 text-[10.5px] font-mono-num text-[#75D488]">
                        <span>적용 중 보너스:</span>
                        <span>능력치+{featureTotals.allStats}</span>
                        <span>공+{featureTotals.atkPct}%</span>
                        <span>책+{featureTotals.magPct}%</span>
                        <span>방+{featureTotals.defPct}%</span>
                        <span>병력+{featureTotals.hpPct}%</span>
                        <span>치명+{featureTotals.critBonus}%</span>
                        <span>치명상한+{featureTotals.critCapBonus}%</span>
                        <span>관통+{featureTotals.defPiercePct}%</span>
                        <span>개전기력+{featureTotals.startSp}</span>
                        <span>턴기력+{featureTotals.spPerTurn}</span>
                      </div>

                      {(
                        [
                          {
                            band: 'BASE' as const,
                            title: '기본 명장 10기능 (1~10번)',
                            badge: '기본 슬롯 10개 한도',
                          },
                          {
                            band: 'MASTER' as const,
                            title: '극의 명장 10기능 (11~20번)',
                            badge: 'S★★ + 명장 Ⅴ 풀만랩 해금',
                          },
                        ] as const
                      ).map((group) => {
                        const groupFeatures = MASTER_FEATURES.filter((f) => f.tierBand === group.band);
                        return (
                          <div key={group.band} className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#36281D]">
                              <span className="font-bold text-[#E6CE9E]">{group.title}</span>
                              <span className="text-[10px] text-[#B7A68F]">{group.badge}</span>
                            </div>
                            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
                              {groupFeatures.map((feat) => {
                                const unlocked = unlockedFeatureIds.includes(feat.id);
                                const check = canUnlockMasterFeature(hero, feat);
                                const hasRes = gold >= feat.goldCost && promotionSeals >= feat.sealCost;
                                const canBuy = check.ok && hasRes && Boolean(onUnlockMasterFeature);
                                return (
                                  <div
                                    key={feat.id}
                                    className={`p-2 rounded border flex items-center justify-between gap-2 ${
                                      unlocked
                                        ? 'bg-[#251E14] border-[#D4A853]/85'
                                        : check.ok
                                        ? 'bg-[#1D1610] border-[#6E5333]'
                                        : 'bg-[#140F0B] border-[#35281D] opacity-80'
                                    }`}
                                  >
                                    <div className="min-w-0 space-y-0.5">
                                      <div className="flex items-center gap-1.5 text-[11px]">
                                        <span className="font-mono-num text-[#B7A68F] shrink-0">
                                          #{feat.order}
                                        </span>
                                        <span className="font-bold text-[#F5ECD9] truncate">
                                          {feat.name}
                                        </span>
                                        <span className="text-[10px] font-mono-num text-[#D4A853] shrink-0">
                                          {getPromotionLabel(feat.requiredPromotionTier)}·명장{feat.requiredMasterGrade}
                                        </span>
                                      </div>
                                      <div className="text-[10px] text-[#75D488] truncate">
                                        {feat.summary}
                                      </div>
                                    </div>

                                    {unlocked ? (
                                      <span className="px-2 py-0.5 rounded bg-[#1D3122] text-[#65D16E] text-[10px] font-bold shrink-0">
                                        개방됨
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={!canBuy}
                                        title={check.reason ?? `${feat.goldCost}은 · ${feat.sealCost}인장`}
                                        onClick={() => {
                                          if (!onUnlockMasterFeature) return;
                                          const msg = onUnlockMasterFeature(hero.id, feat.id);
                                          setMasterFeedback(msg);
                                        }}
                                        className={`px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap shrink-0 ${
                                          canBuy
                                            ? 'bg-[#C99C4A] hover:bg-[#E0B35E] text-[#1A120A] cursor-pointer'
                                            : 'bg-[#251C14] text-[#786552] cursor-not-allowed'
                                        }`}
                                      >
                                        {check.ok
                                          ? `개방 (${feat.goldCost}은${feat.sealCost > 0 ? `·${feat.sealCost}인` : ''})`
                                          : check.reason?.includes('한도')
                                          ? '한도 초과'
                                          : '조건 미달'}
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* 3. 직업 · 등급별 최고 속성 상한 & 친화력 한계 현황 (+ 병서 수련 바로가기) */}
                    <div className="p-2.5 rounded border border-[#5C4532] bg-[#1C140F] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                        <span className="font-bold text-[#E6CE9E]">
                          직업·등급 속성 상한 ({cls.name} · {getPromotionLabel(promoTier)})
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10.5px] font-mono-num text-[#B7A68F]">
                            친화력 한계 {affVal}/{affCap}
                            {affCap < 100 ? ' (성정 제한)' : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSwitchMainTab('BOOK')}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#8F7043] bg-[#2B2017] hover:bg-[#3A2B1E] text-[10.5px] font-bold text-[#F3DFB1] cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="w-3 h-3 text-[#D4A853]" />
                            <span>병서 EXP 수련 이동</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { key: 'ldr', label: '통솔', color: '#E5BC66', finalVal: core.ldr },
                            { key: 'str', label: '무력', color: '#E05A47', finalVal: core.str },
                            { key: 'int', label: '지력', color: '#66A6E3', finalVal: core.int },
                            { key: 'agi', label: '민첩', color: '#65D16E', finalVal: core.agi },
                          ] as const
                        ).map((st) => {
                          const baseVal = trained.capped[st.key];
                          const capVal = trained.caps[st.key];
                          const pct = Math.min(100, Math.round((baseVal / Math.max(1, capVal)) * 100));
                          return (
                            <div key={st.key} className="p-2 rounded bg-[#140F0B] border border-[#3B2C20] space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold" style={{ color: st.color }}>
                                  {st.label} (실전 {st.finalVal})
                                </span>
                                <span className="font-mono-num text-[#E8DCC8]">
                                  {baseVal} / {capVal}
                                  {trained.cappedFlags[st.key] ? ' [상한]' : ''}
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded bg-[#0E0A07] overflow-hidden">
                                <div
                                  className="h-full transition-all duration-300"
                                  style={{ width: `${pct}%`, backgroundColor: st.color }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {masterSubView === 'ELEMENT' && (
                  <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-y-auto pr-1">
                    <div className="p-3 rounded border border-[#4B392A] bg-[#1C140F] flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs space-y-0.5">
                        <div className="font-bold flex items-center gap-1.5" style={{ color: elem.color }}>
                          <Wand2 className="w-3.5 h-3.5" />
                          오행 — {elem.name}({elem.hanja}) Lv.{elemLv}/{MAX_ELEMENT_LEVEL}
                        </div>
                        <div className="text-[11px] text-[#75D488]">공·책·방 +{elemBonusPct}%</div>
                      </div>
                      {elemCost ? (
                        <button
                          type="button"
                          disabled={gold < elemCost.gold || stones < elemCost.stones}
                          onClick={() => onTrainElement(hero.id)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                            gold >= elemCost.gold && stones >= elemCost.stones
                              ? 'bg-[#C99C4A] text-[#1A120A] cursor-pointer'
                              : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                          }`}
                        >
                          오행 단련 ({elemCost.gold}은·{elemCost.stones}석)
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#FF6B4A]">MAX</span>
                      )}
                    </div>

                    <div className="p-3 rounded border border-[#4B392A] bg-[#1C140F] flex items-center justify-between gap-2">
                      <div className="text-xs space-y-0.5">
                        <div className="font-bold text-[#E6CE9E]">
                          장수 진형: {FORMATIONS[heroFormId].name} Lv.{docLv}/{MAX_FORMATION_LEVEL}
                        </div>
                        <div className="text-[11px] text-[#C8B8A0]">
                          {heroSlot?.row === 'BACK'
                            ? FORMATIONS[heroFormId].backBonusLabel
                            : FORMATIONS[heroFormId].frontBonusLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowSquadModal(true)}
                        className="px-2.5 py-1 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[11px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        진법 연마 · 배치
                      </button>
                    </div>
                  </div>
                )}

                {masterSubView === 'RIVAL' && (
                  <div className="flex-1 min-h-0 space-y-2 overflow-y-auto pr-1">
                    <div className="p-2.5 rounded border border-[#6E5333] bg-[#1C140F] flex flex-wrap items-center justify-between gap-1 text-[11px]">
                      <span className="font-bold text-[#F3D283] flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-[#E87664]" />
                        숙적 상시 시너지
                      </span>
                      <span className="font-mono-num font-bold text-[#65D16E]">
                        핵심+{rivalSynergy.coreBonus} · 공+{rivalSynergy.atkPct}% · 치명+{rivalSynergy.critBonus}%
                      </span>
                    </div>
                    {rivalSynergy.allRivals.map((link) => {
                      const rTpl = HERO_TEMPLATES[link.rivalId];
                      if (!rTpl) return null;
                      return (
                        <div
                          key={link.rivalId}
                          className={`p-2.5 rounded border flex items-center justify-between gap-2 ${
                            link.ownedInRoster
                              ? 'bg-[#2A1D18] border-[#E05A47]/80'
                              : 'bg-[#19120D] border-[#443326] opacity-75'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <HeroPortrait
                              src={rTpl.portraitUrl}
                              name={rTpl.name}
                              element={rTpl.element}
                              promotionTier={roster[rTpl.id]?.promotionTier ?? 0}
                              size="xs"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#F5E8CE] truncate">
                                {rTpl.name} · {link.title}
                              </div>
                              <div className="text-[10px] text-[#C5B6A2] truncate">{link.offFieldFlavor}</div>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              link.ownedInRoster ? 'bg-[#1D3122] text-[#65D16E]' : 'bg-[#241B14] text-[#8E7C68]'
                            }`}
                          >
                            {link.ownedInRoster ? '발동 중' : '미보유'}
                          </span>
                        </div>
                      );
                    })}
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
                    <span>공격+{castleBuffs.atkPct + rivalSynergy.atkPct + featureTotals.atkPct}%</span>
                    <span>책략+{castleBuffs.magPct + rivalSynergy.magPct + featureTotals.magPct}%</span>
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
                      승급(C→S★★)과 상위 병종 장착으로 최대 상한을 넓힐 수 있습니다.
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

      {/* Modal 1: Skill Detail / Equip / C->SS Promotion */}
      {inspectedSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
          <div className="w-full max-w-md max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            {(() => {
              const isSig = inspectedSkill.id === tpl.signatureSkillId;
              const isAwk = isZhaoyun && inspectedSkill.id === tpl.awakenedSkillId;
              const lv = isAwk ? 5 : hero.skillLevels[inspectedSkill.id] ?? 1;
              const grade = getSkillGrade(lv);
              const gradeLabel = inspectedSkill.gradeLabel ?? getSkillGradeBadgeLabel(lv);
              const gradeColor = inspectedSkill.gradeLabel ? '#BA85E8' : getSkillGradeColor(grade);
              const effSp = inspectedSkill.isPassive ? 0 : getSkillEffectiveSpCost(inspectedSkill, lv);
              const multPct = Math.round(inspectedSkill.powerRatio * getSkillPowerMultiplier(lv) * 100);
              const promoCost = !isAwk && !inspectedSkill.isPassive ? getSkillPromoteCost(lv) : null;
              const canPromo =
                promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
              const equipped = hero.equippedSkillIds.includes(inspectedSkill.id);
              const compatible =
                inspectedSkill.learnableFamilies === 'ALL' ||
                inspectedSkill.learnableFamilies.includes(cls.family);
              const elemS = ELEMENT_INFO[inspectedSkill.element];

              return (
                <>
                  <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#F3DFB1]">
                      <Swords className="w-4 h-4 text-[#D4A853]" />
                      <span>{inspectedSkill.name}</span>
                      <span className="font-mono-num" style={{ color: gradeColor }}>
                        [{gradeLabel}]
                      </span>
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
                        {inspectedSkill.isPassive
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
                        {getSkillScalingTable(inspectedSkill)
                          .map((r) => `${r.grade}:${r.multiplierText}`)
                          .join(' · ')}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#4B392A]">
                      {!isSig && !isAwk && (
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

                      {isAwk ? (
                        zyAwakened ? (
                          <span className="text-xs font-bold text-[#F5B041]">조운 명장 5등급 해금됨</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSkillModalId(null);
                              handleSwitchMainTab('MASTER');
                            }}
                            className="px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap bg-[#C8943A] text-[#1A120A] cursor-pointer"
                          >
                            조운 명장 5등급 달성 시 해금 (이동)
                          </button>
                        )
                      ) : inspectedSkill.isPassive ? (
                        <span className="text-xs font-bold text-[#BA85E8]">영웅등급 패시브</span>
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
                          {getSkillGradeBadgeLabel(lv + 1)} 승급 ({promoCost.gold}은
                          {promoCost.books > 0 ? `·${promoCost.books}석` : ''})
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#FF6B4A]">전설 Lv.5 극의 달성</span>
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
    </div>
  );
};
