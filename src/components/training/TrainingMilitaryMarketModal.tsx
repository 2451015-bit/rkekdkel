import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Compass,
  Dices,
  Hammer,
  HelpCircle,
  Layers,
  Lock,
  Package,
  RefreshCw,
  ScrollText,
  ShieldPlus,
  Sparkles,
  Store,
  Swords,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import {
  CITADEL_SPECIAL_FORMATIONS,
  FORMATIONS,
  FORMATION_CRAFT_FRAGMENT_COST,
  GEUK_GRADE_UNLOCK_FRAGMENTS,
  GEUK_GRADE_UNLOCK_GOLD,
  HERO_TEMPLATES,
  ORB_DEFS,
  ORB_GRADES,
  ORB_STAT_BONUS_CAP,
  SKILLS,
  SUPPLY_ART,
} from '../../data/gameData';
import {
  MAX_TRAINING_SKILLS,
  TRAINING_GROUND_SKILL_IDS,
  TRAINING_GROUND_SKILLS,
} from '../../data/skillExpansionData';
import {
  HERO_STAT_SHOP_ITEMS,
  MAX_TRAINING_CONSCRIPT_COUNT,
  RPG_TRAIT_DEFS,
  TRAINING_CONSCRIPT_HP_PER_USE,
  TRAINING_MARKET_BOXES,
  TRAINING_MARKET_EXCHANGES,
  TRAINING_SUPPLIES,
  TrainingMarketBoxDef,
  TrainingMarketBoxId,
  TrainingMarketExchangeId,
  TrainingMarketPurchaseOutcome,
  getHeroStatShopCost,
  getRpgTraitUpgradeCost,
} from '../../data/trainingOverhaulData';
import { evaluateFamilyUnion } from '../../data/familyUnionData';
import {
  CoreStats,
  FormationGradeTier,
  FormationId,
  GameSaveState,
  HeroInstance,
  HeroStatShopKey,
  OrbBag,
  OrbGrade,
  RpgTraitId,
  SkillBookGrade,
  SkillDef,
  TrainingGlobalUnlocks,
  TrainingSkillChoiceOption,
  TrainingSkillGachaResult,
  TrainingSupplyId,
} from '../../types/game';
import {
  MAX_FORMATION_LEVEL,
  MAX_SKILL_LEVEL,
  TRAINING_GACHA_PRICES,
  TRAINING_SKILL_DRAW_COST,
  calculateHeroCoreAndDerived,
  getFormationGradeDef,
  getFormationUpgradeCost,
  getHeroOrbBonusStats,
  getPromotionLabel,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillBookInitialLevel,
  getSkillEffectDetails,
  getSkillGradeBadgeLabel,
  getSkillMaxLevel,
  getSkillPromoteCost,
  hasSkillLevelSystem,
  normalizeOrbBag,
  parseSkillBookKey,
  resolveHeroPortraitUrl,
} from '../../utils/combatMath';
import { useDetailInspect } from '../../context/DetailInspectContext';
import { FormationShapeIcon } from '../BattleFormationSprite';
import { HeroPortrait } from '../HeroPortrait';
import { OrbArt } from '../OrbArt';
import { SmartImg } from '../SmartImg';
import {
  canAffordFinanceCost,
  getHeroStatShopFinanceCost,
  getHeroTroopResources,
} from '../../systems/domestic/lordFinanceSystem';

export type MarketRightTab =
  | 'BOXES'
  | 'STATS_TRAITS'
  | 'EXCHANGE'
  | 'FORMATIONS'
  | 'ORB_SHOP'
  | 'SKILLS';

const ALL_FORMATION_IDS = Object.keys(FORMATIONS) as FormationId[];
const MARKET_FORMATION_IDS = ALL_FORMATION_IDS.filter(
  (fid) => !CITADEL_SPECIAL_FORMATIONS.includes(fid)
);

const SKILL_TYPE_KO: Record<SkillDef['type'], string> = {
  PHYSICAL: '물리',
  STRATAGEM: '책략',
  HEAL: '치유',
  SUPPORT: '보조',
};

interface TrainingMilitaryMarketModalProps {
  roster: Record<string, HeroInstance>;
  selectedHeroId: string;
  gold: number;
  fame: number;
  wood: number;
  stone: number;
  stones: number;
  trainingTokens: number;
  formationFragments: number;
  rpgTraitLevels: Partial<Record<RpgTraitId, number>>;
  heroStatShopLevels: Partial<Record<HeroStatShopKey, number>>;
  trainingSupplies: Partial<Record<TrainingSupplyId, number>>;
  activeTrainingSupplyId: TrainingSupplyId | null;
  trainingGlobalUnlocks?: TrainingGlobalUnlocks;
  unlockedFormations: FormationId[];
  formationLevels: Record<FormationId, number>;
  formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
  geukUnlockedFormations?: FormationId[];
  orbBag: OrbBag;
  storedTrainingSkillBooks: Record<string, number>;
  trainingGachaPullCount?: number;
  saveSnapshot: GameSaveState;
  initialTab?: MarketRightTab;
  onSelectHero?: (heroId: string) => void;
  onBuyMarketBox?: (
    boxId: TrainingMarketBoxId,
    targetHeroId?: string
  ) => TrainingMarketPurchaseOutcome;
  onExchangeCurrency?: (
    exchangeId: TrainingMarketExchangeId
  ) => { ok: boolean; message: string };
  onUpgradeRpgTrait: (traitId: RpgTraitId) => { ok: boolean; message: string };
  onBuyHeroStatShopItem: (key: HeroStatShopKey) => { ok: boolean; message: string };
  onBuyTrainingSupply: (supplyId: TrainingSupplyId) => { ok: boolean; message: string };
  onSelectTrainingSupply: (supplyId: TrainingSupplyId | null) => void;
  onUnlockFormation: (fid: FormationId) => { ok: boolean; message: string };
  onUpgradeFormationDoctrine: (fid: FormationId) => void;
  onCraftFormationWithFragments?: (fid: FormationId) => { ok: boolean; message: string };
  onSetFormationGradeTier?: (
    fid: FormationId,
    targetGrade: FormationGradeTier
  ) => { ok: boolean; message: string };
  onUseOrbOnHero: (
    heroId: string,
    grade: OrbGrade,
    stat: keyof CoreStats,
    count?: number
  ) => { ok: boolean; gain: number; usedCount?: number; reason?: string };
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
  onFeedback?: (message: string) => void;
  onClose: () => void;
}

const BOX_ART_STYLE: Record<
  TrainingMarketBoxDef['artType'],
  {
    frameBg: string;
    frameBorder: string;
    imgSrc: string;
    badgeColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  BLUE_CHEST: {
    frameBg: 'linear-gradient(180deg, #21375B 0%, #101A2C 100%)',
    frameBorder: '#6BA4E8',
    imgSrc: SUPPLY_ART.book,
    badgeColor: '#93C5FD',
    Icon: Package,
  },
  RED_CHEST: {
    frameBg: 'linear-gradient(180deg, #641D1B 0%, #2C0D0C 100%)',
    frameBorder: '#E59A4B',
    imgSrc: SUPPLY_ART.scroll,
    badgeColor: '#FDE047',
    Icon: Sparkles,
  },
  CONSCRIPT: {
    frameBg: 'linear-gradient(180deg, #273746 0%, #141C24 100%)',
    frameBorder: '#7DD3FC',
    imgSrc: SUPPLY_ART.jadeSeal,
    badgeColor: '#7BE3B0',
    Icon: ShieldPlus,
  },
  REINFORCE: {
    frameBg: 'linear-gradient(180deg, #523D1B 0%, #281D0B 100%)',
    frameBorder: '#F5C469',
    imgSrc: SUPPLY_ART.supply,
    badgeColor: '#FFE099',
    Icon: Award,
  },
};

export const TrainingMilitaryMarketModal: React.FC<TrainingMilitaryMarketModalProps> = ({
  roster,
  selectedHeroId,
  gold,
  fame,
  wood,
  stone,
  stones,
  trainingTokens,
  formationFragments,
  rpgTraitLevels,
  heroStatShopLevels,
  trainingSupplies,
  activeTrainingSupplyId,
  trainingGlobalUnlocks,
  unlockedFormations,
  formationLevels,
  formationGrades = {},
  geukUnlockedFormations = [],
  orbBag,
  storedTrainingSkillBooks,
  trainingGachaPullCount = 0,
  saveSnapshot,
  initialTab,
  onSelectHero,
  onBuyMarketBox,
  onExchangeCurrency,
  onUpgradeRpgTrait,
  onBuyHeroStatShopItem,
  onBuyTrainingSupply,
  onSelectTrainingSupply,
  onUnlockFormation,
  onUpgradeFormationDoctrine,
  onCraftFormationWithFragments,
  onSetFormationGradeTier,
  onUseOrbOnHero,
  onPullTrainingGacha,
  onDrawTrainingSkillChoices,
  onConfirmTrainingSkillChoice,
  onUseStoredTrainingBook,
  onToggleTrainingSkill,
  onUpgradeSkill,
  onFeedback,
  onClose,
}) => {
  const { inspectFormation, inspectHero, inspectOrb, inspectSkill } = useDetailInspect();
  const heroes = useMemo(() => Object.values(roster), [roster]);
  const [rightTab, setRightTab] = useState<MarketRightTab>(initialTab ?? 'BOXES');
  useEffect(() => {
    if (initialTab) {
      setRightTab(initialTab);
    }
  }, [initialTab]);

  const [targetHeroId, setTargetHeroId] = useState<string>(
    () => roster[selectedHeroId]?.id ?? heroes[0]?.id ?? ''
  );
  const [showHelp, setShowHelp] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<{
    ok: boolean;
    message: string;
    title?: string;
    detail?: string;
  } | null>(null);

  // Formations state
  const [formationFilter, setFormationFilter] = useState<'ALL' | 'UNLOCKED' | 'LOCKED'>('ALL');

  // Orb state
  const [selectedOrbStat, setSelectedOrbStat] = useState<keyof CoreStats>('str');
  const [orbUseCount, setOrbUseCount] = useState<1 | 5 | 'MAX'>(1);

  // Skills state
  const [pendingSkillChoices, setPendingSkillChoices] = useState<{
    heroId: string;
    choices: TrainingSkillChoiceOption[];
  } | null>(null);
  const [gachaResults, setGachaResults] = useState<TrainingSkillGachaResult[]>([]);
  const [skillCatalogFilter, setSkillCatalogFilter] = useState<
    'ALL' | 'PHYSICAL' | 'STRATAGEM' | 'SUPPORT' | 'UNLEARNED'
  >('ALL');

  const activeTargetHero = roster[targetHeroId] ?? heroes[0] ?? null;
  const activeTargetConscript = Math.min(
    MAX_TRAINING_CONSCRIPT_COUNT,
    Math.max(0, Math.floor(activeTargetHero?.trainingTroopBoostCount ?? 0))
  );

  const normalizedOrbBag = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);
  const totalOrbsOwned = useMemo(
    () => ORB_GRADES.reduce((sum, g) => sum + normalizedOrbBag[g], 0),
    [normalizedOrbBag]
  );

  const familyUnionEval = useMemo(() => evaluateFamilyUnion(saveSnapshot), [saveSnapshot]);
  const resolvedGlobalUnlocks: TrainingGlobalUnlocks = trainingGlobalUnlocks ?? {
    rpgTraitsGlobal: false,
    statShopGlobal: false,
  };

  const previewHeroDerived = useMemo(() => {
    if (!activeTargetHero) return null;
    const fId = activeTargetHero.formationId ?? saveSnapshot.formationId;
    return calculateHeroCoreAndDerived(
      activeTargetHero,
      saveSnapshot.inventory,
      saveSnapshot.buildings,
      {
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
        formationWeaponLevels: saveSnapshot.formationWeaponLevels,
        formationWeaponGeuksal: saveSnapshot.formationWeaponGeuksal,
        activeTrainingSupplyId: activeTrainingSupplyId ?? undefined,
        battleScope: 'TRAINING',
        trainingGlobalUnlocks: resolvedGlobalUnlocks,
        unlockedFormations,
        formationLevels,
      }
    );
  }, [
    activeTargetHero,
    saveSnapshot,
    formationLevels,
    unlockedFormations,
    resolvedGlobalUnlocks,
    formationGrades,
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

  const pushFeedback = (ok: boolean, message: string, title?: string, detail?: string) => {
    setLastOutcome({ ok, message, title, detail });
    onFeedback?.(message);
  };

  const handleBuyBox = (box: TrainingMarketBoxDef) => {
    if (!onBuyMarketBox) {
      pushFeedback(false, '군사 시장 구매 핸들러가 연결되지 않았습니다.');
      return;
    }
    const res = onBuyMarketBox(box.id, box.requiresHero ? activeTargetHero?.id : undefined);
    pushFeedback(res.ok, res.message, res.rewardTitle, res.rewardDetail);
  };

  const handleExchange = (exchangeId: TrainingMarketExchangeId) => {
    if (!onExchangeCurrency) return;
    const res = onExchangeCurrency(exchangeId);
    pushFeedback(res.ok, res.message);
  };

  const handleDrawThreeChoices = () => {
    if (!activeTargetHero || !onDrawTrainingSkillChoices) return;
    const res = onDrawTrainingSkillChoices(activeTargetHero.id);
    if (!res.ok) {
      pushFeedback(false, res.reason ?? '연무장 비전 선택지 생성에 실패했습니다.');
      return;
    }
    setPendingSkillChoices({ heroId: activeTargetHero.id, choices: res.choices });
    pushFeedback(
      true,
      `${HERO_TEMPLATES[activeTargetHero.id]?.name ?? activeTargetHero.id}에게 미보유 연무장 비전 ${res.choices.length}종이 제시되었습니다. 원하는 1종을 직접 선택해 습득하세요.`
    );
  };

  const handlePickTrainingChoice = (choice: TrainingSkillChoiceOption) => {
    if (!pendingSkillChoices || !onConfirmTrainingSkillChoice) return;
    const res = onConfirmTrainingSkillChoice(pendingSkillChoices.heroId, choice);
    pushFeedback(res.ok, res.message);
    if (res.ok) {
      setPendingSkillChoices(null);
    }
  };

  const handleSpinGacha = (count: 1 | 10) => {
    const res = onPullTrainingGacha(count);
    if (!res.ok) {
      pushFeedback(false, res.reason ?? '연무장 스킬 뽑기에 실패했습니다.');
      return;
    }
    setGachaResults(res.results);
    pushFeedback(
      true,
      `연무장 비전 스킬 ${res.results.length}권을 획득해 연무장 서고에 보관했습니다!`
    );
  };

  const supplyList = useMemo(() => Object.values(TRAINING_SUPPLIES), []);

  const selectHeroBanner = (
    <div className="rounded-xl bg-[#1D150F]/90 border border-[#6E5333] p-2 flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-extrabold text-[#FFE6B0] inline-flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-[#7BE3B0]" />
          <span>대상 무장 선택</span>
        </span>
        {activeTargetHero && (
          <span className="font-mono-num font-bold text-[#7BE3B0]">
            {HERO_TEMPLATES[activeTargetHero.id]?.name ?? activeTargetHero.id} ({getPromotionLabel(activeTargetHero.promotionTier ?? 0)})
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {heroes.map((h) => {
          const tpl = HERO_TEMPLATES[h.id];
          if (!tpl) return null;
          const isTarget = activeTargetHero?.id === h.id;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => {
                setTargetHeroId(h.id);
                onSelectHero?.(h.id);
              }}
              className={`shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg border text-left cursor-pointer transition-all ${
                isTarget
                  ? 'bg-[#3A2918] border-[#F5C469] text-[#FFF3D8] shadow'
                  : 'bg-[#17110C] border-[#4A3825] text-[#C8B28E] hover:border-[#8E6A3D]'
              }`}
            >
              <HeroPortrait
                src={resolveHeroPortraitUrl(h, {
                  inventory: saveSnapshot.inventory,
                  specialRegiments: saveSnapshot.specialRegiments,
                  fallbackUrl: tpl.portraitUrl,
                })}
                name={tpl.name}
                element={tpl.element}
                promotionTier={h.promotionTier}
                size="xs"
              />
              <span className="text-[11px] font-extrabold whitespace-nowrap">{tpl.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      data-testid="training-military-market-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-1.5 sm:p-4"
    >
      <div
        data-testid="training-military-market-modal"
        onClick={(e) => e.stopPropagation()}
        className="@container w-full max-w-6xl max-h-[92vh] flex flex-col rounded-xl bg-gradient-to-b from-[#3A2C21] via-[#2C2017] to-[#1D150F] border-2 border-[#8D6E45] shadow-[0_24px_68px_rgba(0,0,0,0.88)] overflow-hidden text-[#F5E7CE]"
      >
        {/* Top Wooden Header Bar */}
        <div className="shrink-0 relative flex items-center justify-between px-3 py-2 sm:px-5 sm:py-2.5 bg-gradient-to-r from-[#281D15] via-[#453323] to-[#281D15] border-b border-[#8C6A3D]">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#DFCAA2]">
            <Store className="w-4 h-4 text-[#F5C469]" />
            <span className="hidden sm:inline">연무장 통합 군사 시장</span>
          </div>

          <div className="flex items-center gap-1.5">
            <h2 className="text-base sm:text-xl font-extrabold tracking-wide text-[#FFE7B3] font-display">
              군사 시장
            </h2>
            <button
              type="button"
              data-testid="military-market-help-btn"
              onClick={() => setShowHelp((v) => !v)}
              aria-label="군사 시장 도움말"
              className="w-6 h-6 rounded-full bg-[#3A2B1D] hover:bg-[#533D29] border border-[#9E7B48] flex items-center justify-center text-[#FFE099] cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            data-testid="military-market-close-btn"
            onClick={onClose}
            aria-label="군사 시장 닫기"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#D7BE94] hover:text-white hover:bg-[#493524] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Help Popover Banner */}
        {showHelp && (
          <div className="shrink-0 px-4 py-2.5 bg-[#221810] border-b border-[#7B5D38] text-xs text-[#E7D8BE] leading-relaxed space-y-1">
            <p>
              • <strong className="text-[#FFE099]">상자 · 징집령:</strong> 연무 증표를 소모해 경험치서·진형서·능력치서·비전 스킬 비서를 얻거나 사병 병력을 영구 증원합니다.
            </p>
            <p>
              • <strong className="text-[#7BE3B0]">진형 연마 · 보주 각인 · 비전 스킬:</strong> 우측 카테고리에서 진형 조각 제작·진/극 전환·연마, 성혼보주 영구 각인, 연무 비전 3종 선택/서고 전수를 한곳에서 모두 처리할 수 있습니다.
            </p>
            <p>
              • <strong className="text-[#93C5FD]">치소 군정·공방 연계:</strong> 진형 극살류 무기 변환, 전군 특성강화, 특수 진형(육화·팔괘·철통·화룡·삼재·태극진) 해금은 [치소 경영 &gt; 공방]에서 진행합니다.
            </p>
          </div>
        )}

        {/* Currency Row */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#231912] border-b border-[#5B442A]">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm font-mono-num tabular-nums">
            <span
              data-testid="market-currency-tokens"
              className="inline-flex items-center gap-1.5 font-black text-[#FFE099]"
            >
              <ScrollText className="w-4 h-4 text-[#D4A853]" />
              <span>연무 증표 {trainingTokens.toLocaleString()}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#7BE3B0]">
              <Coins className="w-4 h-4 text-[#5ED098]" />
              <span>은화 {gold.toLocaleString()}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#FCA5A5]">
              <Award className="w-4 h-4 text-[#F87171]" />
              <span>위명 {fame.toLocaleString()}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#93C5FD]">
              <Sparkles className="w-4 h-4 text-[#60A5FA]" />
              <span>진형 조각 {formationFragments.toLocaleString()}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#E9D5FF]">
              <Sparkles className="w-4 h-4 text-[#C084FC]" />
              <span>보주 {totalOrbsOwned}</span>
            </span>
          </div>

          {lastOutcome && (
            <div
              data-testid="military-market-feedback"
              className={`px-2.5 py-1 rounded border text-xs font-bold ${
                lastOutcome.ok
                  ? 'bg-[#173022] border-[#5ED098]/80 text-[#D1FAE5]'
                  : 'bg-[#3C1B1A] border-[#F87171]/80 text-[#FECACA]'
              }`}
            >
              {lastOutcome.title ? `${lastOutcome.title} — ${lastOutcome.message}` : lastOutcome.message}
            </div>
          )}
        </div>

        {/* Main Split Body */}
        <div className="flex-1 min-h-0 flex flex-col @xl:flex-row overflow-hidden">
          {/* Left Main Area */}
          <div className="flex-1 min-w-0 overflow-y-auto p-3 sm:p-4 space-y-3">
            {rightTab === 'BOXES' && (
              <>
                <div className="rounded-xl bg-[#1D150F]/90 border border-[#6E5333] p-2.5 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#FFE6B0] inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#7BE3B0]" />
                      <span>징집령 적용 대상 무장 (장수당 최대 {MAX_TRAINING_CONSCRIPT_COUNT}회 · 회당 사병 +{TRAINING_CONSCRIPT_HP_PER_USE.toLocaleString()})</span>
                    </span>
                    {activeTargetHero && (
                      <span className="font-mono-num font-bold text-[#7BE3B0]">
                        {HERO_TEMPLATES[activeTargetHero.id]?.name ?? activeTargetHero.id}: {activeTargetConscript}/{MAX_TRAINING_CONSCRIPT_COUNT}회 (+{(activeTargetConscript * TRAINING_CONSCRIPT_HP_PER_USE).toLocaleString()} 병력)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {heroes.map((h) => {
                      const tpl = HERO_TEMPLATES[h.id];
                      if (!tpl) return null;
                      const isTarget = activeTargetHero?.id === h.id;
                      const cnt = Math.min(
                        MAX_TRAINING_CONSCRIPT_COUNT,
                        Math.max(0, Math.floor(h.trainingTroopBoostCount ?? 0))
                      );
                      return (
                        <button
                          key={h.id}
                          type="button"
                          data-testid={`market-conscript-hero-${h.id}`}
                          onClick={() => {
                            setTargetHeroId(h.id);
                            onSelectHero?.(h.id);
                          }}
                          className={`shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg border text-left cursor-pointer transition-all ${
                            isTarget
                              ? 'bg-[#3A2918] border-[#F5C469] text-[#FFF3D8] shadow'
                              : 'bg-[#17110C] border-[#4A3825] text-[#C8B28E] hover:border-[#8E6A3D]'
                          }`}
                        >
                          <HeroPortrait
                            src={resolveHeroPortraitUrl(h, {
                              inventory: saveSnapshot.inventory,
                              specialRegiments: saveSnapshot.specialRegiments,
                              fallbackUrl: tpl.portraitUrl,
                            })}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={h.promotionTier}
                            size="xs"
                          />
                          <div className="leading-tight">
                            <div className="text-[11px] font-extrabold whitespace-nowrap">{tpl.name}</div>
                            <div className={`text-[10px] font-mono-num ${cnt >= MAX_TRAINING_CONSCRIPT_COUNT ? 'text-[#F5B041]' : 'text-[#7BE3B0]'}`}>
                              징집 {cnt}/{MAX_TRAINING_CONSCRIPT_COUNT}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-2.5">
                  {TRAINING_MARKET_BOXES.map((box) => {
                    const art = BOX_ART_STYLE[box.artType];
                    const ArtIcon = art.Icon;
                    const canAfford = trainingTokens >= box.costTokens;
                    const conscriptMaxed =
                      box.id === 'order_conscript' &&
                      activeTargetConscript >= MAX_TRAINING_CONSCRIPT_COUNT;
                    const disabled = !canAfford || conscriptMaxed;

                    return (
                      <button
                        key={box.id}
                        type="button"
                        data-testid={`military-market-box-${box.id}`}
                        disabled={disabled}
                        onClick={() => handleBuyBox(box)}
                        title={box.detailHint}
                        className={`group relative text-left rounded-lg border p-2.5 flex items-center gap-2.5 transition-all ${
                          disabled
                            ? 'bg-gradient-to-b from-[#3A2E22]/65 to-[#241B13]/85 border-[#5B4834]/75 opacity-75 cursor-not-allowed'
                            : 'bg-gradient-to-b from-[#6B5438]/85 via-[#513E27]/90 to-[#312416]/95 hover:brightness-110 border-[#B89054] hover:border-[#FFE18C] shadow-md cursor-pointer'
                        }`}
                      >
                        <div
                          className="relative w-16 h-16 rounded-lg border-2 shrink-0 overflow-hidden shadow-inner flex items-center justify-center"
                          style={{
                            background: art.frameBg,
                            borderColor: art.frameBorder,
                          }}
                        >
                          <SmartImg
                            src={art.imgSrc}
                            alt={box.name}
                            className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                          <ArtIcon className="w-5 h-5 text-[#FFE6B0] drop-shadow absolute top-1.5 right-1.5" />
                          <div className="absolute bottom-0.5 inset-x-1 flex items-center justify-between font-mono-num tabular-nums">
                            <ScrollText className="w-3 h-3 text-[#FFE099]" />
                            <span
                              className={`text-xs font-black drop-shadow ${
                                canAfford ? 'text-[#FFE9A6]' : 'text-[#FCA5A5]'
                              }`}
                            >
                              {box.costTokens}
                            </span>
                          </div>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs sm:text-sm font-extrabold text-[#FFF3DC] truncate">
                              {box.name}
                            </span>
                            {box.id === 'order_conscript' && (
                              <span className="text-[10px] font-mono-num font-bold text-[#7BE3B0] shrink-0">
                                {activeTargetConscript}/{MAX_TRAINING_CONSCRIPT_COUNT}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#E6D4B5] leading-snug line-clamp-3">
                            {box.id === 'order_conscript' && activeTargetHero
                              ? `${HERO_TEMPLATES[activeTargetHero.id]?.name ?? activeTargetHero.id} 최대 병력 +1,000 상승 (${activeTargetConscript}/${MAX_TRAINING_CONSCRIPT_COUNT}회)`
                              : box.summary}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {rightTab === 'STATS_TRAITS' && (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#1A241E] border border-[#4E8B67]/80 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-[#D5F9E4]">
                    <Swords className="w-4 h-4 text-[#7BE3B0] shrink-0" />
                    <span>
                      <strong>전군 특성강화</strong>는 <strong>[치소 경영 &gt; 공방 &gt; 치소 군정 특성강화]</strong>로 통합 이전되었습니다.
                    </span>
                  </div>
                  <span className="font-mono-num text-[11px] font-bold text-[#7BE3B0]">
                    보유 증표 {trainingTokens.toLocaleString()}
                  </span>
                </div>

                <div className="space-y-2">
                  {(() => {
                    const finRes = getHeroTroopResources(saveSnapshot);
                    return (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#FFE6B0]">
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#F5C469]" />
                            <span>능력치 교범 상점 (은전 · 군자금 · 위명 영구 구매)</span>
                          </span>
                          <span className="text-[11px] font-mono-num text-[#DFCAA2]">
                            은전 <strong className="text-[#FFE08A]">{finRes.gold.toLocaleString()}</strong> · 군자금{' '}
                            <strong className="text-[#8AC4FF]">{finRes.militaryFund.toLocaleString()}</strong> · 위명{' '}
                            <strong className="text-[#7BE3B0]">{fame.toLocaleString()}</strong>
                          </span>
                        </div>
                        <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                          {HERO_STAT_SHOP_ITEMS.map((item) => {
                            const curLv = heroStatShopLevels[item.key] ?? 0;
                            const cost = getHeroStatShopCost(item.key, curLv);
                            const isMax = cost === null;
                            const finCost = isMax
                              ? null
                              : getHeroStatShopFinanceCost(cost.gold, cost.fame, curLv, saveSnapshot);
                            const afford = finCost
                              ? canAffordFinanceCost(saveSnapshot, {
                                  gold: finCost.gold,
                                  militaryFund: finCost.militaryFund,
                                })
                              : { ok: false, missing: [] as string[], message: '' };
                            const fameShort = finCost ? fame < finCost.fame : false;
                            const canBuy = !isMax && afford.ok && !fameShort;
                            return (
                              <div
                                key={item.key}
                                className="rounded-lg bg-[#221810] border border-[#6E5333] p-2.5 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-extrabold text-[#FFF3DC] flex items-center gap-1.5">
                                    <span>{item.name}</span>
                                    <span className="text-[10px] font-mono-num text-[#FFE099]">
                                      Lv.{curLv}/{item.maxLevel}
                                    </span>
                                  </div>
                                  <div className="text-[10.5px] text-[#C8B28E] truncate">
                                    효과: {item.perLevelLabel} (누적 +{curLv * item.perLevelAmount})
                                  </div>
                                  {finCost && (
                                    <div className="text-[10px] font-mono-num mt-0.5 flex flex-wrap gap-1.5">
                                      <span className="text-[#FFE08A]">은 {finCost.gold.toLocaleString()}</span>
                                      <span className="text-[#8AC4FF]">자금 {finCost.militaryFund.toLocaleString()}</span>
                                      <span className="text-[#7BE3B0]">위명 {finCost.fame.toLocaleString()}</span>
                                      {finCost.warArtDiscountPct > 0 && (
                                        <span className="text-[#7AE0AC]">(병법 -{finCost.warArtDiscountPct}%)</span>
                                      )}
                                      {!canBuy && (
                                        <span className="text-[#F09A8E]">
                                          부족: {[...afford.missing, ...(fameShort ? [`위명 ${fame}/${finCost.fame}`] : [])].join('·')}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  disabled={!canBuy}
                                  onClick={() => {
                                    const res = onBuyHeroStatShopItem(item.key);
                                    pushFeedback(res.ok, res.message);
                                  }}
                                  className={`px-2.5 py-1.5 rounded text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                                    isMax
                                      ? 'bg-[#1D3425] text-[#86EFAC] cursor-default'
                                      : canBuy
                                      ? 'bg-gradient-to-b from-[#3E8F64] to-[#21593A] text-white hover:brightness-110 cursor-pointer'
                                      : 'bg-[#2C2117] text-[#9E8070] cursor-not-allowed'
                                  }`}
                                >
                                  {isMax ? 'MAX' : canBuy ? '구매' : '부족'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-[#FFE6B0]">
                    연무 군수 보급품 (출정 시 1종 장착)
                  </div>
                  <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                    {supplyList.map((sup) => {
                      const owned = trainingSupplies[sup.id] ?? 0;
                      const isActive = activeTrainingSupplyId === sup.id;
                      const canBuy = gold >= sup.goldCost && trainingTokens >= sup.tokenCost;
                      return (
                        <div
                          key={sup.id}
                          className="rounded-lg bg-[#221810] border border-[#6E5333] p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-[#FFF3DC]">
                              {sup.name} <span className="text-[#7BE3B0]">(보유 {owned})</span>
                            </div>
                            <div className="text-[10.5px] text-[#C8B28E] truncate">
                              {sup.description}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {owned > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectTrainingSupply(isActive ? null : sup.id)
                                }
                                className={`px-2 py-1 rounded text-[10.5px] font-bold cursor-pointer ${
                                  isActive
                                    ? 'bg-[#2E7D5B] text-white'
                                    : 'bg-[#3A2918] text-[#FFE099]'
                                }`}
                              >
                                {isActive ? '장착 중' : '장착'}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => {
                                const res = onBuyTrainingSupply(sup.id);
                                pushFeedback(res.ok, res.message);
                              }}
                              className={`px-2 py-1 rounded text-[10.5px] font-bold ${
                                canBuy
                                  ? 'bg-[#6E5028] hover:bg-[#8A6533] text-[#FFF0CE] cursor-pointer'
                                  : 'bg-[#2C2117] text-[#7D6C56] cursor-not-allowed'
                              }`}
                            >
                              {sup.goldCost}은·{sup.tokenCost}표
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {rightTab === 'EXCHANGE' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#1D150F] border border-[#6E5333] p-3 text-xs text-[#DFCAA2]">
                  보유한 은화·위명을 연무 증표로 전환하거나, 남는 연무 증표를 진형 조각으로 교환할 수 있습니다.
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
                  {TRAINING_MARKET_EXCHANGES.map((ex) => {
                    const canAfford =
                      (!ex.goldCost || gold >= ex.goldCost) &&
                      (!ex.fameCost || fame >= ex.fameCost) &&
                      (!ex.tokenCost || trainingTokens >= ex.tokenCost);
                    return (
                      <div
                        key={ex.id}
                        className="rounded-xl bg-gradient-to-b from-[#493723] to-[#2B2015] border border-[#A6804A] p-3.5 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="text-sm font-extrabold text-[#FFF3DC] flex items-center gap-1.5">
                            <RefreshCw className="w-4 h-4 text-[#F5C469]" />
                            <span>{ex.title}</span>
                          </div>
                          <div className="text-xs text-[#DFCAA2] font-mono-num">
                            소모: <strong className="text-[#FCA5A5]">{ex.giveLabel}</strong>
                          </div>
                          <div className="text-xs text-[#DFCAA2] font-mono-num">
                            획득: <strong className="text-[#7BE3B0]">{ex.getLabel}</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          data-testid={`military-market-exchange-${ex.id}`}
                          disabled={!canAfford}
                          onClick={() => handleExchange(ex.id)}
                          className={`w-full py-2 rounded-lg font-extrabold text-xs ${
                            canAfford
                              ? 'bg-gradient-to-b from-[#E3B75E] to-[#AE7E2B] text-[#181108] hover:brightness-110 cursor-pointer shadow'
                              : 'bg-[#2C2117] text-[#7D6C56] cursor-not-allowed'
                          }`}
                        >
                          교환하기
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* FORMATIONS TAB (moved from TrainingGroundView into Military Market) */}
            {rightTab === 'FORMATIONS' && (
              <div data-testid="training-formations-panel" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1D150F] border border-[#6E5333] px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#F5B041]" />
                    <span className="text-xs font-extrabold text-[#FFF1D6]">
                      진형 연마 · 진(眞)·극(極) 개방 · 조각 제작
                    </span>
                  </div>
                  <div className="text-[11px] font-mono-num text-[#DFC8AA]">
                    목 <strong className="text-[#9BE8BA]">{wood}</strong> · 석{' '}
                    <strong className="text-[#B3D7FF]">{stone}</strong> · 조각{' '}
                    <strong className="text-[#FDE047]">{formationFragments}</strong>
                  </div>
                </div>

                <div className="rounded-lg bg-[#1F1711] border border-[#7E5D36]/80 px-3 py-2 text-[11px] text-[#E6CE9E]">
                  특수 진형 6종(육화진·팔괘진·철통진·화룡진·삼재진·태극진)은 연무장 시장/제작에서 제외되며 <strong>[치소 경영 &gt; 공방 &gt; 치소 특수 진형 전당]</strong>에서 조건 달성 후 해금합니다.
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'ALL', label: `연무장 진형 (${MARKET_FORMATION_IDS.length})` },
                      {
                        id: 'UNLOCKED',
                        label: `해금 (${MARKET_FORMATION_IDS.filter((id) => unlockedFormations.includes(id)).length})`,
                      },
                      {
                        id: 'LOCKED',
                        label: `미해금 (${MARKET_FORMATION_IDS.filter((id) => !unlockedFormations.includes(id)).length})`,
                      },
                    ] as const
                  ).map((ff) => (
                    <button
                      key={ff.id}
                      type="button"
                      onClick={() => setFormationFilter(ff.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                        formationFilter === ff.id
                          ? 'bg-[#D4A853] text-[#17110A]'
                          : 'bg-[#120D0A] border border-[#4D3A27] text-[#CBB89A] hover:border-[#8E6A3D]'
                      }`}
                    >
                      {ff.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
                  {MARKET_FORMATION_IDS.filter((fid) => {
                    const isUnl = unlockedFormations.includes(fid);
                    if (formationFilter === 'UNLOCKED') return isUnl;
                    if (formationFilter === 'LOCKED') return !isUnl;
                    return true;
                  }).map((fid) => {
                    const f = FORMATIONS[fid];
                    const isUnlocked = unlockedFormations.includes(fid);
                    const fLv = formationLevels[fid] ?? 1;
                    const fGrade = getFormationGradeDef(fLv);
                    const gradeTier: FormationGradeTier = formationGrades[fid] ?? 'JIN';
                    const isGeukUnlocked = geukUnlockedFormations.includes(fid);
                    const isArcane = fid === 'BAISHUI';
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
                    const canUnlock =
                      !isUnlocked && gold >= unlockGold && trainingTokens >= unlockTokens;
                    const canUnlockOrSwitchGeuk =
                      isUnlocked &&
                      (isGeukUnlocked ||
                        (gold >= GEUK_GRADE_UNLOCK_GOLD &&
                          formationFragments >= GEUK_GRADE_UNLOCK_FRAGMENTS));

                    return (
                      <div
                        key={fid}
                        data-testid={`training-formation-${fid}`}
                        className={`rounded-xl border-2 overflow-hidden flex flex-col justify-between shadow-lg ${
                          isUnlocked
                            ? gradeTier === 'GEUK'
                              ? 'bg-[#19130C] border-[#D4A853]'
                              : 'bg-[#140F0B] border-[#6E5333]'
                            : 'bg-[#18121B] border-[#664B8A]'
                        }`}
                      >
                        <div
                          onClick={() => inspectFormation(fid)}
                          className="px-3 py-1.5 flex items-center justify-between gap-2 border-b border-black/40 cursor-pointer hover:brightness-110"
                          style={{
                            background: !isUnlocked
                              ? 'linear-gradient(135deg, #4B2A73 0%, #2B1745 100%)'
                              : gradeTier === 'GEUK'
                              ? 'linear-gradient(135deg, #B47B17 0%, #6D4408 100%)'
                              : 'linear-gradient(135deg, #5A4125 0%, #372614 100%)',
                          }}
                        >
                          <span className="text-xs font-extrabold text-[#FFF7E2] truncate">
                            {f.name}
                          </span>
                          {isUnlocked ? (
                            <span className="text-[10.5px] font-mono-num font-black text-[#FFE89E] shrink-0">
                              {fGrade.grade} Lv.{fLv} · {gradeTier === 'GEUK' ? '극(極)' : '진(眞)'}
                            </span>
                          ) : (
                            <span className="text-[10.5px] font-bold text-[#E9D5FF] inline-flex items-center gap-0.5 shrink-0">
                              <Lock className="w-3 h-3" /> 미해금
                            </span>
                          )}
                        </div>

                        <div
                          onClick={() => inspectFormation(fid)}
                          className="p-2.5 space-y-2 flex-1 cursor-pointer hover:bg-white/[0.02]"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-lg border border-[#8E6A3D]/80 bg-gradient-to-b from-[#281C12] to-[#140E09] flex items-center justify-center shrink-0">
                              <FormationShapeIcon formationId={fid} active={gradeTier === 'GEUK'} className="w-7 h-7" />
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="text-[11px] font-bold text-[#E0B96B] truncate">{f.roleTag}</div>
                              <div className="text-[10px] text-[#86EFAC] truncate">
                                우위: {f.beatsList.map((id) => FORMATIONS[id].name.split(' ')[0]).join(' · ')}
                              </div>
                              <div className="text-[10px] text-[#A8C9F0] truncate">
                                {f.frontBonusLabel} / {f.backBonusLabel}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="px-2.5 pb-2.5">
                          {!isUnlocked ? (
                            <div className="space-y-1.5">
                              <button
                                type="button"
                                data-testid={`craft-formation-${fid}`}
                                disabled={!canCraftWithFrags || !onCraftFormationWithFragments}
                                onClick={() => {
                                  if (!onCraftFormationWithFragments) return;
                                  const res = onCraftFormationWithFragments(fid);
                                  pushFeedback(res.ok, res.message);
                                }}
                                className={`w-full py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                                  canCraftWithFrags && onCraftFormationWithFragments
                                    ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] cursor-pointer shadow'
                                    : 'bg-[#1B1510] border border-[#3E3022] text-[#7D6C58] cursor-not-allowed'
                                }`}
                              >
                                <Hammer className="w-3 h-3" />
                                <span>조각 제작 ({craftFragCost}개)</span>
                              </button>
                              <button
                                type="button"
                                data-testid={`unlock-formation-${fid}`}
                                disabled={!canUnlock}
                                onClick={() => {
                                  const res = onUnlockFormation(fid);
                                  pushFeedback(res.ok, res.message);
                                }}
                                className={`w-full py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                                  canUnlock
                                    ? 'bg-[#4C2C7A] hover:bg-[#5E3796] border border-[#C084FC] text-white cursor-pointer'
                                    : 'bg-[#1D1724] text-[#7D6E91] cursor-not-allowed'
                                }`}
                              >
                                <Unlock className="w-3 h-3" />
                                <span>증표 해금 ({unlockGold}은·{unlockTokens}표)</span>
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  data-testid={`formation-grade-jin-${fid}`}
                                  disabled={!onSetFormationGradeTier || gradeTier === 'JIN'}
                                  onClick={() => {
                                    if (!onSetFormationGradeTier) return;
                                    const res = onSetFormationGradeTier(fid, 'JIN');
                                    pushFeedback(res.ok, res.message);
                                  }}
                                  className={`py-1 px-2 rounded text-[10.5px] font-bold border whitespace-nowrap ${
                                    gradeTier === 'JIN'
                                      ? 'bg-[#2C2117] border-[#D4A853] text-[#FFF3D6]'
                                      : 'bg-[#15100C] hover:bg-[#241B13] border-[#4A3828] text-[#CBB89A] cursor-pointer'
                                  }`}
                                >
                                  진(眞)
                                </button>
                                <button
                                  type="button"
                                  data-testid={`formation-grade-geuk-${fid}`}
                                  disabled={!onSetFormationGradeTier || gradeTier === 'GEUK' || !canUnlockOrSwitchGeuk}
                                  onClick={() => {
                                    if (!onSetFormationGradeTier) return;
                                    const res = onSetFormationGradeTier(fid, 'GEUK');
                                    pushFeedback(res.ok, res.message);
                                  }}
                                  className={`py-1 px-2 rounded text-[10.5px] font-bold border whitespace-nowrap ${
                                    gradeTier === 'GEUK'
                                      ? 'bg-[#422D12] border-[#F5C469] text-[#FFE08A]'
                                      : canUnlockOrSwitchGeuk
                                      ? 'bg-[#2B1F11] hover:bg-[#3F2C17] border-[#B88635] text-[#F5D689] cursor-pointer'
                                      : 'bg-[#15110E] border-[#33271D] text-[#70604E] cursor-not-allowed'
                                  }`}
                                >
                                  {isGeukUnlocked
                                    ? gradeTier === 'GEUK'
                                      ? '극 적용 중'
                                      : '극 전환'
                                    : `극 개방 (${GEUK_GRADE_UNLOCK_GOLD}은·${GEUK_GRADE_UNLOCK_FRAGMENTS}조각)`}
                                </button>
                              </div>

                              {upCost && nextGrade ? (
                                <button
                                  type="button"
                                  data-testid={`upgrade-formation-${fid}`}
                                  disabled={!canUpgrade}
                                  onClick={() => {
                                    onUpgradeFormationDoctrine(fid);
                                    pushFeedback(true, `${f.name} 진형이 ${nextGrade.grade}등급(Lv.${fLv + 1})으로 승급했습니다.`);
                                  }}
                                  className={`w-full py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                                    canUpgrade
                                      ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer'
                                      : 'bg-[#1C1611] text-[#6E5D4C] cursor-not-allowed'
                                  }`}
                                >
                                  {nextGrade.grade} 연마 ({upCost.gold}은·{upCost.wood}목·{upCost.stone}석)
                                </button>
                              ) : (
                                <div className="w-full py-1.5 rounded-lg bg-[#2A2012] border border-[#E5BC66]/60 text-center text-[11px] font-extrabold text-[#F5C469]">
                                  SS 최고 등급 완료
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ORB SHOP TAB (moved from TrainingGroundView into Military Market) */}
            {rightTab === 'ORB_SHOP' && (
              <div data-testid="training-orb-panel" className="space-y-3">
                {selectHeroBanner}

                {activeTargetHero && (() => {
                  const orbBonus = getHeroOrbBonusStats(activeTargetHero);
                  const tpl = HERO_TEMPLATES[activeTargetHero.id];
                  const headroom = Math.max(0, ORB_STAT_BONUS_CAP - orbBonus[selectedOrbStat]);
                  return (
                    <div className="rounded-xl bg-gradient-to-b from-[#21182E] to-[#150F1E] border-2 border-[#7E57B5] p-3.5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <OrbArt grade="MYTHIC" size="xs" onClick={() => inspectOrb('MYTHIC')} />
                          <div>
                            <div className="text-sm font-extrabold text-[#F3E8FF]">
                              성혼보주 각인 (영구 능력치 승화)
                            </div>
                            <div className="text-[11px] text-[#C8B4E3]">
                              각 능력치 최대 +{ORB_STAT_BONUS_CAP}까지 영구 상승
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-mono-num font-black px-2.5 py-1 rounded bg-[#140E1C] border border-[#6E4D99] text-[#E9D5FF]">
                          보유 보주 {totalOrbsOwned}개
                        </span>
                      </div>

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
                                  ? 'bg-gradient-to-b from-[#61389A] to-[#42236E] border-[#D8B4FE] text-white shadow'
                                  : 'bg-[#120E1A] border-[#3F2E59] text-[#C4B5DC]'
                              }`}
                            >
                              {st.label} {orbBonus[st.key]}/{ORB_STAT_BONUS_CAP}
                            </button>
                          );
                        })}
                      </div>

                      <div className="rounded-lg bg-[#140E1E]/90 border border-[#5B3E85] p-2.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#D8B4FE]">일괄 각인 수량:</span>
                          <div className="flex items-center gap-1">
                            {([1, 5, 'MAX'] as const).map((cnt) => (
                              <button
                                key={cnt}
                                type="button"
                                data-testid={`training-orb-batch-${cnt}`}
                                onClick={() => setOrbUseCount(cnt)}
                                className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                                  orbUseCount === cnt
                                    ? 'bg-[#7C4DFF] text-white border border-[#E9D5FF]'
                                    : 'bg-[#1C142B] border border-[#4A356B] text-[#C4B5DC] hover:text-white'
                                }`}
                              >
                                {cnt === 'MAX' ? '최대 일괄' : `${cnt}개씩`}
                              </button>
                            ))}
                          </div>
                        </div>
                        {previewHeroDerived && (
                          <div className="grid grid-cols-4 gap-1.5 text-[10.5px] font-mono-num tabular-nums text-center">
                            <div className="rounded bg-[#0F0A17] px-1.5 py-1 border border-[#3B2A57]">
                              <div className="text-[#9E88C2]">병력</div>
                              <div className="font-bold text-[#86EFAC]">{previewHeroDerived.derived.maxHp}</div>
                            </div>
                            <div className="rounded bg-[#0F0A17] px-1.5 py-1 border border-[#3B2A57]">
                              <div className="text-[#9E88C2]">물공</div>
                              <div className="font-bold text-[#F5C469]">{previewHeroDerived.derived.atk}</div>
                            </div>
                            <div className="rounded bg-[#0F0A17] px-1.5 py-1 border border-[#3B2A57]">
                              <div className="text-[#9E88C2]">책략</div>
                              <div className="font-bold text-[#C4B5FD]">{previewHeroDerived.derived.mag}</div>
                            </div>
                            <div className="rounded bg-[#0F0A17] px-1.5 py-1 border border-[#3B2A57]">
                              <div className="text-[#9E88C2]">방어</div>
                              <div className="font-bold text-[#7DD3FC]">{previewHeroDerived.derived.def}</div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-3 @sm:grid-cols-5 gap-2">
                        {ORB_GRADES.map((grade) => {
                          const def = ORB_DEFS[grade];
                          const qty = normalizedOrbBag[grade];
                          const maxNeeded = def.statGain > 0 ? Math.ceil(headroom / def.statGain) : 0;
                          const requestedCount =
                            orbUseCount === 'MAX'
                              ? Math.min(qty, maxNeeded)
                              : Math.min(qty, orbUseCount);
                          const expectedGain = Math.min(headroom, requestedCount * def.statGain);
                          const canUse = qty > 0 && headroom > 0;
                          return (
                            <button
                              key={grade}
                              type="button"
                              data-testid={`training-use-orb-${grade}`}
                              disabled={!canUse}
                              onClick={() => {
                                const countArg =
                                  orbUseCount === 'MAX'
                                    ? Math.max(1, Math.min(qty, maxNeeded))
                                    : orbUseCount;
                                const res = onUseOrbOnHero(
                                  activeTargetHero.id,
                                  grade,
                                  selectedOrbStat,
                                  countArg
                                );
                                if (res.ok) {
                                  pushFeedback(
                                    true,
                                    `${tpl?.name ?? activeTargetHero.id} 능력치 +${res.gain} 영구 각인! (${def.name} ${res.usedCount ?? 1}개 사용)`
                                  );
                                } else {
                                  pushFeedback(false, res.reason ?? '보주를 사용할 수 없습니다.');
                                }
                              }}
                              className={`p-2 rounded-xl border-2 flex flex-col items-center text-center gap-1.5 transition-all ${
                                canUse
                                  ? 'bg-gradient-to-b from-[#2C1F42] to-[#1A1328] hover:brightness-115 border-[#B574F8]/85 cursor-pointer shadow'
                                  : 'bg-[#14101D] border-[#2C243B] opacity-50 cursor-not-allowed'
                              }`}
                            >
                              <OrbArt
                                grade={grade}
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  inspectOrb(grade);
                                }}
                                title={`${def.name} 상세정보 보기`}
                              />
                              <span className="text-[10.5px] font-extrabold text-[#F3E8FF] leading-tight">
                                {def.name.replace(' 성혼보주', '')} +{def.statGain}
                              </span>
                              <span className="text-[10px] font-mono-num font-bold text-[#FDE047] px-1.5 py-0.5 rounded bg-black/40">
                                {qty}개{canUse && requestedCount > 1 ? ` (→+${expectedGain})` : ''}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* SKILLS TAB (moved from TrainingGroundView into Military Market) */}
            {rightTab === 'SKILLS' && (
              <div className="space-y-3">
                {selectHeroBanner}

                {/* 3-Pick-1 or Gacha */}
                <div className="rounded-xl bg-[#21160F] border-2 border-[#8A673B] p-3.5 space-y-3">
                  {onDrawTrainingSkillChoices ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-[#F5B041]" />
                            연무장 실전 비전 수련 ({trainingSkillCatalog.length}종 · 누적 {trainingGachaPullCount}회)
                          </div>
                          <p className="text-[11px] text-[#D2BEA0]">
                            은화 {TRAINING_SKILL_DRAW_COST.gold.toLocaleString()} + 증표 {TRAINING_SKILL_DRAW_COST.trainingTokens}개로 미보유 비전 3종 중 1종 습득
                          </p>
                        </div>
                        {(() => {
                          const learnedSet = new Set(activeTargetHero?.learnedTrainingSkillIds ?? []);
                          const unlearnedCount = TRAINING_GROUND_SKILL_IDS.filter(
                            (id) => !learnedSet.has(id) && Boolean(SKILLS[id])
                          ).length;
                          const canDraw =
                            Boolean(activeTargetHero) &&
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
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                                canDraw
                                  ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 text-[#1C1108] cursor-pointer shadow'
                                  : 'bg-[#271D18] text-[#7A6B60] cursor-not-allowed'
                              }`}
                            >
                              <Dices className="w-3.5 h-3.5" />
                              {unlearnedCount === 0
                                ? '전부 습득 완료'
                                : pendingSkillChoices
                                ? '아래 3종 중 선택 중'
                                : `${HERO_TEMPLATES[activeTargetHero?.id ?? '']?.name ?? '장수'} 비전 3종 제시`}
                            </button>
                          );
                        })()}
                      </div>

                      {pendingSkillChoices && (
                        <div data-testid="training-choices-panel" className="grid grid-cols-1 @lg:grid-cols-3 gap-2.5 pt-2 border-t border-[#4B3623]">
                          {pendingSkillChoices.choices.map((choice) => {
                            const sk = SKILLS[choice.skillId];
                            if (!sk) return null;
                            const details = getSkillEffectDetails(sk);
                            const gradeColor = getSkillBookGradeColor(choice.grade);
                            return (
                              <div
                                key={choice.skillId}
                                data-testid={`training-choice-card-${choice.skillId}`}
                                className="rounded-xl bg-[#140E0A] border-2 overflow-hidden flex flex-col justify-between shadow"
                                style={{ borderColor: `${gradeColor}BB` }}
                              >
                                <div
                                  className="px-2.5 py-1 flex items-center justify-between gap-1 border-b border-black/40"
                                  style={{ background: `linear-gradient(135deg, ${gradeColor}44 0%, #1F150E 100%)` }}
                                >
                                  <span className="text-[10.5px] font-mono-num font-black" style={{ color: gradeColor }}>
                                    {getSkillBookGradeLabel(choice.grade)} · {getSkillGradeBadgeLabel(choice.initialLevel)}
                                  </span>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/45 text-[#E6D6BC]">
                                    {details.familyLabel}
                                  </span>
                                </div>
                                <div
                                  onClick={() => inspectSkill(choice.skillId, choice.initialLevel, pendingSkillChoices.heroId)}
                                  className="p-2.5 space-y-1 flex-1 cursor-pointer hover:bg-white/[0.02]"
                                >
                                  <div className="text-xs font-extrabold text-[#FFF3DD]">{sk.name}</div>
                                  <p className="text-[11px] text-[#D4C3A8] leading-snug">{sk.description}</p>
                                </div>
                                <div className="px-2.5 pb-2.5">
                                  <button
                                    type="button"
                                    data-testid={`training-pick-choice-${choice.skillId}`}
                                    onClick={() => handlePickTrainingChoice(choice)}
                                    className="w-full py-1.5 rounded-lg bg-gradient-to-b from-[#3E8F64] to-[#21593A] hover:brightness-110 text-xs font-extrabold text-white cursor-pointer"
                                  >
                                    이 스킬 습득
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-[#FFEBC4]">
                        연무장 비전 스킬 수련 ({trainingSkillCatalog.length}종)
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={gold < TRAINING_GACHA_PRICES.SINGLE}
                          onClick={() => handleSpinGacha(1)}
                          className="px-3 py-1.5 rounded-lg bg-[#28445E] text-xs font-bold text-[#EAF4FF] cursor-pointer disabled:opacity-50"
                        >
                          1회 ({TRAINING_GACHA_PRICES.SINGLE}은)
                        </button>
                        <button
                          type="button"
                          disabled={gold < TRAINING_GACHA_PRICES.TEN}
                          onClick={() => handleSpinGacha(10)}
                          className="px-3 py-1.5 rounded-lg bg-[#D4A853] text-xs font-extrabold text-[#1C1108] cursor-pointer disabled:opacity-50"
                        >
                          10연 ({TRAINING_GACHA_PRICES.TEN.toLocaleString()}은)
                        </button>
                      </div>
                    </div>
                  )}

                  {gachaResults.length > 0 && activeTargetHero && (
                    <div className="grid grid-cols-2 @lg:grid-cols-5 gap-1.5 pt-2 border-t border-[#4B3623]">
                      {gachaResults.map((res, idx) => (
                        <button
                          key={`${res.skillId}_${idx}`}
                          type="button"
                          onClick={() => {
                            const msg = onUseStoredTrainingBook(res.skillId, res.pulledGrade, activeTargetHero.id);
                            pushFeedback(true, msg);
                          }}
                          className="p-2 rounded bg-[#160E0B] border border-[#785936] text-left cursor-pointer hover:brightness-110"
                        >
                          <div className="text-[10px] font-black" style={{ color: getSkillBookGradeColor(res.pulledGrade) }}>
                            {getSkillBookGradeLabel(res.pulledGrade)}
                          </div>
                          <div className="text-xs font-bold text-[#FFF3DD] truncate">{res.skillName}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Active Hero Learned & Stored Books */}
                {activeTargetHero && HERO_TEMPLATES[activeTargetHero.id] && (
                  <div className="rounded-xl bg-[#1D140E] border border-[#7A5934] p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-[#4E3A26] pb-2">
                      <h3 className="text-sm font-extrabold text-[#FFF1D6] flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-[#D4A853]" />
                        <span>
                          {HERO_TEMPLATES[activeTargetHero.id].name} · 연무 스킬 (
                          {activeTargetHero.equippedTrainingSkillIds?.length ?? 0}/{MAX_TRAINING_SKILLS})
                        </span>
                      </h3>
                    </div>

                    {(activeTargetHero.learnedTrainingSkillIds?.length ?? 0) === 0 ? (
                      <div className="rounded-lg bg-[#140E0A] border border-[#3E2E1F] p-2.5 text-xs text-[#A99579]">
                        아직 전수받은 연무장 스킬이 없습니다. 위 3종 제시 또는 서고 보유 비서로 전수하세요.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                        {(activeTargetHero.learnedTrainingSkillIds ?? []).map((sid) => {
                          const sk = SKILLS[sid];
                          if (!sk) return null;
                          const equipped = activeTargetHero.equippedTrainingSkillIds?.includes(sid) ?? false;
                          const lv = activeTargetHero.skillLevels[sid] ?? 1;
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
                              className={`rounded-lg border p-2 flex items-center justify-between gap-2 ${
                                equipped ? 'bg-[#261B12] border-[#6FE3A8]/60' : 'bg-[#140E0A] border-[#4A3825]'
                              }`}
                            >
                              <div
                                onClick={() => inspectSkill(sid, lv, activeTargetHero.id)}
                                className="min-w-0 cursor-pointer hover:underline"
                              >
                                <div className="text-xs font-extrabold text-[#FFF1D6] truncate">{sk.name}</div>
                                <div className="text-[10.5px] text-[#B7A180] font-mono-num">
                                  {getSkillGradeBadgeLabel(lv)} · {sk.isPassive ? '패시브' : SKILL_TYPE_KO[sk.type]}
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {upCost && lv < maxLv && (
                                  <button
                                    type="button"
                                    disabled={!canUpgrade}
                                    onClick={() => onUpgradeSkill(activeTargetHero.id, sid)}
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
                                  onClick={() => onToggleTrainingSkill(activeTargetHero.id, sid)}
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
                              activeTargetHero.learnedTrainingSkillIds?.includes(entry.skillId) ?? false;
                            const curLv = activeTargetHero.skillLevels[entry.skillId] ?? 1;
                            const maxed = alreadyLearned && curLv >= MAX_SKILL_LEVEL;
                            return (
                              <div
                                key={entry.key}
                                className="rounded-lg bg-[#120C09] border border-[#493724] p-2 flex items-center justify-between gap-2"
                              >
                                <div
                                  onClick={() =>
                                    inspectSkill(
                                      entry.skillId,
                                      getSkillBookInitialLevel(entry.grade),
                                      activeTargetHero.id
                                    )
                                  }
                                  className="min-w-0 cursor-pointer hover:underline"
                                >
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
                                  onClick={() => {
                                    const msg = onUseStoredTrainingBook(
                                      entry.skillId,
                                      entry.grade,
                                      activeTargetHero.id
                                    );
                                    pushFeedback(true, msg);
                                  }}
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

                {/* 35-Skill Codex */}
                {activeTargetHero && HERO_TEMPLATES[activeTargetHero.id] && (
                  <div className="rounded-xl bg-[#16100B] border border-[#5D4428] p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#443220] pb-2">
                      <span className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#F5B041]" />
                        연무 비전 {trainingSkillCatalog.length}종 도감
                      </span>
                      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                        {(
                          [
                            { id: 'ALL', label: `전체` },
                            { id: 'PHYSICAL', label: '물리' },
                            { id: 'STRATAGEM', label: '책략' },
                            { id: 'SUPPORT', label: '치유·보조' },
                            { id: 'UNLEARNED', label: '미습득' },
                          ] as const
                        ).map((cf) => (
                          <button
                            key={cf.id}
                            type="button"
                            onClick={() => setSkillCatalogFilter(cf.id)}
                            className={`px-2 py-1 rounded text-[10.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                              skillCatalogFilter === cf.id
                                ? 'bg-[#D4A853] text-[#17110A]'
                                : 'bg-[#120D09] border border-[#453322] text-[#C4B297]'
                            }`}
                          >
                            {cf.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-3 gap-2 max-h-[240px] overflow-y-auto pr-1">
                      {trainingSkillCatalog
                        .filter((sk) => {
                          const learned = activeTargetHero.learnedTrainingSkillIds?.includes(sk.id) ?? false;
                          if (skillCatalogFilter === 'UNLEARNED') return !learned;
                          if (skillCatalogFilter === 'PHYSICAL') return sk.type === 'PHYSICAL';
                          if (skillCatalogFilter === 'STRATAGEM') return sk.type === 'STRATAGEM';
                          if (skillCatalogFilter === 'SUPPORT') return sk.type === 'HEAL' || sk.type === 'SUPPORT';
                          return true;
                        })
                        .map((sk) => {
                          const learned = activeTargetHero.learnedTrainingSkillIds?.includes(sk.id) ?? false;
                          const equipped = activeTargetHero.equippedTrainingSkillIds?.includes(sk.id) ?? false;
                          const lv = activeTargetHero.skillLevels[sk.id] ?? 1;
                          return (
                            <button
                              key={sk.id}
                              type="button"
                              onClick={() => inspectSkill(sk.id, lv, activeTargetHero.id)}
                              className={`rounded-lg border p-2 text-left transition-colors cursor-pointer ${
                                equipped
                                  ? 'bg-[#192920] border-[#5ED098]/80'
                                  : learned
                                  ? 'bg-[#221811] border-[#D4A853]/70'
                                  : 'bg-[#120D09] border-[#3B2C1E] hover:border-[#785C3C]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-extrabold text-[#FFF1D6] truncate">
                                  {sk.name}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-1.5 rounded shrink-0 ${
                                    equipped
                                      ? 'bg-[#21593A] text-[#A7F3D0]'
                                      : learned
                                      ? 'bg-[#422F16] text-[#FDE68A]'
                                      : 'bg-[#1D150F] text-[#9E8B70]'
                                  }`}
                                >
                                  {equipped ? '장착 중' : learned ? `습득 ${getSkillGradeBadgeLabel(lv)}` : '미습득'}
                                </span>
                              </div>
                              <div className="text-[10.5px] text-[#B8A589] mt-0.5 line-clamp-1">
                                {sk.isPassive ? '패시브' : SKILL_TYPE_KO[sk.type]} · {sk.description}
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Vertical Wooden Category Buttons */}
          <div className="shrink-0 @xl:w-44 bg-[#221912] border-t @xl:border-t-0 @xl:border-l border-[#5B442A] p-2.5 flex @xl:flex-col gap-2 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'BOXES', label: '육성 상자 시장', testId: 'market-tab-boxes' },
                { id: 'STATS_TRAITS', label: '특성·능력 상점', testId: 'market-tab-stats' },
                { id: 'EXCHANGE', label: '증표·조각 교환', testId: 'market-tab-exchange' },
                { id: 'FORMATIONS', label: '진형 연마', testId: 'market-tab-formations' },
                { id: 'ORB_SHOP', label: '보주 각인', testId: 'market-tab-orbs' },
                { id: 'SKILLS', label: '비전 스킬', testId: 'market-tab-skills' },
              ] as const
            ).map((tab) => {
              const active = rightTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={tab.testId}
                  onClick={() => setRightTab(tab.id)}
                  className={`px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-b from-[#6B5434] to-[#4A3820] border-[#F2C96B] text-[#FFF4D6] shadow-md'
                      : 'bg-[#2E2218] border-[#6E5333] text-[#C8B28E] hover:text-[#FFE9C2] hover:border-[#A6804A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Notice Bar */}
        <div className="shrink-0 px-4 py-2.5 bg-[#1B140E] border-t border-[#5B442A] text-[11px] sm:text-xs text-[#D7C3A3] flex flex-wrap items-center justify-between gap-2">
          <span>
            보물상자·진형 연마·성혼보주·연무 비전 수련을 군사 시장에서 한 번에 이용할 수 있습니다.
          </span>
          <span className="font-mono-num text-[#FFE099] font-bold">
            징집령 장수당 최대 {MAX_TRAINING_CONSCRIPT_COUNT}회 (+{(MAX_TRAINING_CONSCRIPT_COUNT * TRAINING_CONSCRIPT_HP_PER_USE).toLocaleString()} 사병)
          </span>
        </div>
      </div>
    </div>
  );
};
