import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  FolderOpen,
  Plus,
  Save,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import { FORMATIONS, HERO_TEMPLATES, SKILLS } from '../../data/gameData';
import {
  MAX_TRAINING_SKILLS,
  TRAINING_GROUND_SKILL_IDS,
  TRAINING_GROUND_SKILLS,
} from '../../data/skillExpansionData';
import {
  FORMATION_GRID_ORDER,
  MAX_TRAINING_FORMATION_LEVEL,
  TRAINING_ATTR_BOOK_DEFS,
  TRAINING_ATTR_BOOK_ORDER,
  TRAINING_FORMATION_NURTURE_GOLD_COST,
  TRAINING_FORMATION_SCROLL_SHOP_COST,
  TRAINING_SKILL_CATEGORY_LABELS,
  getEffectiveHeroFormationTierForScope,
  getHeroTrainingAttrBonusForScope,
  getSyncedHeroBookAttrRaises,
  getTrainingAttrGlobalUnlockCost,
  getTrainingFormationGlobalUnlockCost,
  getTrainingSkillCategory,
  getTrainingSkillDirectCost,
  getTrainingSkillGlobalUnlockCost,
} from '../../data/trainingOverhaulData';
import {
  FormationId,
  GameSaveState,
  HeroInstance,
  SkillBookGrade,
  TrainingAttrBookId,
  TrainingAttrUnlockKey,
  TrainingNurtureInventory,
  TrainingSeasonState,
} from '../../types/game';
import {
  getSkillGradeBadgeLabel,
  makeSkillBookKey,
  normalizeHeroBaseSkills,
  resolveHeroPortraitUrl,
} from '../../utils/combatMath';
import { useDetailInspect } from '../../context/DetailInspectContext';
import { FormationShapeIcon } from '../BattleFormationSprite';
import { HeroPortrait } from '../HeroPortrait';
import {
  canAffordFinanceCost,
  getFormationNurtureFinanceCost,
  getHeroTroopResources,
} from '../../systems/domestic/lordFinanceSystem';

export type NurtureTabId = 'SKILLS' | 'FORMATIONS' | 'ATTRS';

interface TrainingNurtureModalProps {
  hero: HeroInstance;
  saveSnapshot: GameSaveState;
  seasonState: TrainingSeasonState;
  nurtureInventory: TrainingNurtureInventory;
  gold: number;
  trainingTokens: number;
  initialTab?: NurtureTabId;
  onClose: () => void;
  onSelectHero?: (heroId: string) => void;
  onLearnOrUpgradeSkillDirect: (
    heroId: string,
    skillId: string,
    mode: 'BOOK' | 'BUY'
  ) => { ok: boolean; message: string };
  onToggleSkill: (heroId: string, skillId: string) => void;
  onSaveCustomCategory: (
    categoryId: string,
    name: string,
    skillIds: string[]
  ) => { ok: boolean; message: string };
  onAddCustomCategory: (name?: string) => { ok: boolean; categoryId: string; message: string };
  onNurtureFormation: (
    heroId: string,
    fid: FormationId,
    mode: 'SCROLL' | 'BUY'
  ) => { ok: boolean; message: string };
  onUseAttrBook: (
    heroId: string,
    bookId: TrainingAttrBookId,
    mode: 'OWNED' | 'BUY'
  ) => { ok: boolean; message: string };
  onQuickNurtureAttrs: (heroId: string) => { ok: boolean; message: string };
  onUnlockSkillGlobal: (heroId: string, skillId: string) => { ok: boolean; message: string };
  onUnlockFormationGlobal: (heroId: string, fid: FormationId) => { ok: boolean; message: string };
  onUnlockAttrGlobal: (heroId: string, key: TrainingAttrUnlockKey) => { ok: boolean; message: string };
  onSavePlan: (planName?: string) => { ok: boolean; message: string };
  onLoadPlan: (planId: string) => { ok: boolean; message: string };
  onFeedback?: (msg: string) => void;
}

export const TrainingNurtureModal: React.FC<TrainingNurtureModalProps> = ({
  hero,
  saveSnapshot,
  seasonState,
  nurtureInventory,
  gold,
  trainingTokens,
  initialTab = 'SKILLS',
  onClose,
  onSelectHero,
  onLearnOrUpgradeSkillDirect,
  onToggleSkill,
  onSaveCustomCategory,
  onAddCustomCategory,
  onNurtureFormation,
  onUseAttrBook,
  onQuickNurtureAttrs,
  onUnlockSkillGlobal,
  onUnlockFormationGlobal,
  onUnlockAttrGlobal,
  onSavePlan,
  onLoadPlan,
  onFeedback,
}) => {
  const { inspectSkill, inspectFormation } = useDetailInspect();
  const [tab, setTab] = useState<NurtureTabId>(initialTab);
  const [selectedCustomCatId, setSelectedCustomCatId] = useState<string>(
    () => seasonState.customSkillCategories[0]?.id ?? 'custom_1'
  );
  const [editingCustomCat, setEditingCustomCat] = useState(false);
  const [editCatName, setEditCatName] = useState('');
  const [editCatSkillIds, setEditCatSkillIds] = useState<string[]>([]);
  const [planDrawerMode, setPlanDrawerMode] = useState<'SAVE' | 'LOAD' | null>(null);
  const [newPlanName, setNewPlanName] = useState('');
  const [localMsg, setLocalMsg] = useState<string | null>(null);

  const tpl = HERO_TEMPLATES[hero.id];
  const storedTrainingBooks = saveSnapshot.storedTrainingSkillBooks ?? {};
  const unlockedFormations = saveSnapshot.unlockedFormations ?? ['PURSUIT'];

  const notify = (msg: string) => {
    setLocalMsg(msg);
    onFeedback?.(msg);
  };

  const activeCustomCategory =
    seasonState.customSkillCategories.find((c) => c.id === selectedCustomCatId) ??
    seasonState.customSkillCategories[0];

  const getOwnedBookCount = (skillId: string): number => {
    const grades: SkillBookGrade[] = ['LEGEND', 'S', 'A', 'B', 'C'];
    return grades.reduce(
      (sum, g) => sum + (storedTrainingBooks[makeSkillBookKey(skillId, g)] ?? 0),
      0
    );
  };

  const groupedSkills = useMemo(() => {
    const groups: Record<'ATTACK_BUFF' | 'STRATAGEM_CONTROL' | 'DEFENSE_AID', string[]> = {
      ATTACK_BUFF: [],
      STRATAGEM_CONTROL: [],
      DEFENSE_AID: [],
    };
    for (const sid of TRAINING_GROUND_SKILL_IDS) {
      groups[getTrainingSkillCategory(sid)].push(sid);
    }
    return groups;
  }, []);

  const heroEquippedTraining = hero.equippedTrainingSkillIds ?? [];
  const heroLearnedTraining = hero.learnedTrainingSkillIds ?? [];
  const heroEquippedRegular = [
    ...normalizeHeroBaseSkills(hero),
    ...(hero.equippedSkillIds ?? []),
  ];

  // Stat raise calculations synced with 병서
  const ldrSync = getSyncedHeroBookAttrRaises(hero, 'ldr');
  const strSync = getSyncedHeroBookAttrRaises(hero, 'str');
  const intSync = getSyncedHeroBookAttrRaises(hero, 'int');
  const agiSync = getSyncedHeroBookAttrRaises(hero, 'agi');
  const affSync = getSyncedHeroBookAttrRaises(hero, 'aff');

  const trainingAttr = getHeroTrainingAttrBonusForScope(hero, 'TRAINING');
  const baseLdr = (tpl?.baseStats.ldr ?? 70) + (hero.bookBonusStats?.ldr ?? 0) + trainingAttr.ldr;
  const baseStr = (tpl?.baseStats.str ?? 70) + (hero.bookBonusStats?.str ?? 0) + trainingAttr.str;
  const baseInt = (tpl?.baseStats.int ?? 70) + (hero.bookBonusStats?.int ?? 0) + trainingAttr.int;
  const baseAgi = (tpl?.baseStats.agi ?? 70) + (hero.bookBonusStats?.agi ?? 0) + trainingAttr.agi;
  const baseAff = (hero.affection ?? 0) + trainingAttr.aff;
  const fameNeedExp = Math.max(0, 100 - (hero.trainingFameExp ?? 0));
  const expNeed = Math.max(0, 1500 - ((hero.trainingExpBonus ?? 0) % 1500));

  const ownedRosterHeroes = useMemo(() => Object.values(saveSnapshot.roster), [saveSnapshot.roster]);

  return (
    <div
      data-testid="training-nurture-modal"
      className="fixed inset-0 z-50 bg-black/86 flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92%] flex items-stretch gap-2"
      >
        <div className="flex-1 rounded-xl border-2 border-[#B38B4D] bg-gradient-to-b from-[#2E2218] to-[#1B130D] shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-2.5 border-b border-[#6C5030] bg-gradient-to-r from-[#3A281A] via-[#493321] to-[#3A281A] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm sm:text-base font-extrabold text-[#FFE6B0]">육성</span>
              <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#1F2D23] border border-[#5ED098]/60 text-[#86EFAC] font-bold truncate">
                연무장 전용 배양 · 전장/시나리오는 유료 해금 시 적용
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {onSelectHero && ownedRosterHeroes.length > 1 && (
                <select
                  value={hero.id}
                  onChange={(e) => onSelectHero(e.target.value)}
                  className="rounded bg-[#19120C] border border-[#7E5D36] px-2 py-1 text-xs font-bold text-[#FFE8B3]"
                >
                  {ownedRosterHeroes.map((h) => (
                    <option key={h.id} value={h.id}>
                      {HERO_TEMPLATES[h.id]?.name ?? h.id}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                data-testid="nurture-modal-close"
                onClick={onClose}
                className="p-1 rounded-lg text-[#DFC89E] hover:text-white hover:bg-black/30 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Top 3 Tabs + Resource Strip */}
          <div className="px-4 pt-3 pb-2 border-b border-[#4D3822] flex flex-wrap items-center justify-between gap-2 bg-[#231911]">
            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'SKILLS', label: '스킬 육성' },
                  { id: 'FORMATIONS', label: '진형 육성' },
                  { id: 'ATTRS', label: '속성 육성' },
                ] as const
              ).map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-testid={`nurture-tab-${t.id.toLowerCase()}`}
                    onClick={() => setTab(t.id)}
                    className={`px-3.5 py-1.5 rounded-lg border text-xs sm:text-sm font-extrabold cursor-pointer transition-all ${
                      active
                        ? 'bg-gradient-to-b from-[#A88240] to-[#745521] border-[#FFE59E] text-[#FFF8E2] shadow'
                        : 'bg-[#1D150F] border-[#59422A] text-[#C8B28E] hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] font-mono-num text-[#DFCAA2] flex items-center gap-2.5">
              <span>은화 <strong className="text-[#F5C469]">{gold.toLocaleString()}</strong></span>
              <span>연무 증표 <strong className="text-[#5ED098]">{trainingTokens}</strong></span>
            </div>
          </div>

          {localMsg && (
            <div className="mx-4 mt-2 rounded-lg border border-[#D4A853]/70 bg-[#251B12] px-3 py-1.5 text-xs text-[#FFE8B3] flex items-center justify-between gap-2">
              <span>{localMsg}</span>
              <button
                type="button"
                onClick={() => setLocalMsg(null)}
                className="text-[#B8A27E] hover:text-white cursor-pointer"
              >
                닫기
              </button>
            </div>
          )}

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* TAB 1: 스킬 육성 (IMG_8759) */}
            {tab === 'SKILLS' && (
              <>
                <div className="md:col-span-4 rounded-xl bg-[#201710]/90 border border-[#5E452A] p-3 space-y-3">
                  <div className="flex flex-col items-center gap-1.5">
                    <HeroPortrait
                      src={resolveHeroPortraitUrl(hero, {
                        inventory: saveSnapshot.inventory,
                        specialRegiments: saveSnapshot.specialRegiments,
                        fallbackUrl: tpl?.portraitUrl ?? '',
                      })}
                      name={tpl?.name ?? hero.id}
                      element={tpl?.element}
                      promotionTier={hero.promotionTier}
                      size="lg"
                    />
                    <div className="px-4 py-0.5 rounded bg-[#3A281A] border border-[#9B7442] text-xs font-extrabold text-[#FFE9B8]">
                      {tpl?.name ?? hero.id}
                    </div>
                  </div>

                  {/* Equipped Skill Pills */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold text-[#C7B08A]">
                      기본·장수육성 보유 ({heroEquippedRegular.slice(0, 6).length})
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {heroEquippedRegular.slice(0, 6).map((sid) => {
                        const sk = SKILLS[sid];
                        if (!sk) return null;
                        return (
                          <button
                            key={sid}
                            type="button"
                            onClick={() => inspectSkill(sid, hero.skillLevels?.[sid] ?? 1, hero.id)}
                            className="px-1.5 py-1 rounded bg-gradient-to-b from-[#8A3B1E] to-[#5F2510] border border-[#DF8B4F] text-[11px] font-bold text-[#FFF3DC] truncate cursor-pointer"
                          >
                            {sk.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1 border-t border-[#4B3723]">
                    <div className="text-[11px] font-bold text-[#7BE3B0]">
                      연무장 장착 스킬 ({heroEquippedTraining.length}/{MAX_TRAINING_SKILLS})
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {heroEquippedTraining.map((sid) => {
                        const sk = SKILLS[sid] ?? TRAINING_GROUND_SKILLS[sid];
                        if (!sk) return null;
                        const unlocked = Boolean(hero.trainingGlobalUnlockedSkillIds?.includes(sid));
                        const lv = hero.skillLevels?.[sid] ?? 1;
                        const cost = getTrainingSkillGlobalUnlockCost(sid, lv);
                        return (
                          <div
                            key={sid}
                            className="rounded border border-[#C084FC]/70 bg-[#2C193D] p-1.5 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <button
                                type="button"
                                onClick={() => onToggleSkill(hero.id, sid)}
                                className="text-[11px] font-bold text-[#F3E8FF] truncate cursor-pointer hover:underline"
                                title="클릭하여 장착 해제"
                              >
                                {sk.name} ({getSkillGradeBadgeLabel(lv)})
                              </button>
                            </div>
                            {unlocked ? (
                              <div className="text-[9.5px] text-[#86EFAC] font-bold flex items-center gap-0.5">
                                <Unlock className="w-2.5 h-2.5" /> 전장·시나리오 해금됨
                              </div>
                            ) : (
                              <button
                                type="button"
                                data-testid={`nurture-unlock-skill-${sid}`}
                                onClick={() => notify(onUnlockSkillGlobal(hero.id, sid).message)}
                                className="w-full py-0.5 rounded bg-[#4D3418] hover:bg-[#6A4822] border border-[#E5B85C] text-[9.5px] font-bold text-[#FFE29A] cursor-pointer truncate"
                              >
                                전장 해금 ({cost.gold}은·{cost.tokens}표)
                              </button>
                            )}
                          </div>
                        );
                      })}
                      {heroEquippedTraining.length === 0 && (
                        <div className="col-span-2 text-[11px] text-[#8D7B64] py-2">
                          우측에서 스킬을 배양하면 장착됩니다.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-8 rounded-xl bg-[#201710]/90 border border-[#5E452A] p-3 flex flex-col justify-between gap-3">
                  <div className="space-y-3">
                    {/* 커스텀 분류 헤더 (IMG_8759) */}
                    <div className="space-y-2 border-b border-[#4D3822] pb-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {seasonState.customSkillCategories.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setSelectedCustomCatId(cat.id);
                                setEditingCustomCat(false);
                              }}
                              className={`text-xs font-extrabold px-2.5 py-1 rounded border cursor-pointer ${
                                selectedCustomCatId === cat.id
                                  ? 'bg-[#1B3322] border-[#5ED098] text-[#86EFAC]'
                                  : 'bg-[#19120C] border-[#4D3924] text-[#C7B08A]'
                              }`}
                            >
                              {cat.name}
                            </button>
                          ))}
                          <button
                            type="button"
                            data-testid="edit-custom-category"
                            onClick={() => {
                              if (!activeCustomCategory) return;
                              setEditCatName(activeCustomCategory.name);
                              setEditCatSkillIds([...activeCustomCategory.skillIds]);
                              setEditingCustomCat((v) => !v);
                            }}
                            title="커스텀 분류 수정"
                            className="p-1.5 rounded-full bg-[#2E2216] hover:bg-[#443220] border border-[#9B7442] text-[#FFE099] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            data-testid="add-custom-category"
                            onClick={() => {
                              const res = onAddCustomCategory();
                              setSelectedCustomCatId(res.categoryId);
                              notify(res.message);
                            }}
                            title="새 커스텀 분류 추가"
                            className="p-1.5 rounded-full bg-[#2E2216] hover:bg-[#443220] border border-[#9B7442] text-[#FFE099] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {editingCustomCat && activeCustomCategory ? (
                        <div className="rounded-lg bg-[#16100B] border border-[#6E5333] p-2.5 space-y-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editCatName}
                              onChange={(e) => setEditCatName(e.target.value)}
                              className="flex-1 rounded bg-[#231A12] border border-[#6C5030] px-2 py-1 text-xs text-[#FFF3DC]"
                              placeholder="분류명"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const res = onSaveCustomCategory(
                                  activeCustomCategory.id,
                                  editCatName,
                                  editCatSkillIds
                                );
                                setEditingCustomCat(false);
                                notify(res.message);
                              }}
                              className="px-3 py-1 rounded bg-[#2C7B53] text-xs font-bold text-white cursor-pointer"
                            >
                              저장
                            </button>
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                            {TRAINING_GROUND_SKILL_IDS.map((sid) => {
                              const sk = SKILLS[sid] ?? TRAINING_GROUND_SKILLS[sid];
                              if (!sk) return null;
                              const checked = editCatSkillIds.includes(sid);
                              return (
                                <button
                                  key={sid}
                                  type="button"
                                  onClick={() =>
                                    setEditCatSkillIds((prev) =>
                                      prev.includes(sid) ? prev.filter((x) => x !== sid) : [...prev, sid]
                                    )
                                  }
                                  className={`px-2 py-1 rounded border text-[11px] font-bold flex items-center justify-between gap-1 cursor-pointer ${
                                    checked
                                      ? 'bg-[#1D3B29] border-[#5ED098] text-[#86EFAC]'
                                      : 'bg-[#1D150F] border-[#453322] text-[#B8A280]'
                                  }`}
                                >
                                  <span className="truncate">{sk.name}</span>
                                  {checked && <Check className="w-3 h-3 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : activeCustomCategory && activeCustomCategory.skillIds.length > 0 ? (
                        <div className="grid grid-cols-3 gap-2">
                          {activeCustomCategory.skillIds.map((sid) => {
                            const sk = SKILLS[sid] ?? TRAINING_GROUND_SKILLS[sid];
                            if (!sk) return null;
                            const ownedCount = getOwnedBookCount(sid);
                            const isLearned = heroLearnedTraining.includes(sid);
                            return (
                              <button
                                key={sid}
                                type="button"
                                onClick={() =>
                                  notify(
                                    onLearnOrUpgradeSkillDirect(
                                      hero.id,
                                      sid,
                                      ownedCount > 0 ? 'BOOK' : 'BUY'
                                    ).message
                                  )
                                }
                                className="py-1.5 px-2 rounded border border-[#9B7442] bg-[#36281A] hover:brightness-110 text-xs font-bold text-[#FFE8B3] cursor-pointer"
                              >
                                {sk.name} {ownedCount > 0 ? `(${ownedCount})` : isLearned ? '(강화)' : ''}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-xs text-[#9E8B70] py-1">스킬 없음 (우측 연필 아이콘으로 등록)</div>
                      )}
                    </div>

                    {/* Categorized Skill Pools (공격·증익류, 책략·제어류, 방어·보조류) */}
                    {(['ATTACK_BUFF', 'STRATAGEM_CONTROL', 'DEFENSE_AID'] as const).map((catKey) => (
                      <div key={catKey} className="space-y-1.5">
                        <div className="text-center text-xs font-extrabold text-[#FFE2A6] tracking-wide">
                          ── {TRAINING_SKILL_CATEGORY_LABELS[catKey]} ──
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {groupedSkills[catKey].map((sid) => {
                            const sk = SKILLS[sid] ?? TRAINING_GROUND_SKILLS[sid];
                            if (!sk) return null;
                            const ownedCount = getOwnedBookCount(sid);
                            const isLearned = heroLearnedTraining.includes(sid);
                            const isEquipped = heroEquippedTraining.includes(sid);
                            const directCost = getTrainingSkillDirectCost(sid);
                            return (
                              <div
                                key={sid}
                                className={`rounded border p-1.5 flex flex-col justify-between gap-1 ${
                                  isEquipped
                                    ? 'bg-[#253B2C] border-[#5ED098]'
                                    : ownedCount > 0 || isLearned
                                    ? 'bg-[#3B2E1E] border-[#9B7442]'
                                    : 'bg-[#1B140E] border-[#453424]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <button
                                    type="button"
                                    onClick={() => inspectSkill(sid, hero.skillLevels?.[sid] ?? 1, hero.id)}
                                    className="text-xs font-extrabold text-[#FFF3DC] truncate hover:underline cursor-pointer"
                                  >
                                    {sk.name} ({ownedCount})
                                  </button>
                                  {isLearned && (
                                    <button
                                      type="button"
                                      onClick={() => onToggleSkill(hero.id, sid)}
                                      className={`text-[9.5px] px-1.5 py-0.5 rounded font-bold cursor-pointer ${
                                        isEquipped
                                          ? 'bg-[#1D5136] text-[#86EFAC]'
                                          : 'bg-[#2C2117] text-[#DFCAA2]'
                                      }`}
                                    >
                                      {isEquipped ? '장착중' : '장착'}
                                    </button>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  data-testid={`nurture-skill-${sid}`}
                                  onClick={() =>
                                    notify(
                                      onLearnOrUpgradeSkillDirect(
                                        hero.id,
                                        sid,
                                        ownedCount > 0 ? 'BOOK' : 'BUY'
                                      ).message
                                    )
                                  }
                                  className="w-full py-1 rounded bg-[#4A351E] hover:bg-[#5F4528] border border-[#B08448]/80 text-[10px] font-bold text-[#FFE8B3] cursor-pointer truncate"
                                >
                                  {ownedCount > 0
                                    ? isLearned
                                      ? '비서 강화 (1권)'
                                      : '비서 배양 (1권)'
                                    : `${isLearned ? '강화' : '배양'} (${directCost.gold}은·${directCost.tokens}표)`}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#4D3822] text-[11px] text-[#DFCAA2]">
                    무장마다 스킬 {MAX_TRAINING_SKILLS}개를 배양할 수 있습니다. (배양 시 연무장 전용 · 전장/시나리오 공용 적용은 별도 해금 필요)
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: 진형 육성 (IMG_8760) */}
            {tab === 'FORMATIONS' && (
              <>
                <div className="md:col-span-4 rounded-xl bg-[#201710]/90 border border-[#5E452A] p-3 space-y-3">
                  <div className="flex flex-col items-center gap-1.5">
                    <HeroPortrait
                      src={resolveHeroPortraitUrl(hero, {
                        inventory: saveSnapshot.inventory,
                        specialRegiments: saveSnapshot.specialRegiments,
                        fallbackUrl: tpl?.portraitUrl ?? '',
                      })}
                      name={tpl?.name ?? hero.id}
                      element={tpl?.element}
                      promotionTier={hero.promotionTier}
                      size="lg"
                    />
                    <div className="px-4 py-0.5 rounded bg-[#3A281A] border border-[#9B7442] text-xs font-extrabold text-[#FFE9B8]">
                      {tpl?.name ?? hero.id}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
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
                      const isActive = hero.formationId === fid;
                      return (
                        <button
                          key={fid}
                          type="button"
                          onClick={() => inspectFormation(fid)}
                          className={`px-2 py-1.5 rounded border text-xs font-bold flex items-center justify-between gap-1 cursor-pointer ${
                            isActive
                              ? 'bg-[#1D5438] border-[#6EE7B7] text-[#ECFDF5]'
                              : effLv > 0
                              ? 'bg-[#193B52] border-[#60A5FA] text-[#E0F2FE]'
                              : 'bg-[#1A130D] border-[#4A3724] text-[#8D7A63]'
                          }`}
                        >
                          <span className="flex items-center gap-1 truncate">
                            <FormationShapeIcon formationId={fid} active={effLv > 0} className="w-3.5 h-3.5 shrink-0" />
                            <span>{shortName}</span>
                          </span>
                          {tgLv > 0 && (
                            <span className="text-[10px] font-mono-num text-[#FDE68A]">Lv.{tgLv}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="md:col-span-8 rounded-xl bg-[#201710]/90 border border-[#5E452A] p-3 flex flex-col justify-between gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {FORMATION_GRID_ORDER.map((fid) => {
                      const fDef = FORMATIONS[fid];
                      const shortName = fDef.name.split(' ')[0].replace(/진$/, '');
                      const scrollCount = nurtureInventory.formationScrolls[fid] ?? 0;
                      const tgLv = hero.trainingFormationLevels?.[fid] ?? 0;
                      const maxed = tgLv >= MAX_TRAINING_FORMATION_LEVEL;
                      const isGlobalUnlocked =
                        Boolean(hero.trainingGlobalUnlockedFormations?.includes(fid));
                      const globalCost = getTrainingFormationGlobalUnlockCost(fid, Math.max(1, tgLv));
                      const mode: 'SCROLL' | 'BUY' = scrollCount > 0 ? 'SCROLL' : 'BUY';
                      const finRes = getHeroTroopResources(saveSnapshot);
                      const baseGold =
                        mode === 'SCROLL'
                          ? TRAINING_FORMATION_NURTURE_GOLD_COST
                          : TRAINING_FORMATION_SCROLL_SHOP_COST.gold;
                      const baseTokens =
                        mode === 'SCROLL' ? 0 : TRAINING_FORMATION_SCROLL_SHOP_COST.tokens;
                      const finCost = getFormationNurtureFinanceCost(
                        hero.level ?? 1,
                        mode,
                        baseGold,
                        baseTokens,
                        saveSnapshot
                      );
                      const afford = canAffordFinanceCost(saveSnapshot, {
                        gold: finCost.gold,
                        militaryFund: finCost.militaryFund,
                      });
                      const tokenShort = trainingTokens < finCost.tokens;
                      const canNurture = !maxed && afford.ok && !tokenShort;

                      return (
                        <div
                          key={fid}
                          data-testid={`nurture-formation-card-${fid}`}
                          className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 ${
                            tgLv > 0
                              ? 'bg-[#2C2418] border-[#C89B4F]'
                              : scrollCount > 0
                              ? 'bg-[#261D14] border-[#8E6A3D]'
                              : 'bg-[#18120C] border-[#3F2E1E]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-lg border border-[#7E5D36] bg-[#140F0A] flex items-center justify-center shrink-0">
                              <FormationShapeIcon formationId={fid} active={tgLv > 0 || scrollCount > 0} className="w-6 h-6" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-extrabold text-[#FFF3DC] truncate">
                                {shortName}
                                {scrollCount > 0 ? `(${scrollCount})` : ''}
                              </div>
                              <div className="text-[10.5px] font-bold text-[#7BE3B0]">
                                {maxed
                                  ? `최고 Lv.${tgLv}`
                                  : tgLv > 0
                                  ? `( 강화 가능 · Lv.${tgLv}/${MAX_TRAINING_FORMATION_LEVEL} )`
                                  : '( 배양 가능 )'}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1">
                            {!maxed && (
                              <div className="text-[10px] font-mono-num text-[#DFCAA2] flex flex-wrap items-center justify-between gap-1">
                                <span>
                                  은 {finCost.gold}
                                  {finCost.militaryFund > 0 ? ` · 자금 ${finCost.militaryFund}` : ''}
                                  {finCost.tokens > 0 ? ` · 증표 ${finCost.tokens}` : ''}
                                </span>
                                {finCost.warArtDiscountPct > 0 && (
                                  <span className="text-[#7AE0AC]">-{finCost.warArtDiscountPct}%</span>
                                )}
                              </div>
                            )}
                            <button
                              type="button"
                              data-testid={`nurture-formation-btn-${fid}`}
                              disabled={maxed || !canNurture}
                              onClick={() =>
                                notify(onNurtureFormation(hero.id, fid, mode).message)
                              }
                              className={`w-full py-1 rounded text-[11px] font-bold ${
                                maxed
                                  ? 'bg-[#1C3225] text-[#86EFAC] cursor-default'
                                  : canNurture
                                  ? 'bg-[#4C361D] hover:bg-[#624626] border border-[#C89B4F] text-[#FFE8B3] cursor-pointer'
                                  : 'bg-[#251A13] border border-[#5A3F32] text-[#B08D7E] cursor-not-allowed'
                              }`}
                            >
                              {maxed
                                ? '연무 배양 완료'
                                : !canNurture
                                ? `자원 부족 (은 ${finRes.gold} · 자금 ${finRes.militaryFund})`
                                : scrollCount > 0
                                ? `${tgLv === 0 ? '진형서 배양' : '진형서 강화'} (은 ${finCost.gold})`
                                : `${tgLv === 0 ? '즉시 배양' : '즉시 강화'} (은 ${finCost.gold}·자금 ${finCost.militaryFund}·표 ${finCost.tokens})`}
                            </button>

                            {tgLv > 0 && (
                              isGlobalUnlocked ? (
                                <div className="text-center text-[10px] font-bold text-[#86EFAC]">
                                  전장·시나리오 해금 완료
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  data-testid={`unlock-formation-global-${fid}`}
                                  onClick={() =>
                                    notify(onUnlockFormationGlobal(hero.id, fid).message)
                                  }
                                  className="w-full py-1 rounded bg-[#2B2014] hover:bg-[#3F2E1C] border border-[#E5B85C] text-[10px] font-bold text-[#FFE29A] cursor-pointer"
                                >
                                  전장 해금 ({globalCost.gold}은·{globalCost.tokens}표)
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-[#4D3822] text-[11px] text-[#DFCAA2] flex flex-wrap items-center justify-between gap-2">
                    <span>무장 진형 강화하거나 새로운 진형을 배우세요. (연무장 진형 레벨 1~3 배양 · 전장 해금 시 전장·시나리오 적용)</span>
                    <span className="font-mono-num text-[10.5px]">
                      보유: 은전 <strong className="text-[#FFE08A]">{getHeroTroopResources(saveSnapshot).gold.toLocaleString()}</strong> · 군자금{' '}
                      <strong className="text-[#8AC4FF]">{getHeroTroopResources(saveSnapshot).militaryFund.toLocaleString()}</strong> · 증표{' '}
                      <strong className="text-[#7BE3B0]">{trainingTokens.toLocaleString()}</strong>
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* TAB 3: 속성 육성 (IMG_8761) */}
            {tab === 'ATTRS' && (
              <>
                <div className="md:col-span-5 rounded-xl bg-[#201710]/90 border border-[#5E452A] p-3 space-y-3">
                  <div className="flex items-start justify-center gap-3">
                    <div className="flex flex-col items-center gap-1.5">
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(hero, {
                          inventory: saveSnapshot.inventory,
                          specialRegiments: saveSnapshot.specialRegiments,
                          fallbackUrl: tpl?.portraitUrl ?? '',
                        })}
                        name={tpl?.name ?? hero.id}
                        element={tpl?.element}
                        promotionTier={hero.promotionTier}
                        size="lg"
                      />
                      <div className="px-4 py-0.5 rounded bg-[#3A281A] border border-[#9B7442] text-xs font-extrabold text-[#FFE9B8]">
                        {tpl?.name ?? hero.id}
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid="quick-nurture-attrs"
                      onClick={() => notify(onQuickNurtureAttrs(hero.id).message)}
                      className="px-2.5 py-2 rounded-lg bg-[#2D2116] hover:bg-[#3F2E1E] border border-[#C89B4F] flex flex-col items-center gap-1 text-[11px] font-extrabold text-[#FFE29A] cursor-pointer shadow"
                    >
                      <Zap className="w-4 h-4 text-[#FBBF24]" />
                      <span>단축 육성</span>
                    </button>
                  </div>

                  {/* 5 Stat Rows + 명성/경험/병력 */}
                  <div className="divide-y divide-[#493622] border-y border-[#493622] text-xs">
                    {(
                      [
                        {
                          key: 'ldr' as const,
                          label: '통솔',
                          val: baseLdr,
                          sync: ldrSync,
                          tgBonus: hero.trainingAttrBonusStats?.ldr ?? 0,
                          unlocked: Boolean(hero.trainingAttrGlobalUnlocked?.ldr),
                        },
                        {
                          key: 'str' as const,
                          label: '무력',
                          val: baseStr,
                          sync: strSync,
                          tgBonus: hero.trainingAttrBonusStats?.str ?? 0,
                          unlocked: Boolean(hero.trainingAttrGlobalUnlocked?.str),
                        },
                        {
                          key: 'int' as const,
                          label: '지력',
                          val: baseInt,
                          sync: intSync,
                          tgBonus: hero.trainingAttrBonusStats?.int ?? 0,
                          unlocked: Boolean(hero.trainingAttrGlobalUnlocked?.int),
                        },
                        {
                          key: 'agi' as const,
                          label: '정치',
                          val: baseAgi,
                          sync: agiSync,
                          tgBonus: hero.trainingAttrBonusStats?.agi ?? 0,
                          unlocked: Boolean(hero.trainingAttrGlobalUnlocked?.agi),
                        },
                      ] as const
                    ).map((row) => {
                      const cost =
                        row.tgBonus > 0 ? getTrainingAttrGlobalUnlockCost(row.key, row.tgBonus) : null;
                      return (
                        <div key={row.key} className="py-1.5 flex items-center justify-between gap-2">
                          <span className="text-[#C7B08A] font-bold">{row.label}</span>
                          <div className="flex items-center gap-1.5 font-mono-num">
                            <span className="font-black text-[#FFF4DC] tabular-nums">{row.val}</span>
                            <span className="text-[11px] text-[#86EFAC]">
                              ( {row.sync.totalRaises}번 배양 성공 )
                            </span>
                            {row.tgBonus > 0 && (
                              row.unlocked ? (
                                <span className="text-[9.5px] px-1 rounded bg-[#1A3525] text-[#86EFAC]">해금됨</span>
                              ) : (
                                <button
                                  type="button"
                                  data-testid={`unlock-attr-global-${row.key}`}
                                  onClick={() => notify(onUnlockAttrGlobal(hero.id, row.key).message)}
                                  className="text-[9.5px] px-1.5 py-0.5 rounded bg-[#3A2713] border border-[#E5B85C] text-[#FFE099] cursor-pointer"
                                  title={`은화 ${cost?.gold} · 증표 ${cost?.tokens}로 전장 해금`}
                                >
                                  전장 해금
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}

                    <div className="py-1.5 flex items-center justify-between gap-2">
                      <span className="text-[#C7B08A] font-bold">친화</span>
                      <div className="flex items-center gap-1.5 font-mono-num">
                        <span className="font-black text-[#FFF4DC] tabular-nums">{baseAff}</span>
                        <span className="text-[11px] text-[#86EFAC]">
                          ( {affSync.totalRaises}/3 )
                        </span>
                      </div>
                    </div>
                    <div className="py-1.5 flex items-center justify-between gap-2">
                      <span className="text-[#C7B08A] font-bold">명성</span>
                      <span className="font-mono-num text-[#DFCAA2]">레벨업 필요 {fameNeedExp}</span>
                    </div>
                    <div className="py-1.5 flex items-center justify-between gap-2">
                      <span className="text-[#C7B08A] font-bold">경험</span>
                      <span className="font-mono-num text-[#DFCAA2]">레벨업 필요 {expNeed}</span>
                    </div>
                    <div className="py-1.5 flex items-center justify-between gap-2">
                      <span className="text-[#C7B08A] font-bold">병력</span>
                      <span className="font-mono-num font-bold text-[#FFF4DC]">
                        {(baseLdr * 110 + hero.level * 180 + 1500).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 rounded-xl bg-[#201710]/90 border border-[#5E452A] p-3 flex flex-col justify-between gap-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    {TRAINING_ATTR_BOOK_ORDER.map((bid) => {
                      const def = TRAINING_ATTR_BOOK_DEFS[bid];
                      const ownedQty = nurtureInventory.attrBooks[bid] ?? 0;
                      const isCore = def.statKey !== 'fame' && def.statKey !== 'exp';
                      const syncInfo = isCore
                        ? getSyncedHeroBookAttrRaises(hero, def.statKey as 'ldr' | 'str' | 'int' | 'agi' | 'aff')
                        : null;
                      const capped = Boolean(syncInfo && syncInfo.remainingRaises <= 0);
                      const mode: 'OWNED' | 'BUY' = ownedQty > 0 ? 'OWNED' : 'BUY';

                      return (
                        <button
                          key={bid}
                          type="button"
                          data-testid={`attr-book-${bid}`}
                          disabled={capped}
                          onClick={() => notify(onUseAttrBook(hero.id, bid, mode).message)}
                          className={`relative rounded-lg border p-2 text-center transition-all flex flex-col items-center justify-center gap-0.5 ${
                            capped
                              ? 'bg-[#19130D] border-[#382A1D] opacity-45 cursor-not-allowed'
                              : ownedQty > 0
                              ? 'bg-gradient-to-b from-[#694927] to-[#463018] border-[#D4A853] hover:brightness-110 cursor-pointer shadow'
                              : 'bg-gradient-to-b from-[#2E343D] to-[#1E2329] border-[#64748B] hover:brightness-110 cursor-pointer'
                          }`}
                        >
                          {def.tagLabel && (
                            <span className="absolute top-1 left-1 px-1 py-0.2 rounded bg-[#991B1B] text-[9px] font-black text-white">
                              {def.tagLabel}
                            </span>
                          )}
                          <div className="text-xs font-extrabold text-[#FFF3DC]">{def.name}</div>
                          <div className="text-[10.5px] font-mono-num text-[#E2E8F0]">
                            {ownedQty > 0
                              ? `( ${ownedQty} )`
                              : `${def.goldCost}은·${def.tokenCost}표`}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-[#4D3822] text-[11px] text-[#DFCAA2] leading-relaxed">
                    무장의 각 속성은 최대로 3번 키울 수 있고 명성과 경험은 제한이 없습니다.
                    <br />
                    병서 육성 속성은 동기화되며 이미 육성한 횟수를 차지합니다.
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Floating Plan Rail: 방안 불러오기 & 방안 저장 (IMG_8759-8761) */}
        <div className="hidden sm:flex flex-col justify-end pb-8 gap-2.5 shrink-0 w-24">
          <button
            type="button"
            data-testid="training-open-load-plan"
            onClick={() => setPlanDrawerMode((m) => (m === 'LOAD' ? null : 'LOAD'))}
            className="rounded-xl bg-gradient-to-b from-[#3B2A1B] to-[#261B11] hover:brightness-110 border border-[#B38B4D] p-2.5 flex flex-col items-center gap-1 text-[#FFE6B0] shadow-xl cursor-pointer"
          >
            <FolderOpen className="w-6 h-6 text-[#F5C469]" />
            <span className="text-[11px] font-extrabold whitespace-nowrap">방안 불러오기</span>
          </button>
          <button
            type="button"
            data-testid="training-open-save-plan"
            onClick={() => setPlanDrawerMode((m) => (m === 'SAVE' ? null : 'SAVE'))}
            className="rounded-xl bg-gradient-to-b from-[#3B2A1B] to-[#261B11] hover:brightness-110 border border-[#B38B4D] p-2.5 flex flex-col items-center gap-1 text-[#FFE6B0] shadow-xl cursor-pointer"
          >
            <Save className="w-6 h-6 text-[#7BE3B0]" />
            <span className="text-[11px] font-extrabold whitespace-nowrap">방안 저장</span>
          </button>
        </div>

        {/* Save / Load Plan Popover */}
        {planDrawerMode && (
          <div className="fixed inset-0 z-[65] bg-black/86 flex items-center justify-center p-3" onClick={() => setPlanDrawerMode(null)}>
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border-2 border-[#B38B4D] bg-[#241A12] p-4 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#5B442A] pb-2">
                <h4 className="text-sm font-extrabold text-[#FFE6B0]">
                  {planDrawerMode === 'SAVE' ? '현재 연무 편대 육성 방안 저장' : '저장된 육성 방안 불러오기'}
                </h4>
                <button
                  type="button"
                  onClick={() => setPlanDrawerMode(null)}
                  className="text-[#C7B08A] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {planDrawerMode === 'SAVE' ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={newPlanName}
                    onChange={(e) => setNewPlanName(e.target.value)}
                    placeholder={`${seasonState.activeSquadTab}편대 육성 방안`}
                    className="w-full rounded-lg bg-[#16100B] border border-[#6E5333] px-3 py-2 text-xs text-[#FFF3DC]"
                  />
                  <button
                    type="button"
                    data-testid="confirm-save-training-plan"
                    onClick={() => {
                      const res = onSavePlan(newPlanName);
                      setNewPlanName('');
                      setPlanDrawerMode(null);
                      notify(res.message);
                    }}
                    className="w-full py-2 rounded-lg bg-gradient-to-b from-[#3E8F64] to-[#21593A] text-xs font-extrabold text-white cursor-pointer"
                  >
                    현재 편대 저장
                  </button>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {seasonState.savedPlans.length === 0 ? (
                    <p className="text-xs text-[#9E8B70] py-4 text-center">저장된 육성 방안이 없습니다.</p>
                  ) : (
                    seasonState.savedPlans.map((pl) => (
                      <div
                        key={pl.id}
                        className="rounded-lg bg-[#18120C] border border-[#59422A] p-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#FFE8B3] truncate">{pl.name}</div>
                          <div className="text-[10.5px] text-[#B8A280]">
                            편대 {(pl.squadHeroIds ?? Object.keys(pl.heroConfigs)).length}명 · {pl.createdDay}일차 저장
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const res = onLoadPlan(pl.id);
                            setPlanDrawerMode(null);
                            notify(res.message);
                          }}
                          className="px-3 py-1 rounded bg-[#6C4D2B] hover:bg-[#856037] text-xs font-bold text-[#FFF3DC] cursor-pointer"
                        >
                          적용
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
