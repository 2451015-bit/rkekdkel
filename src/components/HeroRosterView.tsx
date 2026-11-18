import React, { useMemo, useState } from 'react';
import {
  Plus,
  BookOpen,
  Sparkles,
  Check,
  Swords,
  Flame,
  HeartPulse,
  ShieldPlus,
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
} from 'lucide-react';
import {
  ELEMENT_INFO,
  FORMATIONS,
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
  MAX_SKILL_LEVEL,
  MAX_VARIANT_LEVEL,
  calculateHeroCoreAndDerived,
  evaluateCollections,
  getAffectionLevel,
  getElementMasteryBonusPct,
  getElementTrainCost,
  getFormationRowBonus,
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

type HeroTab = 'OVERVIEW' | 'EQUIP' | 'SPECIAL_BOOK' | 'ATTR_TRAIT' | 'SKILLS' | 'FORMATION' | 'DOCTRINE';

const SLOT_ORDER: ItemSlot[] = ['TROOP', 'WEAPON', 'ARMOR', 'RELIC', 'MOUNT'];

const SLOT_LABELS: Record<ItemSlot, string> = {
  TROOP: '병종 · 변종 인장',
  WEAPON: '무기',
  ARMOR: '갑옷',
  RELIC: '서적 · 보물',
  MOUNT: '명마 (말)',
};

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

const SKILL_TYPE_KO: Record<SkillDef['type'], string> = {
  PHYSICAL: '물리 필살',
  STRATAGEM: '오행 책략',
  HEAL: '치유 · 회복',
  SUPPORT: '전술 지원',
};

const TIER_COLORS: Record<HeroPromotionTier, string> = {
  0: '#9EA4B0',
  1: '#63B3ED',
  2: '#A78BFA',
  3: '#D4A853',
  4: '#F5B041',
  5: '#FF6B4A',
};

const SkillIconWithTooltip: React.FC<{ skill: SkillDef; currentLevel: number }> = ({
  skill,
  currentLevel,
}) => {
  const [open, setOpen] = useState(false);
  const elem = ELEMENT_INFO[skill.element];
  const grade = getSkillGrade(currentLevel);
  const gradeColor = getSkillGradeColor(grade);
  const effSp = getSkillEffectiveSpCost(skill, currentLevel);
  const scalingRows = useMemo(() => getSkillScalingTable(skill), [skill]);

  const IconComp =
    skill.type === 'PHYSICAL'
      ? Swords
      : skill.type === 'STRATAGEM'
      ? Flame
      : skill.type === 'HEAL'
      ? HeartPulse
      : ShieldPlus;

  return (
    <div
      className="relative shrink-0"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-12 h-12 rounded-lg border flex flex-col items-center justify-center transition-transform hover:scale-105 cursor-help focus:outline-none focus:ring-2 focus:ring-[#D4A853]"
        style={{
          borderColor: `${gradeColor}99`,
          background: `radial-gradient(circle at 50% 35%, ${elem.color}26, #12151B 80%)`,
        }}
        aria-label={`${skill.name} 등급별 성장표 보기`}
      >
        <IconComp className="w-5 h-5" style={{ color: elem.color }} />
        <span className="text-[10px] font-mono-num font-bold mt-0.5 leading-none" style={{ color: gradeColor }}>
          {grade}등급
        </span>
      </button>

      {open && (
        <div
          role="tooltip"
          className="fixed sm:absolute z-50 left-4 right-4 sm:left-0 sm:right-auto top-14 sm:w-[360px] rounded-xl bg-[#11141B] border border-[#D4A853]/65 p-4 shadow-2xl space-y-3 pointer-events-none"
        >
          <div className="flex items-start justify-between gap-2 border-b border-[#252B37] pb-2.5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#F3EFE8]">{skill.name}</span>
                <span className="text-[11px] font-semibold" style={{ color: elem.color }}>
                  {elem.name}({elem.hanja}) · {SKILL_TYPE_KO[skill.type]}
                </span>
              </div>
              <div className="text-[11px] font-mono-num text-[#9EA4B0] mt-0.5">
                기력 {effSp} · 쿨타임 {skill.cooldown}턴 · 사거리 {skill.range} ·{' '}
                {skill.aoeRadius > 0 ? `십자 범위(${skill.aoeRadius}칸)` : '단일'}
              </div>
            </div>
            <span className="text-xs font-mono-num font-bold" style={{ color: gradeColor }}>
              {grade}등급
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="text-[#EAE6DF] leading-relaxed">{skill.description}</p>
            <p className="text-[11px] text-[#4CA97E]">{skill.scalingDetail}</p>
          </div>

          <div className="border-t border-[#252B37] pt-2.5">
            <div className="text-[11px] font-semibold text-[#D4A853] mb-1.5">
              스킬 등급별 위력 (C → B → A → S → SS)
            </div>
            <div className="space-y-1">
              {scalingRows.map((row) => {
                const isCur = row.level === currentLevel;
                return (
                  <div
                    key={row.level}
                    className={`flex items-center justify-between text-[11px] font-mono-num px-2 py-1 rounded ${
                      isCur
                        ? 'bg-[#D4A853]/18 text-[#F5E6C8] font-bold border border-[#D4A853]/50'
                        : 'text-[#9EA4B0]'
                    }`}
                  >
                    <span style={{ color: getSkillGradeColor(row.grade) }}>
                      {row.grade}등급{isCur ? ' (현재)' : ''}
                    </span>
                    <span>
                      {row.multiplierText} · {row.summary}
                    </span>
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
  const [activeTab, setActiveTab] = useState<HeroTab>('OVERVIEW');
  const [pickingSlot, setPickingSlot] = useState<ItemSlot | null>('TROOP');
  const [troopFilter, setTroopFilter] = useState<'ALL' | 'VARIANT' | 'BASE'>('ALL');
  const [pickingSlotCoord, setPickingSlotCoord] = useState<{ row: 'FRONT' | 'BACK'; lane: number } | null>(null);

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

  const docLv = formationLevels?.[formationId] ?? 1;
  const heroSlot = formationSlots.find((s) => s.heroId === hero.id);

  const { core, derived, castleBuffs } = calculateHeroCoreAndDerived(hero, inventory, buildings, {
    formationId,
    formationLevel: docLv,
    row: heroSlot?.row ?? cls.recommendedRow,
    collectionBonuses: colEval.bonuses,
  });

  const nextExp = getRequiredExpForNextLevel(hero.level);
  const expPct = Math.min(100, Math.round((hero.exp / nextExp) * 100));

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

  const deployedIds = formationSlots.map((s) => s.heroId);
  const activeSynergies = getSquadSynergySummary(deployedIds);

  const affVal = hero.affection ?? 0;
  const affMeta = getAffectionLevel(affVal);
  const hasMaxBondForAwaken = Object.values(bonds).some(
    (b) => (b.heroes[0] === hero.id || b.heroes[1] === hero.id) && b.level >= 3
  );
  const canLegendAwaken = !hero.legendAwakened && (affVal >= AFFECTION_MAX || hasMaxBondForAwaken);

  const tabItems: { id: HeroTab; label: string }[] = [
    { id: 'OVERVIEW', label: '종합' },
    { id: 'EQUIP', label: '장비 (병종·변종)' },
    { id: 'SPECIAL_BOOK', label: '특수병종 · 병서' },
    { id: 'ATTR_TRAIT', label: '속성 · 특성' },
    { id: 'SKILLS', label: '스킬(등급제)' },
    { id: 'FORMATION', label: '진형' },
    { id: 'DOCTRINE', label: '진법' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar: Recruited Hero Selector */}
      <div className="lg:col-span-4 rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-2.5">
        <div className="flex items-center justify-between px-1 pb-2 border-b border-[#2A303B]">
          <h2 className="text-base font-bold text-[#F3EFE8]">휘하 장수 목록 (C등급 시작 육성)</h2>
          <span className="text-xs font-mono-num text-[#9EA4B0]">{heroes.length}명</span>
        </div>

        <div className="space-y-2 max-h-[700px] overflow-y-auto pr-1">
          {heroes.map((h) => {
            const ht = HERO_TEMPLATES[h.id];
            const hClsId = getHeroActiveTroopClass(h, inventory);
            const hc = TROOP_CLASSES[hClsId];
            const he = ELEMENT_INFO[ht.element];
            const hTier = h.promotionTier ?? 0;
            const active = h.id === hero.id;
            return (
              <button
                key={h.id}
                onClick={() => setSelectedHeroId(h.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#252B36] border-[#D4A853]'
                    : 'bg-[#16191E] border-[#262C36] hover:border-[#3D4657]'
                }`}
              >
                <HeroPortrait
                  src={ht.portraitUrl}
                  name={ht.name}
                  element={ht.element}
                  promotionTier={hTier}
                  awakened={Boolean(h.legendAwakened)}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#F3EFE8] truncate">
                      {ht.name}{' '}
                      <span className="text-[11px] font-mono-num" style={{ color: TIER_COLORS[hTier] }}>
                        {getPromotionLabel(hTier)}
                      </span>
                    </span>
                    <span className="text-xs font-mono-num text-[#D4A853]">Lv.{h.level}</span>
                  </div>
                  <div className="text-xs text-[#9EA4B0] mt-0.5 flex items-center gap-1.5">
                    <span className="truncate">{hc.name}</span>
                    <span aria-hidden="true">·</span>
                    <span style={{ color: he.color }}>
                      {he.name}({he.hanja}) Lv.{h.elementLevel ?? 1}
                    </span>
                    {h.unspentPoints > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#4CA97E] font-medium">+{h.unspentPoints}Pt</span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Workspace: Detailed Hero Sheet */}
      <div className="lg:col-span-8 rounded-xl bg-[#1C2026] border border-[#2A303B] overflow-visible">
        {/* Hero Header Banner */}
        <div className="p-5 border-b border-[#2A303B] flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-4">
              <HeroPortrait
                src={tpl.portraitUrl}
                name={tpl.name}
                element={tpl.element}
                promotionTier={promoTier}
                awakened={Boolean(hero.legendAwakened)}
                size="lg"
              />
              <div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <h2 className="text-2xl font-bold text-[#F3EFE8]">{tpl.name}</h2>
                  <span className="text-sm font-bold font-mono-num" style={{ color: TIER_COLORS[promoTier] }}>
                    {getPromotionLabel(promoTier)}
                  </span>
                  <span className="text-xs text-[#9EA4B0]">
                    자 {tpl.courtesyName} · {tpl.title}
                  </span>
                </div>
                <div className="text-xs text-[#C6CBD4] mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="font-mono-num text-[#D4A853] font-semibold">Lv.{hero.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {cls.name} (Lv.{activeVariantLv}/{MAX_VARIANT_LEVEL})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: elem.color }}>
                    오행: {elem.name}({elem.hanja}) Lv.{elemLv}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-[#9EA4B0]">
                    승리 {hero.battlesWon} · 처치 {hero.kills}
                  </span>
                </div>

                {/* EXP Bar */}
                <div className="mt-2.5 w-60">
                  <div className="flex justify-between text-[11px] font-mono-num text-[#9EA4B0] mb-1">
                    <span>경험치 (EXP)</span>
                    <span>
                      {hero.exp} / {nextExp} ({expPct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#12151A] overflow-hidden">
                    <div
                      className="h-full bg-[#D4A853] transition-all duration-200"
                      style={{ width: `${expPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs italic text-[#9EA4B0] max-w-xs border-t sm:border-t-0 sm:border-l border-[#2A303B] pt-3 sm:pt-0 sm:pl-4">
              “{tpl.quote}”
            </p>
          </div>

          {/* C -> B -> A -> S -> S★ -> S★★ Promotion Controls & Legend Awakening */}
          <div className="pt-3 border-t border-[#262C36] flex flex-wrap items-center justify-between gap-2.5">
            <div className="text-xs text-[#9EA4B0] font-mono-num flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>
                무쌍 조각 <strong className="text-[#D4A853]">{mats}개</strong>
              </span>
              <span>·</span>
              <span>
                공훈 인장 <strong className="text-[#F5B041]">{promotionSeals}개</strong>
              </span>
              <span>·</span>
              <span>
                호감도 <strong className="text-[#E05A47]">{affVal}/{AFFECTION_MAX}</strong> ({affMeta.label})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hero.legendAwakened ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2A2013] border border-[#F5B041]/60 text-xs font-bold text-[#F5B041] whitespace-nowrap shrink-0">
                  <Crown className="w-3.5 h-3.5" />
                  명장 각성 완료
                </span>
              ) : (
                <button
                  disabled={!canLegendAwaken}
                  onClick={() => onAwakenLegendHero(hero.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    canLegendAwaken
                      ? 'bg-gradient-to-r from-[#C93B3B] to-[#D4A853] hover:brightness-110 text-white cursor-pointer'
                      : 'bg-[#20242C] text-[#666F7E] cursor-not-allowed'
                  }`}
                >
                  <Crown className="w-3.5 h-3.5" />
                  {canLegendAwaken ? '명장 각성' : '호감도 MAX 각성'}
                </button>
              )}

              {nextPromoCost ? (
                <>
                  <button
                    disabled={!canPromoteMat}
                    onClick={() => onPromoteHero(hero.id, false)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      canPromoteMat
                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#222731] text-[#666F7E] cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    {getPromotionLabel(nextPromoCost.nextTier)} (조각 {nextPromoCost.materialCost}·{nextPromoCost.goldCost}은)
                  </button>
                  <button
                    disabled={!canPromoteSeal}
                    onClick={() => onPromoteHero(hero.id, true)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      canPromoteSeal
                        ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                        : 'bg-[#222731] text-[#666F7E] cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    인장 ({nextPromoCost.sealCost}·{nextPromoCost.goldCost}은)
                  </button>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B4A]">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  최고 등급 S ★★
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 6 Interactive Section Tabs */}
        <div className="px-5 pt-2.5 border-b border-[#2A303B] flex items-center gap-1 overflow-x-auto">
          {tabItems.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === t.id
                  ? 'border-[#D4A853] text-[#F3EFE8]'
                  : 'border-transparent text-[#8E96A4] hover:text-[#EAE6DF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="p-6">
          {/* === TAB 1: 종합 (OVERVIEW) === */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#F3EFE8]">핵심 능력치 육성</h3>
                    <p className="text-xs text-[#9EA4B0] mt-0.5">
                      모든 아군 장수는 C등급부터 시작하며 레벨업·등급 승급·장비·속성 단련으로 성장합니다.
                    </p>
                  </div>
                  <div className="text-xs font-mono-num">
                    잔여 포인트:{' '}
                    <span className={hero.unspentPoints > 0 ? 'text-[#4CA97E] font-bold' : 'text-[#8E96A4]'}>
                      {hero.unspentPoints} Pt
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      { key: 'str', label: '무력 (STR)', desc: '물리 공격력 및 근접·궁술 화력 증가' },
                      { key: 'int', label: '지력 (INT)', desc: '책략 피해, 치유량, 최대 기력(SP) 증가' },
                      { key: 'ldr', label: '통솔 (LDR)', desc: '최대 병력(HP) 및 물리·책략 방어력 증가' },
                      { key: 'agi', label: '민첩 (AGI)', desc: '치명타 확률, 회피율, 행동 속도 증가' },
                    ] as { key: keyof CoreStats; label: string; desc: string }[]
                  ).map((st) => (
                    <div
                      key={st.key}
                      className="flex items-center justify-between p-3.5 rounded-lg bg-[#16191E] border border-[#282E39]"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#EAE6DF]">{st.label}</div>
                        <div className="text-[11px] text-[#8E96A4] mt-0.5">{st.desc}</div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-lg font-bold font-mono-num text-[#D4A853]">{core[st.key]}</span>
                        <button
                          disabled={hero.unspentPoints <= 0}
                          onClick={() => onAllocateStat(hero.id, st.key)}
                          className={`p-1.5 rounded-md transition-colors ${
                            hero.unspentPoints > 0
                              ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                              : 'bg-[#252A33] text-[#5C6473] cursor-not-allowed'
                          }`}
                          aria-label={`${st.label} 증가`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Derived Combat Telemetry */}
              <div className="border-t border-[#2A303B] pt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#F3EFE8]">
                    전투 환산 능력치 ({FORMATIONS[formationId].name} Lv.{docLv} ·{' '}
                    {heroSlot ? (heroSlot.row === 'FRONT' ? '전열 배치' : '후열 배치') : '대기'})
                  </h3>
                  <span className="text-[11px] font-mono-num text-[#4CA97E]">
                    성채 +{castleBuffs.atkPct}% · 오행 +{elemBonusPct}% · 컬렉션 {colEval.completedCount}/{colEval.totalCount}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-num">
                  <div className="p-3 rounded-lg bg-[#16191E] border border-[#282E39]">
                    <div className="text-[11px] text-[#8E96A4]">최대 병력 · 기력</div>
                    <div className="text-base font-bold text-[#EAE6DF] mt-0.5">
                      {derived.maxHp} / {derived.maxSp}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#16191E] border border-[#282E39]">
                    <div className="text-[11px] text-[#8E96A4]">물리 공격 / 책략</div>
                    <div className="text-base font-bold text-[#EAE6DF] mt-0.5">
                      {derived.atk} / {derived.mag}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#16191E] border border-[#282E39]">
                    <div className="text-[11px] text-[#8E96A4]">방어 / 치명타</div>
                    <div className="text-base font-bold text-[#D4A853] mt-0.5">
                      {derived.def} / {derived.critRate}%
                    </div>
                    <div className="text-[10px] text-[#9EA4B0] mt-0.5 truncate" title={derived.critRuleName}>
                      {derived.critRuleName}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#16191E] border border-[#282E39]">
                    <div className="text-[11px] text-[#8E96A4]">이동 / 사거리</div>
                    <div className="text-base font-bold text-[#EAE6DF] mt-0.5">
                      {derived.moveRange}칸 / {derived.attackRange}칸
                    </div>
                  </div>
                </div>

                {hero.id === 'lubu' && (
                  <div className="p-3.5 rounded-lg bg-[#1B1712] border border-[#D4A853]/45 text-xs space-y-1">
                    <div className="font-bold text-[#D4A853]">여포 전용 패왕 조건</div>
                    <div className="text-[#C6CBD4]">
                      • <strong className="text-[#F3EFE8]">천하무쌍·월아천충 (치명타 80% 고정)</strong>: 극살극 변종 장비 +7 제련(Lv.8) & 언월진 시 발동{' '}
                      <span className="font-mono-num text-[#4CA97E]">
                        ({activeTroopClass === 'geuksalgeuk' && activeVariantLv >= 8 && formationId === 'CRESCENT' ? '발동 중' : '미충족'})
                      </span>
                    </div>
                    <div className="text-[#C6CBD4]">
                      • <strong className="text-[#F3EFE8]">여포 컬렉션 광역딜</strong>: 연환계 4인 + 방천화극·적토마 수집 시 주변 35% 광역 여파{' '}
                      <span className="font-mono-num text-[#4CA97E]">
                        ({colEval.hasLubuMasterAoe ? '해금 완료' : '미해금'})
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Hero Bonds Summary */}
              <div className="border-t border-[#2A303B] pt-5">
                <h3 className="text-sm font-bold text-[#F3EFE8] mb-2.5 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#D4A853]" /> 활성 인연 관계
                </h3>
                {heroBonds.length === 0 ? (
                  <p className="text-xs text-[#8E96A4]">
                    아직 아군과 깊은 인연이 형성되지 않았습니다. 인연 교류 탭에서 친밀도를 쌓아보세요.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {heroBonds.map((b) => {
                      const otherId = b.heroes[0] === hero.id ? b.heroes[1] : b.heroes[0];
                      const other = HERO_TEMPLATES[otherId];
                      if (!other) return null;
                      return (
                        <div key={b.pairKey} className="p-3 rounded-lg bg-[#16191E] border border-[#282E39]">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#F3EFE8]">
                              {other.name} · {b.title}
                            </span>
                            <span className="font-mono-num text-[#D4A853]">인연 Lv.{b.level}</span>
                          </div>
                          <p className="text-[11px] text-[#9EA4B0] mt-1">{b.bonusLabel}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* === TAB 2: 장비 (5슬롯: 병종·변종 포함) === */}
          {activeTab === 'EQUIP' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2A303B]">
                <div>
                  <h3 className="text-sm font-bold text-[#F3EFE8]">
                    장수 장비 · 병종 인장 편성 (모든 병종·변종 아이템화)
                  </h3>
                  <p className="text-xs text-[#9EA4B0] mt-0.5">
                    병종·변종 인장을 장착하면 즉시 병종이 전환되며, 제련을 통해 변종 Lv.10(만랩)까지 강화됩니다.
                  </p>
                </div>
                <div className="text-xs text-[#9EA4B0] flex items-center gap-2">
                  <span>병종 적성:</span>
                  {(['SPEAR', 'CAVALRY', 'ARCHER', 'STRATEGIST', 'GUARDIAN'] as const).map((fam) => (
                    <span key={fam} className="font-mono-num">
                      {TROOP_FAMILY_NAMES[fam].replace('계', '')}{' '}
                      <strong className={tpl.aptitude[fam] === 'S' ? 'text-[#D4A853]' : 'text-[#EAE6DF]'}>
                        {tpl.aptitude[fam]}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>

              {/* 5 Equipment Slots */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {SLOT_ORDER.map((slot) => {
                  const instId = hero.equippedItems[slot];
                  const item = inventory.find((i) => i.instanceId === instId);
                  const itemTpl = item ? ITEM_TEMPLATES[item.templateId] : null;
                  const itemStats = item ? getItemStatsWithUpgrade(item.templateId, item.upgradeLevel) : null;
                  const maxUp = slot === 'TROOP' ? 9 : 5;
                  const upCostGold = item ? (item.upgradeLevel + 1) * 105 : 0;
                  const upCostStones = item ? Math.min(4, item.upgradeLevel + 1) : 0;
                  const canUp =
                    item && item.upgradeLevel < maxUp && gold >= upCostGold && stones >= upCostStones;

                  return (
                    <div
                      key={slot}
                      className={`p-4 rounded-lg border ${
                        slot === 'TROOP' ? 'sm:col-span-2' : ''
                      } ${pickingSlot === slot ? 'bg-[#232933] border-[#D4A853]' : 'bg-[#16191E] border-[#282E39]'}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EAE6DF]">
                          {slot === 'TROOP' && <Flag className="w-3.5 h-3.5 text-[#D4A853]" />}
                          {slot === 'WEAPON' && <Swords className="w-3.5 h-3.5 text-[#E05A47]" />}
                          {slot === 'ARMOR' && <Shield className="w-3.5 h-3.5 text-[#4F94D4]" />}
                          {slot === 'RELIC' && <BookOpen className="w-3.5 h-3.5 text-[#D4A853]" />}
                          {slot === 'MOUNT' && <Compass className="w-3.5 h-3.5 text-[#4CA97E]" />}
                          {SLOT_LABELS[slot]}
                        </span>
                        <div className="flex items-center gap-2">
                          {item && (
                            <button
                              disabled={!canUp}
                              onClick={() => onUpgradeItem(item.instanceId)}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                                item.upgradeLevel >= maxUp
                                  ? 'bg-[#20262F] text-[#D4A853] cursor-default'
                                  : canUp
                                  ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                                  : 'bg-[#222731] text-[#666F7E] cursor-not-allowed'
                              }`}
                            >
                              <Hammer className="w-3 h-3" />
                              {item.upgradeLevel >= maxUp
                                ? slot === 'TROOP'
                                  ? 'Lv.10 만랩'
                                  : '+5 MAX'
                                : `제련 (${upCostGold}은/${upCostStones}석)`}
                            </button>
                          )}
                          {item && (
                            <button
                              onClick={() => onEquipItem(hero.id, slot, undefined)}
                              className="text-xs text-[#9EA4B0] hover:text-[#E05A47] whitespace-nowrap cursor-pointer"
                            >
                              해제
                            </button>
                          )}
                          <button
                            onClick={() => setPickingSlot(pickingSlot === slot ? null : slot)}
                            className="px-2.5 py-1 rounded bg-[#252A33] hover:bg-[#323946] text-xs font-medium text-[#EAE6DF] whitespace-nowrap cursor-pointer"
                          >
                            {pickingSlot === slot ? '닫기' : '교체'}
                          </button>
                        </div>
                      </div>

                      {item && itemTpl && itemStats ? (
                        <div className="flex items-start gap-3">
                          <ItemArt src={itemTpl.imageUrl} name={itemTpl.name} rarity={itemTpl.rarity} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <span
                                className="text-sm font-bold truncate"
                                style={{ color: RARITY_COLORS[itemTpl.rarity] }}
                              >
                                {itemTpl.name}
                                {slot === 'TROOP'
                                  ? ` (숙련 Lv.${item.upgradeLevel + 1}/10)`
                                  : item.upgradeLevel > 0
                                  ? ` +${item.upgradeLevel}`
                                  : ''}
                              </span>
                              <span className="text-[11px] text-[#8E96A4] shrink-0">
                                {itemTpl.isVariantTroop ? '변종' : RARITY_KO[itemTpl.rarity]}
                              </span>
                            </div>
                            <div className="text-xs font-mono-num text-[#C6CBD4] mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5">
                              {Object.entries(itemStats).map(([k, v]) => (
                                <span key={k}>
                                  {k.toUpperCase()} +{v}
                                </span>
                              ))}
                            </div>
                            {itemTpl.specialEffect && (
                              <div className="text-[11px] text-[#4CA97E] mt-1">{itemTpl.specialEffect}</div>
                            )}
                            {itemTpl.grantsTroopClass && (
                              <div className="text-[11px] text-[#D4A853] mt-0.5">
                                {TROOP_CLASSES[itemTpl.grantsTroopClass].uniqueMechanic}
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="py-3 text-xs text-[#6E7685]">
                          {slot === 'TROOP'
                            ? `미착용 (기본 병종: ${TROOP_CLASSES[tpl.defaultClass].name} 적용 중)`
                            : `장착된 ${SLOT_LABELS[slot]} 없음`}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Vault Picker */}
              {pickingSlot && (
                <div className="border-t border-[#2A303B] pt-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#F3EFE8]">
                      보유 {SLOT_LABELS[pickingSlot]} 목록
                    </h4>
                    {pickingSlot === 'TROOP' && (
                      <div className="flex items-center gap-1 p-1 bg-[#14171C] rounded-lg">
                        {(
                          [
                            { id: 'ALL', label: '전체' },
                            { id: 'VARIANT', label: '변종 6종' },
                            { id: 'BASE', label: '기본 · 정예' },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            onClick={() => setTroopFilter(f.id)}
                            className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                              troopFilter === f.id ? 'bg-[#D4A853] text-[#111317] font-bold' : 'text-[#8E96A4]'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                    {inventory
                      .filter((i) => {
                        const it = ITEM_TEMPLATES[i.templateId];
                        if (!it || it.slot !== pickingSlot) return false;
                        if (pickingSlot === 'TROOP') {
                          if (troopFilter === 'VARIANT') return Boolean(it.isVariantTroop);
                          if (troopFilter === 'BASE') return !it.isVariantTroop;
                        }
                        return true;
                      })
                      .map((item) => {
                        const it = ITEM_TEMPLATES[item.templateId];
                        const st = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
                        const ownerId = equippedOwnerMap.get(item.instanceId);
                        const ownerName = ownerId ? HERO_TEMPLATES[ownerId]?.name : null;
                        const isSelf = ownerId === hero.id;
                        const grantedCls = it.grantsTroopClass ? TROOP_CLASSES[it.grantsTroopClass] : null;
                        const apt = grantedCls ? tpl.aptitude[grantedCls.family] : null;

                        return (
                          <button
                            key={item.instanceId}
                            disabled={isSelf}
                            onClick={() => onEquipItem(hero.id, pickingSlot, item.instanceId)}
                            className={`text-left p-3 rounded-lg border transition-colors flex items-center gap-3 ${
                              isSelf
                                ? 'bg-[#20262F] border-[#D4A853] cursor-default'
                                : 'bg-[#16191E] border-[#282E39] hover:border-[#D4A853]/70 cursor-pointer'
                            }`}
                          >
                            <ItemArt src={it.imageUrl} name={it.name} rarity={it.rarity} size="xs" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold truncate" style={{ color: RARITY_COLORS[it.rarity] }}>
                                  {it.name}
                                  {pickingSlot === 'TROOP'
                                    ? ` Lv.${item.upgradeLevel + 1}`
                                    : item.upgradeLevel > 0
                                    ? ` +${item.upgradeLevel}`
                                    : ''}
                                </span>
                                <span className="text-[11px] text-[#8E96A4] shrink-0">
                                  {apt ? `적성 ${apt} · ` : ''}
                                  {isSelf ? '장착 중' : ownerName ? `${ownerName} 착용` : '보관'}
                                </span>
                              </div>
                              <div className="text-[11px] font-mono-num text-[#AEB5C0] mt-1 flex flex-wrap gap-2">
                                {Object.entries(st).map(([k, v]) => (
                                  <span key={k}>
                                    {k.toUpperCase()} +{v}
                                  </span>
                                ))}
                              </div>
                              {it.specialEffect && (
                                <div className="text-[10px] text-[#4CA97E] mt-0.5 truncate">{it.specialEffect}</div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    {inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === pickingSlot).length === 0 && (
                      <div className="text-xs text-[#8E96A4] py-4">
                        해당 부위의 보유 아이템이 없습니다. 장비·무기고 상점에서 병종/변종 인장을 구매할 수 있습니다.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === TAB 2-B: 특수 병종 배속 & 병서(패시브 특성) === */}
          {activeTab === 'SPECIAL_BOOK' && (
            <div className="space-y-6">
              {/* Special Troop Assignment */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2A303B]">
                  <div>
                    <h3 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#D4A853]" />
                      특수 병종 배속 (Lv.1 ~ Lv.5)
                    </h3>
                    <p className="text-xs text-[#9EA4B0] mt-0.5">
                      백마의종·함진영·등갑군·청주병·책략사단·서량 철기를 해금·강화하여 고유 상성과 전술 효과를 부여하세요.
                    </p>
                  </div>
                  <div className="text-xs font-mono-num text-[#9EA4B0]">
                    보유 병종 교범: <strong className="text-[#D4A853]">{classManuals}개</strong>
                  </div>
                </div>

                {(() => {
                  const eqSpId = hero.equippedSpecialTroopId;
                  const eqSp = eqSpId ? SPECIAL_TROOPS[eqSpId] : null;
                  const eqLv = eqSpId ? hero.specialTroopLevels?.[eqSpId] ?? 1 : 0;
                  const eqTotals = getHeroSpecialTroopTotals(eqSpId, eqLv);
                  return (
                    <div className="p-3.5 rounded-lg bg-[#16191E] border border-[#2C333F] flex flex-wrap items-center justify-between gap-2 text-xs">
                      {eqSp ? (
                        <>
                          <div>
                            <span className="font-bold text-[#D4A853]">
                              배속 중: {eqSp.name} Lv.{eqLv}/{eqSp.maxLevel}
                            </span>
                            <span className="text-[#9EA4B0] ml-2">{eqSp.tacticalMechanic}</span>
                          </div>
                          <div className="font-mono-num text-[#4CA97E]">
                            HP +{eqTotals.hpFlat} · 공+{eqTotals.atkPct}% · 책+{eqTotals.magPct}% · 방+{eqTotals.defPct}% · 치명+{eqTotals.critBonus}%
                          </div>
                        </>
                      ) : (
                        <span className="text-[#8E96A4]">현재 배속된 특수 병종이 없습니다. 아래에서 해금 및 배속하세요.</span>
                      )}
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.values(SPECIAL_TROOPS).map((sp) => {
                    const lv = hero.specialTroopLevels?.[sp.id] ?? 0;
                    const unlocked = lv > 0;
                    const equipped = hero.equippedSpecialTroopId === sp.id;
                    const cost = getSpecialTroopCost(sp.id, lv);
                    const canAfford = cost !== null && gold >= cost.gold && classManuals >= cost.manuals;
                    const isAffinityMatch =
                      sp.affinityFamily === 'ALL' || sp.affinityFamily === cls.family;

                    return (
                      <div
                        key={sp.id}
                        className={`p-4 rounded-lg border flex flex-col justify-between gap-3 ${
                          equipped
                            ? 'bg-[#222832] border-[#D4A853]'
                            : unlocked
                            ? 'bg-[#171B22] border-[#323A49]'
                            : 'bg-[#14171D] border-[#262B35]'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#F3EFE8]">
                              {sp.name}{' '}
                              <span className="text-[11px] font-normal text-[#9EA4B0]">({sp.subtitle})</span>
                            </span>
                            <span className="text-xs font-mono-num font-bold text-[#D4A853] shrink-0">
                              {unlocked ? `Lv.${lv}/${sp.maxLevel}` : '미해금'}
                            </span>
                          </div>

                          <div className="text-[11px] text-[#AEB5C0] leading-relaxed">{sp.description}</div>

                          <div className="text-[11px] space-y-0.5 pt-1">
                            <div className="text-[#4CA97E]">강점: {sp.strongMatchupLabel}</div>
                            <div className="text-[#E05A47]">약점: {sp.weaknessLabel}</div>
                            <div className="text-[10px] font-mono-num text-[#9EA4B0]">
                              레벨당 HP+{sp.statPerLevel.hpFlat} · 공+{sp.statPerLevel.atkPct}% · 책+{sp.statPerLevel.magPct}% · 방+{sp.statPerLevel.defPct}% · 치명+{sp.statPerLevel.critBonus}%
                              {isAffinityMatch && <span className="ml-1.5 text-[#D4A853]">(병종 계통 일치)</span>}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#262C36]">
                          {unlocked ? (
                            <button
                              onClick={() => onEquipSpecialTroop(hero.id, equipped ? undefined : sp.id)}
                              className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                                equipped
                                  ? 'bg-[#2E8B6E] text-white'
                                  : 'bg-[#282E3A] hover:bg-[#353D4C] text-[#EAE6DF]'
                              }`}
                            >
                              {equipped ? '배속 중 (해제)' : '배속하기'}
                            </button>
                          ) : (
                            <span className="text-[11px] text-[#6E7685]">해금 후 자동 배속</span>
                          )}

                          {cost ? (
                            <button
                              disabled={!canAfford}
                              onClick={() => onUnlockOrUpgradeSpecialTroop(hero.id, sp.id)}
                              className={`px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                                canAfford
                                  ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                                  : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                              }`}
                            >
                              {unlocked ? `강화 Lv.${lv + 1}` : '부대 해금'} ({cost.gold}은 · 교범 {cost.manuals})
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-[#FF6B4A]">MAX Lv.5</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Military Books (Passive Slots: up to 2 equipped) */}
              <div className="border-t border-[#2A303B] pt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                      <Scroll className="w-4 h-4 text-[#4F94D4]" />
                      병서 장착 슬롯 (최대 2권 장착 · Lv.1~5)
                    </h3>
                    <p className="text-xs text-[#9EA4B0] mt-0.5">
                      군신·신산·철벽·맹공·기습·육도삼략 중 최대 2종을 장착해 치명타·책략·상태이상·생존력을 맞춤 육성하세요.
                    </p>
                  </div>
                  <span className="text-xs font-mono-num text-[#D4A853]">
                    장착 {(hero.equippedBookIds ?? []).length} / 2 · 보유 제련석 {stones}개
                  </span>
                </div>

                {(() => {
                  const bTotals = getHeroMilitaryBookTotals(hero.equippedBookIds ?? [], hero.bookLevels ?? {});
                  if ((hero.equippedBookIds ?? []).length === 0) return null;
                  return (
                    <div className="p-3 rounded-lg bg-[#16191E] border border-[#2C333F] text-xs font-mono-num text-[#4CA97E] flex flex-wrap gap-x-3 gap-y-1">
                      <span className="text-[#EAE6DF] font-semibold">장착 병서 합계:</span>
                      {bTotals.atkPct > 0 && <span>공격 +{bTotals.atkPct}%</span>}
                      {bTotals.magPct > 0 && <span>책략 +{bTotals.magPct}%</span>}
                      {bTotals.defPct > 0 && <span>방어 +{bTotals.defPct}%</span>}
                      {bTotals.hpPct > 0 && <span>병력 +{bTotals.hpPct}%</span>}
                      {bTotals.critBonus > 0 && <span>치명 +{bTotals.critBonus}%</span>}
                      {bTotals.evadeBonus > 0 && <span>회피 +{bTotals.evadeBonus}%</span>}
                      {bTotals.spPerTurn > 0 && <span>기력 +{bTotals.spPerTurn}/턴</span>}
                      {bTotals.statusDamagePct > 0 && <span>상태이상 적 추가피해 +{bTotals.statusDamagePct}%</span>}
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.values(MILITARY_BOOKS).map((book) => {
                    const lv = hero.bookLevels?.[book.id] ?? 0;
                    const unlocked = lv > 0;
                    const equipped = (hero.equippedBookIds ?? []).includes(book.id);
                    const cost = getMilitaryBookCost(book.id, lv);
                    const canAfford = cost !== null && gold >= cost.gold && stones >= cost.stones;

                    return (
                      <div
                        key={book.id}
                        className={`p-4 rounded-lg border flex flex-col justify-between gap-3 ${
                          equipped
                            ? 'bg-[#202733] border-[#4F94D4]'
                            : unlocked
                            ? 'bg-[#171B22] border-[#323A49]'
                            : 'bg-[#14171D] border-[#262B35]'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#F3EFE8]">{book.name}</span>
                            <span className="text-xs font-mono-num font-bold text-[#4F94D4]">
                              {unlocked ? `Lv.${lv}/${book.maxLevel}` : '미습득'}
                            </span>
                          </div>
                          <div className="text-xs text-[#4CA97E] font-medium">{book.summary}</div>
                          <p className="text-[11px] text-[#9EA4B0] leading-relaxed">{book.description}</p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#262C36]">
                          {unlocked ? (
                            <button
                              onClick={() => onToggleBook(hero.id, book.id)}
                              className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                                equipped
                                  ? 'bg-[#2E8B6E] text-white'
                                  : 'bg-[#282E3A] hover:bg-[#353D4C] text-[#EAE6DF]'
                              }`}
                            >
                              {equipped ? '장착 중 (해제)' : '병서 장착'}
                            </button>
                          ) : (
                            <span className="text-[11px] text-[#6E7685]">습득 시 자동 장착</span>
                          )}

                          {cost ? (
                            <button
                              disabled={!canAfford}
                              onClick={() => onUnlockOrUpgradeBook(hero.id, book.id)}
                              className={`px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                                canAfford
                                  ? 'bg-[#4F94D4] hover:bg-[#61A5E3] text-[#0E1014] cursor-pointer'
                                  : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                              }`}
                            >
                              {unlocked ? `병서 강화 Lv.${lv + 1}` : '병서 습득'} ({cost.gold}은 · {cost.stones}석)
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-[#FF6B4A]">MAX Lv.5</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 3: 속성 · 특성 === */}
          {activeTab === 'ATTR_TRAIT' && (
            <div className="space-y-6">
              {/* Element Training */}
              <div className="p-4 rounded-xl bg-[#16191E] border border-[#282E39] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Wand2 className="w-4 h-4" style={{ color: elem.color }} />
                      <h3 className="text-sm font-bold text-[#F3EFE8]">
                        오행 속성 단련 —{' '}
                        <span style={{ color: elem.color }}>
                          {elem.name}({elem.hanja}) Lv.{elemLv}/{MAX_ELEMENT_LEVEL}
                        </span>
                      </h3>
                    </div>
                    <p className="text-xs text-[#9EA4B0] mt-1">{elem.desc}</p>
                    <div className="text-xs font-mono-num text-[#4CA97E] mt-1.5">
                      유리 상성: {ELEMENT_INFO[elem.beats].name}({ELEMENT_INFO[elem.beats].hanja}) · 약점:{' '}
                      {ELEMENT_INFO[elem.weakTo].name}({ELEMENT_INFO[elem.weakTo].hanja}) · 현재 공·책·방 보너스 +{elemBonusPct}%
                    </div>
                  </div>

                  {elemCost ? (
                    <button
                      disabled={gold < elemCost.gold || stones < elemCost.stones}
                      onClick={() => onTrainElement(hero.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                        gold >= elemCost.gold && stones >= elemCost.stones
                          ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                          : 'bg-[#222731] text-[#666F7E] cursor-not-allowed'
                      }`}
                    >
                      속성 단련 +1 (은화 {elemCost.gold} · 제련석 {elemCost.stones})
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-[#FF6B4A] shrink-0">오행 극의 Lv.5 달성</span>
                  )}
                </div>
              </div>

              {/* Traits & Awakening */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#F3EFE8]">영웅 고유 특징 및 각성</h3>
                    <p className="text-xs text-[#9EA4B0] mt-0.5">
                      Lv.4 달성 시 추가 특징 1종을 선택해 영구 각성할 수 있습니다.
                    </p>
                  </div>
                  <span className="text-xs font-mono-num text-[#D4A853]">
                    활성 특징 {hero.activeTraits.length}개
                  </span>
                </div>

                <div className="space-y-2.5">
                  {hero.activeTraits.map((tid) => {
                    const tr = TRAITS[tid];
                    if (!tr) return null;
                    return (
                      <div key={tid} className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#D4A853]">{tr.name}</span>
                          <span className="text-xs text-[#4CA97E]">{tr.combatEffectLabel}</span>
                        </div>
                        <p className="text-xs text-[#AEB5C0] mt-1">{tr.description}</p>
                      </div>
                    );
                  })}

                  {!hero.awakenedTraitUnlocked && (
                    <div className="p-4 rounded-lg bg-[#171B22] border border-dashed border-[#384152]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-[#EAE6DF] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#D4A853]" /> 각성 가능 특징 (Lv.4 해금)
                        </span>
                        <span className="text-xs font-mono-num text-[#8E96A4]">현재 Lv.{hero.level} / 4</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                        {tpl.awakenableTraits.map((tid) => {
                          const tr = TRAITS[tid];
                          const canUnlock = hero.level >= 4;
                          return (
                            <div
                              key={tid}
                              className="p-3 rounded-md bg-[#1C2026] border border-[#2C333F] flex flex-col justify-between gap-2"
                            >
                              <div>
                                <div className="text-xs font-bold text-[#F3EFE8]">{tr.name}</div>
                                <div className="text-[11px] text-[#9EA4B0] mt-1">{tr.description}</div>
                              </div>
                              <button
                                disabled={!canUnlock}
                                onClick={() => onAwakenTrait(hero.id, tid)}
                                className={`w-full py-1.5 rounded text-xs font-semibold transition-colors ${
                                  canUnlock
                                    ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                                    : 'bg-[#252A33] text-[#666F7E] cursor-not-allowed'
                                }`}
                              >
                                {canUnlock ? '이 특징 각성하기' : 'Lv.4 필요'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 4: 스킬(등급제 C -> B -> A -> S -> SS) === */}
          {activeTab === 'SKILLS' && (
            <div className="space-y-6">
              <div className="text-xs text-[#D4A853] bg-[#16191E] border border-[#282E39] rounded-lg px-3.5 py-2.5">
                모든 스킬은 <strong>C → B → A → S → SS 등급</strong>으로 승급합니다. 등급이 오를수록 위력이 +15%씩 증가하며 S·SS 등급은 기력 소모가 감소합니다.
              </div>

              {/* Signature Skill */}
              <div>
                <h3 className="text-sm font-bold text-[#F3EFE8] mb-2.5">고유 필살기 (상시 장착)</h3>
                {(() => {
                  const sig = SKILLS[tpl.signatureSkillId];
                  const lv = hero.skillLevels[sig.id] ?? 1;
                  const grade = getSkillGrade(lv);
                  const gradeColor = getSkillGradeColor(grade);
                  const promoCost = getSkillPromoteCost(lv);
                  const canPromo =
                    promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
                  const elemS = ELEMENT_INFO[sig.element];
                  const effSp = getSkillEffectiveSpCost(sig, lv);
                  const multPct = Math.round(sig.powerRatio * getSkillPowerMultiplier(lv) * 100);

                  return (
                    <div className="p-4 rounded-lg bg-[#16191E] border border-[#D4A853]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <SkillIconWithTooltip skill={sig} currentLevel={lv} />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-base font-bold text-[#F3EFE8]">{sig.name}</span>
                            <span className="text-xs font-mono-num font-bold" style={{ color: gradeColor }}>
                              [{grade}등급]
                            </span>
                            <span className="text-xs" style={{ color: elemS.color }}>
                              {elemS.name}({elemS.hanja})
                            </span>
                          </div>
                          <div className="text-xs font-mono-num text-[#9EA4B0] mt-1">
                            기력 {effSp} · 쿨 {sig.cooldown}턴 · 사거리 {sig.range} ·{' '}
                            {sig.aoeRadius > 0 ? `범위 ${sig.aoeRadius}칸` : '단일'}{' '}
                            {sig.powerRatio > 0 ? `· 위력 ${multPct}%` : ''}
                          </div>
                          <p className="text-xs text-[#AEB5C0] mt-1.5">{sig.description}</p>
                        </div>
                      </div>
                      {promoCost ? (
                        <button
                          disabled={!canPromo}
                          onClick={() => onUpgradeSkill(hero.id, sig.id)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                            canPromo
                              ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                              : 'bg-[#252A33] text-[#666F7E] cursor-not-allowed'
                          }`}
                        >
                          {getSkillGrade(lv + 1)}등급 승급 (은화 {promoCost.gold}
                          {promoCost.books > 0 ? ` · 석 ${promoCost.books}` : ''})
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#FF6B4A] shrink-0">SS등급 극의</span>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Legend Awakened Ultimate Skill */}
              {(() => {
                const awk = SKILLS[tpl.awakenedSkillId];
                if (!awk) return null;
                const elemA = ELEMENT_INFO[awk.element];
                const multPct = Math.round(awk.powerRatio * getSkillPowerMultiplier(5) * 100);
                const effSp = getSkillEffectiveSpCost(awk, 5);
                return (
                  <div className="border-t border-[#2A303B] pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-bold text-[#F5B041] flex items-center gap-1.5">
                        <Crown className="w-4 h-4" />
                        명장 각성 궁극기 ({hero.legendAwakened ? '각성 해금 완료' : '호감도 MAX 각성 시 해금'})
                      </h3>
                    </div>
                    <div
                      className={`p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        hero.legendAwakened
                          ? 'bg-[#211A14] border-[#F5B041]/75'
                          : 'bg-[#14171D] border-[#2B303A] opacity-75'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <SkillIconWithTooltip skill={awk} currentLevel={5} />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-base font-bold text-[#F3EFE8]">{awk.name}</span>
                            <span className="text-xs font-mono-num font-bold text-[#FF6B4A]">[SS등급 궁극]</span>
                            <span className="text-xs" style={{ color: elemA.color }}>
                              {elemA.name}({elemA.hanja})
                            </span>
                          </div>
                          <div className="text-xs font-mono-num text-[#9EA4B0] mt-1">
                            기력 {effSp} · 쿨 {awk.cooldown}턴 · 사거리 {awk.range} · 범위 {awk.aoeRadius}칸
                            {awk.powerRatio > 0 ? ` · 위력 ${multPct}%` : ''}
                          </div>
                          <p className="text-xs text-[#AEB5C0] mt-1.5">{awk.description}</p>
                        </div>
                      </div>
                      {hero.legendAwakened ? (
                        <span className="text-xs font-bold text-[#F5B041] shrink-0">전장 상시 사용 가능</span>
                      ) : (
                        <button
                          disabled={!canLegendAwaken}
                          onClick={() => onAwakenLegendHero(hero.id)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                            canLegendAwaken
                              ? 'bg-gradient-to-r from-[#C93B3B] to-[#D4A853] text-white cursor-pointer'
                              : 'bg-[#222731] text-[#666F7E] cursor-not-allowed'
                          }`}
                        >
                          {canLegendAwaken ? '명장 각성 해금' : `호감 ${affVal}/${AFFECTION_MAX}`}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Tactical Skills */}
              <div className="border-t border-[#2A303B] pt-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#F3EFE8]">전술 스킬 슬롯 (최대 2개 장착)</h3>
                    <p className="text-xs text-[#9EA4B0] mt-0.5">
                      현재 병종({cls.name})과 호환되는 전술 스킬을 장착하고 SS등급까지 승급하세요.
                    </p>
                  </div>
                  <span className="text-xs font-mono-num text-[#D4A853]">
                    장착 {hero.equippedSkillIds.length} / 2
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {hero.learnedSkillIds.map((sid) => {
                    const sk = SKILLS[sid];
                    if (!sk) return null;
                    const equipped = hero.equippedSkillIds.includes(sid);
                    const lv = hero.skillLevels[sid] ?? 1;
                    const grade = getSkillGrade(lv);
                    const gradeColor = getSkillGradeColor(grade);
                    const promoCost = getSkillPromoteCost(lv);
                    const canPromo =
                      promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
                    const compatible =
                      sk.learnableFamilies === 'ALL' || sk.learnableFamilies.includes(cls.family);
                    const effSp = getSkillEffectiveSpCost(sk, lv);

                    return (
                      <div
                        key={sid}
                        className={`p-3.5 rounded-lg border ${
                          equipped ? 'bg-[#222832] border-[#D4A853]' : 'bg-[#16191E] border-[#282E39]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <SkillIconWithTooltip skill={sk} currentLevel={lv} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-[#F3EFE8] truncate">{sk.name}</span>
                              <span className="text-xs font-mono-num font-bold shrink-0" style={{ color: gradeColor }}>
                                {grade}등급
                              </span>
                            </div>
                            <div className="text-[11px] font-mono-num text-[#9EA4B0] mt-1">
                              <span style={{ color: ELEMENT_INFO[sk.element].color }}>
                                {ELEMENT_INFO[sk.element].name}({ELEMENT_INFO[sk.element].hanja})
                              </span>{' '}
                              · 기력 {effSp} · 사거리 {sk.range}
                            </div>
                            <p className="text-xs text-[#AEB5C0] mt-1.5 line-clamp-2">{sk.description}</p>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-[#262C36] flex items-center justify-between gap-2">
                          <button
                            disabled={!compatible && !equipped}
                            onClick={() => onToggleSkill(hero.id, sid)}
                            className={`px-2.5 py-1 rounded text-xs font-medium ${
                              equipped
                                ? 'bg-[#2E8B6E] text-white cursor-pointer'
                                : compatible
                                ? 'bg-[#262C36] hover:bg-[#323A47] text-[#EAE6DF] cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            {equipped ? '장착 중 (해제)' : compatible ? '장착하기' : '병종 불일치'}
                          </button>

                          {promoCost ? (
                            <button
                              disabled={!canPromo}
                              onClick={() => onUpgradeSkill(hero.id, sid)}
                              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                                canPromo
                                  ? 'bg-[#323A47] hover:bg-[#3F495A] text-[#D4A853] cursor-pointer'
                                  : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                              }`}
                            >
                              {getSkillGrade(lv + 1)} 승급 ({promoCost.gold}
                              {promoCost.books > 0 ? `+${promoCost.books}석` : ''})
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-[#FF6B4A]">SS MAX</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 5: 진형 (8슬롯 전열/후열 배치) === */}
          {activeTab === 'FORMATION' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2A303B]">
                <div>
                  <h3 className="text-sm font-bold text-[#F3EFE8]">
                    출정 진형 배치 (최대 8명 · 전열 4 / 후열 4)
                  </h3>
                  <p className="text-xs text-[#9EA4B0] mt-0.5">
                    빈 칸을 눌러 장수를 배치하거나, 현재 선택된 장수({tpl.name})를 원하는 위치에 배치하세요.
                  </p>
                </div>
                <button
                  onClick={onAutoFillFormation}
                  className="px-3 py-1.5 rounded bg-[#282E3A] hover:bg-[#343C4B] text-xs font-semibold text-[#EAE6DF] cursor-pointer"
                >
                  적성 자동 편성
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(['FRONT', 'BACK'] as const).map((row) => (
                  <div key={row} className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className={row === 'FRONT' ? 'text-[#E05A47]' : 'text-[#4F94D4]'}>
                        {row === 'FRONT' ? '전열 (선봉 4슬롯)' : '후열 (지원 4슬롯)'}
                      </span>
                      <span className="text-[11px] text-[#9EA4B0]">
                        {formationSlots.filter((s) => s.row === row).length} / 4명
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {[0, 1, 2, 3].map((lane) => {
                        const slot = formationSlots.find((s) => s.row === row && s.lane === lane);
                        const slotHero = slot ? roster[slot.heroId] : undefined;
                        const slotTpl = slotHero ? HERO_TEMPLATES[slotHero.id] : undefined;
                        const slotCls = slotHero
                          ? TROOP_CLASSES[getHeroActiveTroopClass(slotHero, inventory)]
                          : undefined;
                        const isPickingThis =
                          pickingSlotCoord?.row === row && pickingSlotCoord?.lane === lane;

                        return (
                          <div
                            key={`${row}-${lane}`}
                            onClick={() => setPickingSlotCoord(isPickingThis ? null : { row, lane })}
                            className={`min-h-[82px] rounded-lg border p-2.5 flex flex-col justify-between transition-colors cursor-pointer ${
                              isPickingThis
                                ? 'bg-[#252B36] border-[#D4A853]'
                                : slotHero
                                ? 'bg-[#16191E] border-[#303846] hover:border-[#D4A853]/70'
                                : 'bg-[#14171C] border-dashed border-[#2C333F] hover:border-[#4B5567]'
                            }`}
                          >
                            {slotHero && slotTpl && slotCls ? (
                              <>
                                <div className="flex items-center justify-between gap-1">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <HeroPortrait
                                      src={slotTpl.portraitUrl}
                                      name={slotTpl.name}
                                      element={slotTpl.element}
                                      promotionTier={slotHero.promotionTier ?? 0}
                                      awakened={Boolean(slotHero.legendAwakened)}
                                      size="xs"
                                    />
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-[#F3EFE8] truncate">
                                        {slotTpl.name}
                                      </div>
                                      <div className="text-[10px] text-[#9EA4B0] truncate">{slotCls.name}</div>
                                    </div>
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onRemoveFromFormation(slotHero.id);
                                    }}
                                    className="p-0.5 text-[#8E96A4] hover:text-[#E05A47]"
                                    aria-label="제외"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <div className="text-[10px] font-mono-num text-[#D4A853] mt-1">
                                  Lv.{slotHero.level} ·{' '}
                                  {slotCls.recommendedRow === row ? '적정 위치' : '교차 배치'}
                                </div>
                              </>
                            ) : (
                              <div className="h-full flex flex-col items-center justify-center text-center text-[11px] text-[#6E7685] py-2">
                                <Users className="w-3.5 h-3.5 mb-1 opacity-70" />
                                <span>{row === 'FRONT' ? '전열' : '후열'} {lane + 1}</span>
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
                <div className="p-3.5 rounded-lg bg-[#16191E] border border-[#D4A853]/50 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#F3EFE8]">
                    <span>
                      {pickingSlotCoord.row === 'FRONT' ? '전열' : '후열'} {pickingSlotCoord.lane + 1}번 칸 장수 선택
                    </span>
                    <button
                      onClick={() => setPickingSlotCoord(null)}
                      className="text-[#8E96A4] hover:text-white cursor-pointer"
                    >
                      닫기
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {heroes.map((h) => {
                      const ht = HERO_TEMPLATES[h.id];
                      const hCls = TROOP_CLASSES[getHeroActiveTroopClass(h, inventory)];
                      const inPos = formationSlots.find((s) => s.heroId === h.id);
                      return (
                        <button
                          key={h.id}
                          onClick={() => {
                            onAssignSlot(h.id, pickingSlotCoord.row, pickingSlotCoord.lane);
                            setPickingSlotCoord(null);
                          }}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#1C2026] hover:bg-[#272D38] border border-[#2C333F] text-xs cursor-pointer"
                        >
                          <span className="font-bold text-[#F3EFE8]">{ht.name}</span>
                          <span className="text-[11px] text-[#9EA4B0]">
                            ({hCls.name} · {inPos ? (inPos.row === 'FRONT' ? '전열' : '후열') : '대기'})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeSynergies.length > 0 && (
                <div className="pt-2 border-t border-[#2A303B]">
                  <div className="text-xs font-bold text-[#4CA97E] mb-2">
                    발동 중인 편성 시너지 ({activeSynergies.length}개)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeSynergies.map((syn) => (
                      <div key={syn.id} className="p-2.5 rounded bg-[#16191E] border border-[#28332E]">
                        <div className="text-xs font-bold text-[#F3EFE8]">{syn.name}</div>
                        <div className="text-[11px] text-[#9EA4B0] mt-0.5">{syn.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === TAB 6: 진법 (선택 + Lv.1~5 진법 연마) === */}
          {activeTab === 'DOCTRINE' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2A303B]">
                <div>
                  <h3 className="text-sm font-bold text-[#F3EFE8]">
                    전술 진법 선택 및 연마 (Lv.1 ~ Lv.5)
                  </h3>
                  <p className="text-xs text-[#9EA4B0] mt-0.5">
                    진법 레벨이 오르면 전·후열 핵심 보너스와 치명타 확률(+1%/Lv)이 영구 상승합니다.
                  </p>
                </div>
                <div className="text-xs font-mono-num text-[#9EA4B0]">
                  은화 <strong className="text-[#D4A853]">{gold.toLocaleString()}</strong> · 목재{' '}
                  <strong className="text-[#58B385]">{wood}</strong> · 석재{' '}
                  <strong className="text-[#C6A278]">{stone}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {Object.values(FORMATIONS).map((f) => {
                  const selected = formationId === f.id;
                  const fLv = formationLevels?.[f.id] ?? 1;
                  const upCost = getFormationUpgradeCost(fLv);
                  const canUp =
                    upCost !== null &&
                    gold >= upCost.gold &&
                    wood >= upCost.wood &&
                    stone >= upCost.stone;
                  const fFront = getFormationRowBonus(f.id, 'FRONT', fLv);
                  const fBack = getFormationRowBonus(f.id, 'BACK', fLv);

                  return (
                    <div
                      key={f.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        selected ? 'bg-[#232933] border-[#D4A853]' : 'bg-[#16191E] border-[#282E39]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Layers className="w-4 h-4 text-[#D4A853]" />
                            <span className="text-sm font-bold text-[#F3EFE8]">{f.name}</span>
                          </div>
                          <span className="text-xs font-mono-num font-bold text-[#D4A853]">
                            Lv.{fLv}/{MAX_FORMATION_LEVEL}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-[#4CA97E]">{f.subtitle}</div>
                        <p className="text-xs text-[#AEB5C0] leading-relaxed">{f.description}</p>

                        <div className="p-2.5 rounded bg-[#12151A] text-[11px] font-mono-num space-y-1 text-[#C6CBD4]">
                          <div>{f.frontBonusLabel}</div>
                          <div>{f.backBonusLabel}</div>
                          <div className="text-[#D4A853] pt-0.5">
                            실 적용 치명 보정: 전열 +{fFront.critBonus}% · 후열 +{fBack.critBonus}%
                          </div>
                          <div className="text-[10px] text-[#8E96A4]">{f.critRuleNote}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#262C36]">
                        <button
                          onClick={() => onChangeFormation(f.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                            selected
                              ? 'bg-[#D4A853] text-[#111317]'
                              : 'bg-[#282E3A] hover:bg-[#363E4E] text-[#EAE6DF]'
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5" />}
                          {selected ? '적용 중' : '진법 채택'}
                        </button>

                        {upCost ? (
                          <button
                            disabled={!canUp}
                            onClick={() => onUpgradeFormationDoctrine(f.id)}
                            className={`px-2.5 py-1.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                              canUp
                                ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            연마 ({upCost.gold}은 · {upCost.wood}목 · {upCost.stone}석)
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-[#FF6B4A]">진법 극의 Lv.5</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
