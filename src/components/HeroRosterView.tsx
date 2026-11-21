import React, { useMemo, useState } from 'react';
import {
  Plus,
  BookOpen,
  Sparkles,
  Swords,
  ArrowUpCircle,
  Star,
  Shield,
  Compass,
  Flag,
  Hammer,
  Users,
  Layers,
  Wand2,
  X,
  Crown,
  Scroll,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Flame,
} from 'lucide-react';
import {
  ELEMENT_INFO,
  FORMATIONS,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MILITARY_BOOKS,
  SKILLS,
  SPECIAL_TROOPS,
  TRAITS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
} from '../data/gameData';
import {
  BondState,
  BuildingId,
  CoreStats,
  FormationId,
  FormationSlot,
  HeroInstance,
  HeroPromotionTier,
  InventoryItem,
  ItemSlot,
  SkillDef,
  TroopClassId,
} from '../types/game';
import {
  AFFECTION_MAX,
  MAX_ELEMENT_LEVEL,
  MAX_FORMATION_LEVEL,
  calculateHeroCoreAndDerived,
  evaluateCollections,
  getAffectionLevel,
  getElementMasteryBonusPct,
  getElementTrainCost,
  getFormationUpgradeCost,
  getHeroActiveTroopClass,
  getHeroMilitaryBookTotals,
  getHeroSpecialTroopTotals,
  getHeroTroopVariantLevel,
  getItemStatsWithUpgrade,
  getMilitaryBookCost,
  getNextPromotionCost,
  getPromotionLabel,
  getRequiredExpForNextLevel,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeColor,
  getSkillPowerMultiplier,
  getSkillPromoteCost,
  getSkillScalingTable,
  getSpecialTroopCost,
  getSquadSynergySummary,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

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
  classManuals: number;
  promotionSeals: number;
  heroMaterials: Record<string, number>;
  onAllocateStat: (heroId: string, stat: keyof CoreStats) => void;
  onChangeOrPromoteClass: (heroId: string, classId: TroopClassId) => void;
  onTrainVariantClass: (heroId: string, classId: TroopClassId) => void;
  onPromoteHero: (heroId: string, useSeals?: boolean) => void;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onUpgradeItem: (instanceId: string) => void;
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
  onUnlockOrUpgradeSpecialTroop: (heroId: string, specialTroopId: string) => void;
  onEquipSpecialTroop: (heroId: string, specialTroopId: string | undefined) => void;
  onUnlockOrUpgradeBook: (heroId: string, bookId: string) => void;
  onToggleBook: (heroId: string, bookId: string) => void;
  onAwakenLegendHero: (heroId: string) => string;
}

type MainTab = 'ABILITY' | 'TREASURE' | 'MASTER' | 'BOOK';
type TreasureFocus = ItemSlot | 'SPECIAL_TROOP';
type TreasureSubView = 'SLOTS' | 'PICKER';
type MasterSubView = 'PROMO' | 'ELEMENT' | 'RIVAL';
type BookSubView = 'SUMMARY' | 'LIBRARY';

const EQUIP_BOTTOM_SLOTS: ItemSlot[] = ['WEAPON', 'ARMOR', 'RELIC', 'MOUNT'];
const ALL_TREASURE_SLOTS: TreasureFocus[] = ['TROOP', 'SPECIAL_TROOP', 'WEAPON', 'ARMOR', 'RELIC', 'MOUNT'];

const SLOT_LABELS: Record<TreasureFocus, string> = {
  TROOP: '병종 인장',
  SPECIAL_TROOP: '특수 병종',
  WEAPON: '무기',
  ARMOR: '갑옷',
  RELIC: '보물 · 서적',
  MOUNT: '명마',
};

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

const FORMATION_SHORT_TAG: Record<FormationId, string> = {
  CRANE: '학익',
  FISH: '어린',
  SQUARE: '방원',
  CRESCENT: '언월',
  ARROW: '봉시',
  SNAKE: '장사',
  ANHANG: '안행',
  PURSUIT: '추행',
};

function getSkillTileStyle(level: number, isSignature: boolean, isAwakened: boolean): string {
  if (isAwakened) {
    return 'bg-gradient-to-b from-[#9E6A22] to-[#744813] border-[#E4B85B] text-[#FFF3D6]';
  }
  if (isSignature || level >= 4) {
    return 'bg-gradient-to-b from-[#A34C22] to-[#763213] border-[#DC7E44] text-[#FFF0E4]';
  }
  if (level >= 3) {
    return 'bg-gradient-to-b from-[#6B3B82] to-[#4A255D] border-[#AA73C6] text-[#F7EBFF]';
  }
  return 'bg-gradient-to-b from-[#2F6E42] to-[#1F4C2C] border-[#57AE71] text-[#EBFFF1]';
}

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
  classManuals,
  promotionSeals,
  heroMaterials,
  onAllocateStat,
  onPromoteHero,
  onEquipItem,
  onUpgradeItem,
  onTrainElement,
  onToggleSkill,
  onUpgradeSkill,
  onAwakenTrait,
  onChangeFormation,
  onChangeHeroFormation,
  onAssignSlot,
  onRemoveFromFormation,
  onAutoFillFormation,
  onUpgradeFormationDoctrine,
  onUnlockOrUpgradeSpecialTroop,
  onEquipSpecialTroop,
  onUnlockOrUpgradeBook,
  onToggleBook,
  onAwakenLegendHero,
}) => {
  const heroes = useMemo(() => Object.values(roster), [roster]);
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroes[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<MainTab>('ABILITY');
  const [treasureFocus, setTreasureFocus] = useState<TreasureFocus>('WEAPON');
  const [treasureSubView, setTreasureSubView] = useState<TreasureSubView>('SLOTS');
  const [masterSubView, setMasterSubView] = useState<MasterSubView>('PROMO');
  const [bookSubView, setBookSubView] = useState<BookSubView>('SUMMARY');
  const [troopFilter, setTroopFilter] = useState<'ALL' | 'VARIANT' | 'BASE'>('ALL');
  const [skillModalId, setSkillModalId] = useState<string | null>(null);
  const [showSquadModal, setShowSquadModal] = useState(false);
  const [pickingSlotCoord, setPickingSlotCoord] = useState<{ row: 'FRONT' | 'BACK'; lane: number } | null>(null);
  const [showBioModal, setShowBioModal] = useState(false);

  const hero = roster[selectedHeroId] ?? heroes[0];
  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);

  if (!hero) return null;

  const tpl = HERO_TEMPLATES[hero.id];
  const activeTroopClass = getHeroActiveTroopClass(hero, inventory);
  const activeVariantLv = getHeroTroopVariantLevel(hero, inventory, activeTroopClass);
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

  const { core, derived, castleBuffs, rivalSynergy } = calculateHeroCoreAndDerived(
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
    }
  );

  const nextExp = getRequiredExpForNextLevel(hero.level);
  const expPct = Math.min(100, Math.round((hero.exp / nextExp) * 100));
  const promoPct = Math.round((promoTier / 5) * 100);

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

  const affVal = hero.affection ?? 0;
  const affMeta = getAffectionLevel(affVal);
  const hasMaxBondForAwaken = Object.values(bonds).some(
    (b) => (b.heroes[0] === hero.id || b.heroes[1] === hero.id) && b.level >= 3
  );
  const canLegendAwaken = !hero.legendAwakened && (affVal >= AFFECTION_MAX || hasMaxBondForAwaken);

  // Ordered skill list for hero (up to 12 tiles visible in 6x2 grid)
  const heroSkillIds = [
    tpl.signatureSkillId,
    ...(tpl.awakenedSkillId ? [tpl.awakenedSkillId] : []),
    ...hero.learnedSkillIds,
  ].filter((id, idx, arr) => Boolean(SKILLS[id]) && arr.indexOf(id) === idx);

  const inspectedSkill = skillModalId ? SKILLS[skillModalId] : null;
  const primaryRivalMeta = HERO_PRIMARY_RIVAL[hero.id];
  const primaryRivalTpl = primaryRivalMeta ? HERO_TEMPLATES[primaryRivalMeta.rivalId] : undefined;

  const bookTotals = getHeroMilitaryBookTotals(hero.equippedBookIds ?? [], hero.bookLevels ?? {});
  const eqSpId = hero.equippedSpecialTroopId;
  const eqSp = eqSpId ? SPECIAL_TROOPS[eqSpId] : null;
  const eqSpLv = eqSpId ? hero.specialTroopLevels?.[eqSpId] ?? 1 : 0;
  const eqSpTotals = getHeroSpecialTroopTotals(eqSpId, eqSpLv);

  const statRows: { key: keyof CoreStats; label: string; base: number; total: number }[] = [
    { key: 'ldr', label: '통솔', base: tpl.baseStats.ldr, total: core.ldr },
    { key: 'str', label: '무력', base: tpl.baseStats.str, total: core.str },
    { key: 'int', label: '지력', base: tpl.baseStats.int, total: core.int },
    { key: 'agi', label: '민첩', base: tpl.baseStats.agi, total: core.agi },
  ];

  const bottomTabs: { id: MainTab; label: string }[] = [
    { id: 'ABILITY', label: '능력' },
    { id: 'TREASURE', label: '보물' },
    { id: 'MASTER', label: '명장' },
    { id: 'BOOK', label: '병서' },
  ];

  const handleSelectHero = (hid: string) => {
    setSelectedHeroId(hid);
    setSkillModalId(null);
    setTreasureSubView('SLOTS');
    setBookSubView('SUMMARY');
  };

  const handleSwitchMainTab = (tab: MainTab) => {
    setActiveTab(tab);
    if (tab === 'TREASURE') setTreasureSubView('SLOTS');
    if (tab === 'BOOK') setBookSubView('SUMMARY');
  };

  const renderSlotSquare = (slot: TreasureFocus, large = false) => {
    const isSelected = treasureFocus === slot;
    if (slot === 'SPECIAL_TROOP') {
      return (
        <button
          key={slot}
          type="button"
          onClick={() => {
            setTreasureFocus('SPECIAL_TROOP');
            setTreasureSubView('PICKER');
          }}
          className="group flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
        >
          <div
            className={`relative ${
              large ? 'w-[80px] h-[80px] sm:w-[88px] sm:h-[88px]' : 'w-[72px] h-[72px] sm:w-[78px] sm:h-[78px]'
            } rounded-md border-2 flex flex-col items-center justify-center p-1.5 transition-all bg-gradient-to-b from-[#3A2B1D] to-[#1D150F] ${
              isSelected
                ? 'border-[#F2CE74] ring-2 ring-[#F2CE74]/35 scale-[1.03]'
                : 'border-[#8D6E42] hover:border-[#D4A853]'
            }`}
          >
            {eqSp && (
              <span
                className="absolute top-0 left-0 w-4 h-4 bg-[#B82828] flex items-center justify-center rounded-tl-[4px] rounded-br-md shadow"
                title="배속 중"
              >
                <Users className="w-2.5 h-2.5 text-[#FDE8C8]" />
              </span>
            )}
            <ShieldCheck className={`w-7 h-7 ${eqSp ? 'text-[#E5BC66]' : 'text-[#6E5942]'}`} />
            <span className="text-[10px] font-mono-num font-bold text-[#E8D5B3] mt-1 leading-none truncate max-w-full">
              {eqSp ? `Lv.${eqSpLv}` : '미배속'}
            </span>
          </div>
          <span
            className={`text-xs font-semibold whitespace-nowrap ${
              isSelected ? 'text-[#F6D587]' : 'text-[#D6B87A]'
            }`}
          >
            {eqSp ? eqSp.name : '특수병종'}
          </span>
        </button>
      );
    }

    const instId = hero.equippedItems[slot];
    const item = inventory.find((i) => i.instanceId === instId);
    const itemTpl = item ? ITEM_TEMPLATES[item.templateId] : null;

    return (
      <button
        key={slot}
        type="button"
        onClick={() => {
          setTreasureFocus(slot);
          setTreasureSubView('PICKER');
        }}
        className="group flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
      >
        <div
          className={`relative ${
            large ? 'w-[80px] h-[80px] sm:w-[88px] sm:h-[88px]' : 'w-[72px] h-[72px] sm:w-[78px] sm:h-[78px]'
          } rounded-md border-2 flex items-center justify-center overflow-hidden transition-all bg-gradient-to-b from-[#3A2B1D] to-[#1D150F] ${
            isSelected
              ? 'border-[#F2CE74] ring-2 ring-[#F2CE74]/35 scale-[1.03]'
              : 'border-[#8D6E42] hover:border-[#D4A853]'
          }`}
        >
          {item && itemTpl ? (
            <>
              <ItemArt
                src={itemTpl.imageUrl}
                name={itemTpl.name}
                rarity={itemTpl.rarity}
                size="md"
                className="!w-full !h-full !rounded-none !border-0"
              />
              <span
                className="absolute top-0 left-0 w-4 h-4 bg-[#B82828] flex items-center justify-center rounded-br-md shadow"
                title="장착 중"
              >
                <Users className="w-2.5 h-2.5 text-[#FDE8C8]" />
              </span>
              {(slot === 'TROOP' || item.upgradeLevel > 0) && (
                <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/80 text-[9px] font-mono-num font-bold text-[#F5D07B]">
                  {slot === 'TROOP' ? `Lv.${item.upgradeLevel + 1}` : `+${item.upgradeLevel}`}
                </span>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-[#77624A]">
              {slot === 'TROOP' && <Flag className="w-6 h-6" />}
              {slot === 'WEAPON' && <Swords className="w-6 h-6" />}
              {slot === 'ARMOR' && <Shield className="w-6 h-6" />}
              {slot === 'RELIC' && <BookOpen className="w-6 h-6" />}
              {slot === 'MOUNT' && <Compass className="w-6 h-6" />}
              <span className="text-[9px] mt-1">{SLOT_LABELS[slot].replace(' 인장', '')}</span>
            </div>
          )}
        </div>
        <span
          className={`text-xs font-semibold truncate max-w-[132px] text-center ${
            isSelected ? 'text-[#F6D587]' : itemTpl ? 'text-[#D6B87A]' : 'text-[#8C7B65]'
          }`}
        >
          {itemTpl ? itemTpl.name : SLOT_LABELS[slot]}
        </span>
      </button>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch lg:h-[calc(100vh-112px)] lg:min-h-[600px] lg:max-h-[735px]">
      {/* Left Rail: Compact Recruited Generals Selector (Internally Scrollable) */}
      <div className="lg:col-span-3 rounded-lg bg-[#221912] border border-[#6E5333] p-3 flex flex-col gap-2.5 shadow-xl min-h-0 lg:h-full">
        <div className="shrink-0 flex items-center justify-between px-1 pb-2 border-b border-[#4A3829]">
          <h2 className="text-sm font-bold text-[#EBD39D] tracking-wide">휘하 무장</h2>
          <span className="text-xs font-mono-num text-[#B7A68F]">{heroes.length}명</span>
        </div>

        <div className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible lg:flex-1 lg:min-h-0 lg:overflow-y-auto pb-1 lg:pb-0 lg:pr-1">
          {heroes.map((h) => {
            const ht = HERO_TEMPLATES[h.id];
            const hCls = TROOP_CLASSES[getHeroActiveTroopClass(h, inventory)];
            const he = ELEMENT_INFO[ht.element];
            const hTier = h.promotionTier ?? 0;
            const active = h.id === hero.id;
            const hForm = FORMATIONS[h.formationId ?? formationId];
            const hRivalMeta = HERO_PRIMARY_RIVAL[h.id];
            const hasRivalOwned = Boolean(hRivalMeta && roster[hRivalMeta.rivalId]);

            return (
              <button
                key={h.id}
                type="button"
                onClick={() => handleSelectHero(h.id)}
                className={`shrink-0 lg:shrink lg:w-full min-w-[165px] lg:min-w-0 flex items-center gap-2.5 p-2 rounded border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#463322] to-[#322419] border-[#D4A853]'
                    : 'bg-[#19120D] border-[#3B2D21] hover:border-[#7B5F3C]'
                }`}
              >
                <HeroPortrait
                  src={ht.portraitUrl}
                  name={ht.name}
                  element={ht.element}
                  promotionTier={hTier}
                  awakened={Boolean(h.legendAwakened)}
                  size="xs"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[#F3E9D4] truncate">{ht.name}</span>
                    <span
                      className="text-[11px] font-mono-num font-bold shrink-0"
                      style={{ color: TIER_COLORS[hTier] }}
                    >
                      {getPromotionLabel(hTier)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#B7A68F] flex items-center gap-1 mt-0.5 truncate">
                    <span className="font-mono-num text-[#D4A853]">Lv.{h.level}</span>
                    <span>·</span>
                    <span className="truncate">{hCls.name}</span>
                    <span>·</span>
                    <span style={{ color: he.color }}>{he.hanja}</span>
                  </div>
                  <div className="text-[10px] text-[#8E9E8B] flex items-center justify-between gap-1 mt-0.5">
                    <span className="truncate text-[#C9A86A]">
                      {hForm.name}
                      {hasRivalOwned ? ' · 숙적+' : ''}
                    </span>
                    {h.unspentPoints > 0 && (
                      <span className="font-mono-num font-bold text-[#65D16E] shrink-0">
                        +{h.unspentPoints}Pt
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Framed "무장 정보" Window (Single-Screen Self-Contained Per Tab) */}
      <div className="lg:col-span-9 rounded-lg bg-gradient-to-b from-[#33261C] via-[#281E16] to-[#1F1711] border-2 border-[#8F7043] shadow-2xl overflow-hidden flex flex-col lg:h-full">
        {/* Ornate Top Header Bar */}
        <div className="shrink-0 relative px-4 py-2 bg-gradient-to-r from-[#241A13] via-[#3E2E20] to-[#241A13] border-b border-[#8F7043]/80 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-[#C7B49A] flex items-center gap-2">
            <span className="font-semibold text-[#E8C987]">{tpl.title}</span>
            <span aria-hidden="true">·</span>
            <span>자 {tpl.courtesyName}</span>
          </div>

          <h1 className="text-base sm:text-lg font-bold text-[#F3DFB1] tracking-[0.14em]">
            무장 정보
          </h1>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono-num text-[#D6C6B0]">
            <span>
              은 <strong className="text-[#F0C869]">{gold.toLocaleString()}</strong>
            </span>
            <span>
              석 <strong className="text-[#9FD0FF]">{stones}</strong>
            </span>
            <span>
              교범 <strong className="text-[#6EE09A]">{classManuals}</strong>
            </span>
            <span>
              조각 <strong className="text-[#E6B85C]">{mats}</strong>
            </span>
            <span>
              인장 <strong className="text-[#F5B041]">{promotionSeals}</strong>
            </span>
          </div>
        </div>

        {/* 2-Column Body: Fixed Left General Sheet + Single-Frame Right Tabbed Workspace */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          {/* LEFT COLUMN: Portrait, Vertical Role Crest, 5 Core Stats, Biography Toggle */}
          <div className="md:col-span-4 p-4 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#4B392A] bg-gradient-to-b from-[#2B2017] to-[#201711] min-h-0">
            <div className="space-y-3">
              {/* Portrait + Element Crest + Name Ribbon + Vertical Troop Badge */}
              <div className="flex items-start justify-center gap-2.5">
                <div className="relative rounded border-2 border-[#C96B4B] bg-[#19120D] shadow-lg overflow-hidden">
                  <HeroPortrait
                    src={tpl.portraitUrl}
                    name={tpl.name}
                    element={tpl.element}
                    promotionTier={promoTier}
                    awakened={Boolean(hero.legendAwakened)}
                    size="lg"
                    className="!rounded-none !border-0 !w-28 !h-28"
                  />
                  <div
                    className="absolute top-1 left-1 w-6 h-6 rounded bg-[#1D1611]/90 border border-[#C6A263] flex items-center justify-center text-xs font-bold shadow"
                    style={{ color: elem.color }}
                    title={`${elem.name}(${elem.hanja}) 속성`}
                  >
                    {elem.hanja}
                  </div>
                  <div className="bg-gradient-to-r from-[#5D241B] via-[#8B3626] to-[#5D241B] border-t border-[#D4A853]/70 py-1 px-2 text-center">
                    <span className="text-sm font-bold text-[#F9E7C4] tracking-wider">
                      {tpl.name}
                    </span>
                  </div>
                </div>

                {/* Vertical Troop Crest + Tier */}
                <div className="flex flex-col items-center gap-1 pt-0.5">
                  <div className="px-2 py-2 rounded border border-[#A6844E] bg-gradient-to-b from-[#D7BD8A] to-[#A68755] text-[#2A1C0E] shadow-md flex flex-col items-center justify-center">
                    <span className="text-[11px] font-extrabold leading-tight [writing-mode:vertical-rl] tracking-widest">
                      {cls.name}
                    </span>
                  </div>
                  <span
                    className="text-[11px] font-mono-num font-bold"
                    style={{ color: TIER_COLORS[promoTier] }}
                  >
                    {getPromotionLabel(promoTier)}
                  </span>
                </div>
              </div>

              {/* Quick Subline */}
              <div className="text-center text-[11px] font-mono-num text-[#B7A58E] flex items-center justify-center gap-1.5 flex-wrap">
                <span className="text-[#E6BF6B] font-bold">Lv.{hero.level}</span>
                <span>·</span>
                <span style={{ color: elem.color }}>
                  {elem.name} Lv.{elemLv}
                </span>
                <span>·</span>
                <span>
                  승{hero.battlesWon} · 격{hero.kills}
                </span>
              </div>

              {hero.unspentPoints > 0 && (
                <div className="px-2.5 py-1 rounded bg-[#213624] border border-[#4D9E5C]/70 text-[11px] font-mono-num text-[#7BE38D] flex items-center justify-between">
                  <span>육성 잔여 포인트</span>
                  <span className="font-bold">+{hero.unspentPoints} Pt</span>
                </div>
              )}

              {/* 5-Row Core Stat Ledger */}
              <div className="divide-y divide-[#4B392A] border-t border-b border-[#4B392A]">
                {statRows.map((row) => {
                  const bonus = row.total - row.base;
                  return (
                    <div
                      key={row.key}
                      className="py-1.5 px-1 flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="text-[#C8B18B] font-semibold w-11">{row.label}</span>
                      <div className="flex items-center gap-2 font-mono-num flex-1 justify-center">
                        <span className="text-base font-bold text-[#F5ECD9] tabular-nums">
                          {row.total}
                        </span>
                        {bonus !== 0 && (
                          <span
                            className={`text-xs font-bold tabular-nums ${
                              bonus > 0 ? 'text-[#63D26B]' : 'text-[#E05A47]'
                            }`}
                          >
                            {bonus > 0 ? `+${bonus}` : bonus}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={hero.unspentPoints <= 0}
                        onClick={() => onAllocateStat(hero.id, row.key)}
                        className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                          hero.unspentPoints > 0
                            ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer'
                            : 'bg-[#2E231B] text-[#665645] cursor-not-allowed'
                        }`}
                        title={`${row.label} +1 투자`}
                        aria-label={`${row.label} +1 투자`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}

                <div className="py-1.5 px-1 flex items-center justify-between gap-2 text-sm">
                  <span className="text-[#C8B18B] font-semibold w-11">친화</span>
                  <div className="flex items-center gap-2 font-mono-num flex-1 justify-center">
                    <span className="text-base font-bold text-[#F5ECD9] tabular-nums">
                      {affVal}
                    </span>
                    <span className="text-xs font-semibold text-[#63D26B]">{affMeta.label}</span>
                  </div>
                  <span className="w-6 text-center text-[10px] font-mono-num text-[#9F8B72]">
                    /{AFFECTION_MAX}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom-Left '전기' Biography & Rival Quick Pill */}
            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowBioModal(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#6E5333] bg-[#241A13] hover:bg-[#34261B] hover:border-[#C9A462] text-xs font-semibold text-[#E8D5B3] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Scroll className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>전기</span>
              </button>

              {rivalSynergy.activeOwnedCount > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('MASTER');
                    setMasterSubView('RIVAL');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#65D16E] hover:underline cursor-pointer truncate"
                >
                  <Flame className="w-3 h-3 text-[#E87664] shrink-0" />
                  <span>숙적 +{rivalSynergy.atkPct}% 발동</span>
                </button>
              ) : primaryRivalTpl ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('MASTER');
                    setMasterSubView('RIVAL');
                  }}
                  className="text-[11px] text-[#9D8B73] hover:text-[#E8C987] cursor-pointer truncate"
                >
                  숙적: {primaryRivalTpl.name}
                </button>
              ) : null}
            </div>
          </div>

          {/* RIGHT COLUMN: Single-Frame Tab Body + Pinned Bottom 4-Tab Bar */}
          <div className="md:col-span-8 p-4 flex flex-col justify-between gap-3 min-h-0 overflow-hidden">
            {/* TAB 1: 능력 (Strictly 1 Screen matching IMG_8457) */}
            {activeTab === 'ABILITY' && (
              <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-hidden">
                {/* 2x3 Combat Telemetry Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 shrink-0">
                  {[
                    { label: '병력', value: `${derived.maxHp}` },
                    { label: '공격', value: `${derived.atk}` },
                    { label: '방어', value: `${derived.def}` },
                    { label: '기력', value: `${derived.maxSp}` },
                    { label: '책략', value: `${derived.mag}` },
                    { label: '치명·기동', value: `${derived.critRate}% · ${derived.moveRange}칸` },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="flex items-center justify-between gap-2 py-1 border-b border-[#3D2E22]"
                    >
                      <span className="px-2 py-0.5 rounded-sm bg-[#463628] border border-[#67503C] text-[11px] font-semibold text-[#DDD0BE] whitespace-nowrap">
                        {stat.label}
                      </span>
                      <span className="text-sm font-bold font-mono-num text-[#F7F1E5] tabular-nums">
                        {stat.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Section: 진형 (8 Formations 4x2 Pill Grid + In-Frame Squad Modal Button) */}
                <div className="space-y-1.5 shrink-0">
                  <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#E6CE9E]">
                      <Layers className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>진형 (8진 상성)</span>
                      <span className="text-[11px] font-normal text-[#B5A188]">
                        ({heroSlot ? `${heroSlot.row === 'FRONT' ? '전열' : '후열'} ${heroSlot.lane + 1}열` : '미배치'} ·{' '}
                        {FORMATIONS[heroFormId].name} Lv.{docLv})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onChangeFormation(heroFormId)}
                        className="px-2 py-0.5 rounded border border-[#6E5333] bg-[#241A13] hover:bg-[#36281D] text-[10px] font-medium text-[#D6C5AE] cursor-pointer whitespace-nowrap"
                        title="현재 장수의 진형을 전체 장수에게 일괄 적용"
                      >
                        전원 일괄
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowSquadModal(true)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[10px] font-semibold text-[#F0D395] cursor-pointer whitespace-nowrap"
                      >
                        <span>배치·진법연마</span>
                      </button>
                    </div>
                  </div>

                  {/* 4x2 Formation Crest Grid matching IMG_8457 */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-0.5">
                    {Object.values(FORMATIONS).map((f) => {
                      const active = heroFormId === f.id;
                      const fLv = formationLevels?.[f.id] ?? 1;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onChangeHeroFormation(hero.id, f.id)}
                          title={`${f.name} (${f.roleTag}) · 유리: ${f.beatsList
                            .map((id) => FORMATIONS[id].name)
                            .join(', ')}`}
                          className={`px-2 py-1.5 rounded border text-xs font-bold flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                            active
                              ? 'bg-gradient-to-b from-[#3A8E49] to-[#235F2F] border-[#6AD17B] text-white shadow'
                              : 'bg-gradient-to-b from-[#254563] to-[#1A3148] border-[#3B648D] text-[#D7E6F5] hover:border-[#6698C9]'
                          }`}
                        >
                          <span className="truncate">
                            {FORMATION_SHORT_TAG[f.id]}진·{f.roleTag.replace('형', '')}
                          </span>
                          <span className="text-[10px] font-mono-num opacity-90 shrink-0">
                            Lv.{fLv}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-1 text-[11px] text-[#C6B69F] flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                    <span className="truncate">
                      <strong className="text-[#E8C987]">{FORMATIONS[heroFormId].name}:</strong>{' '}
                      {heroSlot?.row === 'BACK'
                        ? FORMATIONS[heroFormId].backBonusLabel
                        : FORMATIONS[heroFormId].frontBonusLabel}
                    </span>
                    <span className="text-[10px] font-mono-num text-[#7FD38A] shrink-0">
                      치명: {derived.critRuleName}
                      {rivalSynergy.activeOwnedCount > 0 && ` · 숙적 +${rivalSynergy.atkPct}%`}
                    </span>
                  </div>
                </div>

                {/* Section: 스킬 (Colored Rectangular Tiles 6x2 like IMG_8457; Click opens Detail Modal) */}
                <div className="space-y-1.5 shrink-0">
                  <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#E6CE9E]">
                      <Swords className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>스킬 (클릭하여 장착 · C→SS 승급)</span>
                    </div>
                    <span className="text-[11px] font-mono-num text-[#C8B18B]">
                      전술 장착 {hero.equippedSkillIds.length} / 2
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 px-0.5">
                    {heroSkillIds.map((sid) => {
                      const sk = SKILLS[sid];
                      if (!sk) return null;
                      const isSignature = sid === tpl.signatureSkillId;
                      const isAwakened = sid === tpl.awakenedSkillId;
                      const lv = isAwakened ? 5 : hero.skillLevels[sid] ?? 1;
                      const grade = getSkillGrade(lv);
                      const isEquipped =
                        isSignature ||
                        (isAwakened && hero.legendAwakened) ||
                        hero.equippedSkillIds.includes(sid);
                      const lockedAwaken = isAwakened && !hero.legendAwakened;

                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => setSkillModalId(sid)}
                          className={`relative px-2 py-1.5 rounded border text-center transition-all cursor-pointer hover:brightness-110 ${getSkillTileStyle(
                            lv,
                            isSignature,
                            isAwakened
                          )} ${lockedAwaken ? 'opacity-60' : ''}`}
                        >
                          <div className="text-xs font-bold truncate leading-tight">{sk.name}</div>
                          <div className="text-[9px] font-mono-num opacity-90 mt-0.5 flex items-center justify-center gap-1">
                            <span>{grade}</span>
                            {isEquipped && <span className="text-[#FFE89C]">·장착</span>}
                            {lockedAwaken && <span>·잠금</span>}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                  {/* Bottom Dual Progress Bars: 등급 & 경험 (Exact IMG_8457 bottom alignment) */}
                <div className="mt-auto pt-2 border-t border-[#4B392A] space-y-1.5 shrink-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-semibold text-[#C8B18B] w-8">등급</span>
                    <span
                      className="text-xs font-mono-num font-bold w-14"
                      style={{ color: TIER_COLORS[promoTier] }}
                    >
                      {getPromotionLabel(promoTier)}
                    </span>
                    <div className="flex-1 min-w-[100px] h-2 rounded-full bg-[#15100B] border border-[#423225] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#C77E3A] to-[#F0C15A] transition-all duration-200"
                        style={{ width: `${Math.max(8, promoPct)}%` }}
                      />
                    </div>
                    {nextPromoCost ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={!canPromoteMat}
                          onClick={() => onPromoteHero(hero.id, false)}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold whitespace-nowrap ${
                            canPromoteMat
                              ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                              : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                          }`}
                        >
                          {getPromotionLabel(nextPromoCost.nextTier)} ({nextPromoCost.materialCost}조각·{nextPromoCost.goldCost}은)
                        </button>
                        <button
                          type="button"
                          disabled={!canPromoteSeal}
                          onClick={() => onPromoteHero(hero.id, true)}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold whitespace-nowrap ${
                            canPromoteSeal
                              ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer'
                              : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                          }`}
                        >
                          인장 ({nextPromoCost.sealCost}·{nextPromoCost.goldCost}은)
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-mono-num font-bold text-[#FF6B4A]">
                        MAX S★★
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-semibold text-[#C8B18B] w-8">경험</span>
                    <span className="text-xs font-mono-num font-bold text-[#EBD39D] w-14">
                      Lv.{hero.level}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-[#15100B] border border-[#423225] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#508D4E] to-[#7DE274] transition-all duration-200"
                        style={{ width: `${expPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono-num text-[#DFD1BC] tabular-nums shrink-0">
                      {hero.exp}/{nextExp}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: 보물 (Scene A: 2+4 Slots Showcase | Scene B: Vault/Special Troop Picker) */}
            {activeTab === 'TREASURE' && (
              <div className="flex-1 min-h-0 flex flex-col justify-between gap-3 overflow-hidden">
                {treasureSubView === 'SLOTS' ? (
                  <>
                    <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex flex-wrap items-center justify-between gap-2 shrink-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#E6CE9E]">
                        <Swords className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>보물 · 병종 장착 (슬롯을 누르면 창고·제련으로 이동)</span>
                      </div>
                      <div className="text-[11px] text-[#C5B49C] flex items-center gap-2 font-mono-num">
                        <span>적성:</span>
                        {(['SPEAR', 'CAVALRY', 'ARCHER', 'STRATEGIST', 'GUARDIAN'] as const).map((fam) => (
                          <span key={fam}>
                            {TROOP_FAMILY_NAMES[fam].replace('계', '')}
                            <strong
                              className={
                                tpl.aptitude[fam] === 'S'
                                  ? 'text-[#F0C869] ml-0.5'
                                  : 'text-[#EAE2D3] ml-0.5'
                              }
                            >
                              {tpl.aptitude[fam]}
                            </strong>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Centered 2 + 4 Diamond Showcase matching IMG_8458 */}
                    <div className="flex-1 flex flex-col items-center justify-center gap-6 bg-[radial-gradient(ellipse_at_center,rgba(212,168,83,0.08),transparent_70%)] rounded px-3">
                      <div className="flex items-start justify-center gap-10 sm:gap-16">
                        {renderSlotSquare('TROOP', true)}
                        {renderSlotSquare('SPECIAL_TROOP', true)}
                      </div>

                      <div className="grid grid-cols-4 gap-4 sm:gap-7 w-full max-w-xl justify-items-center">
                        {EQUIP_BOTTOM_SLOTS.map((slot) => renderSlotSquare(slot, false))}
                      </div>
                    </div>

                    <div className="shrink-0 p-2.5 rounded border border-[#5D4632] bg-[#1C140F] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-[#DFD1BC]">
                        선택 슬롯: <strong className="text-[#F0C869]">{SLOT_LABELS[treasureFocus]}</strong> · 장착, 교체 및 제련 강화를 진행할 수 있습니다.
                      </span>
                      <button
                        type="button"
                        onClick={() => setTreasureSubView('PICKER')}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        <span>{SLOT_LABELS[treasureFocus]} 창고·제련 열기</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                    {/* Picker Sub-Scene Header + Back to 6-Slot Button */}
                    <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#5C4532]">
                      <button
                        type="button"
                        onClick={() => setTreasureSubView('SLOTS')}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#7E613B] bg-[#241A13] hover:bg-[#34261B] text-xs font-bold text-[#F3DFB1] cursor-pointer whitespace-nowrap"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>6슬롯 보기</span>
                      </button>

                      <div className="flex flex-wrap items-center gap-1">
                        {ALL_TREASURE_SLOTS.map((sl) => (
                          <button
                            key={sl}
                            type="button"
                            onClick={() => setTreasureFocus(sl)}
                            className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                              treasureFocus === sl
                                ? 'bg-[#C99C4A] text-[#1A120A] font-bold'
                                : 'bg-[#1D150F] text-[#C5B49C] hover:text-white border border-[#493728]'
                            }`}
                          >
                            {SLOT_LABELS[sl].replace(' · 서적', '').replace(' 인장', '')}
                          </button>
                        ))}
                      </div>
                    </div>

                    {treasureFocus === 'SPECIAL_TROOP' ? (
                      <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
                        <div className="shrink-0 p-2.5 rounded border border-[#5D4632] bg-[#1C140F] flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#F0D9AC]">
                            특수 병종 배속 · 강화 (병종 교범 {classManuals}개)
                          </span>
                          <span className="text-[11px] text-[#75D488]">
                            {eqSp
                              ? `${eqSp.name} Lv.${eqSpLv} 배속 (HP+${eqSpTotals.hpFlat} · 공+${eqSpTotals.atkPct}% · 책+${eqSpTotals.magPct}%)`
                              : '미배속'}
                          </span>
                        </div>
                        <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-y-auto pr-1">
                          {Object.values(SPECIAL_TROOPS).map((sp) => {
                            const lv = hero.specialTroopLevels?.[sp.id] ?? 0;
                            const unlocked = lv > 0;
                            const equipped = hero.equippedSpecialTroopId === sp.id;
                            const cost = getSpecialTroopCost(sp.id, lv);
                            const canAfford =
                              cost !== null && gold >= cost.gold && classManuals >= cost.manuals;
                            return (
                              <div
                                key={sp.id}
                                className={`p-2.5 rounded border flex flex-col justify-between gap-1.5 ${
                                  equipped
                                    ? 'bg-[#2C2117] border-[#D4A853]'
                                    : 'bg-[#221912] border-[#4A3829]'
                                }`}
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-1 text-xs">
                                    <span className="font-bold text-[#F5E8CE]">
                                      {sp.name}{' '}
                                      <span className="text-[10px] font-normal text-[#A89680]">
                                        ({sp.subtitle})
                                      </span>
                                    </span>
                                    <span className="font-mono-num font-bold text-[#E5BC66]">
                                      {unlocked ? `Lv.${lv}/${sp.maxLevel}` : '미해금'}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-[#C5B6A2] mt-1 leading-snug">
                                    {sp.description}
                                  </div>
                                </div>
                                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#3B2C20]">
                                  {unlocked ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onEquipSpecialTroop(hero.id, equipped ? undefined : sp.id)
                                      }
                                      className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                        equipped
                                          ? 'bg-[#2E7D46] text-white'
                                          : 'bg-[#36281D] hover:bg-[#493627] text-[#EDE1CB]'
                                      }`}
                                    >
                                      {equipped ? '배속 중 (해제)' : '배속하기'}
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-[#8E7C68]">해금 시 배속</span>
                                  )}
                                  {cost ? (
                                    <button
                                      type="button"
                                      disabled={!canAfford}
                                      onClick={() => onUnlockOrUpgradeSpecialTroop(hero.id, sp.id)}
                                      className={`px-2 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                                        canAfford
                                          ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                                          : 'bg-[#2B2119] text-[#6E5C4B] cursor-not-allowed'
                                      }`}
                                    >
                                      {unlocked ? `강화 Lv.${lv + 1}` : '해금'} ({cost.gold}은·교범{cost.manuals})
                                    </button>
                                  ) : (
                                    <span className="text-[11px] font-bold text-[#FF6B4A]">MAX</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      (() => {
                        const slot = treasureFocus;
                        const instId = hero.equippedItems[slot];
                        const item = inventory.find((i) => i.instanceId === instId);
                        const itemTpl = item ? ITEM_TEMPLATES[item.templateId] : null;
                        const itemStats = item
                          ? getItemStatsWithUpgrade(item.templateId, item.upgradeLevel)
                          : null;
                        const maxUp = slot === 'TROOP' ? 9 : 5;
                        const upCostGold = item ? (item.upgradeLevel + 1) * 105 : 0;
                        const upCostStones = item ? Math.min(4, item.upgradeLevel + 1) : 0;
                        const canUp =
                          item &&
                          item.upgradeLevel < maxUp &&
                          gold >= upCostGold &&
                          stones >= upCostStones;

                        const filteredVault = inventory.filter((i) => {
                          const it = ITEM_TEMPLATES[i.templateId];
                          if (!it || it.slot !== slot) return false;
                          if (slot === 'TROOP') {
                            if (troopFilter === 'VARIANT') return Boolean(it.isVariantTroop);
                            if (troopFilter === 'BASE') return !it.isVariantTroop;
                          }
                          return true;
                        });

                        return (
                          <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                            {/* Equipped Item Card */}
                            <div className="shrink-0 p-2.5 rounded border border-[#5D4632] bg-[#1C140F] flex flex-wrap items-center justify-between gap-2">
                              {item && itemTpl && itemStats ? (
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span
                                      className="text-xs font-bold"
                                      style={{ color: RARITY_COLORS[itemTpl.rarity] }}
                                    >
                                      {itemTpl.name}
                                      {slot === 'TROOP'
                                        ? ` (숙련 Lv.${item.upgradeLevel + 1}/10)`
                                        : item.upgradeLevel > 0
                                        ? ` +${item.upgradeLevel}`
                                        : ''}
                                    </span>
                                    <span className="text-[10px] text-[#A89680]">
                                      {itemTpl.isVariantTroop ? '변종' : RARITY_KO[itemTpl.rarity]}
                                    </span>
                                  </div>
                                  <div className="text-[11px] font-mono-num text-[#DFD1BC] mt-0.5 flex flex-wrap gap-x-2.5">
                                    {Object.entries(itemStats).map(([k, v]) => (
                                      <span key={k}>
                                        {k.toUpperCase()} +{v}
                                      </span>
                                    ))}
                                  </div>
                                  {itemTpl.specialEffect && (
                                    <div className="text-[10px] text-[#75D488] mt-0.5">
                                      {itemTpl.specialEffect}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="text-xs text-[#A89680]">
                                  {slot === 'TROOP'
                                    ? `기본 병종(${TROOP_CLASSES[tpl.defaultClass].name}) 적용 중`
                                    : `장착된 ${SLOT_LABELS[slot]} 없음 — 아래 목록에서 선택하세요.`}
                                </div>
                              )}

                              {item && (
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={!canUp}
                                    onClick={() => onUpgradeItem(item.instanceId)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                                      item.upgradeLevel >= maxUp
                                        ? 'bg-[#2B2119] text-[#E5BC66] cursor-default'
                                        : canUp
                                        ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer'
                                        : 'bg-[#2B2119] text-[#6E5C4B] cursor-not-allowed'
                                    }`}
                                  >
                                    <Hammer className="w-3 h-3" />
                                    {item.upgradeLevel >= maxUp
                                      ? slot === 'TROOP'
                                        ? 'Lv.10 만랩'
                                        : '+5 MAX'
                                      : `제련 (${upCostGold}은/${upCostStones}석)`}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onEquipItem(hero.id, slot, undefined)}
                                    className="px-2 py-1 rounded border border-[#5D4632] bg-[#241A13] hover:text-[#E86B5A] text-[11px] text-[#C6B69F] cursor-pointer"
                                  >
                                    해제
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#EBD39D]">
                                보유 {SLOT_LABELS[slot]} ({filteredVault.length})
                              </span>
                              {slot === 'TROOP' && (
                                <div className="flex items-center gap-1 p-0.5 rounded bg-[#140F0B] border border-[#493728]">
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
                                      className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                                        troopFilter === f.id
                                          ? 'bg-[#C99C4A] text-[#1A120A] font-bold'
                                          : 'text-[#A89680] hover:text-[#EDE1CB]'
                                      }`}
                                    >
                                      {f.label}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-y-auto pr-1 content-start">
                              {filteredVault.map((vItem) => {
                                const it = ITEM_TEMPLATES[vItem.templateId];
                                const st = getItemStatsWithUpgrade(vItem.templateId, vItem.upgradeLevel);
                                const ownerId = equippedOwnerMap.get(vItem.instanceId);
                                const ownerName = ownerId ? HERO_TEMPLATES[ownerId]?.name : null;
                                const isSelf = ownerId === hero.id;
                                const grantedCls = it.grantsTroopClass
                                  ? TROOP_CLASSES[it.grantsTroopClass]
                                  : null;
                                const apt = grantedCls ? tpl.aptitude[grantedCls.family] : null;

                                return (
                                  <button
                                    key={vItem.instanceId}
                                    type="button"
                                    disabled={isSelf}
                                    onClick={() => onEquipItem(hero.id, slot, vItem.instanceId)}
                                    className={`text-left p-2 rounded border flex items-center gap-2.5 transition-colors ${
                                      isSelf
                                        ? 'bg-[#35271C] border-[#D4A853] cursor-default'
                                        : 'bg-[#221912] border-[#4A3829] hover:border-[#D4A853]/80 cursor-pointer'
                                    }`}
                                  >
                                    <ItemArt src={it.imageUrl} name={it.name} rarity={it.rarity} size="xs" />
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center justify-between gap-1">
                                        <span
                                          className="text-xs font-bold truncate"
                                          style={{ color: RARITY_COLORS[it.rarity] }}
                                        >
                                          {it.name}
                                          {slot === 'TROOP'
                                            ? ` Lv.${vItem.upgradeLevel + 1}`
                                            : vItem.upgradeLevel > 0
                                            ? ` +${vItem.upgradeLevel}`
                                            : ''}
                                        </span>
                                        <span className="text-[10px] text-[#B7A68F] shrink-0">
                                          {apt ? `적성 ${apt} · ` : ''}
                                          {isSelf ? '장착 중' : ownerName ? `${ownerName}` : '보관'}
                                        </span>
                                      </div>
                                      <div className="text-[10px] font-mono-num text-[#DFD1BC] truncate">
                                        {Object.entries(st)
                                          .map(([k, v]) => `${k.toUpperCase()}+${v}`)
                                          .join(' ')}
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                              {filteredVault.length === 0 && (
                                <div className="sm:col-span-2 text-xs text-[#8E7C68] py-4 text-center">
                                  보유한 {SLOT_LABELS[slot]} 아이템이 없습니다. 상점에서 구매할 수 있습니다.
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: 명장 (Focused Sub-Scenes: 승급·명장 각성 / 오행·특징 각성 / 숙적 시너지(미출정)) */}
            {activeTab === 'MASTER' && (
              <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-hidden">
                {/* 3 Sub-Scene Switcher Pills */}
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#5C4532]">
                  <div className="flex items-center gap-1 p-0.5 rounded bg-[#18120D] border border-[#4B392A]">
                    {(
                      [
                        { id: 'PROMO', label: '승급 · 명장 각성' },
                        { id: 'ELEMENT', label: '오행 · 특징 각성' },
                        {
                          id: 'RIVAL',
                          label: `숙적 시너지 (${rivalSynergy.activeOwnedCount > 0 ? '발동 중' : '미출정 효과'})`,
                        },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMasterSubView(m.id)}
                        className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                          masterSubView === m.id
                            ? 'bg-[#C99C4A] text-[#1A120A]'
                            : 'text-[#C8B8A0] hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] font-mono-num text-[#C5B49C]">
                    조각 {mats} · 인장 {promotionSeals} · 호감 {affVal}/{AFFECTION_MAX}
                  </span>
                </div>

                {/* Sub-Scene 3A: 명장 각성 & 등급 승급 */}
                {masterSubView === 'PROMO' && (
                  <div className="flex-1 min-h-0 flex flex-col justify-center gap-4">
                    {(() => {
                      const awk = SKILLS[tpl.awakenedSkillId];
                      return (
                        <div
                          className={`p-4 rounded border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            hero.legendAwakened
                              ? 'bg-[#312316] border-[#E2B75B]'
                              : 'bg-[#1D150F] border-[#4B392A]'
                          }`}
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap text-sm">
                              <Crown className="w-4 h-4 text-[#F5D689]" />
                              <span className="font-bold text-[#F5D689]">
                                {hero.legendAwakened ? '명장 각성 완료' : '명장 각성 대기'}
                              </span>
                              {awk && (
                                <span className="font-mono-num text-xs text-[#FF7B5C] font-bold">
                                  궁극기 [{awk.name} SS]
                                </span>
                              )}
                            </div>
                            {awk && (
                              <p className="text-xs text-[#C8B9A3] leading-relaxed">
                                {awk.description} (전 능력치 +15% · 금홍 오라 초상화 · 전장 궁극기 해금)
                              </p>
                            )}
                          </div>
                          {hero.legendAwakened ? (
                            <span className="px-3 py-1.5 rounded bg-[#46311A] border border-[#D4A853] text-xs font-bold text-[#F5D689] shrink-0">
                              각성 완료
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={!canLegendAwaken}
                              onClick={() => onAwakenLegendHero(hero.id)}
                              className={`px-3.5 py-2 rounded text-xs font-bold whitespace-nowrap shrink-0 ${
                                canLegendAwaken
                                  ? 'bg-gradient-to-r from-[#B8322E] to-[#C8943A] text-white cursor-pointer'
                                  : 'bg-[#261D16] text-[#6E5C4A] cursor-not-allowed'
                              }`}
                            >
                              {canLegendAwaken ? '명장 각성 해금' : `호감 ${affVal}/${AFFECTION_MAX} 필요`}
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    <div className="p-4 rounded border border-[#4B392A] bg-[#1C140F] space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-[#E6CE9E]">
                        <span>무장 등급 승급 사다리 (C → S★★)</span>
                        <span style={{ color: TIER_COLORS[promoTier] }}>
                          현재 {getPromotionLabel(promoTier)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {([0, 1, 2, 3, 4, 5] as HeroPromotionTier[]).map((t) => (
                          <span
                            key={t}
                            className={`px-3 py-1 rounded text-xs font-mono-num font-bold border ${
                              promoTier === t
                                ? 'bg-[#3D2D1E] border-[#E2B75B]'
                                : promoTier > t
                                ? 'bg-[#272018] border-[#66533D] opacity-80'
                                : 'bg-[#17110C] border-[#382B20] opacity-45'
                            }`}
                            style={{ color: TIER_COLORS[t] }}
                          >
                            {getPromotionLabel(t)}
                          </span>
                        ))}
                      </div>

                      {nextPromoCost ? (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#3A2B1F]">
                          <button
                            type="button"
                            disabled={!canPromoteMat}
                            onClick={() => onPromoteHero(hero.id, false)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                              canPromoteMat
                                ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                                : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                            }`}
                          >
                            <ArrowUpCircle className="w-3.5 h-3.5" />
                            조각 승급 ({nextPromoCost.materialCost}조각 · {nextPromoCost.goldCost}은)
                          </button>
                          <button
                            type="button"
                            disabled={!canPromoteSeal}
                            onClick={() => onPromoteHero(hero.id, true)}
                            className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                              canPromoteSeal
                                ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer'
                                : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                            }`}
                          >
                            만능 인장 승급 ({nextPromoCost.sealCost}인장 · {nextPromoCost.goldCost}은)
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B4A]">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          최고 등급 S★★ 달성 완료
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Sub-Scene 3B: 오행 속성 단련 & 특징 각성 */}
                {masterSubView === 'ELEMENT' && (
                  <div className="flex-1 min-h-0 flex flex-col justify-center gap-3.5">
                    <div className="p-3.5 rounded border border-[#4B392A] bg-[#1C140F] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="text-xs space-y-1">
                        <div className="font-bold flex items-center gap-1.5" style={{ color: elem.color }}>
                          <Wand2 className="w-3.5 h-3.5" />
                          오행 속성 — {elem.name}({elem.hanja}) Lv.{elemLv}/{MAX_ELEMENT_LEVEL}
                        </div>
                        <div className="text-[#E6D9C5]">{elem.desc}</div>
                        <div className="text-[11px] font-mono-num text-[#75D488]">
                          유리: {ELEMENT_INFO[elem.beats].name}({ELEMENT_INFO[elem.beats].hanja}) · 약점:{' '}
                          {ELEMENT_INFO[elem.weakTo].name}({ELEMENT_INFO[elem.weakTo].hanja}) · 공·책·방 +{elemBonusPct}%
                        </div>
                      </div>
                      {elemCost ? (
                        <button
                          type="button"
                          disabled={gold < elemCost.gold || stones < elemCost.stones}
                          onClick={() => onTrainElement(hero.id)}
                          className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap shrink-0 ${
                            gold >= elemCost.gold && stones >= elemCost.stones
                              ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                              : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                          }`}
                        >
                          오행 단련 +1 ({elemCost.gold}은 · {elemCost.stones}석)
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#FF6B4A] shrink-0">오행 극의 Lv.5</span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#E6CE9E] flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#D4A853]" />
                          활성 고유 특징 ({hero.activeTraits.length}개)
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {hero.activeTraits.map((tid) => {
                          const tr = TRAITS[tid];
                          if (!tr) return null;
                          return (
                            <div key={tid} className="p-2.5 rounded border border-[#5B4532] bg-[#221912]">
                              <div className="flex items-center justify-between gap-1 text-xs">
                                <span className="font-bold text-[#E8C987]">{tr.name}</span>
                                <span className="text-[11px] text-[#6ED484]">{tr.combatEffectLabel}</span>
                              </div>
                              <p className="text-[11px] text-[#C5B6A2] mt-1">{tr.description}</p>
                            </div>
                          );
                        })}
                      </div>

                      {!hero.awakenedTraitUnlocked && (
                        <div className="p-2.5 rounded border border-dashed border-[#6E5333] bg-[#1A130E] space-y-2">
                          <div className="flex items-center justify-between text-xs font-semibold text-[#E8D5B3]">
                            <span>추가 특징 각성 (Lv.4 해금)</span>
                            <span className="font-mono-num text-[#B7A68F]">Lv.{hero.level} / 4</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {tpl.awakenableTraits.map((tid) => {
                              const tr = TRAITS[tid];
                              const canUnlock = hero.level >= 4;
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
                                    className={`px-2.5 py-1 rounded text-xs font-bold shrink-0 ${
                                      canUnlock
                                        ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                                        : 'bg-[#281F18] text-[#6A5A49] cursor-not-allowed'
                                    }`}
                                  >
                                    {canUnlock ? '각성' : 'Lv.4'}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Sub-Scene 3C: 숙적 시너지 (전장 미출정 시에도 상시 발동) */}
                {masterSubView === 'RIVAL' && (
                  <div className="flex-1 min-h-0 flex flex-col justify-between gap-3">
                    <div className="p-3.5 rounded border border-[#6E5333] bg-[#1C140F] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#F3D283] flex items-center gap-1.5">
                          <Flame className="w-4 h-4 text-[#E87664]" />
                          미출정 상시 숙적 시너지 (진영 보유만으로 자동 적용)
                        </span>
                        <span className="text-xs font-mono-num font-bold text-[#65D16E]">
                          현재 합산: 핵심+{rivalSynergy.coreBonus} · 공+{rivalSynergy.atkPct}% · 책+{rivalSynergy.magPct}% · 방+{rivalSynergy.defPct}% · 치명+{rivalSynergy.critBonus}%
                        </span>
                      </div>
                      <p className="text-[11px] text-[#C8B9A3] leading-relaxed">
                        숙적 무장을 등용해 막사에 보유하기만 하면 <strong className="text-[#F5E8CE]">전장에 출정시키지 않아도</strong> 호적수에 대한 투지로 기본 4대 능력치와 공격·책략·방어·치명이 상시 상승합니다.
                      </p>
                    </div>

                    <div className="flex-1 min-h-0 space-y-2 overflow-y-auto pr-1">
                      {rivalSynergy.allRivals.map((link) => {
                        const rTpl = HERO_TEMPLATES[link.rivalId];
                        if (!rTpl) return null;
                        return (
                          <div
                            key={link.rivalId}
                            className={`p-3 rounded border flex items-center justify-between gap-3 ${
                              link.ownedInRoster
                                ? 'bg-[#2A1D18] border-[#E05A47]/80'
                                : 'bg-[#19120D] border-[#443326] opacity-75'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={link.ownedInRoster ? '' : 'grayscale opacity-50'}>
                                <HeroPortrait
                                  src={rTpl.portraitUrl}
                                  name={rTpl.name}
                                  element={rTpl.element}
                                  promotionTier={roster[rTpl.id]?.promotionTier ?? 0}
                                  size="xs"
                                />
                              </div>
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-2 flex-wrap text-xs">
                                  <span className="font-bold text-[#F5E8CE]">
                                    {link.isPrimary ? '주 숙적' : '인연 숙적'} · {rTpl.name}
                                  </span>
                                  <span className="text-[#D4A853] font-semibold">{link.title}</span>
                                </div>
                                <div className="text-[11px] text-[#C5B6A2]">{link.offFieldFlavor}</div>
                                {link.ownedInRoster && (
                                  <div className="text-[11px] font-mono-num text-[#65D16E]">
                                    발동 보너스: 핵심 +{link.bonusCore} · 공/책 +{link.atkPct}% · 방 +{link.defPct}% · 치명 +{link.critBonus}%
                                  </div>
                                )}
                              </div>
                            </div>

                            <span
                              className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 whitespace-nowrap ${
                                link.ownedInRoster
                                  ? link.deployedInBattle
                                    ? 'bg-[#352B19] text-[#F5D07B] border border-[#D4A853]/60'
                                    : 'bg-[#1D3122] text-[#65D16E] border border-[#4CA97E]/60'
                                  : 'bg-[#241B14] text-[#8E7C68] border border-[#443326]'
                              }`}
                            >
                              {link.ownedInRoster
                                ? link.deployedInBattle
                                  ? '동시 출정 강화 중'
                                  : '미출정 상시 발동 중'
                                : `${rTpl.name} 미보유`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: 병서 (Scene A: IMG_8459 장재·속성 Summary | Scene B: 6-Book Library Grid) */}
            {activeTab === 'BOOK' && (
              <div className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 overflow-hidden">
                {bookSubView === 'SUMMARY' ? (
                  <>
                    <div className="shrink-0 space-y-2">
                      <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2 text-xs font-bold text-[#E6CE9E]">
                        <span className="flex items-center gap-1.5">
                          <Scroll className="w-3.5 h-3.5 text-[#D4A853]" />
                          장재 · 속성
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num text-[#B7A68F]">
                            장착 {(hero.equippedBookIds ?? []).length}/2
                          </span>
                          <button
                            type="button"
                            onClick={() => setBookSubView('LIBRARY')}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] text-[11px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            <span>병서 서고(습득·장착)</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Gold Aggregate Stat Strip matching IMG_8459 */}
                      <div className="px-2 py-1 text-xs sm:text-sm font-mono-num font-bold text-[#E6BF6B] flex flex-wrap gap-x-4 gap-y-1">
                        <span>통솔+{core.ldr - tpl.baseStats.ldr}</span>
                        <span>무력+{core.str - tpl.baseStats.str}</span>
                        <span>지력+{core.int - tpl.baseStats.int}</span>
                        <span>민첩+{core.agi - tpl.baseStats.agi}</span>
                        <span>공격+{castleBuffs.atkPct + bookTotals.atkPct + eqSpTotals.atkPct + rivalSynergy.atkPct}%</span>
                        <span>책략+{castleBuffs.magPct + bookTotals.magPct + eqSpTotals.magPct + rivalSynergy.magPct}%</span>
                        <span>치명+{bookTotals.critBonus + eqSpTotals.critBonus + rivalSynergy.critBonus}%</span>
                      </div>
                    </div>

                    {/* ◇ Diamond Emerald Highlights matching IMG_8459 */}
                    <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2 px-2 text-xs leading-relaxed text-[#E3DAC8]">
                      {(hero.equippedBookIds ?? []).length > 0 ? (
                        (hero.equippedBookIds ?? []).map((bid) => {
                          const b = MILITARY_BOOKS[bid];
                          const lv = hero.bookLevels?.[bid] ?? 1;
                          if (!b) return null;
                          return (
                            <div key={bid} className="flex items-start gap-2">
                              <span className="text-[#C8B18B] shrink-0">◇</span>
                              <span>
                                <strong className="text-[#F3E5C8]">[{b.name} Lv.{lv}]</strong>{' '}
                                {b.description}{' '}
                                <span className="text-[#59D98E] font-semibold">({b.summary})</span>
                              </span>
                            </div>
                          );
                        })
                      ) : (
                        <div className="flex items-start gap-2 text-[#B8A68F]">
                          <span className="shrink-0">◇</span>
                          <span>
                            현재 장착된 병서가 없습니다. 우측 상단 <strong className="text-[#E6BF6B]">병서 서고</strong>에서 병서를 습득해 최대 2권까지 장착할 수 있습니다.
                          </span>
                        </div>
                      )}

                      {eqSp && (
                        <div className="flex items-start gap-2">
                          <span className="text-[#C8B18B] shrink-0">◇</span>
                          <span>
                            <strong className="text-[#F3E5C8]">[{eqSp.name} Lv.{eqSpLv}]</strong>{' '}
                            {eqSp.tacticalMechanic}{' '}
                            <span className="text-[#59D98E] font-semibold">
                              (강점: {eqSp.strongMatchupLabel})
                            </span>
                          </span>
                        </div>
                      )}

                      {rivalSynergy.activeOwnedCount > 0 ? (
                        <div className="flex items-start gap-2">
                          <span className="text-[#C8B18B] shrink-0">◇</span>
                          <span>
                            <strong className="text-[#F3E5C8]">
                              [숙적 상시 시너지 ·{' '}
                              {rivalSynergy.allRivals
                                .filter((l) => l.ownedInRoster)
                                .map((l) => l.rivalName)
                                .join('·')}
                              ]
                            </strong>{' '}
                            미출정 상태에서도 진영 보유만으로 핵심 스탯이{' '}
                            <span className="text-[#59D98E] font-semibold">+{rivalSynergy.coreBonus}</span>, 공격·책략이{' '}
                            <span className="text-[#59D98E] font-semibold">+{rivalSynergy.atkPct}%</span>, 치명이{' '}
                            <span className="text-[#59D98E] font-semibold">+{rivalSynergy.critBonus}%</span> 상시 상승합니다.
                          </span>
                        </div>
                      ) : primaryRivalTpl ? (
                        <div className="flex items-start gap-2 text-[#B8A68F]">
                          <span className="shrink-0">◇</span>
                          <span>
                            [미해금 숙적] <strong>{primaryRivalTpl.name}</strong>을(를) 막사에 보유하면 미출정 시에도 능력치가 상시 상승합니다.
                          </span>
                        </div>
                      ) : null}

                      {hero.activeTraits.map((tid) => {
                        const tr = TRAITS[tid];
                        if (!tr) return null;
                        return (
                          <div key={tid} className="flex items-start gap-2">
                            <span className="text-[#C8B18B] shrink-0">◇</span>
                            <span>
                              <strong className="text-[#F3E5C8]">[{tr.name}]</strong> {tr.description}{' '}
                              <span className="text-[#59D98E] font-semibold">
                                ({tr.combatEffectLabel})
                              </span>
                            </span>
                          </div>
                        );
                      })}

                      {hero.id === 'lubu' && (
                        <div className="flex items-start gap-2">
                          <span className="text-[#C8B18B] shrink-0">◇</span>
                          <span>
                            여포 극살극 Lv.8+ & 언월진 시{' '}
                            <span className="text-[#59D98E] font-semibold">치명타 80% 고정(월아천충)</span>{' '}
                            (현재:{' '}
                            {activeTroopClass === 'geuksalgeuk' &&
                            activeVariantLv >= 8 &&
                            heroFormId === 'CRESCENT'
                              ? '발동 중'
                              : '미충족'}
                            ) · 컬렉션 광역딜{' '}
                            <span className="text-[#59D98E] font-semibold">
                              {colEval.hasLubuMasterAoe ? '해금 완료' : '미해금'}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 pt-1 border-t border-[#4B392A] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-[#75D488]">
                      <span>
                        성채 버프 공/책 +{castleBuffs.atkPct}% · 오행 +{elemBonusPct}% · 컬렉션 {colEval.completedCount}/{colEval.totalCount}
                      </span>
                      <span className="text-[#E6BF6B]">군쟁 · 치명타</span>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                    <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-[#5C4532]">
                      <button
                        type="button"
                        onClick={() => setBookSubView('SUMMARY')}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#7E613B] bg-[#241A13] hover:bg-[#34261B] text-xs font-bold text-[#F3DFB1] cursor-pointer whitespace-nowrap"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>장재·속성 보기</span>
                      </button>
                      <span className="text-xs font-mono-num text-[#E6CE9E]">
                        병서 습득 · 장착 ({(hero.equippedBookIds ?? []).length}/2) · 제련석 {stones}
                      </span>
                    </div>

                    <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-y-auto pr-1 content-start">
                      {Object.values(MILITARY_BOOKS).map((book) => {
                        const lv = hero.bookLevels?.[book.id] ?? 0;
                        const unlocked = lv > 0;
                        const equipped = (hero.equippedBookIds ?? []).includes(book.id);
                        const cost = getMilitaryBookCost(book.id, lv);
                        const canAfford = cost !== null && gold >= cost.gold && stones >= cost.stones;

                        return (
                          <div
                            key={book.id}
                            className={`p-2.5 rounded border flex flex-col justify-between gap-1.5 ${
                              equipped
                                ? 'bg-[#2C2117] border-[#D4A853]'
                                : unlocked
                                ? 'bg-[#221912] border-[#574230]'
                                : 'bg-[#19120D] border-[#3B2D21]'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1 text-xs">
                                <span className="font-bold text-[#F5E8CE]">{book.name}</span>
                                <span className="font-mono-num font-bold text-[#75B6EB]">
                                  {unlocked ? `Lv.${lv}/${book.maxLevel}` : '미습득'}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#59D98E] font-medium mt-0.5">
                                {book.summary}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#3B2C20]">
                              {unlocked ? (
                                <button
                                  type="button"
                                  onClick={() => onToggleBook(hero.id, book.id)}
                                  className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                    equipped
                                      ? 'bg-[#2E7D46] text-white'
                                      : 'bg-[#36281D] hover:bg-[#493627] text-[#EDE1CB]'
                                  }`}
                                >
                                  {equipped ? '장착 중 (해제)' : '병서 장착'}
                                </button>
                              ) : (
                                <span className="text-[10px] text-[#8E7C68]">습득 시 장착</span>
                              )}

                              {cost ? (
                                <button
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => onUnlockOrUpgradeBook(hero.id, book.id)}
                                  className={`px-2 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                                    canAfford
                                      ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                                      : 'bg-[#2B2119] text-[#6E5C4B] cursor-not-allowed'
                                  }`}
                                >
                                  {unlocked ? `강화 Lv.${lv + 1}` : '습득'} ({cost.gold}은·{cost.stones}석)
                                </button>
                              ) : (
                                <span className="text-[11px] font-bold text-[#FF6B4A]">MAX</span>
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

            {/* Pinned Bottom 4-Tab Bar (능력 / 보물 / 명장 / 병서) */}
            <div className="shrink-0 pt-2 border-t border-[#4B392A] flex justify-center sm:justify-end">
              <div className="grid grid-cols-4 w-full sm:w-[440px] rounded border border-[#7E613B] bg-[#1C140F] overflow-hidden shadow-inner">
                {bottomTabs.map((t, idx) => {
                  const isAct = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSwitchMainTab(t.id)}
                      className={`py-2 px-3 text-xs sm:text-sm font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer ${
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            {(() => {
              const isSig = inspectedSkill.id === tpl.signatureSkillId;
              const isAwk = inspectedSkill.id === tpl.awakenedSkillId;
              const lv = isAwk ? 5 : hero.skillLevels[inspectedSkill.id] ?? 1;
              const grade = getSkillGrade(lv);
              const gradeColor = getSkillGradeColor(grade);
              const effSp = getSkillEffectiveSpCost(inspectedSkill, lv);
              const multPct = Math.round(inspectedSkill.powerRatio * getSkillPowerMultiplier(lv) * 100);
              const promoCost = !isAwk ? getSkillPromoteCost(lv) : null;
              const canPromo =
                promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
              const equipped = hero.equippedSkillIds.includes(inspectedSkill.id);
              const compatible =
                inspectedSkill.learnableFamilies === 'ALL' ||
                inspectedSkill.learnableFamilies.includes(cls.family);
              const elemS = ELEMENT_INFO[inspectedSkill.element];

              return (
                <>
                  <div className="px-4 py-3 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#F3DFB1]">
                      <Swords className="w-4 h-4 text-[#D4A853]" />
                      <span>{inspectedSkill.name}</span>
                      <span className="font-mono-num" style={{ color: gradeColor }}>
                        [{grade}등급]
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

                  <div className="p-4 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span style={{ color: elemS.color }} className="font-semibold">
                        {elemS.name}({elemS.hanja}) · {SKILL_TYPE_KO[inspectedSkill.type]}
                      </span>
                      <span className="font-mono-num text-[#C5B49C]">
                        기력 {effSp} · 쿨 {inspectedSkill.cooldown}T · 사거리 {inspectedSkill.range}
                        {inspectedSkill.powerRatio > 0 ? ` · 위력 ${multPct}%` : ''}
                      </span>
                    </div>
                    <p className="text-[#E3DAC8] leading-relaxed">{inspectedSkill.description}</p>
                    <div className="p-2.5 rounded bg-[#1A130E] border border-[#493728] text-[11px] font-mono-num text-[#74C886]">
                      {getSkillScalingTable(inspectedSkill)
                        .map((r) => `${r.grade}:${r.multiplierText}`)
                        .join(' · ')}
                    </div>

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
                        hero.legendAwakened ? (
                          <span className="text-xs font-bold text-[#F5B041]">명장 각성 해금됨</span>
                        ) : (
                          <button
                            type="button"
                            disabled={!canLegendAwaken}
                            onClick={() => onAwakenLegendHero(hero.id)}
                            className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                              canLegendAwaken
                                ? 'bg-[#C8943A] text-[#1A120A] cursor-pointer'
                                : 'bg-[#261D16] text-[#6E5C4A] cursor-not-allowed'
                            }`}
                          >
                            {canLegendAwaken ? '명장 각성 해금' : `호감 ${affVal}/${AFFECTION_MAX}`}
                          </button>
                        )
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
                          {getSkillGrade(lv + 1)}등급 승급 ({promoCost.gold}은
                          {promoCost.books > 0 ? `·${promoCost.books}석` : ''})
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#FF6B4A]">SS 극의 달성</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-3xl rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between gap-2">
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

            <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                            onClick={() => setPickingSlotCoord(isPicking ? null : { row, lane })}
                            className={`p-2 rounded border text-xs cursor-pointer transition-colors ${
                              isPicking
                                ? 'bg-[#36281C] border-[#D4A853]'
                                : slotHero
                                ? 'bg-[#241B14] border-[#574230] hover:border-[#C89E54]'
                                : 'bg-[#17110C] border-dashed border-[#443427] hover:border-[#7B5F3F]'
                            }`}
                          >
                            {slotHero && slotTpl ? (
                              <div className="flex items-center justify-between gap-1">
                                <div className="min-w-0">
                                  <div className="font-bold text-[#F3E9D4] truncate">
                                    {slotTpl.name}
                                  </div>
                                  <div className="text-[10px] text-[#C8A86C] truncate">
                                    {FORMATIONS[slotHero.formationId ?? formationId].name}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onRemoveFromFormation(slotHero.id);
                                  }}
                                  className="p-0.5 text-[#9C8B76] hover:text-[#E86B5A] cursor-pointer"
                                  aria-label="제외"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="text-center text-[11px] text-[#7D6C58] py-1">
                                {row === 'FRONT' ? '전열' : '후열'} {lane + 1}
                              </div>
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

              <div className="pt-2 border-t border-[#423225] grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.values(FORMATIONS).map((f) => {
                  const fLv = formationLevels?.[f.id] ?? 1;
                  const upCost = getFormationUpgradeCost(fLv);
                  const canUp =
                    upCost !== null &&
                    gold >= upCost.gold &&
                    wood >= upCost.wood &&
                    stone >= upCost.stone;
                  return (
                    <div
                      key={f.id}
                      className="p-2.5 rounded border border-[#473628] bg-[#211812] flex items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#EBD39D]">
                          {f.name} ({f.roleTag}){' '}
                          <span className="font-mono-num">
                            Lv.{fLv}/{MAX_FORMATION_LEVEL}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#7BE38D] truncate">
                          우위: {f.beatsList.map((id) => FORMATIONS[id].name).join('·')}
                        </div>
                      </div>
                      {upCost ? (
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
                          연마 ({upCost.gold}은·{upCost.wood}목·{upCost.stone}석)
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-[#F5B041]">MAX</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F3DFB1] flex items-center gap-1.5">
                <Scroll className="w-4 h-4 text-[#D4A853]" />
                {tpl.name} · 전기 및 인연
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

            <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="p-3 rounded border border-[#5B4532] bg-[#1C140F] italic text-[#E6D6B8]">
                “{tpl.quote}”
              </div>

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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {heroBonds.map((b) => {
                      const otherId = b.heroes[0] === hero.id ? b.heroes[1] : b.heroes[0];
                      const other = HERO_TEMPLATES[otherId];
                      if (!other) return null;
                      return (
                        <div
                          key={b.pairKey}
                          className="p-2.5 rounded border border-[#4B392A] bg-[#211812]"
                        >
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
                      <div
                        key={syn.id}
                        className="p-2 rounded border border-[#3E5840] bg-[#1B261C]"
                      >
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
    </div>
  );
};
