import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Crown,
  Dices,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import {
  HERO_TEMPLATES,
  SKILLS,
  TROOP_CLASSES,
  getMasterSkillMeta,
  isMasterEligibleHero,
} from '../../data/gameData';
import { MAX_TRAINING_SKILLS } from '../../data/skillExpansionData';
import { HeroInstance, SkillBookGrade, SkillGradeTier } from '../../types/game';
import {
  BASE_SKILL_SLOT_EXP_THRESHOLDS,
  GRADE_SLOT_ITEM_LABELS,
  INITIAL_OPEN_BASE_SKILL_SLOTS,
  MAX_ACTIVE_BASE_SKILL_SLOTS,
  MAX_EQUIPPED_SKILLS,
  MAX_GRADE_SKILLS_TOTAL,
  MAX_GRADE_TIER_SLOTS,
  SKILL_BOOK_GRADE_ORDER,
  SKILL_GRADE_TIER_LABELS,
  SKILL_GRADE_TIER_ORDER,
  getGongsunMasterSkillLevel,
  getGradeSkillSlotUsage,
  getHeroAbilityExpScore,
  getHeroActiveTroopClass,
  getHeroUnlockedBaseSkillSlotCount,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillDisplayName,
  getSkillGradeBadgeLabel,
  getSkillGradeTier,
  getSkillLevelBadgeText,
  getSkillLevelSystem,
  getSkillPromoteCost,
  hasSkillLevelSystem,
  normalizeGradeSlotItems,
  normalizeHeroBaseSkills,
  parseSkillBookKey,
} from '../../utils/combatMath';

interface SkillsTabPanelProps {
  hero: HeroInstance;
  heroSkillIds: string[];
  tacticalSkillIds: string[];
  allItemSkillEntries: { skillId: string; itemNames: string[] }[];
  allItemSkillIds: string[];
  assignedRegimentName?: string;
  regimentSkillIds: string[];
  gold: number;
  stones: number;
  storedSkillBooks?: Record<string, number>;
  gradeSlotItems?: Partial<Record<SkillGradeTier, number>>;
  nurtureFeedback: string | null;
  onSetNurtureFeedback: (msg: string | null) => void;
  onOpenSkillModal: (skillId: string) => void;
  onToggleSkill: (heroId: string, skillId: string) => void;
  onUseStoredSkillBook?: (skillId: string, grade: SkillBookGrade, targetHeroId: string) => string;
  onExpandGradeSlot?: (heroId: string, tier: SkillGradeTier) => string;
  onResetHeroGradeSkills?: (heroId: string) => string;
  onToggleTrainingSkill?: (heroId: string, skillId: string) => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onOpenSkillGacha?: () => void;
  onOpenSkillCodex?: () => void;
  onOpenTreasureShop?: () => void;
  onOpenTrainingGround?: () => void;
  onJumpToMasterSkill?: () => void;
}

const TIER_STYLES: Record<
  SkillGradeTier,
  {
    titleClass: string;
    slotClass: string;
    pillClass: string;
    badgeColor: string;
  }
> = {
  COMMON: {
    titleClass: 'text-[#BFE9FF]',
    slotClass: 'border-[#336B7E] bg-[#163442] text-[#B9EAFF]',
    pillClass: 'border-[#3E7E94] bg-[#122833] text-[#9EE2FF]',
    badgeColor: '#60A5FA',
  },
  ADVANCED: {
    titleClass: 'text-[#DEBFFF]',
    slotClass: 'border-[#734F99] bg-[#2D1F3E] text-[#E6CEFF]',
    pillClass: 'border-[#845BB0] bg-[#231732] text-[#E4C9FF]',
    badgeColor: '#C084FC',
  },
  RARE: {
    titleClass: 'text-[#F5D689]',
    slotClass: 'border-[#967332] bg-[#3B2E17] text-[#F5D689]',
    pillClass: 'border-[#B0893E] bg-[#2B200F] text-[#F7DF9E]',
    badgeColor: '#F59E0B',
  },
};

export const SkillsTabPanel: React.FC<SkillsTabPanelProps> = React.memo(
  ({
    hero,
    heroSkillIds,
    tacticalSkillIds,
    allItemSkillEntries,
    assignedRegimentName,
    regimentSkillIds,
    gold,
    stones,
    storedSkillBooks = {},
    gradeSlotItems,
    nurtureFeedback,
    onSetNurtureFeedback,
    onOpenSkillModal,
    onToggleSkill,
    onUseStoredSkillBook,
    onExpandGradeSlot,
    onResetHeroGradeSkills,
    onToggleTrainingSkill,
    onUpgradeSkill,
    onOpenSkillGacha,
    onOpenSkillCodex,
    onOpenTreasureShop,
    onOpenTrainingGround,
    onJumpToMasterSkill,
  }) => {
    const tpl = HERO_TEMPLATES[hero.id];
    const cls = TROOP_CLASSES[getHeroActiveTroopClass(hero, [])] ?? TROOP_CLASSES[hero.troopClass];
    const masterEligible = isMasterEligibleHero(hero.id);
    const masterMeta = getMasterSkillMeta(hero.id);
    const gongsunSkillLv = masterEligible ? getGongsunMasterSkillLevel(hero) : 1;

    const [bookPickerTier, setBookPickerTier] = useState<SkillGradeTier | null>(null);
    useEffect(() => {
      setBookPickerTier(null);
    }, [hero.id]);

    const baseSkillIds = useMemo(() => normalizeHeroBaseSkills(hero), [hero]);
    const abilityExp = useMemo(() => getHeroAbilityExpScore(hero), [hero]);
    const unlockedBaseSlots = useMemo(() => getHeroUnlockedBaseSkillSlotCount(hero), [hero]);
    const nextUnlockThreshold =
      unlockedBaseSlots < MAX_ACTIVE_BASE_SKILL_SLOTS
        ? BASE_SKILL_SLOT_EXP_THRESHOLDS[unlockedBaseSlots - INITIAL_OPEN_BASE_SKILL_SLOTS]
        : null;
    const usage = useMemo(() => getGradeSkillSlotUsage(hero), [hero]);
    const slotBag = useMemo(() => normalizeGradeSlotItems(gradeSlotItems), [gradeSlotItems]);
    const learnedTrainingIds = hero.learnedTrainingSkillIds ?? [];
    const equippedTrainingIds = hero.equippedTrainingSkillIds ?? [];

    const pickerBooks = useMemo(() => {
      if (!bookPickerTier) return [];
      const list: { key: string; skillId: string; grade: SkillBookGrade; count: number }[] = [];
      for (const [key, count] of Object.entries(storedSkillBooks)) {
        if (!count || count <= 0) continue;
        const parsed = parseSkillBookKey(key);
        if (!parsed || !SKILLS[parsed.skillId]) continue;
        if (getSkillGradeTier(parsed.skillId) !== bookPickerTier) continue;
        list.push({ key, skillId: parsed.skillId, grade: parsed.grade, count });
      }
      return list.sort((a, b) => {
        const ga = SKILL_BOOK_GRADE_ORDER.indexOf(b.grade) - SKILL_BOOK_GRADE_ORDER.indexOf(a.grade);
        if (ga !== 0) return ga;
        return (SKILLS[a.skillId]?.name ?? '').localeCompare(SKILLS[b.skillId]?.name ?? '');
      });
    }, [bookPickerTier, storedSkillBooks]);

    return (
      <div data-testid="hero-skill-tab" className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Top Header: [스킬] ... [↻ 초기화] */}
        <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-[#5C4532]/85">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="px-4 py-1 rounded-sm text-xs font-extrabold border border-[#E6BE68] bg-gradient-to-b from-[#96733A] via-[#7A5B2A] to-[#573E1A] text-[#FFF4DA]"
            >
              스킬
            </button>
            <span className="text-[11px] font-mono-num text-[#DFCCA9]">
              기본 개방 {Math.min(unlockedBaseSlots, baseSkillIds.length)}/{MAX_ACTIVE_BASE_SKILL_SLOTS} (후보 {baseSkillIds.length}) · 등급 {usage.totalUsed}/{usage.totalMax}
            </span>
          </div>

          <button
            type="button"
            data-testid="reset-grade-skills-btn"
            disabled={usage.learnedIds.length === 0 || !onResetHeroGradeSkills}
            onClick={() => {
              if (!onResetHeroGradeSkills) return;
              onSetNurtureFeedback(onResetHeroGradeSkills(hero.id));
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#685037] bg-[#271D15] hover:bg-[#37291E] disabled:opacity-45 text-[11px] font-bold text-[#DFCCA9] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>초기화</span>
          </button>
        </div>

        {/* Main Scroll Area */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pt-2.5 pr-1 space-y-3">
          {nurtureFeedback && (
            <div className="px-2.5 py-1.5 rounded bg-[#182B21] border border-[#5ED098]/70 text-[11px] font-semibold text-[#DDFEEE] flex items-center justify-between gap-2">
              <span>{nurtureFeedback}</span>
              <button
                type="button"
                onClick={() => onSetNurtureFeedback(null)}
                className="text-[#9CF0C4] hover:text-white cursor-pointer shrink-0"
              >
                닫기
              </button>
            </div>
          )}

          {/* 1. 현재 스킬 (기본 6개 + 장착 등급 스킬 + 명장/보물/연무장) */}
          <section data-testid="hero-current-skills-section" className="space-y-1.5">
            <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#E8CF9C]">현재 스킬</span>
              <span className="text-[10.5px] font-mono-num text-[#CBB594]">
                활성 기본 {Math.min(unlockedBaseSlots, baseSkillIds.length)}/{MAX_ACTIVE_BASE_SKILL_SLOTS} + 등급 장착 {hero.equippedSkillIds.length}
              </span>
            </div>
            <div className="px-2 py-1.5 rounded border border-[#5B4431]/80 bg-[#1B140E] flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
              <span className="text-[#E6CF9B] font-bold">
                능력 경험 개방 ({unlockedBaseSlots}/{MAX_ACTIVE_BASE_SKILL_SLOTS} 활성 · 후보 {baseSkillIds.length}종)
              </span>
              <div className="flex items-center gap-2 font-mono-num">
                <span className="text-[#86EFAC]">경험 {abilityExp}</span>
                <span className="text-[#BFA888]">
                  {nextUnlockThreshold
                    ? `다음 슬롯 개방: ${nextUnlockThreshold}`
                    : '최대 개방 완료 (+3슬롯)'}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#2C2017] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#C89437] to-[#5BE07A] transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((abilityExp / BASE_SKILL_SLOT_EXP_THRESHOLDS[BASE_SKILL_SLOT_EXP_THRESHOLDS.length - 1]) * 100))}%`,
                  }}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 px-1">
              {heroSkillIds.map((sid) => {
                const sk = SKILLS[sid];
                if (!sk) return null;
                const isMasterSk = masterEligible && sid === masterMeta.id;
                const lv = hero.skillLevels[sid] ?? 1;
                const isGold = isMasterSk || lv >= 4 || sk.isPassive;
                return (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => onOpenSkillModal(sid)}
                    className={`px-2.5 py-1 rounded-sm border text-[11px] font-extrabold cursor-pointer transition-transform hover:brightness-115 shadow-sm ${
                      isGold
                        ? 'bg-gradient-to-b from-[#B37D1F] to-[#744C0C] border-[#F0C869] text-[#FFF5D4]'
                        : 'bg-gradient-to-b from-[#A84820] to-[#6E2A0F] border-[#DE7B42] text-[#FFF0E0]'
                    }`}
                  >
                    {sk.name}
                    {isMasterSk
                      ? ` Lv.${gongsunSkillLv}`
                      : sk.gradeLabel
                      ? `(${sk.gradeLabel})`
                      : lv > 1
                      ? ` ${lv}`
                      : ''}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. 스킬 습득 (일반 / 고급 / 희귀 — 등급 통합 총 6개 제한, 슬롯 확장권 + 비서 필요) */}
          <section data-testid="hero-grade-skills-section" className="space-y-2">
            <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#E8CF9C]">
                스킬 습득 (총 {usage.totalUsed}/{usage.totalMax}슬롯)
              </span>
              <span className="text-[10px] text-[#CBB594]">상점 뽑기 전용</span>
            </div>
            <div className="space-y-2.5 px-2">
              {SKILL_GRADE_TIER_ORDER.map((tier) => {
                const tierUsage = usage.byTier[tier];
                const style = TIER_STYLES[tier];
                const ticketCount = slotBag[tier] ?? 0;
                const canExpand =
                  tierUsage.unlocked < MAX_GRADE_TIER_SLOTS &&
                  ticketCount > 0 &&
                  Boolean(onExpandGradeSlot);
                const emptySlotCount = Math.max(0, tierUsage.unlocked - tierUsage.skillIds.length);

                return (
                  <div key={tier} data-testid={`grade-tier-row-${tier}`} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold ${style.titleClass}`}>
                          {SKILL_GRADE_TIER_LABELS[tier]}
                        </span>
                        <span className="text-[10.5px] font-mono-num text-[#D6C3A4]">
                          ({tierUsage.used}/{tierUsage.unlocked}슬롯)
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono-num ${style.pillClass}`}>
                          확장권 {ticketCount}개
                        </span>
                        {tierUsage.unlocked < MAX_GRADE_TIER_SLOTS ? (
                          <button
                            type="button"
                            data-testid={`expand-slot-${tier}`}
                            disabled={!canExpand}
                            onClick={() => {
                              if (!onExpandGradeSlot) return;
                              onSetNurtureFeedback(onExpandGradeSlot(hero.id, tier));
                            }}
                            className={`px-2 py-0.5 rounded border text-[10px] font-bold transition-colors whitespace-nowrap ${
                              canExpand
                                ? 'border-[#E6BE68] bg-[#3E2D1A] hover:bg-[#523C22] text-[#FFF2CF] cursor-pointer'
                                : 'border-[#3E3228] bg-[#19130E] text-[#786858] cursor-not-allowed'
                            }`}
                            title={
                              ticketCount <= 0
                                ? `상점 뽑기에서 ${GRADE_SLOT_ITEM_LABELS[tier]}을(를) 획득해야 확장할 수 있습니다.`
                                : `${GRADE_SLOT_ITEM_LABELS[tier]} 1개 사용하여 슬롯 +1 확장`
                            }
                          >
                            + 슬롯 확장
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-[#9CE2AE]">최대 {MAX_GRADE_TIER_SLOTS}칸</span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {tierUsage.skillIds.map((sid) => {
                        const sk = SKILLS[sid];
                        if (!sk) return null;
                        const lv = hero.skillLevels[sid] ?? 1;
                        return (
                          <button
                            key={sid}
                            type="button"
                            onClick={() => onOpenSkillModal(sk.id)}
                            className={`h-8 min-w-[76px] px-2.5 rounded-sm border font-extrabold text-xs ${style.slotClass} hover:brightness-115 cursor-pointer whitespace-nowrap`}
                          >
                            {sk.name} ({getSkillGradeBadgeLabel(lv)})
                          </button>
                        );
                      })}

                      {Array.from({ length: emptySlotCount }).map((_, idx) => (
                        <button
                          key={`empty_${tier}_${idx}`}
                          type="button"
                          data-testid={`add-grade-skill-${tier}-${idx}`}
                          onClick={() => {
                            if (usage.totalUsed >= MAX_GRADE_SKILLS_TOTAL) {
                              onSetNurtureFeedback(
                                `등급 스킬 총 ${MAX_GRADE_SKILLS_TOTAL}슬롯이 모두 사용 중입니다. [초기화] 후 재배치할 수 있습니다.`
                              );
                              return;
                            }
                            setBookPickerTier(tier);
                          }}
                          className={`h-8 min-w-[76px] px-2.5 rounded-sm border flex items-center justify-center ${style.slotClass} hover:brightness-115 cursor-pointer`}
                          title={`${SKILL_GRADE_TIER_LABELS[tier]} 비서 습득`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => (onOpenSkillCodex ? onOpenSkillCodex() : onOpenSkillGacha?.())}
                        className={`h-8 min-w-[64px] px-2.5 rounded-sm border flex items-center justify-center gap-1 text-[11px] font-bold ${style.slotClass} hover:brightness-115 cursor-pointer`}
                        title="스킬 백과사전 보기"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>도감</span>
                      </button>

                      {onOpenSkillGacha && (
                        <button
                          type="button"
                          onClick={onOpenSkillGacha}
                          className="h-8 px-2.5 rounded-sm border border-[#A68148] bg-[#2D2014] hover:bg-[#3F2D1C] flex items-center justify-center gap-1 text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                          title="상점 뽑기에서 등급 비서·슬롯 확장권 획득"
                        >
                          <Dices className="w-3.5 h-3.5" />
                          <span>뽑기</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Source 2: 보물 장착 스킬 */}
          <div data-testid="hero-item-skills-section" className="rounded border border-[#C6933E]/65 bg-[#1D160F] p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[#E5B85C]" />
                <span>① 보물 장착 스킬 ({allItemSkillEntries.length}개 활성)</span>
              </div>
              {onOpenTreasureShop && (
                <button
                  type="button"
                  onClick={onOpenTreasureShop}
                  className="px-2 py-0.5 rounded border border-[#9E753B] bg-[#2D2014] text-[10.5px] font-bold text-[#F5D689] cursor-pointer"
                >
                  보물 상점 →
                </button>
              )}
            </div>
            {allItemSkillEntries.length === 0 ? (
              <div className="p-2 rounded border border-dashed border-[#4D3B26] bg-[#14100B] text-[11px] text-[#9E8B74]">
                장착한 보물에서 부여된 스킬이 없습니다. [진형 → 외관] 탭에서 장비를 장착하세요.
              </div>
            ) : (
              <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
                {allItemSkillEntries.map(({ skillId, itemNames }) => {
                  const sk = SKILLS[skillId];
                  if (!sk) return null;
                  return (
                    <div key={skillId} className="p-2 rounded border border-[#4FA872]/75 bg-[#15241B] space-y-0.5">
                      <button
                        type="button"
                        onClick={() => onOpenSkillModal(skillId)}
                        className="text-xs font-bold text-[#FFF1D0] hover:text-[#F5D689] cursor-pointer"
                      >
                        {sk.name}
                      </button>
                      <div className="text-[10px] text-[#86EFAC] truncate">출처: {itemNames.join(', ')}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Source 3: 기본 6스킬 & 습득 등급 스킬 관리 */}
          <div className="rounded border border-[#6E5333] bg-[#1A130E] p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E5B85C]" />
                <span>
                  ② 기본 스킬(후보 6 · 활성 {Math.min(unlockedBaseSlots, baseSkillIds.length)}/{MAX_ACTIVE_BASE_SKILL_SLOTS}) · 등급 전술 ({hero.equippedSkillIds.length}/{MAX_EQUIPPED_SKILLS} 장착)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {onOpenSkillGacha && (
                  <button
                    type="button"
                    onClick={onOpenSkillGacha}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] text-[10.5px] font-bold cursor-pointer"
                  >
                    <Dices className="w-3 h-3" />
                    <span>상점 뽑기</span>
                  </button>
                )}
                {onOpenSkillCodex && (
                  <button
                    type="button"
                    onClick={onOpenSkillCodex}
                    className="px-2 py-0.5 rounded border border-[#7C603A] bg-[#2D2117] text-[10.5px] font-bold text-[#F0D395] cursor-pointer"
                  >
                    도감
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
              {tacticalSkillIds.map((sid) => {
                const sk = SKILLS[sid];
                if (!sk) return null;
                const baseIdx = baseSkillIds.indexOf(sid);
                const isBase = baseIdx >= 0;
                const isBaseCandidateOnly = isBase && baseIdx >= MAX_ACTIVE_BASE_SKILL_SLOTS;
                const isBaseLocked = isBase && !isBaseCandidateOnly && baseIdx >= unlockedBaseSlots;
                const baseUnlockNeed =
                  isBaseLocked && baseIdx >= INITIAL_OPEN_BASE_SKILL_SLOTS
                    ? BASE_SKILL_SLOT_EXP_THRESHOLDS[baseIdx - INITIAL_OPEN_BASE_SKILL_SLOTS]
                    : null;
                const isSig = sid === tpl.signatureSkillId;
                const isMasterSk = masterEligible && sid === masterMeta.id;
                const isRegSk = regimentSkillIds.includes(sid);
                const lv = isMasterSk ? 5 : hero.skillLevels[sid] ?? 1;
                const levelMode = getSkillLevelSystem(sk);
                const hasLvSys = hasSkillLevelSystem(sk);
                const equipped =
                  (isBase && !isBaseLocked && !isBaseCandidateOnly) ||
                  isSig ||
                  isMasterSk ||
                  isRegSk ||
                  hero.equippedSkillIds.includes(sid);
                const compatible = sk.learnableFamilies === 'ALL' || sk.learnableFamilies.includes(cls.family);
                const promoCost = !isMasterSk && !isRegSk ? getSkillPromoteCost(lv, sk) : null;
                const canPromo = promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
                const gradeTier = !isBase && !isMasterSk && !isRegSk ? getSkillGradeTier(sk) : null;

                return (
                  <div
                    key={sid}
                    className={`p-2 rounded border flex flex-col justify-between gap-1 ${
                      isBaseLocked || isBaseCandidateOnly
                        ? 'bg-[#16110D] border-[#4A3B2E] opacity-75'
                        : equipped
                        ? 'bg-[#281E15] border-[#D4A853]/85'
                        : 'bg-[#19120D] border-[#443326]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenSkillModal(sid)}
                        className="font-bold text-[#F5ECD9] hover:text-[#F5D07B] truncate text-left cursor-pointer"
                      >
                        {getSkillDisplayName(sk, lv)}
                      </button>
                      <span className="text-[10px] font-mono-num text-[#E5BC66] shrink-0">
                        {gradeTier ? `${SKILL_GRADE_TIER_LABELS[gradeTier].replace(' 스킬', '')} · ` : ''}
                        {getSkillLevelBadgeText(sk, lv, {
                          gongsunSkillLv: masterEligible ? gongsunSkillLv : undefined,
                        }) ?? sk.gradeLabel ?? '고정'}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-[#C5B6A2] line-clamp-2">{sk.description}</p>
                    <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#3B2C20]">
                      {isBase || isSig || isMasterSk || isRegSk ? (
                        <span
                          className={`text-[10px] font-bold ${
                            isBaseCandidateOnly
                              ? 'text-[#9C8B74]'
                              : isBaseLocked
                              ? 'text-[#E3A066]'
                              : 'text-[#E5BC66]'
                          }`}
                        >
                          {isMasterSk
                            ? '명장 전용'
                            : isRegSk
                            ? `${assignedRegimentName ?? '병종'} 습득`
                            : isBaseCandidateOnly
                            ? '후보 슬롯 (최대 5 활성)'
                            : isBaseLocked
                            ? `잠김 · 경험 ${abilityExp}/${baseUnlockNeed}`
                            : isSig
                            ? '고유 필수'
                            : baseIdx < INITIAL_OPEN_BASE_SKILL_SLOTS
                            ? '기본 개방'
                            : `경험 개방 #${baseIdx + 1}`}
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
                              ? 'bg-[#C99C4A] text-[#1A120A]'
                              : 'bg-[#241B14] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          {equipped ? '장착 중' : compatible ? '장착' : '병종 불일치'}
                        </button>
                      )}

                      {isMasterSk && onJumpToMasterSkill ? (
                        <button
                          type="button"
                          onClick={onJumpToMasterSkill}
                          className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#36291D] border border-[#8F7043] text-[#F3DFB1] cursor-pointer"
                        >
                          명장 강화 →
                        </button>
                      ) : !isRegSk && hasLvSys && promoCost ? (
                        <button
                          type="button"
                          disabled={!canPromo}
                          onClick={() => onUpgradeSkill(hero.id, sid)}
                          className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#36291D] border border-[#8F7043] text-[#F3DFB1] disabled:opacity-45 cursor-pointer"
                        >
                          {levelMode === 'STAGE' ? '연마' : '승급'} ({promoCost.gold}은 · {promoCost.books}비서)
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Source 4: 연무장 비전 스킬 */}
          <div data-testid="hero-training-skills-section" className="rounded border border-[#4E84B8]/65 bg-[#101822] p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#9ED2FF] flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#6EB4F2]" />
                <span>③ 연무장 비전 스킬 ({equippedTrainingIds.length}/{MAX_TRAINING_SKILLS})</span>
              </div>
              {onOpenTrainingGround && (
                <button
                  type="button"
                  onClick={onOpenTrainingGround}
                  className="px-2 py-0.5 rounded bg-[#234C78] border border-[#6EB4F2]/75 text-[#EAF5FF] text-[10.5px] font-bold cursor-pointer"
                >
                  연무장 →
                </button>
              )}
            </div>
            {learnedTrainingIds.length === 0 ? (
              <div className="p-2 rounded border border-dashed border-[#345373] bg-[#0B1119] text-[11px] text-[#90ACC7]">
                습득한 연무장 스킬이 없습니다.
              </div>
            ) : (
              <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
                {learnedTrainingIds.map((sid) => {
                  const sk = SKILLS[sid];
                  if (!sk) return null;
                  const equipped = equippedTrainingIds.includes(sid);
                  const lv = hero.skillLevels[sid] ?? 1;
                  return (
                    <div
                      key={sid}
                      className={`p-2 rounded border flex items-center justify-between gap-2 ${
                        equipped ? 'bg-[#172638] border-[#6EB4F2]/85' : 'bg-[#121A24] border-[#2C4259]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenSkillModal(sid)}
                        className="text-xs font-bold text-[#EAF4FF] truncate text-left cursor-pointer"
                      >
                        {getSkillDisplayName(sk, lv)}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleTrainingSkill?.(hero.id, sid)}
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold cursor-pointer shrink-0 ${
                          equipped ? 'bg-[#2E7D46] text-white' : 'bg-[#6EB4F2] text-[#0A1624]'
                        }`}
                      >
                        {equipped ? '장착 중' : '장착'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Grade Skill Book Picker Modal */}
        {bookPickerTier && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3">
            <div className="w-full max-w-md max-h-[92%] flex flex-col rounded-xl bg-[#221912] border-2 border-[#A68148] shadow-2xl overflow-hidden">
              <div className="shrink-0 px-4 py-2.5 bg-[#312318] border-b border-[#6E5333] flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#F5D689]">
                    {tpl.name} · {SKILL_GRADE_TIER_LABELS[bookPickerTier]} 습득
                  </h3>
                  <p className="text-[11px] text-[#CBB594]">
                    보유 {SKILL_GRADE_TIER_LABELS[bookPickerTier]} 슬롯 {usage.byTier[bookPickerTier].used}/
                    {usage.byTier[bookPickerTier].unlocked} · 전체 {usage.totalUsed}/{usage.totalMax}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookPickerTier(null)}
                  className="text-[#C8B18B] hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2 overscroll-contain">
                {pickerBooks.length === 0 ? (
                  <div className="py-6 px-3 rounded-lg border border-dashed border-[#5B4431] bg-[#16100B] text-center space-y-2.5">
                    <p className="text-xs text-[#CBB594]">
                      창고에 보유 중인 {SKILL_GRADE_TIER_LABELS[bookPickerTier]} 비서가 없습니다.
                    </p>
                    <p className="text-[11px] text-[#9E8B74]">
                      상점 뽑기에서 스킬 비서와 {GRADE_SLOT_ITEM_LABELS[bookPickerTier]}을(를) 획득할 수 있습니다.
                    </p>
                    {onOpenSkillGacha && (
                      <button
                        type="button"
                        onClick={() => {
                          setBookPickerTier(null);
                          onOpenSkillGacha();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] text-xs font-extrabold cursor-pointer"
                      >
                        <Dices className="w-3.5 h-3.5" />
                        <span>상점 뽑기 이동</span>
                      </button>
                    )}
                  </div>
                ) : (
                  pickerBooks.map(({ key, skillId, grade, count }) => {
                    const sk = SKILLS[skillId];
                    if (!sk) return null;
                    const alreadyBase = baseSkillIds.includes(skillId);
                    const alreadyLearned = hero.learnedSkillIds.includes(skillId);
                    const gradeColor = getSkillBookGradeColor(grade);
                    return (
                      <div
                        key={key}
                        className="p-2.5 rounded-lg bg-[#17110C] border border-[#5B4431] flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="px-1.5 py-0.5 rounded text-[10px] font-black bg-black/45"
                              style={{ color: gradeColor }}
                            >
                              {getSkillBookGradeLabel(grade)}
                            </span>
                            <span className="text-xs font-extrabold text-[#FFF1D4] truncate">
                              {sk.name}
                            </span>
                            <span className="text-[10.5px] font-mono-num text-[#F5D689]">x{count}</span>
                          </div>
                          <p className="text-[10.5px] text-[#B8A68C] line-clamp-2">{sk.description}</p>
                        </div>

                        <button
                          type="button"
                          disabled={alreadyBase || !onUseStoredSkillBook}
                          onClick={() => {
                            if (!onUseStoredSkillBook) return;
                            const msg = onUseStoredSkillBook(skillId, grade, hero.id);
                            onSetNurtureFeedback(msg);
                            if (!alreadyLearned) setBookPickerTier(null);
                          }}
                          className="shrink-0 px-3 py-1.5 rounded bg-[#2E8B6E] hover:bg-[#38A381] disabled:bg-[#241B14] disabled:text-[#6E5C4A] text-white text-xs font-bold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          {alreadyBase ? '기본 보유' : alreadyLearned ? '중복 승급' : '전수 습득'}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);
