import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Crown,
  Search,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  FACTION_INFO,
  FORMATIONS,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  SKILLS,
  TROOP_CLASSES,
  getMasterBaseTrait,
  getMasterBiography,
  getMasterSkillLevelDef,
  getMasterSkillMeta,
  isMasterEligibleHero,
} from '../../data/gameData';
import {
  formatCritTraitLines,
  getFormationDoctrineComputed,
  getHeroAttrKeywordBonusStats,
  getHeroMasterCategory,
} from '../../data/heroGrowthData';
import { TRAINING_GROUND_SKILLS } from '../../data/skillExpansionData';
import {
  FORMATION_GRID_ORDER,
  MAX_TRAINING_FORMATION_LEVEL,
  deduplicateSkillIdsPreservingOrder,
  getEffectiveHeroFormationTierForScope,
  getHeroActiveTrainingSkillIdsForScope,
  getHeroTrainingAttrBonusForScope,
  getMilitaryCommandBreakdown,
  getTrainingAttrGlobalUnlockCost,
  getTrainingFormationGlobalUnlockCost,
  getTrainingSkillGlobalUnlockCost,
} from '../../data/trainingOverhaulData';
import {
  FormationId,
  GameSaveState,
  HeroInstance,
  TrainingAttrUnlockKey,
} from '../../types/game';
import {
  calculateHeroCoreAndDerived,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getHeroActiveTroopClass,
  normalizeHeroBaseSkills,
  resolveHeroPortraitUrl,
} from '../../utils/combatMath';
import { useDetailInspect } from '../../context/DetailInspectContext';
import { FormationShapeIcon } from '../BattleFormationSprite';
import { HeroPortrait } from '../HeroPortrait';
import { ItemArt } from '../ItemArt';

export type HeroInfoTabId = 'ABILITY' | 'TREASURE' | 'MASTER' | 'BOOK';

interface TrainingHeroInfoModalProps {
  hero: HeroInstance;
  saveSnapshot: GameSaveState;
  gold: number;
  trainingTokens: number;
  initialTab?: HeroInfoTabId;
  onClose: () => void;
  onOpenNurture: (initialTab?: 'SKILLS' | 'FORMATIONS' | 'ATTRS') => void;
  onUnlockSkillGlobal: (heroId: string, skillId: string) => { ok: boolean; message: string };
  onUnlockFormationGlobal: (heroId: string, fid: FormationId) => { ok: boolean; message: string };
  onUnlockAttrGlobal: (heroId: string, key: TrainingAttrUnlockKey) => { ok: boolean; message: string };
  onFeedback?: (msg: string) => void;
}

export const TrainingHeroInfoModal: React.FC<TrainingHeroInfoModalProps> = ({
  hero,
  saveSnapshot,
  gold,
  trainingTokens,
  initialTab = 'ABILITY',
  onClose,
  onOpenNurture,
  onUnlockSkillGlobal,
  onUnlockFormationGlobal,
  onUnlockAttrGlobal,
  onFeedback,
}) => {
  const { inspectSkill, inspectFormation } = useDetailInspect();
  const [activeTab, setActiveTab] = useState<HeroInfoTabId>(initialTab);
  const [skillPage, setSkillPage] = useState(0);
  const [showMilitaryBreakdown, setShowMilitaryBreakdown] = useState(false);
  const [showBioModal, setShowBioModal] = useState(false);
  const [reinforcementMode, setReinforcementMode] = useState(false);

  const tpl = HERO_TEMPLATES[hero.id];
  const faction = tpl ? FACTION_INFO[tpl.faction] : FACTION_INFO.WARLORD;
  const activeTroopClass = getHeroActiveTroopClass(hero, saveSnapshot.inventory);
  const troopDef = TROOP_CLASSES[activeTroopClass];
  const unlockedFormations = saveSnapshot.unlockedFormations ?? ['PURSUIT'];

  const derivedTraining = useMemo(() => {
    const fId = hero.formationId ?? saveSnapshot.formationId;
    return calculateHeroCoreAndDerived(hero, saveSnapshot.inventory, saveSnapshot.buildings, {
      formationId: fId,
      formationLevel: saveSnapshot.formationLevels[fId] ?? 1,
      roster: saveSnapshot.roster,
      bonds: saveSnapshot.bonds,
      deployedIds: saveSnapshot.deployedIds,
      activeCitadelEdicts: saveSnapshot.activeCitadelEdicts,
      specialRegiments: saveSnapshot.specialRegiments,
      strategicFlags: saveSnapshot.strategicFlags,
      warArts: saveSnapshot.warArts,
      commandSeals: saveSnapshot.commandSeals,
      masterTreasures: saveSnapshot.masterTreasures,
      equippedMasterTreasures: saveSnapshot.equippedMasterTreasures,
      horses: saveSnapshot.horses,
      rpgTraitLevels: saveSnapshot.rpgTraitLevels,
      heroStatShopLevels: saveSnapshot.heroStatShopLevels,
      formationGrades: saveSnapshot.formationGrades,
      formationWeaponLevels: saveSnapshot.formationWeaponLevels,
      formationWeaponGeuksal: saveSnapshot.formationWeaponGeuksal,
      activeTrainingSupplyId: saveSnapshot.activeTrainingSupplyId ?? undefined,
      battleScope: 'TRAINING',
      trainingGlobalUnlocks: saveSnapshot.trainingGlobalUnlocks,
      unlockedFormations,
      formationLevels: saveSnapshot.formationLevels,
    });
  }, [hero, saveSnapshot, unlockedFormations]);

  const trainingAttrBonus = useMemo(
    () => getHeroTrainingAttrBonusForScope(hero, 'TRAINING'),
    [hero]
  );

  const effectiveAffection = (hero.affection ?? 0) + trainingAttrBonus.aff;

  const breakdown = useMemo(
    () => getMilitaryCommandBreakdown(hero, saveSnapshot, 'TRAINING'),
    [hero, saveSnapshot]
  );

  const allSkillIds = useMemo(() => {
    return deduplicateSkillIdsPreservingOrder([
      ...normalizeHeroBaseSkills(hero),
      ...(hero.equippedSkillIds ?? []),
      ...getHeroActiveTrainingSkillIdsForScope(hero, 'TRAINING'),
    ]);
  }, [hero]);

  const skillsPerPage = 12;
  const totalSkillPages = Math.max(1, Math.ceil(allSkillIds.length / skillsPerPage));
  const safeSkillPage = Math.min(skillPage, totalSkillPages - 1);
  const pagedSkillIds = allSkillIds.slice(
    safeSkillPage * skillsPerPage,
    (safeSkillPage + 1) * skillsPerPage
  );

  const activeFormationId: FormationId = hero.formationId ?? 'PURSUIT';
  const doctrine = useMemo(
    () =>
      getFormationDoctrineComputed(
        activeFormationId,
        saveSnapshot.formationDoctrineStates,
        {
          ...saveSnapshot.formationLevels,
          [activeFormationId]: Math.max(
            1,
            getEffectiveHeroFormationTierForScope(
              hero,
              activeFormationId,
              unlockedFormations,
              saveSnapshot.formationLevels,
              'TRAINING'
            )
          ),
        }
      ),
    [activeFormationId, hero, saveSnapshot.formationDoctrineStates, saveSnapshot.formationLevels, unlockedFormations]
  );

  const kwBonus = getHeroAttrKeywordBonusStats(hero);
  const critLines = formatCritTraitLines(hero.critTraits);
  const masterCat = getHeroMasterCategory(hero.id);
  const showMasterTab = masterCat === 'SKILL_AND_RANK';
  const resolvedTab: HeroInfoTabId =
    !showMasterTab && activeTab === 'MASTER' ? 'ABILITY' : activeTab;

  const fameLv = Math.max(1, hero.trainingFameLevel ?? 1);
  const fameExp = Math.max(0, hero.trainingFameExp ?? 0);
  const totalExpBonus = Math.max(0, hero.trainingExpBonus ?? 0);
  const expLv = Math.max(1, hero.level + Math.floor(totalExpBonus / 1500));
  const expCurrent = totalExpBonus % 1500;
  const expMax = 1500;

  const invById = useMemo(() => {
    const m = new Map<string, (typeof saveSnapshot.inventory)[number]>();
    for (const it of saveSnapshot.inventory) m.set(it.instanceId, it);
    return m;
  }, [saveSnapshot.inventory]);

  const equipmentSlots: Array<{
    slot: keyof HeroInstance['equippedItems'];
    label: string;
    emptyHint: string;
  }> = [
    { slot: 'WEAPON', label: '무기', emptyHint: '무기 없음' },
    { slot: 'ARMOR', label: '방어구', emptyHint: '방어구 없음' },
    { slot: 'RING', label: '보조 장구', emptyHint: '장신구 없음' },
    { slot: 'SHIP', label: '전선', emptyHint: '전선 없음' },
    { slot: 'HORSE', label: '전마', emptyHint: '전마 없음' },
    { slot: 'TROOP', label: '병부', emptyHint: '병부 없음' },
  ];

  return (
    <div
      data-testid="training-hero-info-modal"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92%] rounded-xl border-2 border-[#B38B4D] bg-gradient-to-b from-[#2B2017] to-[#1A130D] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Title Header */}
        <div className="px-4 py-2.5 border-b border-[#6C5030] bg-gradient-to-r from-[#382719] via-[#46311F] to-[#382719] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm sm:text-base font-extrabold text-[#FFE6B0]">무장 정보</span>
            <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#1B3124] border border-[#5ED098]/60 text-[#86EFAC] font-bold">
              연무장 · 장수육성 동기화 적용
            </span>
          </div>
          <button
            type="button"
            data-testid="hero-info-close"
            onClick={onClose}
            className="p-1 rounded-lg text-[#DFC89E] hover:text-white hover:bg-black/30 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main 2-Column Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Left Identity & Core Stats Column */}
          <div className="md:col-span-4 rounded-xl bg-[#201710]/90 border border-[#5E452A] p-3 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              {/* Portrait + Faction + Troop */}
              <div className="flex items-start justify-center gap-3 pt-1">
                <div className="relative flex flex-col items-center">
                  <div
                    className="absolute -top-1.5 -left-1.5 z-10 w-6 h-6 rounded-md border border-[#E5BC66] flex items-center justify-center text-[11px] font-black shadow"
                    style={{ backgroundColor: '#2B1F13', color: faction.color }}
                  >
                    {faction.name.slice(0, 1)}
                  </div>
                  <HeroPortrait
                    src={resolveHeroPortraitUrl(hero, {
                      inventory: saveSnapshot.inventory,
                      specialRegiments: saveSnapshot.specialRegiments,
                      fallbackUrl: tpl?.portraitUrl ?? '',
                    })}
                    name={tpl?.name ?? hero.id}
                    element={tpl?.element}
                    promotionTier={hero.promotionTier}
                    gongsunMasterRank={isMasterEligibleHero(hero.id) ? getGongsunMasterRank(hero) : 0}
                    size="lg"
                  />
                  <div className="mt-1.5 px-4 py-0.5 rounded bg-gradient-to-r from-[#3D2B1B] via-[#5B4028] to-[#3D2B1B] border border-[#9B7442] text-xs font-extrabold text-[#FFE9B8]">
                    {tpl?.name ?? hero.id}
                  </div>
                </div>
                <div className="flex flex-col items-center gap-1 pt-1">
                  <div className="px-2 py-1 rounded-lg bg-[#2C2115] border border-[#8E6A3D] text-[11px] font-extrabold text-[#F5D689] flex items-center gap-1">
                    <Shield className="w-3 h-3 text-[#7BE3B0]" />
                    <span>{troopDef?.name ?? '병사'}</span>
                  </div>
                  <span className="text-[10px] text-[#B8A280] font-mono-num">
                    LV.{hero.level}
                  </span>
                </div>
              </div>

              {/* 5 Attribute Rows */}
              <div className="divide-y divide-[#493622] border-y border-[#493622] text-xs">
                {(
                  [
                    {
                      key: 'ldr' as const,
                      label: '통솔',
                      val: derivedTraining.core.ldr,
                      tgBonus: hero.trainingAttrBonusStats?.ldr ?? 0,
                      unlocked: Boolean(hero.trainingAttrGlobalUnlocked?.ldr),
                    },
                    {
                      key: 'str' as const,
                      label: '무력',
                      val: derivedTraining.core.str,
                      tgBonus: hero.trainingAttrBonusStats?.str ?? 0,
                      unlocked: Boolean(hero.trainingAttrGlobalUnlocked?.str),
                    },
                    {
                      key: 'int' as const,
                      label: '지력',
                      val: derivedTraining.core.int,
                      tgBonus: hero.trainingAttrBonusStats?.int ?? 0,
                      unlocked: Boolean(hero.trainingAttrGlobalUnlocked?.int),
                    },
                    {
                      key: 'agi' as const,
                      label: '정치',
                      val: derivedTraining.core.agi,
                      tgBonus: hero.trainingAttrBonusStats?.agi ?? 0,
                      unlocked: Boolean(hero.trainingAttrGlobalUnlocked?.agi),
                    },
                    {
                      key: 'aff' as const,
                      label: '친화',
                      val: effectiveAffection,
                      tgBonus: hero.trainingAttrBonusStats?.aff ?? 0,
                      unlocked: Boolean(hero.trainingAttrGlobalUnlocked?.aff),
                    },
                  ] as const
                ).map((row) => {
                  const cost =
                    row.tgBonus > 0 ? getTrainingAttrGlobalUnlockCost(row.key, row.tgBonus) : null;
                  return (
                    <div
                      key={row.key}
                      className="py-1.5 flex items-center justify-between gap-2 px-1"
                    >
                      <span className="text-[#C7B08A] font-bold">{row.label}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-num font-black text-sm text-[#FFF4DC] tabular-nums">
                          {row.val}
                        </span>
                        {row.tgBonus > 0 && (
                          row.unlocked ? (
                            <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-[#183424] border border-[#5ED098]/60 text-[#86EFAC] font-bold">
                              전장 해금됨
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onUnlockAttrGlobal(hero.id, row.key);
                                onFeedback?.(res.message);
                              }}
                              title={`은화 ${cost?.gold} · 증표 ${cost?.tokens} 소모해 모든 전장·시나리오에 적용`}
                              className="text-[9.5px] px-1.5 py-0.5 rounded bg-[#3A2713] hover:bg-[#52381C] border border-[#E5B85C] text-[#FFE099] font-bold cursor-pointer whitespace-nowrap"
                            >
                              전장 해금 ({cost?.gold}은·{cost?.tokens}표)
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Buttons: 육성 + 전기 */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                data-testid="hero-info-open-bio"
                onClick={() => setShowBioModal(true)}
                className="px-2.5 py-2 rounded-lg bg-[#2B1F15] hover:bg-[#3A2A1C] border border-[#7D5E3A] text-xs font-bold text-[#E6CFA5] inline-flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>전기</span>
              </button>
              <button
                type="button"
                data-testid="hero-info-open-nurture"
                onClick={() => onOpenNurture('SKILLS')}
                className="flex-1 py-2 px-4 rounded-lg bg-gradient-to-b from-[#6C4D2B] to-[#4A331B] hover:brightness-110 border border-[#DFB468] text-xs sm:text-sm font-extrabold text-[#FFF3D8] shadow cursor-pointer"
              >
                육성
              </button>
            </div>
          </div>

          {/* Right Content Column */}
          <div className="md:col-span-8 flex flex-col justify-between gap-3">
            <div className="flex-1 space-y-3">
              {/* TAB 1: 능력 */}
              {activeTab === 'ABILITY' && (
                <div data-testid="hero-info-tab-ability" className="space-y-3">
                  {/* 2x3 Status Grid */}
                  <div className="grid grid-cols-3 gap-x-4 gap-y-2 rounded-xl bg-[#201710]/85 border border-[#5A4228] px-3.5 py-2.5 text-xs">
                    <div className="flex items-center justify-between border-b border-[#3D2E1D] pb-1">
                      <span className="text-[#C7B08A]">사병</span>
                      <span className="font-mono-num font-bold text-[#FFF3DC] tabular-nums inline-flex items-center gap-1">
                        <span>{derivedTraining.derived.maxHp.toLocaleString()}</span>
                        {(hero.trainingTroopBoostCount ?? 0) > 0 && (
                          <span className="text-[10px] font-bold text-[#7BE3B0]">
                            (징집 {Math.min(6, hero.trainingTroopBoostCount ?? 0)}/6)
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-[#3D2E1D] pb-1">
                      <span className="text-[#C7B08A]">부상병</span>
                      <span className="font-mono-num font-bold text-[#FFF3DC] tabular-nums">0</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-[#3D2E1D] pb-1">
                      <span className="text-[#C7B08A]">체력</span>
                      <span className="font-mono-num font-bold text-[#FFF3DC] tabular-nums">100</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#C7B08A]">훈련</span>
                      <span className="font-mono-num font-bold text-[#86EFAC] tabular-nums">100</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#C7B08A]">사기</span>
                      <span className="font-mono-num font-bold text-[#FFE099] tabular-nums">100</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#C7B08A]">상태</span>
                      <span className="font-bold text-[#86EFAC]">건강</span>
                    </div>
                  </div>

                  {/* 진형 6x2 Grid */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#DFCAA2] flex items-center gap-1.5">
                        <Swords className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>진형</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenNurture('FORMATIONS')}
                        className="text-[11px] font-bold text-[#F5D689] hover:underline cursor-pointer"
                      >
                        진형 육성 바로가기 →
                      </button>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                      {FORMATION_GRID_ORDER.map((fid) => {
                        const fDef = FORMATIONS[fid];
                        const shortName = fDef.name.split(' ')[0].replace(/진$/, '');
                        const tgLv = hero.trainingFormationLevels?.[fid] ?? 0;
                        const effLv = getEffectiveHeroFormationTierForScope(
                          hero,
                          fid,
                          unlockedFormations,
                          saveSnapshot.formationLevels,
                          'TRAINING'
                        );
                        const isActiveHeroForm = activeFormationId === fid;
                        const isGlobalUnlocked =
                          unlockedFormations.includes(fid) ||
                          Boolean(hero.trainingGlobalUnlockedFormations?.includes(fid));
                        const hasTrainingOnlyUpgrade = tgLv > 0 && !hero.trainingGlobalUnlockedFormations?.includes(fid);
                        const unlockCost = hasTrainingOnlyUpgrade
                          ? getTrainingFormationGlobalUnlockCost(fid, tgLv)
                          : null;
                        return (
                          <div key={fid} className="space-y-0.5">
                            <button
                              type="button"
                              onClick={() => inspectFormation(fid)}
                              title={`${fDef.name} (연무 Lv.${tgLv} / 실효 Lv.${effLv})`}
                              className={`w-full px-1.5 py-1.5 rounded border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                                isActiveHeroForm
                                  ? 'bg-[#6F5823] border-[#F6D365] text-[#FFF8DC] shadow'
                                  : effLv > 0
                                  ? 'bg-[#1B3A52] border-[#52A3D9] text-[#E6F4FF]'
                                  : 'bg-[#1D1610] border-[#443322] text-[#7E6D5A]'
                              }`}
                            >
                              <FormationShapeIcon formationId={fid} active={isActiveHeroForm} className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{shortName}</span>
                              {tgLv > 0 && (
                                <span className="text-[9px] font-mono-num text-[#7BE3B0]">({tgLv})</span>
                              )}
                            </button>
                            {hasTrainingOnlyUpgrade && unlockCost && (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onUnlockFormationGlobal(hero.id, fid);
                                  onFeedback?.(res.message);
                                }}
                                className="w-full py-0.5 rounded bg-[#362411] hover:bg-[#4D341A] border border-[#D4A853]/70 text-[9px] font-bold text-[#FFE29A] cursor-pointer truncate"
                                title={`은화 ${unlockCost.gold} · 증표 ${unlockCost.tokens}로 전장·시나리오 해금`}
                              >
                                해금 {unlockCost.gold}은
                              </button>
                            )}
                            {tgLv > 0 && isGlobalUnlocked && hero.trainingGlobalUnlockedFormations?.includes(fid) && (
                              <div className="text-center text-[9px] text-[#86EFAC] font-bold">전장 해금됨</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 스킬 6x2 Paginated Grid */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#DFCAA2] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#F5B041]" />
                        <span>스킬 ({allSkillIds.length}종)</span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenNurture('SKILLS')}
                          className="text-[11px] font-bold text-[#F5D689] hover:underline cursor-pointer mr-2"
                        >
                          스킬 육성 →
                        </button>
                        <button
                          type="button"
                          disabled={safeSkillPage <= 0}
                          onClick={() => setSkillPage((p) => Math.max(0, p - 1))}
                          className="p-1 rounded border border-[#5B452C] bg-[#211811] text-[#E5CFA9] disabled:opacity-35 cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10.5px] font-mono-num text-[#B8A280]">
                          {safeSkillPage + 1}/{totalSkillPages}
                        </span>
                        <button
                          type="button"
                          disabled={safeSkillPage >= totalSkillPages - 1}
                          onClick={() => setSkillPage((p) => Math.min(totalSkillPages - 1, p + 1))}
                          className="p-1 rounded border border-[#5B452C] bg-[#211811] text-[#E5CFA9] disabled:opacity-35 cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 min-h-[68px]">
                      {pagedSkillIds.map((sid) => {
                        const sk = SKILLS[sid] ?? TRAINING_GROUND_SKILLS[sid];
                        if (!sk) return null;
                        const lv = hero.skillLevels?.[sid] ?? 1;
                        const isTrainingExclusive = sk.skillCategory === 'TRAINING' || sid.startsWith('tg_');
                        const isGlobalUnlocked =
                          !isTrainingExclusive ||
                          Boolean(hero.trainingGlobalUnlockedSkillIds?.includes(sid));
                        const unlockCost = getTrainingSkillGlobalUnlockCost(sid, lv);
                        const pillTheme =
                          sk.baseGrade === 'SS' || sk.baseGrade === 'S'
                            ? 'bg-gradient-to-b from-[#964522] to-[#6B2D13] border-[#F59E0B] text-[#FFF1D6]'
                            : sk.baseGrade === 'A'
                            ? 'bg-gradient-to-b from-[#6A3685] to-[#4A2261] border-[#C084FC] text-[#F5E8FF]'
                            : 'bg-gradient-to-b from-[#3B6B28] to-[#264718] border-[#86EFAC] text-[#E9FFE2]';

                        return (
                          <div key={sid} className="space-y-0.5">
                            <button
                              type="button"
                              onClick={() => inspectSkill(sid, lv, hero.id)}
                              title={`${sk.name} (LV.${lv}) ${isTrainingExclusive ? (isGlobalUnlocked ? '[전장 해금됨]' : '[연무장 전용]') : '[장수육성]'}`}
                              className={`w-full px-1.5 py-1 rounded border text-[11px] font-bold truncate cursor-pointer ${pillTheme}`}
                            >
                              {sk.name}
                            </button>
                            {isTrainingExclusive && (
                              isGlobalUnlocked ? (
                                <div className="text-center text-[9px] text-[#86EFAC] font-bold">해금됨</div>
                              ) : (
                                <button
                                  type="button"
                                  data-testid={`info-unlock-skill-${sid}`}
                                  onClick={() => {
                                    const res = onUnlockSkillGlobal(hero.id, sid);
                                    onFeedback?.(res.message);
                                  }}
                                  className="w-full py-0.5 rounded bg-[#362411] hover:bg-[#4D341A] border border-[#D4A853]/70 text-[9px] font-bold text-[#FFE29A] cursor-pointer truncate"
                                  title={`은화 ${unlockCost.gold} · 증표 ${unlockCost.tokens}로 전장·시나리오 해금`}
                                >
                                  전장 해금
                                </button>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 명성 & 경험 Bars */}
                  <div className="rounded-xl bg-[#201710]/85 border border-[#5A4228] p-3 space-y-2 text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-10 text-[#C7B08A] font-bold">명성</span>
                      <span className="w-10 font-mono-num font-black text-[#FFF2D8]">LV{fameLv}</span>
                      <div className="flex-1 h-2 rounded-full bg-[#130D09] border border-[#4D3A24] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#D97706] to-[#FBBF24]"
                          style={{ width: `${Math.min(100, fameExp)}%` }}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] text-[#DFCAA2] tabular-nums w-20 text-right">
                        {fameExp}/100
                      </span>
                      {(fameLv > 1 || fameExp > 0) && !hero.trainingAttrGlobalUnlocked?.fame && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = onUnlockAttrGlobal(hero.id, 'fame');
                            onFeedback?.(res.message);
                          }}
                          className="px-2 py-0.5 rounded bg-[#3A2713] hover:bg-[#52381C] border border-[#E5B85C] text-[10px] font-bold text-[#FFE099] cursor-pointer shrink-0"
                        >
                          전장 해금
                        </button>
                      )}
                      {hero.trainingAttrGlobalUnlocked?.fame && (
                        <span className="text-[10px] text-[#86EFAC] font-bold shrink-0">전장 해금됨</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="w-10 text-[#C7B08A] font-bold">경험</span>
                      <span className="w-10 font-mono-num font-black text-[#FFF2D8]">LV{expLv}</span>
                      <div className="flex-1 h-2 rounded-full bg-[#130D09] border border-[#4D3A24] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#16A34A] to-[#4ADE80]"
                          style={{ width: `${Math.min(100, (expCurrent / expMax) * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] text-[#DFCAA2] tabular-nums w-20 text-right">
                        {expCurrent}/{expMax}
                      </span>
                      {totalExpBonus > 0 && !hero.trainingAttrGlobalUnlocked?.exp && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = onUnlockAttrGlobal(hero.id, 'exp');
                            onFeedback?.(res.message);
                          }}
                          className="px-2 py-0.5 rounded bg-[#3A2713] hover:bg-[#52381C] border border-[#E5B85C] text-[10px] font-bold text-[#FFE099] cursor-pointer shrink-0"
                        >
                          전장 해금
                        </button>
                      )}
                      {hero.trainingAttrGlobalUnlocked?.exp && (
                        <span className="text-[10px] text-[#86EFAC] font-bold shrink-0">전장 해금됨</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: 보물 */}
              {activeTab === 'TREASURE' && (
                <div data-testid="hero-info-tab-treasure" className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#201710]/85 border border-[#5A4228] p-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1 text-xs">
                      <div>
                        <div className="text-[#C7B08A]">공격 보너스</div>
                        <div className="font-mono-num font-black text-sm text-[#FFF3DC]">
                          +{breakdown.totals.atkBonus}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#C7B08A]">활 공격 보너스</div>
                        <div className="font-mono-num font-black text-sm text-[#FFE099]">
                          +{breakdown.totals.bowAtkBonus}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#C7B08A]">방어 보너스</div>
                        <div className="font-mono-num font-black text-sm text-[#93C5FD]">
                          +{breakdown.totals.defBonus}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#C7B08A]">활 방어 보너스</div>
                        <div className="font-mono-num font-black text-sm text-[#86EFAC]">
                          +{breakdown.totals.bowDefBonus}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        data-testid="open-military-breakdown"
                        onClick={() => setShowMilitaryBreakdown(true)}
                        className="px-3 py-1.5 rounded-lg bg-[#2C2014] hover:bg-[#3F2E1D] border border-[#D4A853] text-xs font-extrabold text-[#FFE5A8] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>군장</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setReinforcementMode((v) => !v)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                          reinforcementMode
                            ? 'bg-[#214B35] border-[#5ED098] text-[#D1FAE5]'
                            : 'bg-[#1B140E] border-[#5B452C] text-[#D7C3A3]'
                        }`}
                      >
                        <span>원군 병장 {reinforcementMode ? 'ON' : 'OFF'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Equipment 6-slot grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {equipmentSlots.map((es) => {
                      const instId = hero.equippedItems?.[es.slot];
                      const item = instId ? invById.get(instId) : undefined;
                      const itemTpl = item ? ITEM_TEMPLATES[item.templateId] : undefined;
                      return (
                        <div
                          key={es.slot}
                          className="rounded-xl bg-[#1D150F] border border-[#563F28] p-2.5 flex items-center gap-2.5"
                        >
                          {itemTpl ? (
                            <ItemArt
                              name={itemTpl.name}
                              slot={itemTpl.slot}
                              rarity={itemTpl.rarity}
                              weaponType={itemTpl.weaponType}
                              size="sm"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg border border-dashed border-[#4D3A26] bg-[#140E0A] flex items-center justify-center text-[10px] text-[#7D6B55] shrink-0">
                              공백
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-[10.5px] text-[#B8A280] font-bold">{es.label}</div>
                            <div className="text-xs font-extrabold text-[#FFF3DC] truncate">
                              {itemTpl ? itemTpl.name : es.emptyHint}
                            </div>
                            {item && (item.upgradeLevel ?? 0) > 0 && (
                              <div className="text-[10px] font-mono-num text-[#7BE3B0]">
                                +{item.upgradeLevel} 강화
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: 명장 (설정된 4인 명장 전용) */}
              {resolvedTab === 'MASTER' && showMasterTab && (
                <div data-testid="hero-info-tab-master" className="rounded-xl bg-[#201710]/85 border border-[#5A4228] p-4 space-y-3 min-h-[240px]">
                  {(() => {
                    const meta = getMasterSkillMeta(hero.id);
                    const lv = getGongsunMasterSkillLevel(hero);
                    const lvDef = getMasterSkillLevelDef(hero.id, lv);
                    const baseTrait = getMasterBaseTrait(hero.id);
                    return (
                      <div className="space-y-3">
                        <div className="text-center border-b border-[#5B442A] pb-2">
                          <div className="text-base font-black text-[#FFE59E] flex items-center justify-center gap-1.5">
                            <Crown className="w-4 h-4 text-[#F5B041]" />
                            <span>
                              {meta.name} LV.{lv}
                            </span>
                          </div>
                          <p className="text-xs text-[#E7D8BE] mt-1.5 leading-relaxed">
                            {lvDef.effectText}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-xs font-extrabold text-[#F5D689]">명장 특성</div>
                          <div className="rounded-lg bg-[#16100B] border border-[#4D3822] p-2.5 text-xs text-[#DFCAA2]">
                            {baseTrait.description}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* TAB 4: 병서 */}
              {resolvedTab === 'BOOK' && (
                <div data-testid="hero-info-tab-book" className="space-y-3">
                  {/* 장재·속성 */}
                  <div className="rounded-xl bg-[#201710]/85 border border-[#5A4228] p-3 space-y-1.5">
                    <div className="text-xs font-extrabold text-[#F5D689]">장재·속성 (장수육성 병서 + 연무장 동기화)</div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono-num font-bold text-[#FBBF24]">
                      <span>통솔+{(hero.bookBonusStats?.ldr ?? 0) + kwBonus.ldr + (hero.trainingAttrBonusStats?.ldr ?? 0)}</span>
                      <span>무력+{(hero.bookBonusStats?.str ?? 0) + kwBonus.str + (hero.trainingAttrBonusStats?.str ?? 0)}</span>
                      <span>지력+{(hero.bookBonusStats?.int ?? 0) + kwBonus.int + (hero.trainingAttrBonusStats?.int ?? 0)}</span>
                      <span>정치+{(hero.bookBonusStats?.agi ?? 0) + kwBonus.agi + (hero.trainingAttrBonusStats?.agi ?? 0)}</span>
                      <span>친화+{hero.trainingAttrBonusStats?.aff ?? 0}</span>
                      <span>경험:+{(hero.bookExp ?? 0) + (hero.trainingExpBonus ?? 0)}</span>
                    </div>
                  </div>

                  {/* 군쟁·치명타 */}
                  <div className="rounded-xl bg-[#201710]/85 border border-[#5A4228] p-3 space-y-1.5">
                    <div className="text-xs font-extrabold text-[#F5D689]">군쟁·치명타</div>
                    {critLines.length > 0 ? (
                      <ul className="space-y-1 text-xs text-[#E7D8BE]">
                        {critLines.map((line) => (
                          <li key={line.key} className="flex items-start gap-1.5">
                            <span className="text-[#F5B041]">◇</span>
                            <span>{line.text}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-[#9E8B70]">아직 습득한 군쟁·치명타 효과가 없습니다. (장수 육성에서 개방)</p>
                    )}
                  </div>

                  {/* 진형·진법 */}
                  <div className="rounded-xl bg-[#201710]/85 border border-[#5A4228] p-3 space-y-1.5">
                    <div className="text-xs font-extrabold text-[#F5D689]">진형·진법</div>
                    <p className="text-xs text-[#E7D8BE] leading-relaxed">
                      <strong className="text-[#FBBF24]">{FORMATIONS[activeFormationId].name.split(' ')[0]}</strong> 사용 시 · {doctrine.effectText}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Navigation Tabs */}
            <div className={`grid gap-2 pt-2 border-t border-[#5A4228] ${showMasterTab ? 'grid-cols-4' : 'grid-cols-3'}`}>
              {(
                [
                  { id: 'ABILITY', label: '능력' },
                  { id: 'TREASURE', label: '보물' },
                  ...(showMasterTab ? [{ id: 'MASTER' as const, label: '명장' }] : []),
                  { id: 'BOOK', label: '병서' },
                ] as const
              ).map((tab) => {
                const active = resolvedTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`hero-info-tab-${tab.id.toLowerCase()}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 rounded-lg border text-xs sm:text-sm font-extrabold cursor-pointer transition-all ${
                      active
                        ? 'bg-gradient-to-b from-[#B3883F] to-[#7D5B22] border-[#FFE59E] text-[#FFF8E2] shadow'
                        : 'bg-[#261C14] border-[#5D452B] text-[#C7B08A] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 군장 획득 Breakdown Modal (IMG_8764) */}
      {showMilitaryBreakdown && (
        <div
          data-testid="military-command-breakdown-modal"
          className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-3"
          onClick={() => setShowMilitaryBreakdown(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-xl border-2 border-[#B38B4D] bg-gradient-to-b from-[#332419] to-[#20160F] shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-[#6C5030] flex items-center justify-between bg-[#3E2B1C]">
              <h3 className="text-sm font-extrabold text-[#FFE6B0]">군장 획득</h3>
              <button
                type="button"
                data-testid="close-military-breakdown"
                onClick={() => setShowMilitaryBreakdown(false)}
                className="p-1 rounded text-[#DFC89E] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 sm:p-4 overflow-x-auto">
              <table className="w-full text-center text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#6C5030] text-[#E6CFA5]">
                    <th className="py-2 font-bold">기원</th>
                    <th className="py-2 font-bold">공격 보너스</th>
                    <th className="py-2 font-bold">활 공격 보너스</th>
                    <th className="py-2 font-bold">방어 보너스</th>
                    <th className="py-2 font-bold">활 방어 보너스</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#493522]">
                  {breakdown.rows.map((r) => (
                    <tr key={r.source}>
                      <td className="py-2 font-extrabold text-[#F5D689]">{r.source}</td>
                      <td className="py-2 font-mono-num text-[#FFF3DC] tabular-nums">{r.atkBonus}</td>
                      <td className="py-2 font-mono-num text-[#FFF3DC] tabular-nums">{r.bowAtkBonus}</td>
                      <td className="py-2 font-mono-num text-[#FFF3DC] tabular-nums">{r.defBonus}</td>
                      <td className="py-2 font-mono-num text-[#FFF3DC] tabular-nums">{r.bowDefBonus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-2 pt-2 border-t border-[#5E452B] flex items-center justify-between text-[11px] text-[#B8A280]">
                <span>보유 은화: {gold.toLocaleString()} · 연무 증표: {trainingTokens}</span>
                <span>연무장 배양 수치는 전장 해금 시 모든 전장에도 동일 적용</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 전기 Bio Modal */}
      {showBioModal && (
        <div
          className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-3"
          onClick={() => setShowBioModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border-2 border-[#B38B4D] bg-gradient-to-b from-[#2E2117] to-[#1C140E] p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#5B442A] pb-2">
              <h3 className="text-sm font-extrabold text-[#FFE6B0]">
                {tpl?.name ?? hero.id} 열전
              </h3>
              <button
                type="button"
                onClick={() => setShowBioModal(false)}
                className="text-[#DFC89E] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-[#E7D8BE] leading-relaxed space-y-2">
              {isMasterEligibleHero(hero.id) ? (
                <>
                  <div className="font-bold text-[#F5D689]">{getMasterBiography(hero.id).title}</div>
                  <div className="text-[11px] text-[#B8A280]">{getMasterBiography(hero.id).era}</div>
                  {getMasterBiography(hero.id).paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </>
              ) : (
                <p>{tpl?.bio ?? '난세를 평정하기 위해 출진한 역전의 무장입니다.'}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
