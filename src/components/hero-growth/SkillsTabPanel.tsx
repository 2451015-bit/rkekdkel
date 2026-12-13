import React from 'react';
import {
  BookOpen,
  Crown,
  Dices,
  Lock,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Unlock,
} from 'lucide-react';
import {
  HERO_TEMPLATES,
  SKILLS,
  TROOP_CLASSES,
  getMasterSkillMeta,
  isMasterEligibleHero,
} from '../../data/gameData';
import {
  HERO_NURTURE_SKILL_SETS,
  MAX_NURTURE_SKILLS,
  MAX_TRAINING_SKILLS,
} from '../../data/skillExpansionData';
import { HeroInstance, HeroPromotionTier } from '../../types/game';
import {
  MAX_EQUIPPED_SKILLS,
  getGongsunMasterSkillLevel,
  getHeroActiveTroopClass,
  getHeroSpecialRegimentSkillIds,
  getNurtureSkillUnlockRequirement,
  getPromotionLabel,
  getSkillDisplayName,
  getSkillGrade,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillLevelBadgeText,
  getSkillLevelSystem,
  getSkillPromoteCost,
  hasSkillLevelSystem,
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
  nurtureFeedback: string | null;
  onSetNurtureFeedback: (msg: string | null) => void;
  onOpenSkillModal: (skillId: string) => void;
  onToggleSkill: (heroId: string, skillId: string) => void;
  onToggleNurtureSkill?: (heroId: string, skillId: string) => void;
  onUnlockNurtureSkillEarly?: (heroId: string, skillId: string) => { ok: boolean; message: string };
  onToggleTrainingSkill?: (heroId: string, skillId: string) => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onOpenSkillGacha?: () => void;
  onOpenSkillCodex?: () => void;
  onOpenTreasureShop?: () => void;
  onOpenTrainingGround?: () => void;
  onJumpToMasterSkill?: () => void;
}

export const SkillsTabPanel: React.FC<SkillsTabPanelProps> = React.memo(
  ({
    hero,
    heroSkillIds,
    tacticalSkillIds,
    allItemSkillEntries,
    allItemSkillIds,
    assignedRegimentName,
    regimentSkillIds,
    gold,
    stones,
    nurtureFeedback,
    onSetNurtureFeedback,
    onOpenSkillModal,
    onToggleSkill,
    onToggleNurtureSkill,
    onUnlockNurtureSkillEarly,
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

    const nurtureList = HERO_NURTURE_SKILL_SETS[hero.id] ?? [];
    const unlockedNurtureIds = hero.unlockedNurtureSkillIds ?? [];
    const equippedNurtureIds = hero.equippedNurtureSkillIds ?? [];
    const learnedTrainingIds = hero.learnedTrainingSkillIds ?? [];
    const equippedTrainingIds = hero.equippedTrainingSkillIds ?? [];

    // Group active equipped skills into 3 visual acquisition slots matching IMG_8788:
    // 일반 스킬 (learned tactical), 고급 스킬 (nurture), 희귀 스킬 (training/signature high tier)
    const normalSlotSkillId = hero.equippedSkillIds[0];
    const advancedSlotSkillId = equippedNurtureIds[0];
    const rareSlotSkillId = equippedTrainingIds[0] ?? tpl.signatureSkillId;

    const renderSlotChip = (sid: string | undefined, tone: 'NORMAL' | 'ADV' | 'RARE') => {
      const sk = sid ? SKILLS[sid] : undefined;
      const borderBg =
        tone === 'RARE'
          ? 'border-[#967332] bg-[#3B2E17] text-[#F5D689]'
          : tone === 'ADV'
          ? 'border-[#734F99] bg-[#2D1F3E] text-[#E6CEFF]'
          : 'border-[#336B7E] bg-[#163442] text-[#B9EAFF]';

      if (!sk) {
        return (
          <button
            type="button"
            onClick={() => onOpenSkillGacha?.()}
            className={`h-8 min-w-[76px] px-2.5 rounded-sm border flex items-center justify-center ${borderBg} hover:brightness-115 cursor-pointer`}
            title="스킬 뽑기·습득"
          >
            <Plus className="w-4 h-4" />
          </button>
        );
      }
      return (
        <button
          type="button"
          onClick={() => onOpenSkillModal(sk.id)}
          className={`h-8 min-w-[76px] px-2.5 rounded-sm border font-extrabold text-xs ${borderBg} hover:brightness-115 cursor-pointer whitespace-nowrap`}
        >
          {sk.name}
        </button>
      );
    };

    const renderChestButton = (tone: 'NORMAL' | 'ADV' | 'RARE') => {
      const clsStyle =
        tone === 'RARE'
          ? 'border-[#967332] bg-[#3B2E17] text-[#F5D689]'
          : tone === 'ADV'
          ? 'border-[#734F99] bg-[#2D1F3E] text-[#E6CEFF]'
          : 'border-[#336B7E] bg-[#163442] text-[#B9EAFF]';
      return (
        <button
          type="button"
          onClick={() => (tone === 'RARE' ? onOpenTrainingGround?.() : onOpenSkillGacha?.())}
          className={`h-8 min-w-[68px] px-2.5 rounded-sm border flex items-center justify-center gap-1 text-[11px] font-bold ${clsStyle} hover:brightness-115 cursor-pointer`}
          title={tone === 'RARE' ? '연무장 비전 스킬 습득' : '스킬 룰렛/도감'}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>도감</span>
        </button>
      );
    };

    return (
      <div data-testid="hero-skill-tab" className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Top Header: [스킬] ... [↻ 초기화] (Matches IMG_8788) */}
        <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-[#5C4532]/85">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="px-4 py-1 rounded-sm text-xs font-extrabold border border-[#E6BE68] bg-gradient-to-b from-[#96733A] via-[#7A5B2A] to-[#573E1A] text-[#FFF4DA]"
            >
              스킬
            </button>
          </div>

          <button
            type="button"
            disabled={hero.equippedSkillIds.length === 0}
            onClick={() => {
              for (const sid of [...hero.equippedSkillIds]) {
                onToggleSkill(hero.id, sid);
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#685037] bg-[#271D15] hover:bg-[#37291E] disabled:opacity-45 text-[11px] font-bold text-[#DFCCA9] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>초기화</span>
          </button>
        </div>

        {/* Main Scroll Area */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pt-2.5 pr-1 space-y-3">
          {/* 1. 현재 스킬 (Matches IMG_8788) */}
          <section className="space-y-1.5">
            <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431]">
              <span className="text-xs font-extrabold text-[#E8CF9C]">현재 스킬</span>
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

          {/* 2. 스킬 습득 (일반 스킬 / 고급 스킬 / 희귀 스킬 rows matching IMG_8788) */}
          <section className="space-y-2">
            <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431]">
              <span className="text-xs font-extrabold text-[#E8CF9C]">스킬 습득</span>
            </div>
            <div className="space-y-2.5 px-2">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#BFE9FF]">일반 스킬</div>
                <div className="flex items-center gap-2">
                  {renderSlotChip(normalSlotSkillId, 'NORMAL')}
                  {renderChestButton('NORMAL')}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#DEBFFF]">고급 스킬</div>
                <div className="flex items-center gap-2">
                  {renderSlotChip(advancedSlotSkillId, 'ADV')}
                  {renderChestButton('ADV')}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#F5D689]">희귀 스킬</div>
                <div className="flex items-center gap-2">
                  {renderSlotChip(rareSlotSkillId, 'RARE')}
                  {renderChestButton('RARE')}
                </div>
              </div>
            </div>
          </section>

          {/* Detailed 4-Source Skill Editors (Preserved & Styled Cohesively) */}
          {/* Source 1: 영웅 육성 스킬 */}
          <div data-testid="hero-nurture-skills-section" className="rounded border border-[#4CA97E]/65 bg-[#121D17] p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#9CF0C4] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#5ED098]" />
                <span>① 영웅 육성 스킬 · {tpl.name} 전용 ({equippedNurtureIds.length}/{MAX_NURTURE_SKILLS})</span>
              </div>
              <span className="text-[10.5px] font-mono-num font-bold px-2 py-0.5 rounded bg-[#0D1511] border border-[#2F6349] text-[#7CE4AF]">
                개방 {unlockedNurtureIds.length}/{nurtureList.length}
              </span>
            </div>

            {nurtureFeedback && (
              <div className="px-2.5 py-1.5 rounded bg-[#182B21] border border-[#5ED098]/70 text-[11px] font-semibold text-[#DDFEEE] flex items-center justify-between gap-2">
                <span>{nurtureFeedback}</span>
                <button
                  type="button"
                  onClick={() => onSetNurtureFeedback(null)}
                  className="text-[#9CF0C4] hover:text-white cursor-pointer"
                >
                  닫기
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
              {nurtureList.map((sk, idx) => {
                const unlocked = unlockedNurtureIds.includes(sk.id);
                const equipped = equippedNurtureIds.includes(sk.id);
                const req = getNurtureSkillUnlockRequirement(idx);
                const lv = hero.skillLevels[sk.id] ?? 1;
                const grade = getSkillGrade(lv);
                const promoCost = unlocked ? getSkillPromoteCost(lv, sk) : null;
                const canPromo = promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
                const canEarlyUnlock = !unlocked && Boolean(onUnlockNurtureSkillEarly) && gold >= req.earlyGoldCost;
                const unlockLabel =
                  req.promotionTier <= 0
                    ? '초기 개방'
                    : `${getPromotionLabel(req.promotionTier as HeroPromotionTier)} 또는 Lv.${req.level}`;

                return (
                  <div
                    key={sk.id}
                    data-testid={`nurture-skill-${sk.id}`}
                    className={`p-2 rounded border flex flex-col justify-between gap-1.5 ${
                      !unlocked
                        ? 'bg-[#101412] border-[#2C3A33] opacity-90'
                        : equipped
                        ? 'bg-[#172820] border-[#5ED098]/85'
                        : 'bg-[#131C18] border-[#334B3E]'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => onOpenSkillModal(sk.id)}
                          className="font-bold text-[#EBFFF4] hover:text-[#9CF0C4] truncate text-left cursor-pointer"
                        >
                          {idx + 1}. {getSkillDisplayName(sk, lv)}
                        </button>
                        {unlocked ? (
                          <span className="font-mono-num text-[10.5px] font-bold" style={{ color: getSkillGradeColor(grade) }}>
                            {getSkillGradeBadgeLabel(lv)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-[#C8B297]">
                            <Lock className="w-2.5 h-2.5" />
                            {unlockLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] text-[#B8D0C3] line-clamp-2">{sk.description}</p>
                    </div>
                    <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#26382F]">
                      {unlocked ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onToggleNurtureSkill?.(hero.id, sk.id)}
                            className={`px-2 py-0.5 rounded text-[10.5px] font-bold cursor-pointer ${
                              equipped
                                ? 'bg-[#2E7D46] hover:bg-[#C93B3B] text-white'
                                : 'bg-[#5ED098] hover:brightness-110 text-[#0D1E15]'
                            }`}
                          >
                            {equipped ? '장착 중 (해제)' : '장착'}
                          </button>
                          {promoCost ? (
                            <button
                              type="button"
                              disabled={!canPromo}
                              onClick={() => onUpgradeSkill(hero.id, sk.id)}
                              className="px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap bg-[#243D30] border border-[#5ED098]/70 text-[#DDFEEE] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                            >
                              {getSkillGradeBadgeLabel(lv + 1)} 승급 ({promoCost.gold}은)
                            </button>
                          ) : (
                            <span className="text-[10px] font-bold text-[#F5D689]">전설 Lv.5</span>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={!canEarlyUnlock}
                          onClick={() => {
                            if (!onUnlockNurtureSkillEarly) return;
                            onSetNurtureFeedback(onUnlockNurtureSkillEarly(hero.id, sk.id).message);
                          }}
                          className="w-full inline-flex items-center justify-center gap-1 px-2 py-1 rounded text-[10.5px] font-bold bg-[#294A39] border border-[#5ED098]/80 text-[#E7FFF2] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Unlock className="w-3 h-3" />
                          은화 조기 개방 ({req.earlyGoldCost}은)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Source 2: 보물 장착 스킬 */}
          <div data-testid="hero-item-skills-section" className="rounded border border-[#C6933E]/65 bg-[#1D160F] p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[#E5B85C]" />
                <span>② 보물 장착 스킬 ({allItemSkillEntries.length}개 활성)</span>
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

          {/* Source 3: 룰렛 전술 스킬 */}
          <div className="rounded border border-[#6E5333] bg-[#1A130E] p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#F5D689]">
                ③ 룰렛 전술 스킬 ({hero.equippedSkillIds.length}/{MAX_EQUIPPED_SKILLS}슬롯)
              </div>
              <div className="flex items-center gap-1.5">
                {onOpenSkillGacha && (
                  <button
                    type="button"
                    onClick={onOpenSkillGacha}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] text-[10.5px] font-bold cursor-pointer"
                  >
                    <Dices className="w-3 h-3" />
                    <span>랜덤 룰렛</span>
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
                const isSig = sid === tpl.signatureSkillId;
                const isMasterSk = masterEligible && sid === masterMeta.id;
                const isRegSk = regimentSkillIds.includes(sid);
                const lv = isMasterSk ? 5 : hero.skillLevels[sid] ?? 1;
                const levelMode = getSkillLevelSystem(sk);
                const hasLvSys = hasSkillLevelSystem(sk);
                const equipped = isSig || isMasterSk || isRegSk || hero.equippedSkillIds.includes(sid);
                const compatible = sk.learnableFamilies === 'ALL' || sk.learnableFamilies.includes(cls.family);
                const promoCost = !isMasterSk && !isRegSk ? getSkillPromoteCost(lv, sk) : null;
                const canPromo = promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;

                return (
                  <div
                    key={sid}
                    className={`p-2 rounded border flex flex-col justify-between gap-1 ${
                      equipped ? 'bg-[#281E15] border-[#D4A853]/85' : 'bg-[#19120D] border-[#443326]'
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
                        {getSkillLevelBadgeText(sk, lv, {
                          gongsunSkillLv: masterEligible ? gongsunSkillLv : undefined,
                        }) ?? sk.gradeLabel ?? '고정'}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-[#C5B6A2] line-clamp-2">{sk.description}</p>
                    <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#3B2C20]">
                      {isSig || isMasterSk || isRegSk ? (
                        <span className="text-[10px] font-bold text-[#E5BC66]">
                          {isMasterSk
                            ? '명장 전용'
                            : isRegSk
                            ? `${assignedRegimentName ?? '병종'} 습득`
                            : '고유 상시'}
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
                          {levelMode === 'STAGE' ? '연마' : '승급'} ({promoCost.gold}은)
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
                <span>④ 연무장 비전 스킬 ({equippedTrainingIds.length}/{MAX_TRAINING_SKILLS})</span>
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
      </div>
    );
  }
);
