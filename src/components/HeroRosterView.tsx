import React, { useMemo, useState } from 'react';
import {
  Plus,
  BookOpen,
  Sparkles,
  ArrowUpRight,
  Check,
  Swords,
  Flame,
  HeartPulse,
  ShieldPlus,
  ArrowUpCircle,
  Star,
} from 'lucide-react';
import {
  ELEMENT_INFO,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  SKILLS,
  TRAITS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
} from '../data/gameData';
import {
  BondState,
  BuildingId,
  CoreStats,
  FormationId,
  HeroInstance,
  HeroPromotionTier,
  InventoryItem,
  ItemSlot,
  SkillDef,
  TroopClassId,
} from '../types/game';
import {
  MAX_VARIANT_LEVEL,
  calculateHeroCoreAndDerived,
  evaluateCollections,
  getItemStatsWithUpgrade,
  getNextPromotionCost,
  getPromotionLabel,
  getRequiredExpForNextLevel,
  getSkillScalingTable,
  getVariantTrainCost,
  gradeToTier,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

interface HeroRosterViewProps {
  roster: Record<string, HeroInstance>;
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  bonds: Record<string, BondState>;
  formationId: FormationId;
  gold: number;
  classManuals: number;
  heroMaterials: Record<string, number>;
  onAllocateStat: (heroId: string, stat: keyof CoreStats) => void;
  onChangeOrPromoteClass: (heroId: string, classId: TroopClassId) => void;
  onTrainVariantClass: (heroId: string, classId: TroopClassId) => void;
  onPromoteHero: (heroId: string) => void;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onToggleSkill: (heroId: string, skillId: string) => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onAwakenTrait: (heroId: string, traitId: string) => void;
}

type HeroTab = 'GROWTH' | 'CLASS' | 'EQUIP' | 'SKILLS';

const SLOT_LABELS: Record<ItemSlot, string> = {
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
  1: '#4F94D4',
  2: '#D4A853',
  3: '#F5B041',
  4: '#FF6B4A',
};

const SkillIconWithTooltip: React.FC<{ skill: SkillDef; currentLevel: number }> = ({
  skill,
  currentLevel,
}) => {
  const [open, setOpen] = useState(false);
  const elem = ELEMENT_INFO[skill.element];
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
          borderColor: `${elem.color}88`,
          background: `radial-gradient(circle at 50% 35%, ${elem.color}26, #12151B 80%)`,
        }}
        aria-label={`${skill.name} 상세 효과 및 레벨별 성장 보기`}
      >
        <IconComp className="w-5 h-5" style={{ color: elem.color }} />
        <span className="text-[9px] font-mono-num text-[#EAE6DF] mt-0.5 leading-none">
          Lv.{currentLevel}
        </span>
      </button>

      {open && (
        <div
          role="tooltip"
          className="fixed sm:absolute z-50 left-4 right-4 sm:left-0 sm:right-auto top-14 sm:w-[340px] rounded-xl bg-[#11141B] border border-[#D4A853]/65 p-4 shadow-2xl space-y-3 pointer-events-none"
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
                기력 {skill.spCost} · 쿨타임 {skill.cooldown}턴 · 사거리 {skill.range} ·{' '}
                {skill.aoeRadius > 0 ? `십자 범위(${skill.aoeRadius}칸)` : '단일'}
              </div>
            </div>
            <span className="text-xs font-mono-num font-bold text-[#D4A853]">Lv.{currentLevel}/5</span>
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="text-[#EAE6DF] leading-relaxed">{skill.description}</p>
            <p className="text-[11px] text-[#4CA97E]">{skill.scalingDetail}</p>
          </div>

          <div className="border-t border-[#252B37] pt-2.5">
            <div className="text-[11px] font-semibold text-[#D4A853] mb-1.5">
              레벨별 성장 수치 (Lv.1 ~ Lv.5)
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
                    <span>
                      Lv.{row.level}
                      {isCur ? ' (현재)' : ''}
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
  gold,
  classManuals,
  heroMaterials,
  onAllocateStat,
  onChangeOrPromoteClass,
  onTrainVariantClass,
  onPromoteHero,
  onEquipItem,
  onToggleSkill,
  onUpgradeSkill,
  onAwakenTrait,
}) => {
  const heroes = useMemo(() => Object.values(roster), [roster]);
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroes[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<HeroTab>('GROWTH');
  const [pickingSlot, setPickingSlot] = useState<ItemSlot | null>(null);

  const hero = roster[selectedHeroId] ?? heroes[0];
  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);

  if (!hero) return null;

  const tpl = HERO_TEMPLATES[hero.id];
  const cls = TROOP_CLASSES[hero.troopClass];
  const elem = ELEMENT_INFO[tpl.element];
  const promoTier: HeroPromotionTier = hero.promotionTier ?? gradeToTier(tpl.baseGrade);
  const mats = heroMaterials[hero.id] ?? 0;
  const nextPromoCost = getNextPromotionCost(promoTier);
  const canPromoteGrade =
    nextPromoCost !== null && mats >= nextPromoCost.materialCost && gold >= nextPromoCost.goldCost;

  const { core, derived, castleBuffs } = calculateHeroCoreAndDerived(hero, inventory, buildings, {
    formationId,
    row: cls.recommendedRow,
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

  const basicClasses = Object.values(TROOP_CLASSES).filter((c) => !c.isVariant);
  const variantClasses = Object.values(TROOP_CLASSES).filter((c) => Boolean(c.isVariant));

  const renderClassCard = (c: (typeof TROOP_CLASSES)[TroopClassId]) => {
    const isCurrent = hero.troopClass === c.id;
    const isUnlocked = hero.unlockedClasses.includes(c.id);
    const meetsLv = hero.level >= c.requiredLevel;
    const canUnlock = !isUnlocked && meetsLv && gold >= c.goldCost && classManuals >= c.manualCost;
    const apt = tpl.aptitude[c.family];

    const varLv = hero.classVariantLevels?.[c.id] ?? 1;
    const isMaxVar = varLv >= MAX_VARIANT_LEVEL;
    const trainCost = getVariantTrainCost(varLv);
    const canTrain =
      isUnlocked &&
      trainCost !== null &&
      gold >= trainCost.gold &&
      classManuals >= trainCost.manual;

    return (
      <div
        key={c.id}
        className={`p-4 rounded-lg border transition-colors ${
          isCurrent ? 'bg-[#232933] border-[#D4A853]' : 'bg-[#16191E] border-[#282E39]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-sm font-bold text-[#F3EFE8]">{c.name}</span>
            <span className="text-xs text-[#8E96A4] ml-2">
              {c.isVariant ? '신규 변종' : c.tier === 2 ? '상급 정예' : '기본 병종'} · 적성 {apt} ·{' '}
              {c.recommendedRow === 'FRONT' ? '전열' : '후열'}
            </span>
          </div>
          {isCurrent && <Check className="w-4 h-4 text-[#D4A853] shrink-0" />}
        </div>

        <div className="text-[11px] text-[#9EA4B0] mt-1.5 flex flex-wrap items-center gap-2 font-mono-num">
          <span>이동 {c.moveRange}</span>
          <span aria-hidden="true">·</span>
          <span>사거리 {c.attackRange}</span>
          <span aria-hidden="true">·</span>
          <span>치명 +{c.statBonuses.critBonus ?? 0}%</span>
          {isUnlocked && (
            <>
              <span aria-hidden="true">·</span>
              <span className={isMaxVar ? 'text-[#FF6B4A] font-bold' : 'text-[#D4A853] font-semibold'}>
                숙련 Lv.{varLv}/{MAX_VARIANT_LEVEL}
                {isMaxVar ? ' (만랩)' : ''}
              </span>
            </>
          )}
        </div>
        <div className="text-[11px] text-[#D4A853] mt-1">{c.uniqueMechanic}</div>
        <p className="text-xs text-[#AEB5C0] mt-1.5 leading-relaxed">{c.description}</p>

        <div className="mt-3 pt-2.5 border-t border-[#262C36] flex flex-wrap items-center justify-between gap-2">
          {isUnlocked ? (
            <>
              {isCurrent ? (
                <span className="text-xs font-semibold text-[#D4A853]">현재 편성 병종</span>
              ) : (
                <button
                  onClick={() => onChangeOrPromoteClass(hero.id, c.id)}
                  className="px-3 py-1.5 rounded bg-[#2A313D] hover:bg-[#363F4E] text-xs font-medium text-[#F3EFE8] cursor-pointer"
                >
                  병종 교체 (무료)
                </button>
              )}

              {trainCost ? (
                <button
                  disabled={!canTrain}
                  onClick={() => onTrainVariantClass(hero.id, c.id)}
                  className={`px-2.5 py-1.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                    canTrain
                      ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                      : 'bg-[#212630] text-[#666F7E] cursor-not-allowed'
                  }`}
                >
                  변종 수련 +1 (은화 {trainCost.gold}
                  {trainCost.manual > 0 ? ` · 교본 ${trainCost.manual}` : ''})
                </button>
              ) : (
                <span className="text-[11px] font-bold text-[#FF6B4A]">Lv.10 만랩 달성</span>
              )}
            </>
          ) : (
            <>
              <span className="text-[11px] font-mono-num text-[#8E96A4]">
                Lv.{c.requiredLevel} · 교본 {c.manualCost} · 은화 {c.goldCost}
              </span>
              <button
                disabled={!canUnlock}
                onClick={() => onChangeOrPromoteClass(hero.id, c.id)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold ${
                  canUnlock
                    ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                    : 'bg-[#252A33] text-[#666F7E] cursor-not-allowed'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                {c.isVariant ? '변종 개방' : c.tier === 2 ? '승급' : '습득'}
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar: Recruited Hero Selector */}
      <div className="lg:col-span-4 rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 space-y-2.5">
        <div className="flex items-center justify-between px-1 pb-2 border-b border-[#2A303B]">
          <h2 className="text-base font-bold text-[#F3EFE8]">휘하 장수 목록</h2>
          <span className="text-xs font-mono-num text-[#9EA4B0]">{heroes.length}명</span>
        </div>

        <div className="space-y-2 max-h-[680px] overflow-y-auto pr-1">
          {heroes.map((h) => {
            const ht = HERO_TEMPLATES[h.id];
            const hc = TROOP_CLASSES[h.troopClass];
            const he = ELEMENT_INFO[ht.element];
            const hTier = h.promotionTier ?? gradeToTier(ht.baseGrade);
            const active = h.id === hero.id;
            return (
              <button
                key={h.id}
                onClick={() => {
                  setSelectedHeroId(h.id);
                  setPickingSlot(null);
                }}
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
                    <span>{hc.name}</span>
                    <span aria-hidden="true">·</span>
                    <span style={{ color: he.color }}>
                      {he.name}({he.hanja})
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

      {/* Right Workspace: Detailed Hero RPG Sheet */}
      <div className="lg:col-span-8 rounded-xl bg-[#1C2026] border border-[#2A303B] overflow-visible">
        {/* Hero Header Banner */}
        <div className="p-6 border-b border-[#2A303B] flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between">
          <div className="flex items-center gap-4">
            <HeroPortrait
              src={tpl.portraitUrl}
              name={tpl.name}
              element={tpl.element}
              promotionTier={promoTier}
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
                  {cls.name} Lv.{hero.classVariantLevels?.[hero.troopClass] ?? 1}/{MAX_VARIANT_LEVEL}
                </span>
                <span aria-hidden="true">·</span>
                <span style={{ color: elem.color }}>
                  오행: {elem.name}({elem.hanja})
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-[#9EA4B0]">
                  승리 {hero.battlesWon} · 처치 {hero.kills}
                </span>
              </div>

              {/* EXP Bar & Grade Promotion */}
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <div className="w-56">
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

                {nextPromoCost ? (
                  <button
                    disabled={!canPromoteGrade}
                    onClick={() => onPromoteHero(hero.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      canPromoteGrade
                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#222731] text-[#8E96A4] cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    {getPromotionLabel(nextPromoCost.nextTier)} 승급 (재료 {mats}/{nextPromoCost.materialCost} · 은화{' '}
                    {nextPromoCost.goldCost})
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B4A]">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    최고 등급 S ★★ (재료 보유 {mats}개)
                  </span>
                )}
              </div>
            </div>
          </div>

          <p className="text-xs italic text-[#9EA4B0] max-w-xs border-t sm:border-t-0 sm:border-l border-[#2A303B] pt-3 sm:pt-0 sm:pl-4">
            “{tpl.quote}”
          </p>
        </div>

        {/* Interactive Section Tabs */}
        <div className="px-6 pt-3 border-b border-[#2A303B] flex items-center gap-1 overflow-x-auto">
          {(
            [
              { id: 'GROWTH', label: '능력치 · 치명 · 특징' },
              { id: 'CLASS', label: '병종 전직 · 변종 Lv.10' },
              { id: 'EQUIP', label: '장비 편성' },
              { id: 'SKILLS', label: '스킬 툴팁 · 인연' },
            ] as { id: HeroTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
          {activeTab === 'GROWTH' && (
            <div className="space-y-6">
              {/* Core Stat Allocation */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#F3EFE8]">핵심 능력치 육성</h3>
                    <p className="text-xs text-[#9EA4B0] mt-0.5">
                      레벨업마다 2포인트를 획득하며, 원하는 방향으로 자유롭게 특화 육성할 수 있습니다.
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
                    전투 환산 능력치 (현재 진법: {formationId === 'CRESCENT' ? '언월진' : formationId})
                  </h3>
                  <span className="text-[11px] font-mono-num text-[#4CA97E]">
                    성채 +{castleBuffs.atkPct}% 공 · 컬렉션 {colEval.completedCount}/{colEval.totalCount} 완료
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
                    <div className="font-bold text-[#D4A853]">여포 전용 패왕 조건 안내</div>
                    <div className="text-[#C6CBD4]">
                      • <strong className="text-[#F3EFE8]">천하무쌍·월아천충 (치명타 80% 고정)</strong>: 극살극 변종 Lv.8+ & 언월진 진형 편성 시 발동{' '}
                      <span className="font-mono-num text-[#4CA97E]">
                        ({hero.troopClass === 'geuksalgeuk' && (hero.classVariantLevels?.geuksalgeuk ?? 1) >= 8 && formationId === 'CRESCENT' ? '현재 발동 중!' : '미충족'})
                      </span>
                    </div>
                    <div className="text-[#C6CBD4]">
                      • <strong className="text-[#F3EFE8]">여포 컬렉션 완성 광역딜</strong>: 여포 필수 컬렉션 2종(연환계 4인 + 방천화극·적토마) 모두 완성 시 공격마다 주변 적에게 35% 광역 여파 피해{' '}
                      <span className="font-mono-num text-[#4CA97E]">
                        ({colEval.hasLubuMasterAoe ? '해금 완료!' : '도감 컬렉션 진행 필요'})
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Traits & Awakening */}
              <div className="border-t border-[#2A303B] pt-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#F3EFE8]">영웅 고유 특징 및 각성</h3>
                    <p className="text-xs text-[#9EA4B0] mt-0.5">
                      Lv.4 달성 시 추가 특징 1종을 선택해 각성할 수 있습니다.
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
                        <span className="text-xs font-mono-num text-[#8E96A4]">
                          현재 Lv.{hero.level} / 4
                        </span>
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

          {activeTab === 'CLASS' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2A303B]">
                <div>
                  <h3 className="text-sm font-bold text-[#F3EFE8]">병종 적성 · 자유 전직 · 변종 10레벨 숙련</h3>
                  <p className="text-xs text-[#9EA4B0] mt-0.5">
                    보유 교본: <span className="font-mono-num text-[#D4A853]">{classManuals}권</span> · 은화:{' '}
                    <span className="font-mono-num text-[#D4A853]">{gold.toLocaleString()}</span> · 모든 해금 병종은{' '}
                    <strong className="text-[#EAE6DF]">Lv.10 만랩</strong>까지 수련 가능합니다.
                  </p>
                </div>
                <div className="text-xs text-[#9EA4B0] flex items-center gap-2">
                  <span>적성:</span>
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

              <div className="space-y-3">
                <div className="text-xs font-bold text-[#D4A853]">
                  신규 변종 특수 병종 6종 (만랩 Lv.10 · 극살극 Lv.8 이상 치명 상한 돌파)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {variantClasses.map(renderClassCard)}
                </div>
              </div>

              <div className="space-y-3 border-t border-[#2A303B] pt-5">
                <div className="text-xs font-bold text-[#EAE6DF]">기본 및 상급 정예 병종 (10종)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {basicClasses.map(renderClassCard)}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'EQUIP' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {(['WEAPON', 'ARMOR', 'RELIC', 'MOUNT'] as ItemSlot[]).map((slot) => {
                  const instId = hero.equippedItems[slot];
                  const item = inventory.find((i) => i.instanceId === instId);
                  const itemTpl = item ? ITEM_TEMPLATES[item.templateId] : null;
                  const itemStats = item ? getItemStatsWithUpgrade(item.templateId, item.upgradeLevel) : null;

                  return (
                    <div
                      key={slot}
                      className={`p-4 rounded-lg border ${
                        pickingSlot === slot ? 'bg-[#232933] border-[#D4A853]' : 'bg-[#16191E] border-[#282E39]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-[#8E96A4]">{SLOT_LABELS[slot]}</span>
                        <div className="flex items-center gap-2">
                          {item && (
                            <button
                              onClick={() => onEquipItem(hero.id, slot, undefined)}
                              className="text-xs text-[#9EA4B0] hover:text-[#E05A47] cursor-pointer"
                            >
                              해제
                            </button>
                          )}
                          <button
                            onClick={() => setPickingSlot(pickingSlot === slot ? null : slot)}
                            className="px-2.5 py-1 rounded bg-[#252A33] hover:bg-[#323946] text-xs font-medium text-[#EAE6DF] cursor-pointer"
                          >
                            {pickingSlot === slot ? '닫기' : '교체'}
                          </button>
                        </div>
                      </div>

                      {item && itemTpl && itemStats ? (
                        <div className="flex items-start gap-3">
                          <ItemArt src={itemTpl.imageUrl} name={itemTpl.name} rarity={itemTpl.rarity} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-2">
                              <span className="text-sm font-bold truncate" style={{ color: RARITY_COLORS[itemTpl.rarity] }}>
                                {itemTpl.name}
                                {item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}
                              </span>
                              <span className="text-[11px] text-[#8E96A4] shrink-0">{RARITY_KO[itemTpl.rarity]}</span>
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
                            <p className="text-[11px] text-[#9EA4B0] mt-1 leading-relaxed">{itemTpl.description}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="py-4 text-xs text-[#6E7685]">장착된 {SLOT_LABELS[slot]} 없음</div>
                      )}
                    </div>
                  );
                })}
              </div>

              {pickingSlot && (
                <div className="border-t border-[#2A303B] pt-4">
                  <h4 className="text-sm font-bold text-[#F3EFE8] mb-3">
                    보유 {SLOT_LABELS[pickingSlot]} 목록
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto">
                    {inventory
                      .filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === pickingSlot)
                      .map((item) => {
                        const it = ITEM_TEMPLATES[item.templateId];
                        const st = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel);
                        const ownerId = equippedOwnerMap.get(item.instanceId);
                        const ownerName = ownerId ? HERO_TEMPLATES[ownerId]?.name : null;
                        const isSelf = ownerId === hero.id;

                        return (
                          <button
                            key={item.instanceId}
                            disabled={isSelf}
                            onClick={() => {
                              onEquipItem(hero.id, pickingSlot, item.instanceId);
                              setPickingSlot(null);
                            }}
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
                                  {item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}
                                </span>
                                <span className="text-[11px] text-[#8E96A4] shrink-0">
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
                            </div>
                          </button>
                        );
                      })}
                    {inventory.filter((i) => ITEM_TEMPLATES[i.templateId]?.slot === pickingSlot).length === 0 && (
                      <div className="text-xs text-[#8E96A4] py-4">
                        해당 부위의 보유 아이템이 없습니다. 장비·무기고 또는 전장에서 확보하세요.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'SKILLS' && (
            <div className="space-y-6">
              <div className="text-xs text-[#D4A853] bg-[#16191E] border border-[#282E39] rounded-lg px-3.5 py-2.5">
                스킬 아이콘에 마우스를 올리거나 클릭하면 <strong>상세 효과</strong>와 <strong>Lv.1~Lv.5 레벨별 성장 수치표</strong>를 툴팁으로 즉시 확인할 수 있습니다.
              </div>

              {/* Signature Skill */}
              <div>
                <h3 className="text-sm font-bold text-[#F3EFE8] mb-2.5">고유 필살기 (상시 장착)</h3>
                {(() => {
                  const sig = SKILLS[tpl.signatureSkillId];
                  const lv = hero.skillLevels[sig.id] ?? 1;
                  const upgradeCost = lv * 180;
                  const elemS = ELEMENT_INFO[sig.element];
                  return (
                    <div className="p-4 rounded-lg bg-[#16191E] border border-[#D4A853]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <SkillIconWithTooltip skill={sig} currentLevel={lv} />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-base font-bold text-[#F3EFE8]">{sig.name}</span>
                            <span className="text-xs font-mono-num text-[#D4A853]">Lv.{lv}/5</span>
                            <span className="text-xs" style={{ color: elemS.color }}>
                              {elemS.name}({elemS.hanja})
                            </span>
                          </div>
                          <div className="text-xs font-mono-num text-[#9EA4B0] mt-1">
                            기력 {sig.spCost} · 쿨타임 {sig.cooldown}턴 · 사거리 {sig.range} ·{' '}
                            {sig.aoeRadius > 0 ? `십자 범위(${sig.aoeRadius})` : '단일'}
                          </div>
                          <p className="text-xs text-[#AEB5C0] mt-1.5">{sig.description}</p>
                        </div>
                      </div>
                      <button
                        disabled={lv >= 5 || gold < upgradeCost}
                        onClick={() => onUpgradeSkill(hero.id, sig.id)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                          lv < 5 && gold >= upgradeCost
                            ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                            : 'bg-[#252A33] text-[#666F7E] cursor-not-allowed'
                        }`}
                      >
                        {lv >= 5 ? '최대 레벨' : `연마 (은화 ${upgradeCost})`}
                      </button>
                    </div>
                  );
                })()}
              </div>

              {/* Tactical Skills */}
              <div className="border-t border-[#2A303B] pt-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#F3EFE8]">전술 스킬 슬롯 (최대 2개 장착)</h3>
                    <p className="text-xs text-[#9EA4B0] mt-0.5">
                      습득한 비서나 기본 전술 스킬 중 현재 병종에 맞는 스킬을 장착하고 연마하세요.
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
                    const cost = lv * 140;
                    const compatible =
                      sk.learnableFamilies === 'ALL' || sk.learnableFamilies.includes(cls.family);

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
                              <span className="text-xs font-mono-num text-[#D4A853] shrink-0">Lv.{lv}/5</span>
                            </div>
                            <div className="text-[11px] font-mono-num text-[#9EA4B0] mt-1">
                              <span style={{ color: ELEMENT_INFO[sk.element].color }}>
                                {ELEMENT_INFO[sk.element].name}({ELEMENT_INFO[sk.element].hanja})
                              </span>{' '}
                              · 기력 {sk.spCost} · 사거리 {sk.range}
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
                          <button
                            disabled={lv >= 5 || gold < cost}
                            onClick={() => onUpgradeSkill(hero.id, sid)}
                            className={`px-2.5 py-1 rounded text-xs font-medium ${
                              lv < 5 && gold >= cost
                                ? 'bg-[#323A47] hover:bg-[#3F495A] text-[#D4A853] cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            {lv >= 5 ? 'MAX' : `연마 ${cost}`}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hero Bonds Summary */}
              <div className="border-t border-[#2A303B] pt-5">
                <h3 className="text-sm font-bold text-[#F3EFE8] mb-2.5 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#D4A853]" /> 활성 인연 관계
                </h3>
                {heroBonds.length === 0 ? (
                  <p className="text-xs text-[#8E96A4]">
                    아직 아군과 깊은 인연이 형성되지 않았습니다. 인연 교류 탭에서 대련과 주연을 통해 관계를 쌓아보세요.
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
        </div>
      </div>
    </div>
  );
};
