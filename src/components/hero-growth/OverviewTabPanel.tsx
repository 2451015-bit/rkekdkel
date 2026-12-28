import React from 'react';
import {
  Flame,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Swords,
  Wand2,
} from 'lucide-react';
import {
  CITADEL_SPECIAL_FORMATIONS,
  ELEMENT_INFO,
  FORMATIONS,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  SKILLS,
  TRAITS,
  getMasterBaseTrait,
  getMasterSkillLevelDef,
  getMasterSkillMeta,
  isMasterEligibleHero,
} from '../../data/gameData';
import {
  FORMATION_GRID_LABEL,
  FORMATION_GRID_ORDER,
  getCommanderStrengthSummary,
  getHeroMasterCategory,
} from '../../data/heroGrowthData';
import { useDetailInspect } from '../../context/DetailInspectContext';
import {
  CommandSealState,
  CoreStats,
  DerivedStats,
  FormationDoctrineProgress,
  FormationGradeTier,
  FormationId,
  HeroConstellationPath,
  HeroInstance,
  HeroPromotionTier,
  StrategicFlagState,
} from '../../types/game';
import {
  CONSTELLATION_PATH_DEFS,
  BREAKTHROUGH_STAT_CAP_MAX,
  MAX_CONSTELLATION_RANK,
  MAX_ELEMENT_LEVEL,
  canHeroBreakthroughStat,
  computeCoreStatThresholdBonuses,
  getConstellationUpgradeCost,
  getElementMasteryBonusPct,
  getElementTrainCost,
  getFormationGradeDef,
  getFormationRowBonus,
  getGongsunMasterSkillLevel,
  getHeroAttributeCaps,
  getHeroConstellationBonuses,
  getNextPromotionCost,
  getPromotionLabel,
} from '../../utils/combatMath';
import {
  evaluateHeroTranscendentEligibility,
  getTranscendentAwakeningBonuses,
  getTranscendentTierLabel,
} from '../../utils/debuffSuppressionAffixes';
import { getHeroDomesticStats, getHeroLoyalty } from '../../systems/rpg/heroGrowthSystem';
import { HERO_JOB_DEFS, normalizeHeroDomesticProfile } from '../../systems/rpg/heroJobSystem';
import { PromotionTierBadge } from '../PromotionTierBadge';

const TIER_COLORS: Record<HeroPromotionTier, string> = {
  0: '#B8AFA0',
  1: '#63B3ED',
  2: '#B589F2',
  3: '#E2B75B',
  4: '#F5B041',
  5: '#22D3EE',
  6: '#F472B6',
};

interface OverviewTabPanelProps {
  hero: HeroInstance;
  roster: Record<string, HeroInstance>;
  subTab: 'BASIC' | 'DETAIL' | 'TRAIT';
  onChangeSubTab: (t: 'BASIC' | 'DETAIL' | 'TRAIT') => void;
  core: CoreStats;
  derived: DerivedStats;
  heroRow?: 'FRONT' | 'BACK';
  rivalSynergy: {
    coreBonus: number;
    atkPct: number;
    magPct: number;
    critBonus: number;
  };
  heroSkillIds: string[];
  heroFormId: FormationId;
  unlockedFormations: FormationId[];
  formationLevels: Record<FormationId, number>;
  formationGrades: Partial<Record<FormationId, FormationGradeTier>>;
  formationDoctrineStates?: Partial<Record<FormationId, FormationDoctrineProgress>>;
  gold: number;
  stones: number;
  promotionSeals: number;
  mats: number;
  justPromoted: boolean;
  compact: boolean;
  onPromoteHero: (useSeals: boolean) => void;
  onTrainElement: () => void;
  onAwakenTrait: (traitId: string) => void;
  onChangeHeroFormation: (fId: FormationId) => void;
  onOpenSkillModal: (skillId: string) => void;
  onOpenFormationTab: () => void;
  onOpenSquadModal: () => void;
  onOpenRadarModal: () => void;
  onChangeConstellationPath?: (
    heroId: string,
    path: HeroConstellationPath
  ) => { ok: boolean; message: string };
  onUpgradeConstellation?: (heroId: string) => { ok: boolean; message: string };
  constellationFeedback: string | null;
  onSetConstellationFeedback: (msg: string | null) => void;
  onResetOverview?: () => void;
  strategicFlags?: Record<string, StrategicFlagState>;
  commandSeals?: Record<string, CommandSealState>;
  highestDifficultyCleared?: number;
  clearedDifficulties?: number[];
  highestTowerFloor?: number;
  strategyTechLevels?: Record<string, number>;
  onTranscendAwakenHero?: (heroId: string) => { ok: boolean; message: string };
}

export const OverviewTabPanel: React.FC<OverviewTabPanelProps> = React.memo(
  ({
    hero,
    roster,
    subTab,
    onChangeSubTab,
    core,
    derived,
    heroRow = 'FRONT',
    rivalSynergy,
    heroSkillIds,
    heroFormId,
    unlockedFormations,
    formationLevels,
    formationGrades,
    formationDoctrineStates,
    gold,
    stones,
    promotionSeals,
    mats,
    justPromoted,
    compact,
    onPromoteHero,
    onTrainElement,
    onAwakenTrait,
    onChangeHeroFormation,
    onOpenSkillModal,
    onOpenFormationTab,
    onOpenSquadModal,
    onOpenRadarModal,
    onChangeConstellationPath,
    onUpgradeConstellation,
    constellationFeedback,
    onSetConstellationFeedback,
    onResetOverview,
    strategicFlags,
    commandSeals,
    highestDifficultyCleared = 1,
    clearedDifficulties = [],
    highestTowerFloor = 0,
    strategyTechLevels = {},
    onTranscendAwakenHero,
  }) => {
    const [transcendFeedback, setTranscendFeedback] = React.useState<{ text: string; ok: boolean } | null>(null);
    const { inspectHero, inspectGeneric } = useDetailInspect();
    const tpl = HERO_TEMPLATES[hero.id];
    const promoTier: HeroPromotionTier = hero.promotionTier ?? 0;
    const elem = ELEMENT_INFO[tpl.element] ?? ELEMENT_INFO.FIRE;
    const elemLv = hero.elementLevel ?? 1;
    const elemBonusPct = getElementMasteryBonusPct(elemLv);
    const elemCost = getElementTrainCost(elemLv);

    const nextPromoCost = getNextPromotionCost(promoTier, tpl.baseGrade);
    const canPromoteMat =
      nextPromoCost !== null && mats >= nextPromoCost.materialCost && gold >= nextPromoCost.goldCost;
    const canPromoteSeal =
      nextPromoCost !== null && promotionSeals >= nextPromoCost.sealCost && gold >= nextPromoCost.goldCost;

    const masterCat = getHeroMasterCategory(hero.id);
    const masterEligible = masterCat === 'SKILL_AND_RANK';
    const masterMeta = getMasterSkillMeta(hero.id);
    const masterBaseTrait = getMasterBaseTrait(hero.id);
    const gongsunSkillLv = masterEligible ? getGongsunMasterSkillLevel(hero) : 1;
    const gongsunSkillDef = masterEligible ? getMasterSkillLevelDef(hero.id, gongsunSkillLv) : null;

    const cmdStrength = getCommanderStrengthSummary(
      hero,
      formationDoctrineStates,
      formationLevels,
      heroFormId
    );

    const constellationPath: HeroConstellationPath = hero.constellation?.path ?? 'POJUN';
    const constellationRank = hero.constellation?.rank ?? 0;
    const constellationBonuses = getHeroConstellationBonuses(hero);
    const constellationCost =
      constellationRank < MAX_CONSTELLATION_RANK
        ? getConstellationUpgradeCost(constellationRank + 1)
        : null;

    const primaryRivalMeta = HERO_PRIMARY_RIVAL[hero.id];
    const primaryRivalTpl = primaryRivalMeta ? HERO_TEMPLATES[primaryRivalMeta.rivalId] : undefined;

    const domesticStats = getHeroDomesticStats(hero);
    const loyalty = getHeroLoyalty(hero);
    const domesticProfile = normalizeHeroDomesticProfile(hero.domesticProfile);
    const activeJobDef = domesticProfile.jobId ? HERO_JOB_DEFS[domesticProfile.jobId] : null;
    const transcendEval = evaluateHeroTranscendentEligibility({
      hero,
      highestDifficultyCleared,
      clearedDifficulties,
      highestTowerFloor,
      strategicFlags,
      commandSeals,
      strategyTechLevels,
    });
    const currentTransTier = hero.transcendentAwakening?.tier ?? 0;
    const currentTransBonuses = getTranscendentAwakeningBonuses(hero.transcendentAwakening);

    const statCaps = getHeroAttributeCaps(hero.id, hero.troopClass, promoTier, hero.statBreakthroughBonus);
    const isStatMaxed = (val: number, cap = 98) => val >= cap;
    const renderCapBadge = (key: keyof CoreStats) => {
      const cap = statCaps[key];
      const canBreak = canHeroBreakthroughStat(hero.id, key);
      return (
        <span
          className={`px-1 py-[1px] rounded-xs border text-[9px] font-bold leading-none shrink-0 ${
            canBreak
              ? 'border-[#D4A853]/80 bg-[#322410] text-[#F7DC8C]'
              : 'border-[#544434] bg-[#221A14] text-[#B5A082]'
          }`}
          title={
            canBreak
              ? `천명 돌파단으로 120 이상 돌파 가능 (최대 ${BREAKTHROUGH_STAT_CAP_MAX})`
              : `현재 등급 성장 상한 ${cap}`
          }
        >
          /{cap}{canBreak ? '★' : ''}
        </span>
      );
    };
    const coreThresh = computeCoreStatThresholdBonuses(core);

    return (
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Top Sub-Tab Header: [기본] [상세정보] [특성] ... [전투 레이더] [초기화] */}
        <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-[#5C4532]/85">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'BASIC', label: '기본' },
                { id: 'DETAIL', label: '상세정보' },
                { id: 'TRAIT', label: '특성' },
              ] as const
            ).map((t) => {
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`overview-subtab-${t.id.toLowerCase()}`}
                  onClick={() => onChangeSubTab(t.id)}
                  className={`px-3.5 py-1 rounded-sm text-xs font-extrabold whitespace-nowrap cursor-pointer transition-all border ${
                    active
                      ? 'border-[#E6BE68] bg-gradient-to-b from-[#96733A] via-[#7A5B2A] to-[#573E1A] text-[#FFF4DA] shadow-[inset_0_1px_0_rgba(255,244,200,0.3)]'
                      : 'border-[#5B4533] bg-[#2D2118] text-[#CAB79B] hover:text-[#FFF0CF] hover:border-[#8D6F47]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenRadarModal}
              className="px-2.5 py-1 rounded-sm border border-[#6E5333] bg-[#231912] hover:border-[#D4A853] text-[11px] font-bold text-[#E9D4AA] cursor-pointer whitespace-nowrap"
            >
              전투 레이더
            </button>
            {onResetOverview && (
              <button
                type="button"
                onClick={onResetOverview}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#685037] bg-[#271D15] hover:bg-[#37291E] text-[11px] font-bold text-[#DFCCA9] cursor-pointer whitespace-nowrap"
                title="선택 진형 기본값으로 되돌리기"
              >
                <RotateCcw className="w-3 h-3" />
                <span>초기화</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-Tab 1: 기본 (속성 + 스킬 + 진형 + 등급승급) */}
        {subTab === 'BASIC' && (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pt-2.5 pr-1 space-y-3">
            {/* Section 1: 속성 (3x2 grid matching IMG_8782) */}
            <section className="space-y-2">
              <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#E8CF9C]">속성</span>
                <span className="text-[10.5px] font-mono-num text-[#B5A082]">
                  {getPromotionLabel(promoTier)} · 전투력 지수 {(core.ldr + core.str + core.int + core.agi).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-x-3 gap-y-2 px-2 py-0.5 text-xs @sm:text-[13px]">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#C8B8A2] font-semibold shrink-0">통솔</span>
                  <span className="font-mono-num font-extrabold text-[#5BE07A]">{core.ldr}</span>
                  {renderCapBadge('ldr')}
                  {isStatMaxed(core.ldr, statCaps.ldr) && (
                    <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                      만
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[#C8B8A2] font-semibold shrink-0">무력</span>
                  <span className="font-mono-num font-extrabold text-[#5BE07A]">{core.str}</span>
                  {renderCapBadge('str')}
                  {isStatMaxed(core.str, statCaps.str) && (
                    <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                      만
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[#C8B8A2] font-semibold shrink-0">지력</span>
                  <span className="font-mono-num font-extrabold text-[#5BE07A]">{core.int}</span>
                  {renderCapBadge('int')}
                  {isStatMaxed(core.int, statCaps.int) && (
                    <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                      만
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[#C8B8A2] font-semibold shrink-0">정치</span>
                  <span className="font-mono-num font-extrabold text-[#5BE07A]">{domesticStats.pol}</span>
                  {isStatMaxed(domesticStats.pol, 98) && (
                    <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                      만
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[#C8B8A2] font-semibold shrink-0">매력</span>
                  <span className="font-mono-num font-extrabold text-[#5BE07A]">{domesticStats.chr}</span>
                  {isStatMaxed(domesticStats.chr, 98) && (
                    <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                      만
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[#C8B8A2] font-semibold shrink-0">민첩·충성</span>
                  <span className="font-mono-num font-extrabold text-[#5BE07A]">
                    {core.agi} / {loyalty}
                  </span>
                  {renderCapBadge('agi')}
                </div>
              </div>
              <div className="px-2 space-y-1 text-[10px] text-[#B5A082]">
                <div>
                  ★ 표기 핵심 능력은 전용 돌파 아이템(천명 돌파단)으로 최종 상한(최대 {BREAKTHROUGH_STAT_CAP_MAX})까지 확장 가능합니다.
                </div>
                {coreThresh.totalSteps > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#F5D689]">
                    <span className="px-1.5 py-[1px] rounded border border-[#D4A853]/60 bg-[#2E2212] font-bold">
                      70+ 5단위 보너스 ({coreThresh.totalSteps}단계)
                    </span>
                    {coreThresh.atkPct > 0 && <span>공+{coreThresh.atkPct}%·관통+{coreThresh.defPiercePct}%</span>}
                    {coreThresh.magPct > 0 && <span>지+{coreThresh.magPct}%·SP+{coreThresh.spBonus}</span>}
                    {coreThresh.defPct > 0 && <span>방/체+{coreThresh.defPct}%·감소+{coreThresh.dmgReductionPct}%</span>}
                    {coreThresh.critRate > 0 && (
                      <span>
                        치명/회피+{coreThresh.critRate}%{coreThresh.spdBonus > 0 ? `·속+${coreThresh.spdBonus}` : ''}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Section 2: 스킬 (compact crimson/gold badge chips matching IMG_8782) */}
            <section className="space-y-1.5">
              <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#E8CF9C]">스킬</span>
                <span className="text-[10.5px] font-mono-num text-[#B5A082]">
                  활성 {heroSkillIds.length}종
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 px-1">
                {heroSkillIds.map((sid) => {
                  const sk = SKILLS[sid];
                  if (!sk) return null;
                  const isMasterSk = masterEligible && sid === masterMeta.id;
                  const lv = hero.skillLevels[sid] ?? 1;
                  const isRareGold = isMasterSk || lv >= 4 || sk.isPassive;
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => onOpenSkillModal(sid)}
                      className={`px-2.5 py-1 rounded-sm border text-[11px] font-extrabold tracking-wide cursor-pointer transition-transform hover:brightness-115 shadow-sm ${
                        isRareGold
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

            {/* Section 3: 진형 (6x2 Compact Grid matching IMG_8782) */}
            <section className="space-y-1.5">
              <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#E8CF9C]">진형</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onOpenFormationTab}
                    className="px-2 py-0.5 rounded-sm border border-[#7E613B] bg-[#2D2117] hover:bg-[#3E2E20] text-[10.5px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                  >
                    진형 설정
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSquadModal}
                    className="px-2 py-0.5 rounded-sm border border-[#7E613B] bg-[#2D2117] hover:bg-[#3E2E20] text-[10.5px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                  >
                    출정 배치
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 @sm:grid-cols-6 gap-1.5 px-1">
                {FORMATION_GRID_ORDER.filter(
                  (fid) => !CITADEL_SPECIAL_FORMATIONS.includes(fid) || unlockedFormations.includes(fid)
                ).map((fid) => {
                  const f = FORMATIONS[fid];
                  const meta = FORMATION_GRID_LABEL[fid];
                  const isUnlocked = fid === 'PURSUIT' || unlockedFormations.includes(fid);
                  const isActive = heroFormId === fid;
                  const fLv = formationLevels[fid] ?? 1;
                  const gradeTier = formationGrades[fid] ?? 'JIN';
                  const gradeDef = getFormationGradeDef(fLv);

                  return (
                    <button
                      key={fid}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => onChangeHeroFormation(fid)}
                      title={`${f.name} (${gradeDef.grade}·${gradeTier === 'GEUK' ? '극' : '진'})`}
                      className={`px-1.5 py-1.5 rounded-sm border flex items-center justify-center gap-1 text-[11px] font-bold whitespace-nowrap transition-all ${
                        isActive
                          ? 'bg-gradient-to-b from-[#697B23] to-[#4A5815] border-[#C9E35E] text-[#FFF7D1] shadow-[0_0_8px_rgba(180,215,65,0.35)] cursor-pointer'
                          : isUnlocked
                          ? 'bg-gradient-to-b from-[#1778B8] to-[#0E4F7D] border-[#5BB8F5] text-white hover:brightness-110 cursor-pointer'
                          : 'bg-gradient-to-b from-[#233240] to-[#17212A] border-[#384B5E] text-[#7E94A8] opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-[10px] opacity-95">{meta.glyph}</span>
                      <span>{meta.short}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Section 4: 등급 승급 (D → S/EX) */}
            <section className="space-y-1.5 pt-1">
              <PromotionTierBadge
                tier={promoTier}
                variant="ladder"
                justPromoted={justPromoted}
                canPromote={canPromoteMat || canPromoteSeal}
                allowExTier={tpl.baseGrade === 'EX' || tpl.baseGrade === 'UR'}
                allowUrTier={tpl.baseGrade === 'UR'}
                compact={compact}
              />

              <div className="px-2.5 py-1.5 rounded border border-[#4B392A] bg-[#1C140F] flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="text-[#C8B18B] font-semibold">승급 재화</span>
                  <span className="text-[#E6CE9E] font-mono-num">
                    조각 <strong className="text-[#F5D689]">{mats}</strong> · 인장{' '}
                    <strong className="text-[#65D16E]">{promotionSeals}</strong>
                  </span>
                </div>
                {nextPromoCost ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="promote-material-btn"
                      disabled={!canPromoteMat}
                      onClick={() => onPromoteHero(false)}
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
                      onClick={() => onPromoteHero(true)}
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
                  <span className="font-bold" style={{ color: TIER_COLORS[promoTier] }}>
                    {getPromotionLabel(promoTier)} 최고 등급 달성
                  </span>
                )}
              </div>
            </section>
          </div>
        )}

        {/* Sub-Tab 2: 상세정보 (모든 전투/숨김 능력치 종합 뷰) */}
        {subTab === 'DETAIL' && (() => {
          const activeFormDef = FORMATIONS[heroFormId];
          const formLv = formationLevels[heroFormId] ?? 1;
          const formGrade = formationGrades[heroFormId] ?? 'JIN';
          const activeRowBonus = getFormationRowBonus(heroFormId, heroRow, formLv, formGrade);
          const statCards = [
            { label: '최대 병력 (HP)', value: derived.maxHp.toLocaleString(), color: '#65D16E' },
            { label: '최대 기력 (SP)', value: `${derived.maxSp}`, color: '#7DD3FC' },
            { label: '물리 공격력', value: derived.atk.toLocaleString(), color: '#F5B041' },
            { label: '책략 공격력', value: derived.mag.toLocaleString(), color: '#C084FC' },
            { label: '물리 방어력', value: derived.def.toLocaleString(), color: '#93C5FD' },
            { label: '책략 방어력 (마방)', value: `${derived.magDef ?? 0}`, color: '#D8B4FE' },
            { label: '행동 속도 (SPD)', value: `${derived.spd}`, color: '#FDE047' },
            { label: '이동력 / 사거리', value: `${derived.moveRange}칸 / ${derived.attackRange}칸`, color: '#E2E8F0' },
          ];
          const hiddenCombatCards = [
            {
              label: '치명타 확률 (원시/상한)',
              value: `${derived.critRate}%`,
              sub: `원시 ${derived.rawCritRate}% · 상한 ${derived.critCap}%`,
              color: '#F5C469',
            },
            {
              label: '치명타 피해 배율',
              value: `${derived.critDmgPct ?? 155}%`,
              sub: derived.critRuleName,
              color: '#FB923C',
            },
            {
              label: '회피율',
              value: `${derived.evadeRate}%`,
              sub: '적 공격·평사 회피',
              color: '#7DD3FC',
            },
            {
              label: '피해 리덕션 (감쇄)',
              value: `${derived.dmgReductionPct ?? 0}%`,
              sub: '받는 피해 비율 감소',
              color: '#5ED098',
            },
            {
              label: '방어 관통률',
              value: `${derived.defPiercePct ?? 0}%`,
              sub: '적 방어력 무시 비율',
              color: '#F87171',
            },
            {
              label: '반격 피해 보정',
              value: `+${derived.counterDmgPct ?? 0}%`,
              sub: '피격 반격 위력 증폭',
              color: '#FBBF24',
            },
            {
              label: '상태이상 적중 보정',
              value: `+${derived.stunAccuracyPct ?? 0}%`,
              sub: '혼란·기절·화상·패주 명중',
              color: '#34D399',
            },
            {
              label: '상태이상 저항 보정',
              value: `${derived.stunResistPct ?? 0}%`,
              sub: '제어·디버프 내성',
              color: '#60A5FA',
            },
            {
              label: '명장 부상병 환원',
              value: `+${derived.masterEmblemWoundedReturnPct ?? 0}%`,
              sub: '교전 후 병력 환원 보정',
              color: '#F472B6',
            },
            {
              label: '오행 속성 숙련',
              value: `${elem.name}(${elem.hanja}) +${elemBonusPct}%`,
              sub: `Lv.${elemLv}/${MAX_ELEMENT_LEVEL} · 공/책/방 증폭`,
              color: elem.color,
            },
          ];

          return (
            <div data-testid="hero-detail-stats-panel" className="flex-1 min-h-0 overflow-y-auto overscroll-contain pt-2.5 pr-1 space-y-3">
              <section className="space-y-1.5">
                <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#E8CF9C]">전투 기본 능력치</span>
                  <span className="text-[10.5px] font-mono-num text-[#B5A082]">
                    {tpl.name} · {heroRow === 'FRONT' ? '전열 배치' : '후열 배치'}
                  </span>
                </div>
                <div className="grid grid-cols-2 @sm:grid-cols-4 gap-1.5 px-1">
                  {statCards.map((c) => (
                    <div key={c.label} className="p-2 rounded border border-[#493726] bg-[#18110C] flex flex-col gap-0.5">
                      <span className="text-[10px] text-[#B8A68E]">{c.label}</span>
                      <strong className="font-mono-num text-sm font-extrabold" style={{ color: c.color }}>
                        {c.value}
                      </strong>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-1.5">
                <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#E8CF9C]">특수·숨김 전투 능력치</span>
                  <span className="text-[10.5px] text-[#9CF2C1]">장비·진법·병영·특성·펫 합산</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 px-1">
                  {hiddenCombatCards.map((c) => (
                    <div key={c.label} className="px-2.5 py-2 rounded border border-[#4B392A] bg-[#1B130D] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#EFE0C5] truncate">{c.label}</div>
                        <div className="text-[9.5px] text-[#9E8B74] truncate">{c.sub}</div>
                      </div>
                      <strong className="font-mono-num text-xs font-black shrink-0" style={{ color: c.color }}>
                        {c.value}
                      </strong>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-1.5">
                <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431] flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#E8CF9C]">
                    적용 진형 ({activeFormDef.name} Lv.{formLv} · {formGrade === 'GEUK' ? '극' : '진'})
                  </span>
                  <span className="text-[10.5px] font-bold text-[#F5D689]">
                    현재 {heroRow === 'FRONT' ? '전열' : '후열'} 보너스 활성
                  </span>
                </div>
                <div className="mx-1 p-2.5 rounded border border-[#5B4431] bg-[#19120C] space-y-1 text-[11px]">
                  <div className={heroRow === 'FRONT' ? 'text-[#75D488] font-bold' : 'text-[#9E8B74]'}>
                    {heroRow === 'FRONT' ? '▶ ' : ''}{activeFormDef.frontBonusLabel}
                  </div>
                  <div className={heroRow === 'BACK' ? 'text-[#7CC4FA] font-bold' : 'text-[#9E8B74]'}>
                    {heroRow === 'BACK' ? '▶ ' : ''}{activeFormDef.backBonusLabel}
                  </div>
                  <div className="text-[10px] text-[#C8B294] pt-1 border-t border-[#38291C] font-mono-num">
                    실적용 배율: 공 ×{activeRowBonus.atkMult.toFixed(2)} · 책 ×{activeRowBonus.magMult.toFixed(2)} · 방 ×{activeRowBonus.defMult.toFixed(2)} · 스킬 ×{activeRowBonus.skillMult.toFixed(2)} · 기력 +{activeRowBonus.spPerTurn}/턴
                  </div>
                </div>
              </section>
            </div>
          );
        })()}

        {/* Sub-Tab 3: 특성 (군장 강도 + 명장 스킬 + 능력 + 오행/고유특징/성좌) matching IMG_8780 & IMG_8783 */}
        {subTab === 'TRAIT' && (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pt-2.5 pr-1 space-y-3">
            {/* Section 1: 군장 강도 */}
            <section className="space-y-1.5">
              <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431]">
                <span className="text-xs font-extrabold text-[#E8CF9C]">군장 강도</span>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 px-2.5 py-1 text-xs">
                <div className="flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5 text-[#C8B294]" />
                  <span className="text-[#C8B8A2]">공격 보너스:</span>
                  <strong className="font-mono-num text-[#FFF3D8]">{cmdStrength.atkBonus}</strong>
                </div>
                <div className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#C8B294]" />
                  <span className="text-[#C8B8A2]">방어 보너스:</span>
                  <strong className="font-mono-num text-[#FFF3D8]">{cmdStrength.defBonus}</strong>
                </div>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C8B294]" />
                  <span className="text-[#C8B8A2]">활 공격 보너스:</span>
                  <strong className="font-mono-num text-[#FFF3D8]">{cmdStrength.bowAtkBonus}</strong>
                </div>
                <div className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#9BB7CC]" />
                  <span className="text-[#C8B8A2]">활 방어 보너스:</span>
                  <strong className="font-mono-num text-[#FFF3D8]">{cmdStrength.bowDefBonus}</strong>
                </div>
              </div>
            </section>

            {/* Section 2: 명장 스킬 (ONLY for SKILL_AND_RANK matching IMG_8780 vs IMG_8783) */}
            {masterEligible && gongsunSkillDef && (
              <section className="space-y-1.5">
                <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431]">
                  <span className="text-xs font-extrabold text-[#E8CF9C]">명장 스킬</span>
                </div>
                <div className="px-2.5 text-xs leading-relaxed text-[#E3D6BE]">
                  <span className="font-extrabold text-[#F5D689]">{masterMeta.name} : </span>
                  <span>
                    {hero.id === 'zhangliang'
                      ? '3칸 내 타깃 주변 2칸 내 적군에게 태평 도술을 내려치고 아군에게 황건 부상병 환원을 발동합니다.'
                      : hero.id === 'guojia'
                      ? '전장 조건 충족 시 3칸 내 타깃 주변 2칸에 수계 피해를 입히고 방어 버프를 해제합니다.'
                      : hero.id === 'suyeonhwa'
                      ? '2칸 내 적진 반경 2칸을 화염 연화 창무로 휩쓸어 광역 물리 피해와 화상을 부여합니다.'
                      : hero.id === 'lyujun'
                      ? '2칸 사거리 내 적진 반경 2칸에 화극의 무위와 팔진의 불길을 몰아쳐 광역 물리 피해와 화상·사기 저하를 부여합니다.'
                      : '3칸 범위 내의 임의의 적군 1명을 선택해 타깃 및 타깃 주변 2칸 내의 모든 적에게 근접 공격을 발동합니다.'}{' '}
                    비적응 지형 피해율은{' '}
                    <span className="font-mono-num font-bold text-[#5BE07A]">
                      {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                    </span>
                    이고, 적응 지형 피해율은{' '}
                    <span className="font-mono-num font-bold text-[#5BE07A]">
                      {gongsunSkillDef.adaptivePct.toFixed(1)}%
                    </span>
                    입니다.
                  </span>
                </div>
              </section>
            )}

            {/* Section 3: 능력 (Unified Trait + Keyword + Crit + Master Trait list) */}
            <section className="space-y-1.5">
              <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431]">
                <span className="text-xs font-extrabold text-[#E8CF9C]">능력</span>
              </div>
              <div className="px-2.5 space-y-1.5 text-xs leading-relaxed text-[#E0D2BC]">
                {masterEligible && (
                  <div className="flex items-start gap-1.5">
                    <span className="text-[#B89D72] shrink-0">◇</span>
                    <div>
                      <span className="font-bold text-[#F5D689]">[명장 특성]</span>
                      <span>{masterBaseTrait.description}</span>
                    </div>
                  </div>
                )}

                {hero.activeTraits.map((tid) => {
                  const tr = TRAITS[tid];
                  if (!tr) return null;
                  return (
                    <div
                      key={tid}
                      onClick={() =>
                        inspectGeneric({
                          title: tr.name,
                          badge: '활성 고유 특징',
                          accentColor: '#F5D689',
                          summary: tr.description,
                          details: [`전투 효과: ${tr.combatEffectLabel}`, `보유 장수: ${tpl.name}`],
                        })
                      }
                      className="flex items-start gap-1.5 cursor-pointer hover:text-[#FFF5DC]"
                    >
                      <span className="text-[#B89D72] shrink-0">◇</span>
                      <div>
                        <span className="font-bold text-[#F5D689]">[{tr.name}]</span>{' '}
                        <span>{tr.description}</span>
                        <span className="ml-1.5 text-[10.5px] font-bold text-[#6ED484]">
                          ({tr.combatEffectLabel})
                        </span>
                      </div>
                    </div>
                  );
                })}

                {(hero.attrKeywords?.length ?? 0) > 0 && (
                  <div className="flex items-start gap-1.5">
                    <span className="text-[#5BE07A] shrink-0">◇</span>
                    <div>
                      <span className="font-bold text-[#7CE4AF]">[장재·속성]</span>{' '}
                      <span>
                        {hero.attrKeywords!.map((k) => `${k.label} +${k.bonus}`).join(' · ')}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 오행 속성 단련 */}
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
                  onClick={onTrainElement}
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

            {/* 추가 특징 각성 (미해금 시) */}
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
                          onClick={() => onAwakenTrait(tid)}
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

            {/* 장수 성좌 잠재 각성 */}
            <div
              data-testid="hero-constellation-panel"
              className="p-2.5 rounded border border-[#6E5333] bg-[#1A130D] space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#F5D689] flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-[#F3CA67]" />
                  <span>
                    성좌 잠재 각성 · {CONSTELLATION_PATH_DEFS[constellationPath].name} (
                    {constellationRank}/{MAX_CONSTELLATION_RANK}성)
                  </span>
                </span>
                <span className="font-mono-num text-[11px] text-[#7AE0AC] tabular-nums">
                  {constellationRank > 0
                    ? `주스탯 +${
                        constellationBonuses.coreStr +
                        constellationBonuses.coreInt +
                        constellationBonuses.coreLdr +
                        constellationBonuses.coreAgi
                      } · 공/책 +${Math.max(constellationBonuses.atkPct, constellationBonuses.magPct)}% · 치명 +${
                        constellationBonuses.critBonus
                      }%`
                    : '미각성 (성좌 선택 후 각성)'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(CONSTELLATION_PATH_DEFS) as HeroConstellationPath[]).map((pKey) => {
                  const pDef = CONSTELLATION_PATH_DEFS[pKey];
                  const isSelectedPath = constellationPath === pKey;
                  return (
                    <button
                      key={pKey}
                      type="button"
                      data-testid={`constellation-path-${pKey}`}
                      onClick={() => {
                        if (!onChangeConstellationPath) return;
                        const res = onChangeConstellationPath(hero.id, pKey);
                        onSetConstellationFeedback(res.message);
                      }}
                      className={`p-1.5 rounded border text-left transition-colors cursor-pointer ${
                        isSelectedPath
                          ? 'border-[#F3CA67] bg-[#281D10] text-[#FFF4CF]'
                          : 'border-[#4B392A] bg-[#140D08] text-[#B7A68F] hover:border-[#8F7043]'
                      }`}
                    >
                      <div className="text-[11px] font-bold flex items-center justify-between gap-1">
                        <span style={{ color: pDef.accentColor }}>{pDef.name}</span>
                        <span className="text-[9.5px] opacity-80">{pDef.hanja}</span>
                      </div>
                      <div className="text-[9.5px] text-[#B7A68F] truncate mt-0.5">{pDef.roleLabel}</div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#3E2E20] text-[11px]">
                <span className="text-[#C5B6A2]">
                  {constellationFeedback || CONSTELLATION_PATH_DEFS[constellationPath].summary}
                </span>
                {constellationCost ? (
                  <button
                    type="button"
                    data-testid="upgrade-constellation-btn"
                    disabled={
                      gold < constellationCost.gold ||
                      stones < constellationCost.stones ||
                      !onUpgradeConstellation
                    }
                    onClick={() => {
                      if (!onUpgradeConstellation) return;
                      const res = onUpgradeConstellation(hero.id);
                      onSetConstellationFeedback(res.message);
                    }}
                    className={`px-2.5 py-1 rounded font-bold whitespace-nowrap ${
                      gold >= constellationCost.gold &&
                      stones >= constellationCost.stones &&
                      onUpgradeConstellation
                        ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] cursor-pointer hover:brightness-110'
                        : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                    }`}
                  >
                    성좌 각성 {constellationRank + 1}성 ({constellationCost.gold}은 · {constellationCost.stones}석)
                  </button>
                ) : (
                  <span className="font-bold text-[#7AE0AC]">★ 성좌 5성 완성</span>
                )}
              </div>
            </div>

            {/* 내정 직무 및 비전투 숙련 성장 현황 */}
            <div
              data-testid="hero-domestic-job-summary"
              className="p-2.5 rounded border border-[#5B442A] bg-[#19120C] space-y-1.5 text-[11px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#F5D689]">
                  내정 직무 · 비전투 육성 ({activeJobDef ? `${activeJobDef.name} Lv.${domesticProfile.jobLevel}` : '미배치'})
                </span>
                <span className="font-mono-num text-[#7AE0AC]">
                  정치 {domesticStats.pol} · 매력 {domesticStats.chr} · 충성 {loyalty}
                </span>
              </div>
              <div className="text-[#CAB99E]">
                {activeJobDef
                  ? `${activeJobDef.summary} (근속 ${domesticProfile.tenureDays}일 · 공헌도 ${domesticProfile.totalDomesticContribution})`
                  : '치소 → 통합 국정에서 내정 직무(농업관·상업관 등)를 부여하면 비전투로도 레벨·능력치가 성장합니다.'}
              </div>
              {domesticProfile.unlockedDomesticTraits.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {domesticProfile.unlockedDomesticTraits.map((tr) => (
                    <span
                      key={tr}
                      className="px-1.5 py-0.5 rounded bg-[#15281C] border border-[#49855D] text-[10px] font-bold text-[#9CF2C1]"
                    >
                      내정특성: {tr}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 최상위 난이도 · 조건부 명장 이상 초월 각성 */}
            <div
              data-testid="hero-transcendent-awakening-panel"
              className="p-2.5 rounded border border-[#8A693A] bg-gradient-to-b from-[#231910] to-[#17110B] space-y-2 text-[11px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#FFE08A] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#F3CA67]" />
                  <span>
                    명장 이상 초월 각성 · {getTranscendentTierLabel(currentTransTier)}
                  </span>
                </span>
                {currentTransTier > 0 && (
                  <span className="font-mono-num font-bold text-[#7AE0AC]">
                    공/책 +{currentTransBonuses.atkPct}% · 방 +{currentTransBonuses.defPct}% · 제어저항 +{currentTransBonuses.stunResistPct}% · 개전 +{currentTransBonuses.startSp}SP
                  </span>
                )}
              </div>

              {transcendEval.nextTier !== null ? (
                <>
                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1">
                    {transcendEval.conditions.map((item) => (
                      <div
                        key={item.id}
                        className={`px-2 py-1 rounded border flex items-center justify-between gap-1 text-[10.5px] ${
                          item.met
                            ? 'border-[#4D855E] bg-[#132319] text-[#9CF2C1]'
                            : 'border-[#453425] bg-[#130D08] text-[#B7A489]'
                        }`}
                      >
                        <span className="truncate">{item.met ? '✓ ' : '• '}{item.label}</span>
                        <span className="font-mono-num shrink-0">{item.progressText}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#3E2E20]">
                    <span className="text-[#C8B290]">
                      {transcendFeedback
                        ? transcendFeedback.text
                        : `다음 단계: ${getTranscendentTierLabel(transcendEval.nextTier)} (역제·전투 전능력 초월 강화)`}
                    </span>
                    {onTranscendAwakenHero && (
                      <button
                        type="button"
                        data-testid="transcend-awaken-hero-btn"
                        onClick={() => {
                          const res = onTranscendAwakenHero(hero.id);
                          setTranscendFeedback({ text: res.message, ok: res.ok });
                        }}
                        className={`px-3 py-1 rounded font-bold whitespace-nowrap cursor-pointer ${
                          transcendEval.canAwakenNext && gold >= transcendEval.goldCost && promotionSeals >= transcendEval.sealCost
                            ? 'bg-gradient-to-b from-[#E3B860] to-[#B07E24] text-[#140E07] hover:brightness-110'
                            : 'border border-[#5A4227] bg-[#20160E] text-[#C8B290]'
                        }`}
                      >
                        {getTranscendentTierLabel(transcendEval.nextTier)} 도전 (은 {transcendEval.goldCost}·인장 {transcendEval.sealCost}·비결 {transcendEval.masterBookCost})
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-[#7AE0AC] font-bold">
                  ★ 천명 지존 명장(3단 초월) 최종 각성 완료! 적의 모든 디버프를 역제하는 절대 명장에 도달했습니다.
                </div>
              )}
            </div>

            {/* 숙적 시너지 */}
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
                <button
                  type="button"
                  onClick={() => inspectHero(primaryRivalTpl.id)}
                  className="w-full text-left text-[10.5px] text-[#C5B6A2] hover:text-[#FFF1CF] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="truncate underline decoration-dotted decoration-[#8F7043]/60">
                    지정 숙적: {primaryRivalTpl.name} ({primaryRivalMeta.title})
                  </span>
                  <span className={roster[primaryRivalTpl.id] ? 'text-[#65D16E] shrink-0' : 'text-[#8E7C68] shrink-0'}>
                    {roster[primaryRivalTpl.id] ? '발동 중' : '미보유'}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);
