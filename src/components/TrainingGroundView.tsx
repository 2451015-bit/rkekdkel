import React, { useMemo, useState } from 'react';
import {
  Swords,
  Dices,
  Sparkles,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  ArrowUpCircle,
  Users,
  Layers,
  Flame,
  Compass,
  Package,
  ShoppingBag,
  Lock,
  Unlock,
  Play,
  Castle,
  Store,
  RotateCcw,
  Hammer,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  ENEMY_TEMPLATES,
  FORMATIONS,
  FORMATION_CRAFT_FRAGMENT_COST,
  FORMATION_WEAPON_DEFS,
  GEUKSAL_WEAPON_FRAGMENT_COST,
  GEUKSAL_WEAPON_GOLD_COST,
  GEUK_GRADE_UNLOCK_FRAGMENTS,
  GEUK_GRADE_UNLOCK_GOLD,
  HERO_TEMPLATES,
  ORB_DEFS,
  ORB_GRADES,
  ORB_STAT_BONUS_CAP,
  SKILLS,
  SUPPLY_ART,
} from '../data/gameData';
import {
  MAX_TRAINING_SKILLS,
  TRAINING_GROUND_SKILL_IDS,
  TRAINING_GROUND_SKILLS,
} from '../data/skillExpansionData';
import {
  HERO_STAT_SHOP_ITEMS,
  RPG_TRAIT_DEFS,
  TRAINING_BATTLEFIELDS,
  TRAINING_BATTLEFIELD_BUFFS,
  TRAINING_SUPPLIES,
  getArmyRpgTraitTotals,
  getHeroStatShopCost,
  getRpgTraitUpgradeCost,
} from '../data/trainingOverhaulData';
import {
  CoreStats,
  FormationGradeTier,
  FormationId,
  FormationWeaponId,
  GameSaveState,
  HeroInstance,
  HeroStatShopKey,
  MissionDifficulty,
  OrbBag,
  OrbGrade,
  RpgTraitId,
  SkillBookGrade,
  SkillDef,
  TrainingBattlefieldId,
  TrainingSkillChoiceOption,
  TrainingSkillGachaResult,
  TrainingSupplyId,
} from '../types/game';
import {
  MAX_FORMATION_LEVEL,
  MAX_SKILL_LEVEL,
  TRAINING_GACHA_PRICES,
  TRAINING_SKILL_DRAW_COST,
  calculateHeroCoreAndDerived,
  getArmyFormationWeaponBonuses,
  getFormationGradeDef,
  getFormationUpgradeCost,
  getHeroOrbBonusStats,
  getPromotionLabel,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillBookInitialLevel,
  getSkillEffectDetails,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillMaxLevel,
  getSkillPromoteCost,
  hasSkillLevelSystem,
  normalizeOrbBag,
  parseSkillBookKey,
} from '../utils/combatMath';
import { evaluateFamilyUnion } from '../data/familyUnionData';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { OrbArt } from './OrbArt';
import { FormationShapeIcon } from './BattleFormationSprite';
import { SmartImg } from './SmartImg';

interface TrainingGroundViewProps {
  roster: Record<string, HeroInstance>;
  gold: number;
  fame?: number;
  wood: number;
  stone: number;
  stones: number;
  trainingTokens: number;
  rpgTraitLevels: Partial<Record<RpgTraitId, number>>;
  heroStatShopLevels: Partial<Record<HeroStatShopKey, number>>;
  trainingSupplies: Partial<Record<TrainingSupplyId, number>>;
  activeTrainingSupplyId: TrainingSupplyId | null;
  unlockedFormations: FormationId[];
  formationLevels: Record<FormationId, number>;
  formationFragments?: number;
  formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
  geukUnlockedFormations?: FormationId[];
  formationWeaponLevels?: Partial<Record<FormationWeaponId, number>>;
  formationWeaponGeuksal?: Partial<Record<FormationWeaponId, boolean>>;
  orbBag: OrbBag;
  storedTrainingSkillBooks: Record<string, number>;
  trainingGachaPullCount?: number;
  saveSnapshot: GameSaveState;
  compact?: boolean;
  onLaunchTrainingBattle: (
    battlefieldId: TrainingBattlefieldId,
    overrideDifficulty?: MissionDifficulty
  ) => void;
  onBuyTrainingSupply: (supplyId: TrainingSupplyId) => { ok: boolean; message: string };
  onSelectTrainingSupply: (supplyId: TrainingSupplyId | null) => void;
  onUpgradeRpgTrait: (traitId: RpgTraitId) => { ok: boolean; message: string };
  onBuyHeroStatShopItem: (key: HeroStatShopKey) => { ok: boolean; message: string };
  onUnlockFormation: (fid: FormationId) => { ok: boolean; message: string };
  onUpgradeFormationDoctrine: (fid: FormationId) => void;
  onCraftFormationWithFragments?: (fid: FormationId) => { ok: boolean; message: string };
  onSetFormationGradeTier?: (
    fid: FormationId,
    targetGrade: FormationGradeTier
  ) => { ok: boolean; message: string };
  onConvertFormationWeaponGeuksal?: (
    weaponId: FormationWeaponId | 'ALL'
  ) => { ok: boolean; message: string };
  onUseOrbOnHero: (
    heroId: string,
    grade: OrbGrade,
    stat: keyof CoreStats
  ) => { ok: boolean; gain: number; reason?: string };
  onPullTrainingGacha: (count: 1 | 10) => {
    ok: boolean;
    reason?: string;
    results: TrainingSkillGachaResult[];
  };
  onDrawTrainingSkillChoices?: (heroId: string) => {
    ok: boolean;
    reason?: string;
    choices: TrainingSkillChoiceOption[];
  };
  onConfirmTrainingSkillChoice?: (
    heroId: string,
    choice: TrainingSkillChoiceOption
  ) => { ok: boolean; message: string };
  onUseStoredTrainingBook: (
    skillId: string,
    bookGrade: SkillBookGrade,
    targetHeroId: string
  ) => string;
  onToggleTrainingSkill: (heroId: string, skillId: string) => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onBackToCitadel?: () => void;
  onOpenHeroRoster?: () => void;
  onOpenMarket?: () => void;
  onOpenExpedition?: () => void;
}

type TrainingSubTab = 'BATTLEFIELD' | 'RPG_TRAITS' | 'FORMATIONS' | 'ORB_SHOP' | 'SKILLS';

const SKILL_TYPE_KO: Record<SkillDef['type'], string> = {
  PHYSICAL: '물리',
  STRATAGEM: '책략',
  HEAL: '치유',
  SUPPORT: '보조',
};

const TRAINING_SUPPLY_IDS = Object.keys(TRAINING_SUPPLIES) as TrainingSupplyId[];
const ALL_FORMATION_IDS = Object.keys(FORMATIONS) as FormationId[];

export const TrainingGroundView: React.FC<TrainingGroundViewProps> = ({
  roster,
  gold,
  fame = 0,
  wood,
  stone,
  stones,
  trainingTokens,
  rpgTraitLevels,
  heroStatShopLevels,
  trainingSupplies,
  activeTrainingSupplyId,
  unlockedFormations,
  formationLevels,
  formationFragments = 0,
  formationGrades = {},
  geukUnlockedFormations = [],
  formationWeaponLevels = {},
  formationWeaponGeuksal = {},
  orbBag,
  storedTrainingSkillBooks,
  trainingGachaPullCount = 0,
  saveSnapshot,
  compact = false,
  onLaunchTrainingBattle,
  onBuyTrainingSupply,
  onSelectTrainingSupply,
  onUpgradeRpgTrait,
  onBuyHeroStatShopItem,
  onUnlockFormation,
  onUpgradeFormationDoctrine,
  onCraftFormationWithFragments,
  onSetFormationGradeTier,
  onConvertFormationWeaponGeuksal,
  onUseOrbOnHero,
  onPullTrainingGacha,
  onDrawTrainingSkillChoices,
  onConfirmTrainingSkillChoice,
  onUseStoredTrainingBook,
  onToggleTrainingSkill,
  onUpgradeSkill,
  onBackToCitadel,
  onOpenHeroRoster,
  onOpenMarket,
  onOpenExpedition,
}) => {
  const ownedHeroes = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<TrainingSubTab>('BATTLEFIELD');
  const [eraFilter, setEraFilter] = useState<'ALL' | 'THREE_KINGDOMS' | 'GOGURYEO' | 'WORLD_HISTORY'>('ALL');
  const [bfDiffOverride, setBfDiffOverride] = useState<Record<string, MissionDifficulty>>({});
  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    () => ownedHeroes[0]?.id ?? ''
  );
  const [selectedOrbStat, setSelectedOrbStat] = useState<keyof CoreStats>('str');
  const [gachaResults, setGachaResults] = useState<TrainingSkillGachaResult[]>([]);
  const [pendingSkillChoices, setPendingSkillChoices] = useState<{
    heroId: string;
    choices: TrainingSkillChoiceOption[];
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [teachModalBook, setTeachModalBook] = useState<{
    skillId: string;
    grade: SkillBookGrade;
  } | null>(null);

  const activeHero = roster[selectedHeroId] ?? ownedHeroes[0] ?? null;
  const normalizedOrbBag = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);
  const totalOrbsOwned = useMemo(
    () => ORB_GRADES.reduce((sum, g) => sum + normalizedOrbBag[g], 0),
    [normalizedOrbBag]
  );

  const rpgTotals = useMemo(
    () => getArmyRpgTraitTotals(rpgTraitLevels),
    [rpgTraitLevels]
  );
  const familyUnionEval = useMemo(
    () => evaluateFamilyUnion(saveSnapshot),
    [saveSnapshot]
  );

  const previewHeroDerived = useMemo(() => {
    if (!activeHero) return null;
    const fId = activeHero.formationId ?? saveSnapshot.formationId;
    return calculateHeroCoreAndDerived(activeHero, saveSnapshot.inventory, saveSnapshot.buildings, {
      formationId: fId,
      formationLevel: formationLevels[fId] ?? 1,
      roster,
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
      rpgTraitLevels,
      heroStatShopLevels,
      familyUnionBonuses: familyUnionEval.bonuses,
      formationGrades,
      formationWeaponLevels,
      formationWeaponGeuksal,
      activeTrainingSupplyId: activeTrainingSupplyId ?? undefined,
    });
  }, [
    activeHero,
    saveSnapshot,
    formationLevels,
    formationGrades,
    formationWeaponLevels,
    formationWeaponGeuksal,
    roster,
    rpgTraitLevels,
    heroStatShopLevels,
    familyUnionEval.bonuses,
    activeTrainingSupplyId,
  ]);

  const trainingSkillCatalog = useMemo(
    () =>
      TRAINING_GROUND_SKILL_IDS.map(
        (id) => TRAINING_GROUND_SKILLS[id] ?? SKILLS[id]
      ).filter(Boolean),
    []
  );

  const storedBookEntries = useMemo(() => {
    const list: {
      key: string;
      skillId: string;
      grade: SkillBookGrade;
      count: number;
      skill: SkillDef;
    }[] = [];
    for (const [key, count] of Object.entries(storedTrainingSkillBooks ?? {})) {
      if (!count || count <= 0) continue;
      const parsed = parseSkillBookKey(key);
      if (!parsed) continue;
      const sk = SKILLS[parsed.skillId];
      if (!sk || !TRAINING_GROUND_SKILL_IDS.includes(parsed.skillId)) continue;
      list.push({
        key,
        skillId: parsed.skillId,
        grade: parsed.grade,
        count,
        skill: sk,
      });
    }
    const gradeOrder: SkillBookGrade[] = ['LEGEND', 'S', 'A', 'B', 'C'];
    return list.sort((a, b) => {
      const gDiff = gradeOrder.indexOf(a.grade) - gradeOrder.indexOf(b.grade);
      if (gDiff !== 0) return gDiff;
      return a.skill.name.localeCompare(b.skill.name);
    });
  }, [storedTrainingSkillBooks]);

  const totalStoredTrainingBooks = useMemo(
    () => storedBookEntries.reduce((sum, e) => sum + e.count, 0),
    [storedBookEntries]
  );

  const handleSpinGacha = (count: 1 | 10) => {
    const res = onPullTrainingGacha(count);
    if (!res.ok) {
      setFeedback(res.reason ?? '연무장 스킬 뽑기에 실패했습니다.');
      return;
    }
    setGachaResults(res.results);
    setFeedback(
      `연무장 비전 스킬 ${res.results.length}권을 획득해 연무장 서고에 보관했습니다!`
    );
  };

  const handleDrawThreeChoices = () => {
    if (!activeHero || !onDrawTrainingSkillChoices) return;
    const res = onDrawTrainingSkillChoices(activeHero.id);
    if (!res.ok) {
      setFeedback(res.reason ?? '연무장 비전 선택지 생성에 실패했습니다.');
      return;
    }
    setPendingSkillChoices({ heroId: activeHero.id, choices: res.choices });
    setFeedback(
      `${HERO_TEMPLATES[activeHero.id]?.name ?? activeHero.id}에게 미보유 연무장 비전 ${res.choices.length}종이 제시되었습니다. 원하는 1종을 직접 선택해 습득하세요.`
    );
  };

  const handlePickTrainingChoice = (choice: TrainingSkillChoiceOption) => {
    if (!pendingSkillChoices || !onConfirmTrainingSkillChoice) return;
    const res = onConfirmTrainingSkillChoice(pendingSkillChoices.heroId, choice);
    setFeedback(res.message);
    if (res.ok) {
      setPendingSkillChoices(null);
    }
  };

  return (
    <div
      data-testid="training-ground-view"
      className={compact ? 'space-y-3' : 'space-y-4'}
    >
      {/* Panoramic 연무장 Command Courtyard (IMG_8740 레퍼런스 기반) */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#7C5A34] bg-[#1D150F] shadow-2xl">
        <SmartImg
          src={BACKDROP_WAR_MAP}
          alt="연무장 전경"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(24,16,11,0.78) 0%, rgba(30,20,13,0.62) 55%, rgba(20,14,10,0.92) 100%)',
          }}
        />

        <div className={`relative z-10 ${compact ? 'p-3 space-y-2.5' : 'p-3.5 @xl:p-4 space-y-3'}`}>
          {/* Top Bar: 시즌 효과 + 우측 회수/상점/점장대/치소로 */}
          <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#FFE6B0]">
                <Swords className="w-4 h-4 text-[#F5B041] shrink-0" />
                <span>연무장</span>
                <span className="text-[#8E6A3D]" aria-hidden="true">·</span>
                <span className="text-xs font-semibold text-[#DFCAA2]">이번 시즌 효과</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-num tabular-nums text-[#D4C3A8]">
                <span>회피 +{rpgTotals.evadePct}%</span>
                <span aria-hidden="true">·</span>
                <span>치명 +{rpgTotals.critRatePct}%</span>
                <span aria-hidden="true">·</span>
                <span>경감 +{rpgTotals.dmgReductionPct}%</span>
                {activeTrainingSupplyId && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#7BE3B0] font-bold">
                      {TRAINING_SUPPLIES[activeTrainingSupplyId].name} 장착
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs overflow-x-auto no-scrollbar shrink-0">
              <button
                type="button"
                onClick={() => {
                  onSelectTrainingSupply(null);
                  setFeedback('장착된 연무 보급품을 회수했습니다.');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2B1F15]/90 hover:bg-[#3F2E1F] border border-[#7C5E37] text-[#F5D689] font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>회수</span>
              </button>
              <button
                type="button"
                onClick={() => (onOpenMarket ? onOpenMarket() : setSubTab('ORB_SHOP'))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2B1F15]/90 hover:bg-[#3F2E1F] border border-[#7C5E37] text-[#FFE4A0] font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Store className="w-3.5 h-3.5" />
                <span>상점</span>
              </button>
              {onOpenHeroRoster && (
                <button
                  type="button"
                  onClick={onOpenHeroRoster}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2B1F15]/90 hover:bg-[#3F2E1F] border border-[#7C5E37] text-[#99D6FF] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>점장대</span>
                </button>
              )}
              {onBackToCitadel && (
                <button
                  type="button"
                  data-testid="training-back-to-chiso"
                  onClick={onBackToCitadel}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#6E502A] to-[#4A351B] hover:brightness-110 border border-[#DFB468] text-[#FFF1CF] font-extrabold whitespace-nowrap shrink-0 cursor-pointer shadow"
                >
                  <Castle className="w-3.5 h-3.5" />
                  <span>치소로</span>
                </button>
              )}
            </div>
          </div>

          {/* Center Courtyard Callouts (편대 방안 / 육성 방안 / 화수분 보상 & 보유 재화) */}
          <div className="grid grid-cols-1 @md:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSubTab('FORMATIONS')}
              className={`${compact ? 'p-2' : 'p-2.5'} rounded-xl bg-[#20160F]/88 hover:bg-[#2E2015]/95 border border-[#8E6A3D]/80 text-left flex items-center justify-between gap-2 cursor-pointer transition-colors`}
            >
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#FFE5A8] truncate">편대 방안 · 진형 연마</div>
                <div className="text-[11px] text-[#CEB896] truncate">
                  해금 진형 {unlockedFormations.length}종 · 진형 강화·도해
                </div>
              </div>
              <Compass className="w-4 h-4 sm:w-5 sm:h-5 text-[#F2C15A] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setSubTab('RPG_TRAITS')}
              className={`${compact ? 'p-2' : 'p-2.5'} rounded-xl bg-[#20160F]/88 hover:bg-[#2E2015]/95 border border-[#8E6A3D]/80 text-left flex items-center justify-between gap-2 cursor-pointer transition-colors`}
            >
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#FFE5A8] truncate">육성 방안 · 특성 강화</div>
                <div className="text-[11px] text-[#CEB896] truncate">
                  보유 장수 {ownedHeroes.length}명 · 연무 특성 영구 성장
                </div>
              </div>
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#7BE3B0] shrink-0" />
            </button>

            <div className={`${compact ? 'p-2' : 'p-2.5'} rounded-xl bg-[#1A130D]/90 border border-[#6E5436] flex items-center justify-between gap-2 text-xs font-mono-num`}>
              <div>
                <div className="text-[11px] font-bold text-[#9BE8BA]">화수분 · 연무 증표</div>
                <div
                  data-testid="training-tokens-badge"
                  className="text-sm font-black text-[#5ED098] tabular-nums"
                >
                  {trainingTokens.toLocaleString()} 증표
                </div>
              </div>
              <div className="text-right text-[11px] text-[#D7C3A3] tabular-nums">
                <div>보주 {totalOrbsOwned}개</div>
                <div>비서 {totalStoredTrainingBooks}권</div>
              </div>
            </div>
          </div>

          {/* Sub-tabs */}
          <div className="flex items-center gap-1.5 sm:gap-2 pt-2 border-t border-[#5A3F27] overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'BATTLEFIELD', label: '연무 전장 · 보급품', icon: Flame },
                { id: 'RPG_TRAITS', label: '특성강화 (연마)', icon: ShieldCheck },
                { id: 'FORMATIONS', label: '진형 연마 · 해금', icon: Compass },
                { id: 'ORB_SHOP', label: '보주 각인 · 능력 상점', icon: Sparkles },
                { id: 'SKILLS', label: '비전 스킬 뽑기 · 편성', icon: Dices },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`training-tab-${tab.id.toLowerCase()}`}
                  onClick={() => setSubTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] shadow'
                      : 'bg-[#19120D] border border-[#4E3A26] text-[#D7C4A5] hover:border-[#A47D44]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-[#D4A853]/70 bg-[#251B12] px-3.5 py-2 text-xs text-[#FFE8B3] flex items-center justify-between gap-2">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[#B8A27E] hover:text-white cursor-pointer shrink-0"
          >
            닫기
          </button>
        </div>
      )}

      {/* TAB 1: TRAINING BATTLEFIELDS & EXCLUSIVE SUPPLIES */}
      {subTab === 'BATTLEFIELD' && (
        <div className="space-y-4">
          {/* Training Supplies Strip */}
          <div
            data-testid="training-supplies-panel"
            className="rounded-xl bg-[#1A120D] border border-[#6E5333] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-[#F5B041]" />
                  <span>연무장 전용 보급품 (출정 전 1종 장착)</span>
                </h2>
                <p className="text-[11px] text-[#CBB89A] mt-0.5">
                  연무장 전장에서만 발동하는 전용 군수품입니다. 전투 종료 시 소모되며 다음 출정에 유리한 버프나 연무 증표 추가 획득을 부여합니다.
                </p>
              </div>
              {activeTrainingSupplyId && (
                <button
                  type="button"
                  onClick={() => onSelectTrainingSupply(null)}
                  className="px-2.5 py-1 rounded border border-[#7C603A] bg-[#241A12] hover:bg-[#342519] text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                >
                  장착 해제 ({TRAINING_SUPPLIES[activeTrainingSupplyId].name})
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-4 gap-2.5">
              {TRAINING_SUPPLY_IDS.map((sid) => {
                const sup = TRAINING_SUPPLIES[sid];
                const qty = trainingSupplies[sid] ?? 0;
                const isEquipped = activeTrainingSupplyId === sid;
                const canBuy = gold >= sup.goldCost && trainingTokens >= sup.tokenCost;
                return (
                  <div
                    key={sid}
                    data-testid={`supply-card-${sid}`}
                    className={`rounded-lg border p-3 flex flex-col justify-between gap-2 ${
                      isEquipped
                        ? 'bg-[#172B1F] border-[#5ED098]'
                        : 'bg-[#120D0A] border-[#4A3825]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-[#FAF0DC] truncate">
                          {sup.name}
                        </span>
                        <span className="text-[10.5px] font-mono-num text-[#F5D689] shrink-0">
                          보유 {qty}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#C8B598] leading-snug">{sup.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => {
                          const res = onBuyTrainingSupply(sid);
                          setFeedback(res.message);
                        }}
                        className={`flex-1 py-1.5 rounded text-[11px] font-bold whitespace-nowrap ${
                          canBuy
                            ? 'bg-[#2E2216] hover:bg-[#3F2E1E] border border-[#8F7043] text-[#F5D689] cursor-pointer'
                            : 'bg-[#1B1510] text-[#6D5D4C] cursor-not-allowed'
                        }`}
                      >
                        구매 ({sup.goldCost}은{sup.tokenCost > 0 ? ` · 증표 ${sup.tokenCost}` : ''})
                      </button>
                      <button
                        type="button"
                        disabled={qty <= 0 && !isEquipped}
                        onClick={() => onSelectTrainingSupply(isEquipped ? null : sid)}
                        className={`px-2.5 py-1.5 rounded text-[11px] font-bold whitespace-nowrap ${
                          isEquipped
                            ? 'bg-[#246141] text-[#D7FFE9] cursor-pointer'
                            : qty > 0
                            ? 'bg-[#28486B] hover:bg-[#335C8A] text-white cursor-pointer'
                            : 'bg-[#1B1510] text-[#6D5D4C] cursor-not-allowed'
                        }`}
                      >
                        {isEquipped ? '적용 중' : '장착'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Training Ground Battlefields with Portrait-First Cards, Per-Field Buffs & World History Eras */}
          <div className="space-y-3">
            <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#F5B041] shrink-0" />
                <span>연무장 특수 전장 · 삼국지 · 고구려 & 세계사 명전투 (연무 증표 유일 수급처)</span>
              </h2>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'ALL', label: `전체 (${TRAINING_BATTLEFIELDS.length})` },
                    {
                      id: 'THREE_KINGDOMS',
                      label: `삼국지 대전 (${TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'THREE_KINGDOMS').length})`,
                    },
                    {
                      id: 'GOGURYEO',
                      label: `고구려 (${TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'GOGURYEO').length})`,
                    },
                    {
                      id: 'WORLD_HISTORY',
                      label: `세계사 명전투 (${TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'WORLD_HISTORY').length})`,
                    },
                  ] as const
                ).map((ef) => (
                  <button
                    key={ef.id}
                    type="button"
                    onClick={() => setEraFilter(ef.id)}
                    className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      eraFilter === ef.id
                        ? 'bg-[#D4A853] text-[#17110A]'
                        : 'bg-[#1B130E] border border-[#4E3A26] text-[#D7C3A3] hover:border-[#A47D44]'
                    }`}
                  >
                    {ef.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3.5">
              {TRAINING_BATTLEFIELDS.filter((bf) => eraFilter === 'ALL' || bf.eraCategory === eraFilter).map((bf) => {
                const buff = TRAINING_BATTLEFIELD_BUFFS[bf.buffId];
                const activeSup = activeTrainingSupplyId
                  ? TRAINING_SUPPLIES[activeTrainingSupplyId]
                  : null;
                const bonusTokenPct = activeSup?.tokenYieldBonusPct ?? 0;
                const selectedDiff = (bfDiffOverride[bf.id] ?? bf.difficulty) as MissionDifficulty;
                const scaleMult = selectedDiff > bf.difficulty ? 1 + (selectedDiff - bf.difficulty) * 0.14 : 1;
                const estTokens = Math.round(
                  bf.tokenReward * scaleMult * (1 + bonusTokenPct / 100)
                );
                const estGold = Math.round(bf.goldReward * scaleMult);
                const recommendedLv = bf.recommendedLv + Math.max(0, selectedDiff - bf.difficulty) * 2;
                const enemyNames = [bf.bossId, ...bf.escortIds]
                  .map((eid, idx) =>
                    idx === 0
                      ? bf.bossCustomName ?? (ENEMY_TEMPLATES[eid]?.name ?? eid)
                      : bf.escortCustomNames?.[idx - 1] ?? (ENEMY_TEMPLATES[eid]?.name ?? eid)
                  )
                  .join(' · ');
                const diffOptions = Array.from(
                  new Set<MissionDifficulty>([bf.difficulty, 11, 12, 13, 14, 15].filter((d) => d >= bf.difficulty) as MissionDifficulty[])
                );
                const diffBadgeLabel =
                  selectedDiff >= 15
                    ? '절대극한Ⅴ (Lv.15)'
                    : selectedDiff === 14
                    ? '초월Ⅳ (Lv.14)'
                    : selectedDiff >= 11
                    ? `신화${['Ⅰ', 'Ⅱ', 'Ⅲ'][selectedDiff - 11]} (Lv.${selectedDiff})`
                    : `난이도 ${selectedDiff}`;
                return (
                  <div
                    key={bf.id}
                    data-testid={`training-bf-${bf.id}`}
                    className="rounded-xl border border-[#6E5333] bg-gradient-to-b from-[#1D140E] to-[#130D09] p-3 sm:p-3.5 flex flex-col justify-between gap-3 shadow-lg"
                  >
                    {/* Top Split: Uncropped Portrait Hero Frame + Clean Scenario Identity */}
                    <div className="flex items-stretch gap-3 sm:gap-3.5">
                      <div className="relative w-28 sm:w-32 aspect-[3/4] shrink-0 rounded-xl overflow-hidden border-2 border-[#D4A853]/85 bg-[#120D0A] shadow-[0_10px_24px_rgba(0,0,0,0.75)]">
                        <SmartImg
                          src={bf.imageUrl}
                          alt={bf.name}
                          className="w-full h-full object-cover object-top"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/30 via-transparent to-transparent"
                        />
                      </div>

                      <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5 py-0.5">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold">
                            <span
                              className={
                                bf.eraCategory === 'WORLD_HISTORY'
                                  ? 'text-[#C4B5FD]'
                                  : bf.eraCategory === 'GOGURYEO'
                                  ? 'text-[#7BE3B0]'
                                  : 'text-[#F5D689]'
                              }
                            >
                              {bf.eraLabel}
                            </span>
                            <span className="text-[#6E5940]" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={`font-mono-num tabular-nums ${
                                selectedDiff >= 11 ? 'text-[#FF9E87]' : 'text-[#E7C278]'
                              }`}
                            >
                              {diffBadgeLabel}
                            </span>
                            <span className="text-[#6E5940]" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono-num tabular-nums text-[#DFCAA2]">
                              권장 Lv.{recommendedLv}
                            </span>
                            <span className="text-[#6E5940]" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono-num tabular-nums text-[#7BE3B0]">
                              연무 증표 +{estTokens}
                            </span>
                          </div>

                          <h3 className="text-sm sm:text-base font-extrabold text-[#FFF3D8] leading-snug">
                            {bf.name}
                          </h3>
                          <p className="text-xs font-semibold text-[#E5B85C] leading-snug">
                            {bf.subtitle}
                          </p>
                          <p className="text-[11px] sm:text-xs text-[#D4C3A8] leading-relaxed">
                            {bf.description}
                          </p>
                        </div>

                        <div className="text-[11px] font-mono-num text-[#B5A082] leading-snug pt-0.5">
                          <span className="text-[#9E8B70]">적 편성:</span>{' '}
                          <span className="text-[#E6D6BC]">{enemyNames}</span>
                        </div>
                      </div>
                    </div>

                    {/* Battlefield Buff, Single-Row Difficulty Picker & 44px CTA */}
                    <div className="space-y-2.5">
                      <div className="rounded-lg bg-[#231912] border border-[#8A6736]/60 px-2.5 py-2 space-y-0.5">
                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#F5D689]">
                          <span className="truncate">전장 버프 · {buff.name}</span>
                          <span className="text-[11px] font-mono-num text-[#7DD3FC] shrink-0">
                            {bf.weather}
                          </span>
                        </div>
                        <p className="text-xs text-[#E6DAC5] leading-snug">{buff.summary}</p>
                      </div>

                      {diffOptions.length > 1 && (
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                          <span className="text-[11px] font-semibold text-[#A8967B] whitespace-nowrap shrink-0 mr-0.5">
                            도전 난이도:
                          </span>
                          {diffOptions.map((d) => {
                            const activeD = selectedDiff === d;
                            const label =
                              d === bf.difficulty
                                ? `기본 ${d}`
                                : d === 15
                                ? '절대극한Ⅴ'
                                : d === 14
                                ? '초월Ⅳ'
                                : `신화${['Ⅰ', 'Ⅱ', 'Ⅲ'][d - 11]}`;
                            return (
                              <button
                                key={d}
                                type="button"
                                onClick={() => setBfDiffOverride((prev) => ({ ...prev, [bf.id]: d }))}
                                className={`px-2.5 py-1 min-h-[30px] rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                                  activeD
                                    ? 'bg-[#A83A20] border border-[#FF9E87] text-white'
                                    : 'bg-[#120D0A] border border-[#493725] text-[#C8B59B] hover:text-white'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <button
                        type="button"
                        data-testid={`launch-tb-${bf.id}`}
                        onClick={() => onLaunchTrainingBattle(bf.id, selectedDiff)}
                        className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 active:scale-[0.99] text-[#1A1108] text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shadow"
                      >
                        <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span className="font-mono-num tabular-nums">
                          연무 전장 출정 ({estGold.toLocaleString()}은 · 증표 +{estTokens})
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RPG TRAITS (EXCLUSIVELY UPGRADABLE WITH TRAINING TOKENS) */}
      {subTab === 'RPG_TRAITS' && (
        <div className="grid grid-cols-1 @xl:grid-cols-12 gap-4">
          <div className="@xl:col-span-8 rounded-xl bg-[#1A120D] border border-[#5C4429] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4D3A27] pb-2.5">
              <div>
                <h2 className="text-sm font-extrabold text-[#FFF1D6] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#5ED098]" />
                  <span>전군 특성강화 연마 (전용 재화: 연무 증표 전용)</span>
                </h2>
                <p className="text-[11px] text-[#C8B598] mt-0.5">
                  회피·치명타·마법방어력·피해 리덕션·스턴 저항·스턴 적중·전투 흡혈 등 전투 특성강화는 오직 연무장 전장에서 얻는 [연무 증표]로만 올릴 수 있습니다.
                </p>
              </div>
              <div className="rounded-lg bg-[#11241A] border border-[#5ED098]/70 px-3 py-1.5 text-xs font-mono-num">
                보유 증표 <strong className="text-[#5ED098] tabular-nums">{trainingTokens}</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
              {RPG_TRAIT_DEFS.map((def) => {
                const tid = def.id;
                const lv = rpgTraitLevels[tid] ?? 0;
                const maxed = lv >= def.maxLevel;
                const tokenCost = getRpgTraitUpgradeCost(tid, lv);
                const canUp = tokenCost !== null && trainingTokens >= tokenCost;
                const curVal = Math.round(lv * def.perLevelBonus * 10) / 10;

                return (
                  <div
                    key={tid}
                    data-testid={`rpg-trait-${tid}`}
                    className="rounded-lg bg-[#120D0A] border border-[#4D3B28] p-3 flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#FFF1D6]">
                          {def.name}
                        </span>
                        <span className="text-[11px] font-mono-num font-bold text-[#5ED098] tabular-nums">
                          Lv.{lv}/{def.maxLevel} (+{curVal}
                          {def.unitSuffix})
                        </span>
                      </div>
                      <p className="text-[11px] text-[#B9A486]">{def.description}</p>
                      <div className="w-full h-1.5 rounded-full bg-[#241A12] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#34D399] to-[#F5B041]"
                          style={{ width: `${Math.min(100, (lv / def.maxLevel) * 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[10.5px] font-mono-num text-[#DFC8AA]">
                        단계당 +{def.perLevelBonus}
                        {def.unitSuffix}
                      </span>
                      {maxed ? (
                        <span className="px-2.5 py-1 rounded bg-[#23392D] text-[11px] font-bold text-[#86EFAC]">
                          MAX 달성
                        </span>
                      ) : (
                        <button
                          type="button"
                          data-testid={`upgrade-rpg-trait-${tid}`}
                          disabled={!canUp}
                          onClick={() => {
                            const res = onUpgradeRpgTrait(tid);
                            setFeedback(res.message);
                          }}
                          className={`px-3 py-1 rounded text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                            canUp
                              ? 'bg-[#216141] hover:bg-[#2B7B53] border border-[#5ED098]/70 text-[#E6FFF1]'
                              : 'bg-[#1D1611] text-[#6B5D4D] cursor-not-allowed'
                          }`}
                        >
                          강화 (증표 {tokenCost})
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Hero RPG Stat Preview */}
          <div className="@xl:col-span-4 rounded-xl bg-[#1A120D] border border-[#5C4429] p-4 space-y-3">
            <div className="text-xs font-extrabold text-[#F5D689] flex items-center justify-between">
              <span>실전 특성 적용 미리보기</span>
              <select
                value={activeHero?.id ?? ''}
                onChange={(e) => setSelectedHeroId(e.target.value)}
                className="rounded bg-[#120D0A] border border-[#5C4429] px-2 py-1 text-[11px] text-[#FAF0DC]"
              >
                {ownedHeroes.map((h) => (
                  <option key={h.id} value={h.id}>
                    {HERO_TEMPLATES[h.id]?.name ?? h.id}
                  </option>
                ))}
              </select>
            </div>

            {activeHero && previewHeroDerived && (
              <div className="space-y-2 text-xs font-mono-num">
                <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#120D0A] border border-[#423222]">
                  <HeroPortrait
                    src={HERO_TEMPLATES[activeHero.id]?.portraitUrl ?? ''}
                    name={HERO_TEMPLATES[activeHero.id]?.name ?? activeHero.id}
                    promotionTier={activeHero.promotionTier}
                    size="xs"
                  />
                  <div>
                    <div className="font-bold text-[#FFF1D6]">
                      {HERO_TEMPLATES[activeHero.id]?.name}
                    </div>
                    <div className="text-[10.5px] text-[#A99579]">
                      공 {previewHeroDerived.derived.atk} · 책 {previewHeroDerived.derived.mag} · 방 {previewHeroDerived.derived.def}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px] tabular-nums">
                  <div className="p-2 rounded bg-[#120D0A] border border-[#3C2D1F]">
                    <div className="text-[#A89477]">회피율</div>
                    <div className="font-bold text-[#7DD3FC]">
                      {previewHeroDerived.derived.evadeRate}%
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#120D0A] border border-[#3C2D1F]">
                    <div className="text-[#A89477]">치명 확률 / 피해</div>
                    <div className="font-bold text-[#F5C469]">
                      {previewHeroDerived.derived.critRate}% / {previewHeroDerived.derived.critDmgPct}%
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#120D0A] border border-[#3C2D1F]">
                    <div className="text-[#A89477]">마법 방어력</div>
                    <div className="font-bold text-[#C794F0]">
                      {previewHeroDerived.derived.magDef}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#120D0A] border border-[#3C2D1F]">
                    <div className="text-[#A89477]">피해 리덕션</div>
                    <div className="font-bold text-[#5ED098]">
                      {previewHeroDerived.derived.dmgReductionPct}%
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#120D0A] border border-[#3C2D1F]">
                    <div className="text-[#A89477]">스턴 적중</div>
                    <div className="font-bold text-[#FFA598]">
                      +{previewHeroDerived.derived.stunAccuracyPct}%
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#120D0A] border border-[#3C2D1F]">
                    <div className="text-[#A89477]">스턴 저항</div>
                    <div className="font-bold text-[#86EFAC]">
                      {previewHeroDerived.derived.stunResistPct}%
                    </div>
                  </div>
                </div>

                <div className="p-2 rounded bg-[#14231B] border border-[#447D5B] text-[11px] flex items-center justify-between">
                  <span className="text-[#B8EAD0]">전투 피해 흡혈</span>
                  <strong className="text-[#5ED098]">+{rpgTotals.lifeStealPct}%</strong>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FORMATION LEVELING, JIN/GEUK GRADE, FRAGMENT CRAFTING & GEUKSAL WEAPONS */}
      {subTab === 'FORMATIONS' && (
        <div
          data-testid="training-formations-panel"
          className="rounded-xl bg-[#1A120D] border border-[#5C4429] p-4 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4D3A27] pb-2.5">
            <div>
              <h2 className="text-sm font-extrabold text-[#FFF1D6] flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#F5B041]" />
                <span>진형 진(眞)·극(極) 등급 전환 · 조각 제작 · Lv 연마</span>
              </h2>
              <p className="text-[11px] text-[#C8B598] mt-0.5">
                뽑기에서 얻은 진형 조각으로 미해금 진형을 제작하고, 극(極) 등급 개방 시 기존 진(眞) 진형보다 소폭(+2.5%·치명+1) 강화됩니다.
              </p>
            </div>
            <div className="text-xs font-mono-num text-[#DFC8AA]">
              은화 <strong className="text-[#F5C469]">{gold.toLocaleString()}</strong> · 목재{' '}
              <strong className="text-[#9BE8BA]">{wood}</strong> · 석재{' '}
              <strong className="text-[#B3D7FF]">{stone}</strong> · 증표{' '}
              <strong className="text-[#5ED098]">{trainingTokens}</strong> · 진형 조각{' '}
              <strong data-testid="training-formation-fragments" className="text-[#FDE047]">{formationFragments}</strong>개
            </div>
          </div>

          <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-3">
            {ALL_FORMATION_IDS.map((fid) => {
              const f = FORMATIONS[fid];
              const isUnlocked = unlockedFormations.includes(fid);
              const fLv = formationLevels[fid] ?? 1;
              const fGrade = getFormationGradeDef(fLv);
              const gradeTier: FormationGradeTier = formationGrades[fid] ?? 'JIN';
              const isGeukUnlocked = geukUnlockedFormations.includes(fid);
              const isArcane =
                fid === 'BAGUA' ||
                fid === 'BAISHUI' ||
                fid === 'HEXAGRAM' ||
                fid === 'IRON_BUCKET';
              const craftFragCost = isArcane
                ? FORMATION_CRAFT_FRAGMENT_COST + 10
                : FORMATION_CRAFT_FRAGMENT_COST;
              const canCraftWithFrags = !isUnlocked && formationFragments >= craftFragCost;
              const nextGrade =
                fLv < MAX_FORMATION_LEVEL ? getFormationGradeDef(fLv + 1) : null;
              const upCost = getFormationUpgradeCost(fLv);
              const canUpgrade =
                isUnlocked &&
                upCost !== null &&
                gold >= upCost.gold &&
                wood >= upCost.wood &&
                stone >= upCost.stone;
              const unlockGold = 1200;
              const unlockTokens = 25;
              const canUnlock = !isUnlocked && gold >= unlockGold && trainingTokens >= unlockTokens;
              const canUnlockOrSwitchGeuk =
                isUnlocked &&
                (isGeukUnlocked ||
                  (gold >= GEUK_GRADE_UNLOCK_GOLD &&
                    formationFragments >= GEUK_GRADE_UNLOCK_FRAGMENTS));

              return (
                <div
                  key={fid}
                  data-testid={`training-formation-${fid}`}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                    isUnlocked
                      ? gradeTier === 'GEUK'
                        ? 'bg-[#17120C] border-[#D4A853]'
                        : 'bg-[#120D0A] border-[#5E4730]'
                      : 'bg-[#171215] border-[#5B4578]/75'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <FormationShapeIcon formationId={fid} active={gradeTier === 'GEUK'} className="w-7 h-7 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#FFF1D6] flex items-center gap-1.5 flex-wrap">
                            <span className="truncate">{f.name}</span>
                            {isUnlocked ? (
                              <>
                                <span
                                  className="text-[10.5px] font-mono-num font-black"
                                  style={{ color: fGrade.color }}
                                >
                                  {fGrade.grade} (Lv.{fLv})
                                </span>
                                <span
                                  className={`text-[10px] font-black px-1.5 py-0.5 rounded border ${
                                    gradeTier === 'GEUK'
                                      ? 'bg-[#362510] border-[#F5C469] text-[#FFE08A]'
                                      : 'bg-[#1A1612] border-[#6E5333] text-[#DFC8AA]'
                                  }`}
                                >
                                  {gradeTier === 'GEUK' ? '극(極)' : '진(眞)'}
                                </span>
                              </>
                            ) : (
                              <span className="text-[10px] font-bold text-[#D8B4FE] inline-flex items-center gap-0.5">
                                <Lock className="w-3 h-3" /> 미해금
                              </span>
                            )}
                          </div>
                          <div className="text-[10.5px] text-[#E0B96B]">{f.roleTag}</div>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#CBB89A] leading-snug">{f.description}</p>
                    <div className="text-[10.5px] text-[#86EFAC]">
                      상성 우위: {f.beatsList.map((id) => FORMATIONS[id].name).join(' · ')}
                    </div>
                    <div className="text-[10.5px] text-[#A8C9F0]">
                      {f.frontBonusLabel} / {f.backBonusLabel}
                    </div>
                  </div>

                  {!isUnlocked ? (
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        data-testid={`craft-formation-${fid}`}
                        disabled={!canCraftWithFrags || !onCraftFormationWithFragments}
                        onClick={() => {
                          if (!onCraftFormationWithFragments) return;
                          const res = onCraftFormationWithFragments(fid);
                          setFeedback(res.message);
                        }}
                        className={`w-full py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                          canCraftWithFrags && onCraftFormationWithFragments
                            ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] cursor-pointer shadow'
                            : 'bg-[#1B1510] border border-[#3E3022] text-[#7D6C58] cursor-not-allowed'
                        }`}
                      >
                        <Hammer className="w-3.5 h-3.5" />
                        <span>조각 제작 (조각 {craftFragCost}개)</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`unlock-formation-${fid}`}
                        disabled={!canUnlock}
                        onClick={() => {
                          const res = onUnlockFormation(fid);
                          setFeedback(res.message);
                        }}
                        className={`w-full py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                          canUnlock
                            ? 'bg-[#4C2C7A] hover:bg-[#5E3796] border border-[#C084FC] text-white cursor-pointer'
                            : 'bg-[#1D1724] text-[#7D6E91] cursor-not-allowed'
                        }`}
                      >
                        <Unlock className="w-3.5 h-3.5" />
                        <span>증표 해금 ({unlockGold}은 · 증표 {unlockTokens})</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {/* 진 / 극 등급 전환 */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          data-testid={`formation-grade-jin-${fid}`}
                          disabled={!onSetFormationGradeTier || gradeTier === 'JIN'}
                          onClick={() => {
                            if (!onSetFormationGradeTier) return;
                            const res = onSetFormationGradeTier(fid, 'JIN');
                            setFeedback(res.message);
                          }}
                          className={`py-1 px-2 rounded text-[11px] font-bold border whitespace-nowrap ${
                            gradeTier === 'JIN'
                              ? 'bg-[#2C2117] border-[#D4A853] text-[#FFF3D6]'
                              : 'bg-[#15100C] hover:bg-[#241B13] border-[#4A3828] text-[#CBB89A] cursor-pointer'
                          }`}
                        >
                          진(眞) 등급
                        </button>
                        <button
                          type="button"
                          data-testid={`formation-grade-geuk-${fid}`}
                          disabled={!onSetFormationGradeTier || gradeTier === 'GEUK' || !canUnlockOrSwitchGeuk}
                          onClick={() => {
                            if (!onSetFormationGradeTier) return;
                            const res = onSetFormationGradeTier(fid, 'GEUK');
                            setFeedback(res.message);
                          }}
                          className={`py-1 px-2 rounded text-[11px] font-bold border whitespace-nowrap ${
                            gradeTier === 'GEUK'
                              ? 'bg-[#422D12] border-[#F5C469] text-[#FFE08A]'
                              : canUnlockOrSwitchGeuk
                              ? 'bg-[#2B1F11] hover:bg-[#3F2C17] border-[#B88635] text-[#F5D689] cursor-pointer'
                              : 'bg-[#15110E] border-[#33271D] text-[#70604E] cursor-not-allowed'
                          }`}
                        >
                          {isGeukUnlocked
                            ? gradeTier === 'GEUK'
                              ? '극(極) 적용 중'
                              : '극(極) 전환'
                            : `극 개방 (${GEUK_GRADE_UNLOCK_GOLD}은·조각${GEUK_GRADE_UNLOCK_FRAGMENTS})`}
                        </button>
                      </div>

                      {upCost && nextGrade ? (
                        <button
                          type="button"
                          data-testid={`upgrade-formation-${fid}`}
                          disabled={!canUpgrade}
                          onClick={() => {
                            onUpgradeFormationDoctrine(fid);
                            setFeedback(`${f.name} 진형이 ${nextGrade.grade}등급(Lv.${fLv + 1})으로 승급했습니다.`);
                          }}
                          className={`w-full py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                            canUpgrade
                              ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer'
                              : 'bg-[#1C1611] text-[#6E5D4C] cursor-not-allowed'
                          }`}
                        >
                          {nextGrade.grade}등급 연마 ({upCost.gold}은 · {upCost.wood}목 · {upCost.stone}석)
                        </button>
                      ) : (
                        <div className="w-full py-1.5 rounded-lg bg-[#2A2012] border border-[#E5BC66]/60 text-center text-xs font-extrabold text-[#F5C469]">
                          SS 최고 등급 연마 완료
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 진형 극살류 무기 제작/변환 공방 */}
          {(() => {
            const weaponBonusSummary = getArmyFormationWeaponBonuses(
              formationWeaponLevels,
              saveSnapshot.formationId,
              formationWeaponGeuksal
            );
            const remainingGeuksal = FORMATION_WEAPON_DEFS.filter(
              (w) => !formationWeaponGeuksal[w.id]
            );
            const allFragCost =
              remainingGeuksal.length * Math.max(10, GEUKSAL_WEAPON_FRAGMENT_COST - 3);
            const allGoldCost =
              remainingGeuksal.length * Math.max(750, GEUKSAL_WEAPON_GOLD_COST - 200);
            const canConvertAll =
              Boolean(onConvertFormationWeaponGeuksal) &&
              remainingGeuksal.length > 0 &&
              formationFragments >= allFragCost &&
              gold >= allGoldCost;

            return (
              <div
                data-testid="training-geuksal-weapons"
                className="rounded-xl bg-[#14100C] border-2 border-[#7E5333] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3222] pb-2.5">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#FFE4B5] flex items-center gap-1.5">
                      <Hammer className="w-4 h-4 text-[#FF8C5A]" />
                      <span>진형 극살류(極殺流) 무기 변환 공방 ({weaponBonusSummary.geuksalCount}/{FORMATION_WEAPON_DEFS.length}종)</span>
                    </h3>
                    <p className="text-[11px] text-[#CBB89A] mt-0.5">
                      진형 조각을 소모해 모든 진형 무기를 극살류 형태로 변환합니다. 변환된 무기는 공명 위력이 1.28배 강화되고 치명 +1.0% · 방관 +1.5%가 추가됩니다.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="convert-geuksal-all"
                    disabled={!canConvertAll}
                    onClick={() => {
                      if (!onConvertFormationWeaponGeuksal) return;
                      const res = onConvertFormationWeaponGeuksal('ALL');
                      setFeedback(res.message);
                    }}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap border ${
                      remainingGeuksal.length === 0
                        ? 'bg-[#251E12] border-[#E5BC66]/70 text-[#F5D689] cursor-default'
                        : canConvertAll
                        ? 'bg-gradient-to-b from-[#B93C2C] to-[#7A2016] hover:brightness-110 border-[#FCA5A5] text-[#FFF3EC] cursor-pointer shadow'
                        : 'bg-[#1D1514] border-[#3F2B28] text-[#7D6662] cursor-not-allowed'
                    }`}
                  >
                    {remainingGeuksal.length === 0
                      ? '전 진형 무기 극살류 변환 완료'
                      : `전 종 일괄 극살 변환 (조각 ${allFragCost} · ${allGoldCost.toLocaleString()}은)`}
                  </button>
                </div>

                <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-4 gap-2.5">
                  {FORMATION_WEAPON_DEFS.map((w) => {
                    const isConverted = Boolean(formationWeaponGeuksal[w.id]);
                    const wLv = formationWeaponLevels[w.id] ?? 0;
                    const canConvert =
                      Boolean(onConvertFormationWeaponGeuksal) &&
                      !isConverted &&
                      formationFragments >= GEUKSAL_WEAPON_FRAGMENT_COST &&
                      gold >= GEUKSAL_WEAPON_GOLD_COST;
                    const matchedLabels = w.matchedFormations
                      .map((fid) => FORMATIONS[fid]?.name.split(' ')[0] ?? fid)
                      .join('·');

                    return (
                      <div
                        key={w.id}
                        data-testid={`geuksal-weapon-${w.id}`}
                        className={`rounded-lg border p-3 flex flex-col justify-between gap-2 ${
                          isConverted
                            ? 'bg-gradient-to-b from-[#2A1715] to-[#1A100F] border-[#E86D52]'
                            : 'bg-[#19130E] border-[#4A3828]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-extrabold text-[#FFF3D6] truncate">
                              {isConverted ? `극살 · ${w.name}` : w.name}
                            </span>
                            <span
                              className={`text-[10px] font-mono-num font-bold px-1.5 py-0.5 rounded shrink-0 ${
                                isConverted
                                  ? 'bg-[#4E1E17] text-[#FFA896]'
                                  : 'bg-[#120D09] text-[#A89780]'
                              }`}
                            >
                              {isConverted ? `극살 Lv.${wLv}` : `일반 Lv.${wLv}`}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-[#E5BC66]">공명 진형: {matchedLabels}</div>
                          <p className="text-[10.5px] text-[#C8B598] leading-snug">{w.description}</p>
                        </div>

                        <button
                          type="button"
                          data-testid={`convert-geuksal-${w.id}`}
                          disabled={!canConvert}
                          onClick={() => {
                            if (!onConvertFormationWeaponGeuksal) return;
                            const res = onConvertFormationWeaponGeuksal(w.id);
                            setFeedback(res.message);
                          }}
                          className={`w-full py-1.5 px-2 rounded-lg text-[11px] font-bold border whitespace-nowrap ${
                            isConverted
                              ? 'bg-[#2B1B18] border-[#E86D52]/70 text-[#FFB8A8] cursor-default'
                              : canConvert
                              ? 'bg-[#8F2B1E] hover:bg-[#B03526] border-[#FCA5A5]/70 text-white cursor-pointer'
                              : 'bg-[#171210] border-[#382C26] text-[#7D6C58] cursor-not-allowed'
                          }`}
                        >
                          {isConverted
                            ? '극살류 형태 적용 중'
                            : `극살류 변환 (조각 ${GEUKSAL_WEAPON_FRAGMENT_COST} · ${GEUKSAL_WEAPON_GOLD_COST.toLocaleString()}은)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 4: ORB ENGRAVING (MOVED FROM ROSTER) + HERO CAPABILITY SHOP */}
      {subTab === 'ORB_SHOP' && (
        <div className="grid grid-cols-1 @xl:grid-cols-12 gap-4">
          {/* Orb Engraving Panel */}
          <div
            data-testid="training-orb-panel"
            className="@xl:col-span-6 rounded-xl bg-[#1A1524] border border-[#6E4D99] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4B366B] pb-2.5">
              <div>
                <h2 className="text-sm font-extrabold text-[#F3E8FF] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#C084FC]" />
                  <span>성혼보주 각인 (장수 능력치 영구 강화)</span>
                </h2>
                <p className="text-[11px] text-[#C8B4E3] mt-0.5">
                  보유한 성혼보주를 장수에게 각인해 무력·지력·통솔·민첩을 영구 강화합니다.
                </p>
              </div>
              <span className="text-xs font-mono-num font-bold text-[#E9D5FF]">
                보유 {totalOrbsOwned}개
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#D8B4FE]">각인 대상:</span>
              <select
                value={activeHero?.id ?? ''}
                onChange={(e) => setSelectedHeroId(e.target.value)}
                className="flex-1 rounded-lg bg-[#120E1A] border border-[#5B4578] px-2.5 py-1.5 text-xs font-bold text-[#FAF5FF]"
              >
                {ownedHeroes.map((h) => (
                  <option key={h.id} value={h.id}>
                    {HERO_TEMPLATES[h.id]?.name ?? h.id} ({getPromotionLabel(h.promotionTier ?? 0)})
                  </option>
                ))}
              </select>
            </div>

            {activeHero && (() => {
              const orbBonus = getHeroOrbBonusStats(activeHero);
              const tpl = HERO_TEMPLATES[activeHero.id];
              return (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 @sm:grid-cols-4 gap-1.5">
                    {(
                      [
                        { key: 'str', label: '무력' },
                        { key: 'int', label: '지력' },
                        { key: 'ldr', label: '통솔' },
                        { key: 'agi', label: '민첩' },
                      ] as const
                    ).map((st) => {
                      const active = selectedOrbStat === st.key;
                      return (
                        <button
                          key={st.key}
                          type="button"
                          data-testid={`training-orb-stat-${st.key}`}
                          onClick={() => setSelectedOrbStat(st.key)}
                          className={`py-2 px-2 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#4C2C7A] border-[#C084FC] text-white'
                              : 'bg-[#120E1A] border-[#3F2E59] text-[#C4B5DC]'
                          }`}
                        >
                          {st.label} {orbBonus[st.key]}/{ORB_STAT_BONUS_CAP}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 @sm:grid-cols-5 gap-2">
                    {ORB_GRADES.map((grade) => {
                      const def = ORB_DEFS[grade];
                      const qty = normalizedOrbBag[grade];
                      const headroom = ORB_STAT_BONUS_CAP - orbBonus[selectedOrbStat];
                      const canUse = qty > 0 && headroom > 0;
                      return (
                        <button
                          key={grade}
                          type="button"
                          data-testid={`training-use-orb-${grade}`}
                          disabled={!canUse}
                          onClick={() => {
                            const res = onUseOrbOnHero(
                              activeHero.id,
                              grade,
                              selectedOrbStat
                            );
                            if (res.ok) {
                              setFeedback(
                                `${tpl?.name ?? activeHero.id} 능력치 +${res.gain} 영구 각인! (${def.name})`
                              );
                            } else {
                              setFeedback(res.reason ?? '보주를 사용할 수 없습니다.');
                            }
                          }}
                          className={`p-2 rounded-lg border flex flex-col items-center text-center gap-1 ${
                            canUse
                              ? 'bg-[#261B38] hover:bg-[#362750] border-[#A855F7]/75 cursor-pointer'
                              : 'bg-[#14101D] border-[#2C243B] opacity-50 cursor-not-allowed'
                          }`}
                        >
                          <OrbArt grade={grade} size="xs" />
                          <span className="text-[10.5px] font-bold text-[#F3E8FF] leading-tight">
                            {def.name.replace(' 성혼보주', '')} +{def.statGain}
                          </span>
                          <span className="text-[10px] font-mono-num text-[#FDE047]">
                            {qty}개
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Permanent Hero Stat Enhancement Shop */}
          <div
            data-testid="training-stat-shop-panel"
            className="@xl:col-span-6 rounded-xl bg-[#1A120D] border border-[#6E5333] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4D3A27] pb-2.5">
              <div>
                <h2 className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-[#F5B041]" />
                  <span>장수 능력 영구 강화 상점</span>
                </h2>
                <p className="text-[11px] text-[#C8B598] mt-0.5">
                  아군 모든 장수의 기본·전투 능력치를 영구적으로 끌어올리는 군부 비전 교본입니다.
                </p>
              </div>
              <span className="text-xs font-mono-num text-[#F5C469]">
                은화 {gold.toLocaleString()} · 위명 {fame.toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2.5">
              {HERO_STAT_SHOP_ITEMS.map((item) => {
                const lv = heroStatShopLevels[item.key] ?? 0;
                const cost = getHeroStatShopCost(item.key, lv);
                const maxed = cost === null;
                const canBuy =
                  cost !== null &&
                  gold >= cost.gold &&
                  fame >= cost.fame;
                return (
                  <div
                    key={item.key}
                    data-testid={`stat-shop-${item.key}`}
                    className="rounded-lg bg-[#120D0A] border border-[#4D3B28] p-3 flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-[#FFF1D6]">
                          {item.name}
                        </span>
                        <span className="text-[10.5px] font-mono-num font-bold text-[#F5D689]">
                          Lv.{lv}/{item.maxLevel}
                        </span>
                      </div>
                      <div className="text-[10.5px] font-bold text-[#75D488]">
                        {item.perLevelLabel} (누적 +{lv * item.perLevelAmount})
                      </div>
                      <p className="text-[11px] text-[#B9A486]">{item.description}</p>
                    </div>
                    {maxed ? (
                      <div className="py-1 text-center rounded bg-[#23392D] text-[11px] font-bold text-[#86EFAC]">
                        최대 강화 완료
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => {
                          const res = onBuyHeroStatShopItem(item.key);
                          setFeedback(res.message);
                        }}
                        className={`w-full py-1.5 rounded text-[11px] font-bold whitespace-nowrap ${
                          canBuy
                            ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer'
                            : 'bg-[#1D1611] text-[#6B5D4D] cursor-not-allowed'
                        }`}
                      >
                        구매 ({cost.gold}은 · 위명 {cost.fame})
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: TRAINING GROUND SKILL 3-PICK-1 & LOADOUT */}
      {subTab === 'SKILLS' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#1D130E] border border-[#7A5934] p-4 space-y-3">
            {onDrawTrainingSkillChoices ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#F5B041]" />
                      연무장 실전 비전 수련 ({trainingSkillCatalog.length}종 · 누적 {trainingGachaPullCount}회)
                    </div>
                    <p className="text-[11px] text-[#D2BEA0]">
                      은화 {TRAINING_SKILL_DRAW_COST.gold.toLocaleString()} + 연무 증표 {TRAINING_SKILL_DRAW_COST.trainingTokens}개를 소모해 선택 장수가 미보유한 연무장 스킬 3종을 제시받고 1종을 직접 선택해 습득합니다. (최대 {MAX_TRAINING_SKILLS}슬롯 장착)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="rounded-lg bg-[#120D0A] border border-[#5A422B] px-2.5 py-1.5 text-[11px] font-mono-num text-[#DFCAA2]">
                      은화 <strong className={gold >= TRAINING_SKILL_DRAW_COST.gold ? 'text-[#F5C469]' : 'text-[#FF8A80]'}>{gold.toLocaleString()}</strong>/{TRAINING_SKILL_DRAW_COST.gold} · 증표{' '}
                      <strong className={trainingTokens >= TRAINING_SKILL_DRAW_COST.trainingTokens ? 'text-[#5ED098]' : 'text-[#FF8A80]'}>{trainingTokens}</strong>/{TRAINING_SKILL_DRAW_COST.trainingTokens}
                    </div>
                    {(() => {
                      const learnedSet = new Set(activeHero?.learnedTrainingSkillIds ?? []);
                      const unlearnedCount = TRAINING_GROUND_SKILL_IDS.filter(
                        (id) => !learnedSet.has(id) && Boolean(SKILLS[id])
                      ).length;
                      const canDraw =
                        Boolean(activeHero) &&
                        pendingSkillChoices === null &&
                        unlearnedCount > 0 &&
                        gold >= TRAINING_SKILL_DRAW_COST.gold &&
                        trainingTokens >= TRAINING_SKILL_DRAW_COST.trainingTokens;
                      return (
                        <button
                          type="button"
                          data-testid="training-draw-choices"
                          disabled={!canDraw}
                          onClick={handleDrawThreeChoices}
                          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                            canDraw
                              ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 text-[#1C1108] cursor-pointer shadow'
                              : 'bg-[#271D18] text-[#7A6B60] cursor-not-allowed'
                          }`}
                        >
                          <Dices className="w-3.5 h-3.5" />
                          {unlearnedCount === 0
                            ? '전부 습득 완료'
                            : pendingSkillChoices
                            ? '아래 3종 중 1개 선택 중'
                            : `${HERO_TEMPLATES[activeHero?.id ?? '']?.name ?? '장수'} 비전 3종 제시`}
                        </button>
                      );
                    })()}
                  </div>
                </div>

                {pendingSkillChoices && (
                  <div
                    data-testid="training-choices-panel"
                    className="pt-3 border-t border-[#4B3623] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-[#FFE5A8]">
                        {HERO_TEMPLATES[pendingSkillChoices.heroId]?.name ?? pendingSkillChoices.heroId} 전수 후보 ({pendingSkillChoices.choices.length}종 중 1개 선택)
                      </div>
                      <span className="text-[11px] text-[#B9A486]">
                        선택 즉시 습득 · 빈 연무 슬롯이 있으면 자동 장착됩니다
                      </span>
                    </div>
                    <div className="grid grid-cols-1 @lg:grid-cols-3 gap-2.5">
                      {pendingSkillChoices.choices.map((choice) => {
                        const sk = SKILLS[choice.skillId];
                        if (!sk) return null;
                        const details = getSkillEffectDetails(sk);
                        const gradeColor = getSkillBookGradeColor(choice.grade);
                        return (
                          <div
                            key={choice.skillId}
                            data-testid={`training-choice-card-${choice.skillId}`}
                            className="rounded-xl bg-[#140E0A] border p-3 flex flex-col justify-between gap-2.5 shadow"
                            style={{ borderColor: `${gradeColor}99` }}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className="text-[10.5px] font-mono-num font-black"
                                  style={{ color: gradeColor }}
                                >
                                  {getSkillBookGradeLabel(choice.grade)} · {getSkillGradeBadgeLabel(choice.initialLevel)}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#261C14] border border-[#5C4429] text-[#E6D6BC]">
                                  {details.familyLabel}
                                </span>
                              </div>
                              <div className="text-sm font-extrabold text-[#FFF3DD]">
                                {sk.name}
                              </div>
                              <div className="text-[10.5px] font-mono-num text-[#B7C9D9]">
                                {details.damageTypeLabel} · 사거리 {sk.range === 0 ? '자신/전군' : sk.range} · 범위 {sk.aoeRadius === 0 ? '단일' : `주위 ${sk.aoeRadius}칸`}
                              </div>
                              <p className="text-[11px] text-[#D4C3A8] leading-snug">
                                {sk.description}
                              </p>
                              {details.statuses.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-0.5">
                                  {details.statuses.map((st) => (
                                    <span
                                      key={st.key}
                                      className="text-[10px] px-1.5 py-0.5 rounded bg-[#221912] border border-[#6E5333]/70 text-[#F5D689]"
                                    >
                                      {st.label}
                                      {st.turns ? ` ${st.turns}턴` : ''}
                                      {st.chancePct ? ` (${st.chancePct}%)` : ''}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <button
                              type="button"
                              data-testid={`training-pick-choice-${choice.skillId}`}
                              onClick={() => handlePickTrainingChoice(choice)}
                              className="w-full py-2 rounded-lg bg-gradient-to-b from-[#3E8F64] to-[#21593A] hover:brightness-110 border border-[#7CE2AC]/70 text-xs font-extrabold text-white cursor-pointer"
                            >
                              이 스킬 습득
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#F5B041]" />
                      연무장 비전 스킬 뽑기 ({trainingSkillCatalog.length}종 · 누적 {trainingGachaPullCount}회)
                    </div>
                    <p className="text-[11px] text-[#D2BEA0]">
                      뽑은 연무장 비서는 서고에 보관되며 장수별로 최대 {MAX_TRAINING_SKILLS}슬롯까지 장착 가능합니다.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="training-gacha-pull-1"
                      disabled={gold < TRAINING_GACHA_PRICES.SINGLE}
                      onClick={() => handleSpinGacha(1)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                        gold >= TRAINING_GACHA_PRICES.SINGLE
                          ? 'bg-[#28445E] hover:bg-[#325778] border border-[#6FB7F6]/70 text-[#EAF4FF] cursor-pointer'
                          : 'bg-[#271D18] text-[#7A6B60] cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#7AC4FF]" />
                      1회 수련 ({TRAINING_GACHA_PRICES.SINGLE}은)
                    </button>
                    <button
                      type="button"
                      data-testid="training-gacha-pull-10"
                      disabled={gold < TRAINING_GACHA_PRICES.TEN}
                      onClick={() => handleSpinGacha(10)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                        gold >= TRAINING_GACHA_PRICES.TEN
                          ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 text-[#1C1108] cursor-pointer shadow'
                          : 'bg-[#271D18] text-[#7A6B60] cursor-not-allowed'
                      }`}
                    >
                      <Dices className="w-3.5 h-3.5" />
                      10연 수련 ({TRAINING_GACHA_PRICES.TEN.toLocaleString()}은 · A+ 확정)
                    </button>
                  </div>
                </div>

                {gachaResults.length > 0 && (
                  <div className="grid grid-cols-2 @lg:grid-cols-5 gap-2 pt-2 border-t border-[#4B3623]">
                    {gachaResults.map((res, idx) => {
                      const gradeColor = getSkillBookGradeColor(res.pulledGrade);
                      return (
                        <button
                          key={`${res.skillId}_${idx}`}
                          type="button"
                          onClick={() =>
                            setTeachModalBook({ skillId: res.skillId, grade: res.pulledGrade })
                          }
                          className="p-2 rounded-lg bg-[#160E0B] border text-left hover:brightness-110 cursor-pointer"
                          style={{ borderColor: `${gradeColor}99` }}
                        >
                          <div className="text-[10.5px] font-mono-num font-black" style={{ color: gradeColor }}>
                            {getSkillBookGradeLabel(res.pulledGrade)}
                          </div>
                          <div className="text-xs font-bold text-[#FFF3DD] truncate">
                            {res.skillName}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="grid grid-cols-1 @xl:grid-cols-12 gap-4">
            <div className="@xl:col-span-4 rounded-xl bg-[#1A120D] border border-[#5C4429] p-3 space-y-2">
              <div className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#D4A853]" />
                편성 장수 선택 ({ownedHeroes.length}명)
              </div>
              <div className="grid grid-cols-1 gap-1.5 max-h-[460px] overflow-y-auto pr-1">
                {ownedHeroes.map((h) => {
                  const tpl = HERO_TEMPLATES[h.id];
                  if (!tpl) return null;
                  const active = activeHero?.id === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setSelectedHeroId(h.id)}
                      className={`flex items-center gap-2.5 p-2 rounded-lg border text-left cursor-pointer ${
                        active
                          ? 'bg-[#312216] border-[#E5B85C] text-[#FFF4DC]'
                          : 'bg-[#120D0A] border-[#3B2C1E] text-[#CBB89A] hover:border-[#8C6E42]'
                      }`}
                    >
                      <HeroPortrait
                        src={tpl.portraitUrl}
                        name={tpl.name}
                        promotionTier={h.promotionTier}
                        size="xs"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{tpl.name}</div>
                        <div className="text-[10.5px] font-mono-num text-[#A8967A]">
                          장착 {h.equippedTrainingSkillIds?.length ?? 0}/{MAX_TRAINING_SKILLS} · 습득 {h.learnedTrainingSkillIds?.length ?? 0}종
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="@xl:col-span-8 space-y-3">
              {activeHero && HERO_TEMPLATES[activeHero.id] && (
                <div className="rounded-xl bg-[#1D140E] border border-[#7A5934] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-[#4E3A26] pb-2">
                    <h3 className="text-sm font-extrabold text-[#FFF1D6] flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#D4A853]" />
                      <span>
                        {HERO_TEMPLATES[activeHero.id].name} · 연무 스킬 (
                        {activeHero.equippedTrainingSkillIds?.length ?? 0}/{MAX_TRAINING_SKILLS})
                      </span>
                    </h3>
                  </div>

                  {(activeHero.learnedTrainingSkillIds?.length ?? 0) === 0 ? (
                    <div className="rounded-lg bg-[#140E0A] border border-[#3E2E1F] p-3 text-xs text-[#A99579]">
                      아직 전수받은 연무장 스킬이 없습니다. 위 뽑기 또는 서고 보유 비서로 전수하세요.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                      {(activeHero.learnedTrainingSkillIds ?? []).map((sid) => {
                        const sk = SKILLS[sid];
                        if (!sk) return null;
                        const equipped = activeHero.equippedTrainingSkillIds?.includes(sid) ?? false;
                        const lv = activeHero.skillLevels[sid] ?? 1;
                        const maxLv = getSkillMaxLevel(sk);
                        const upCost = hasSkillLevelSystem(sk) ? getSkillPromoteCost(lv, sk) : null;
                        const canUpgrade =
                          Boolean(upCost) &&
                          lv < maxLv &&
                          gold >= (upCost?.gold ?? 0) &&
                          stones >= (upCost?.books ?? 0);

                        return (
                          <div
                            key={sid}
                            className={`rounded-lg border p-2.5 space-y-1.5 ${
                              equipped
                                ? 'bg-[#261B12] border-[#6FE3A8]/60'
                                : 'bg-[#140E0A] border-[#4A3825]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold text-[#FFF1D6] truncate">
                                  {sk.name}
                                </div>
                                <div className="text-[10.5px] text-[#B7A180] font-mono-num">
                                  {getSkillGradeBadgeLabel(lv)} · {sk.isPassive ? '패시브' : SKILL_TYPE_KO[sk.type]}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {upCost && lv < maxLv && (
                                  <button
                                    type="button"
                                    disabled={!canUpgrade}
                                    onClick={() => onUpgradeSkill(activeHero.id, sid)}
                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10.5px] font-bold ${
                                      canUpgrade
                                        ? 'bg-[#3C2B17] hover:bg-[#523B1F] border border-[#E5B85C]/60 text-[#FFE39C] cursor-pointer'
                                        : 'bg-[#1D1610] text-[#6D5F4E] cursor-not-allowed'
                                    }`}
                                  >
                                    <ArrowUpCircle className="w-3 h-3" />
                                    승급
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onToggleTrainingSkill(activeHero.id, sid)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                                    equipped
                                      ? 'bg-[#1B422E] border border-[#5ED098] text-[#B7F9D7]'
                                      : 'bg-[#283B52] hover:bg-[#334B69] border border-[#6FB7F6]/60 text-[#E5F2FF]'
                                  }`}
                                >
                                  {equipped ? (
                                    <>
                                      <CheckCircle2 className="w-3 h-3" />
                                      장착중
                                    </>
                                  ) : (
                                    '장착'
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {storedBookEntries.length > 0 && (
                    <div className="pt-2 border-t border-[#4E3A26] space-y-2">
                      <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#F5B041]" />
                        서고 연무 비서 즉시 전수 ({totalStoredTrainingBooks}권)
                      </div>
                      <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                        {storedBookEntries.map((entry) => {
                          const alreadyLearned =
                            activeHero.learnedTrainingSkillIds?.includes(entry.skillId) ?? false;
                          const curLv = activeHero.skillLevels[entry.skillId] ?? 1;
                          const maxed = alreadyLearned && curLv >= MAX_SKILL_LEVEL;
                          return (
                            <div
                              key={entry.key}
                              className="rounded-lg bg-[#120C09] border border-[#493724] p-2 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#FAF0DC] truncate">
                                  <span style={{ color: getSkillBookGradeColor(entry.grade) }}>
                                    [{getSkillBookGradeLabel(entry.grade)}]
                                  </span>{' '}
                                  {entry.skill.name}
                                </div>
                                <div className="text-[10.5px] text-[#A89477]">보유 {entry.count}권</div>
                              </div>
                              <button
                                type="button"
                                disabled={maxed}
                                onClick={() =>
                                  setFeedback(
                                    onUseStoredTrainingBook(
                                      entry.skillId,
                                      entry.grade,
                                      activeHero.id
                                    )
                                  )
                                }
                                className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 ${
                                  maxed
                                    ? 'bg-[#221A13] text-[#6E604F] cursor-not-allowed'
                                    : 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer'
                                }`}
                              >
                                {maxed ? 'MAX' : alreadyLearned ? '승급' : '전수'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Teach Modal */}
      {teachModalBook && SKILLS[teachModalBook.skillId] && (
        <div
          onClick={() => setTeachModalBook(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] flex flex-col rounded-xl bg-[#1C140E] border-2 border-[#C89B4F] p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#4D3A27] pb-2 shrink-0">
              <h3 className="text-sm font-extrabold text-[#FFF1D6]">
                [{SKILLS[teachModalBook.skillId].name}] (
                {getSkillBookGradeLabel(teachModalBook.grade)}) 전수 대상 선택
              </h3>
              <button
                type="button"
                onClick={() => setTeachModalBook(null)}
                className="px-2 py-1 text-xs text-[#C7B398] hover:text-white cursor-pointer"
              >
                닫기
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1">
              {ownedHeroes.map((h) => {
                const tpl = HERO_TEMPLATES[h.id];
                if (!tpl) return null;
                const alreadyLearned =
                  h.learnedTrainingSkillIds?.includes(teachModalBook.skillId) ?? false;
                const curLv = h.skillLevels[teachModalBook.skillId] ?? 1;
                const initLv = getSkillBookInitialLevel(teachModalBook.grade);
                const nextLv = alreadyLearned
                  ? Math.min(MAX_SKILL_LEVEL, Math.max(curLv + 1, initLv))
                  : initLv;
                const maxed = alreadyLearned && curLv >= MAX_SKILL_LEVEL;

                return (
                  <button
                    key={h.id}
                    type="button"
                    disabled={maxed}
                    onClick={() => {
                      const msg = onUseStoredTrainingBook(
                        teachModalBook.skillId,
                        teachModalBook.grade,
                        h.id
                      );
                      setFeedback(msg);
                      setSelectedHeroId(h.id);
                      setTeachModalBook(null);
                    }}
                    className={`w-full flex items-center justify-between gap-2 p-2 rounded-lg border text-left ${
                      maxed
                        ? 'bg-[#140F0B] border-[#32261A] text-[#6B5D4D] cursor-not-allowed'
                        : 'bg-[#150F0B] hover:bg-[#2A1E15] border-[#533F2A] text-[#FAF0DC] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <HeroPortrait
                        src={tpl.portraitUrl}
                        name={tpl.name}
                        promotionTier={h.promotionTier}
                        size="xs"
                      />
                      <span className="text-xs font-bold truncate">{tpl.name}</span>
                    </div>
                    <span className="text-[11px] font-bold text-[#F5C469] shrink-0">
                      {maxed
                        ? 'MAX'
                        : alreadyLearned
                        ? `승급 (${getSkillGradeBadgeLabel(curLv)} → ${getSkillGradeBadgeLabel(nextLv)})`
                        : `신규 (${getSkillGradeBadgeLabel(nextLv)})`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom 연무장 Action Dock (무장 / 육성 / 군사시장 / 진형·모의전 / 녹색 출정) */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl bg-[#1A130D] border border-[#6E5436] shadow-lg">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar min-w-0">
          <button
            type="button"
            onClick={() => (onOpenHeroRoster ? onOpenHeroRoster() : setSubTab('ORB_SHOP'))}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-[#99D6FF]" />
            <span>무장</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('RPG_TRAITS')}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowUpCircle className="w-3.5 h-3.5 text-[#7BE3B0]" />
            <span>육성</span>
          </button>
          <button
            type="button"
            onClick={() => (onOpenMarket ? onOpenMarket() : setSubTab('ORB_SHOP'))}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#F2C15A]" />
            <span>군사시장</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('FORMATIONS')}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-[#F5B041]" />
            <span>진형·모의전</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (TRAINING_BATTLEFIELDS[0]) {
              onLaunchTrainingBattle(TRAINING_BATTLEFIELDS[0].id);
            } else {
              onOpenExpedition?.();
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 sm:px-5 min-h-[40px] py-2 rounded-full bg-gradient-to-b from-[#3E8F64] to-[#1D5234] hover:brightness-110 border-2 border-[#7CE2AC] text-xs font-black text-white shadow whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>연무 출정</span>
        </button>
      </div>
    </div>
  );
};
