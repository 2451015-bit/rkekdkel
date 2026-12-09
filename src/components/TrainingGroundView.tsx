import React, { useMemo, useState } from 'react';
import {
  Swords,
  Dices,
  Sparkles,
  BookOpen,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  ArrowUpCircle,
  Users,
  Layers,
} from 'lucide-react';
import {
  HERO_TEMPLATES,
  SKILLS,
  SUPPLY_ART,
} from '../data/gameData';
import {
  MAX_TRAINING_SKILLS,
  TRAINING_GROUND_SKILL_IDS,
  TRAINING_GROUND_SKILLS,
} from '../data/skillExpansionData';
import {
  GameSaveState,
  HeroInstance,
  SkillBookGrade,
  SkillDef,
  TrainingSkillGachaResult,
} from '../types/game';
import {
  MAX_SKILL_LEVEL,
  TRAINING_GACHA_PRICES,
  getPromotionLabel,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillBookInitialLevel,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillMaxLevel,
  getSkillPromoteCost,
  hasSkillLevelSystem,
  parseSkillBookKey,
} from '../utils/combatMath';
import { SPARRING_SCENARIOS, runSparringAnalysis } from '../utils/progressionLogic';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

interface TrainingGroundViewProps {
  roster: Record<string, HeroInstance>;
  gold: number;
  stones: number;
  day: number;
  lastArenaRewardDay: number;
  storedTrainingSkillBooks: Record<string, number>;
  trainingGachaPullCount?: number;
  saveSnapshot: GameSaveState;
  compact?: boolean;
  onPullTrainingGacha: (count: 1 | 10) => {
    ok: boolean;
    reason?: string;
    results: TrainingSkillGachaResult[];
  };
  onUseStoredTrainingBook: (
    skillId: string,
    bookGrade: SkillBookGrade,
    targetHeroId: string
  ) => string;
  onToggleTrainingSkill: (heroId: string, skillId: string) => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onClaimSparringReward?: (scenarioTitle: string) => string;
}

type TrainingSubTab = 'GACHA' | 'EQUIP' | 'ARENA';

const SKILL_TYPE_KO: Record<SkillDef['type'], string> = {
  PHYSICAL: '물리',
  STRATAGEM: '책략',
  HEAL: '치유',
  SUPPORT: '보조',
};

export const TrainingGroundView: React.FC<TrainingGroundViewProps> = ({
  roster,
  gold,
  stones,
  day,
  lastArenaRewardDay,
  storedTrainingSkillBooks,
  trainingGachaPullCount = 0,
  saveSnapshot,
  compact = false,
  onPullTrainingGacha,
  onUseStoredTrainingBook,
  onToggleTrainingSkill,
  onUpgradeSkill,
  onClaimSparringReward,
}) => {
  const ownedHeroes = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<TrainingSubTab>('GACHA');
  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    () => ownedHeroes[0]?.id ?? ''
  );
  const [gachaResults, setGachaResults] = useState<TrainingSkillGachaResult[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [teachModalBook, setTeachModalBook] = useState<{
    skillId: string;
    grade: SkillBookGrade;
  } | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    SPARRING_SCENARIOS[0].id
  );
  const [sparringSeed, setSparringSeed] = useState<number>(1);

  const activeHero =
    roster[selectedHeroId] ?? ownedHeroes[0] ?? null;

  const trainingSkillCatalog = useMemo(
    () =>
      TRAINING_GROUND_SKILL_IDS.map((id) => TRAINING_GROUND_SKILLS[id] ?? SKILLS[id]).filter(
        Boolean
      ),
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

  return (
    <div data-testid="training-ground-view" className={compact ? 'space-y-3' : 'space-y-4'}>
      {/* Hero Banner */}
      <div className="rounded-xl border-2 border-[#7C5A34] bg-gradient-to-r from-[#231712] via-[#341E15] to-[#231712] p-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Swords className="w-5 h-5 text-[#F5B041]" />
              <h1 className="text-base @xl:text-xl font-extrabold text-[#FFF1D6]">
                연무장 (전용 스킬 수련 · 모의 대련)
              </h1>
            </div>
            <p className="text-xs text-[#D7C3A3]">
              연무장 전용 비전 스킬 18종을 뽑아 장수마다 최대 {MAX_TRAINING_SKILLS}개까지 추가 장착할 수 있습니다.
              (영웅 육성 6개 · 아이템 스킬 무제한 · 룰렛 비서 6개와 별도 적용)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num">
            <div className="rounded-lg bg-[#160F0B] border border-[#5B4329] px-3 py-1.5">
              <span className="text-[#B7A180] mr-1.5">보유 비서</span>
              <strong className="text-[#F5C469]">{totalStoredTrainingBooks}권</strong>
            </div>
            <div className="rounded-lg bg-[#160F0B] border border-[#5B4329] px-3 py-1.5">
              <span className="text-[#B7A180] mr-1.5">누적 수련</span>
              <strong className="text-[#7BE3B0]">{trainingGachaPullCount}회</strong>
            </div>
          </div>
        </div>

        {/* Sub-tab Switcher */}
        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-[#5A3F27]">
          <button
            type="button"
            data-testid="training-tab-gacha"
            onClick={() => setSubTab('GACHA')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              subTab === 'GACHA'
                ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] shadow'
                : 'bg-[#19120D] border border-[#4E3A26] text-[#D7C4A5] hover:border-[#A47D44]'
            }`}
          >
            <Dices className="w-3.5 h-3.5" />
            연무장 스킬 뽑기
          </button>

          <button
            type="button"
            data-testid="training-tab-equip"
            onClick={() => setSubTab('EQUIP')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              subTab === 'EQUIP'
                ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] shadow'
                : 'bg-[#19120D] border border-[#4E3A26] text-[#D7C4A5] hover:border-[#A47D44]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            장수별 편성 ({activeHero ? `${activeHero.equippedTrainingSkillIds?.length ?? 0}/${MAX_TRAINING_SKILLS}` : '0/6'})
          </button>

          <button
            type="button"
            data-testid="training-tab-arena"
            onClick={() => setSubTab('ARENA')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              subTab === 'ARENA'
                ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] shadow'
                : 'bg-[#19120D] border border-[#4E3A26] text-[#D7C4A5] hover:border-[#A47D44]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            모의 대련 & 전력 진단
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-[#D4A853]/70 bg-[#251B12] px-3.5 py-2 text-xs text-[#FFE8B3] flex items-center justify-between gap-2">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[#B8A27E] hover:text-white cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {/* SUB-TAB 1: TRAINING GROUND SKILL GACHA */}
      {subTab === 'GACHA' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#1D130E] border-2 border-[#7A5934] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#F5B041]" />
                  연무장 비전 스킬 뽑기 ({trainingSkillCatalog.length}종 전용 풀)
                </div>
                <p className="text-[11px] text-[#D2BEA0]">
                  뽑은 연무장 비서는 아래 서고에 보관되며, 원하는 장수에게 전수해 최대 6슬롯까지 추가 장착할 수 있습니다.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full @sm:w-auto">
                <button
                  type="button"
                  data-testid="training-gacha-pull-1"
                  disabled={gold < TRAINING_GACHA_PRICES.SINGLE}
                  onClick={() => handleSpinGacha(1)}
                  className={`flex-1 @sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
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
                  className={`flex-1 @sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap ${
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

            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[#DFC8AA] pt-2 border-t border-[#4B3623]">
              <span>연무장 비서 확률:</span>
              <span className="text-[#FF7862] font-bold">전설 4%</span>
              <span className="text-[#F5C469] font-bold">S등급 16%</span>
              <span className="text-[#C794F0] font-bold">A등급 28%</span>
              <span className="text-[#6EB4F2] font-bold">B등급 28%</span>
              <span className="text-[#B8BEC9] font-bold">C등급 24%</span>
            </div>
          </div>

          {gachaResults.length > 0 && (
            <div
              data-testid="training-gacha-results"
              className="rounded-xl border-2 border-[#E5B85C]/80 bg-[#231510] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#FFE39C]">
                <span>연무장 스킬 습득 결과 ({gachaResults.length}권 서고 보관)</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubTab('EQUIP')}
                    className="text-[#7CE4AF] hover:underline cursor-pointer"
                  >
                    장수에게 바로 장착하러 가기 →
                  </button>
                  <button
                    type="button"
                    onClick={() => setGachaResults([])}
                    className="text-[#C7B398] hover:text-white cursor-pointer"
                  >
                    닫기
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 @lg:grid-cols-5 gap-2">
                {gachaResults.map((res, idx) => {
                  const gradeColor = getSkillBookGradeColor(res.pulledGrade);
                  return (
                    <button
                      key={`${res.skillId}_${idx}`}
                      type="button"
                      onClick={() =>
                        setTeachModalBook({ skillId: res.skillId, grade: res.pulledGrade })
                      }
                      className="p-2.5 rounded-lg bg-[#160E0B] border text-left hover:brightness-110 transition-all cursor-pointer flex flex-col justify-between gap-1.5"
                      style={{ borderColor: `${gradeColor}99` }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="text-[10.5px] font-mono-num font-black"
                          style={{ color: gradeColor }}
                        >
                          {getSkillBookGradeLabel(res.pulledGrade)}
                        </span>
                        <span className="text-[10px] text-[#7CE4AF] font-bold">전수 가능</span>
                      </div>
                      <div className="text-xs font-bold text-[#FFF3DD] truncate">
                        {res.skillName}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stored Training Books Quick List */}
          {storedBookEntries.length > 0 && (
            <div className="rounded-xl bg-[#1A120D] border border-[#5C4429] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#F5B041]" />
                  보유 중인 연무장 비서 ({totalStoredTrainingBooks}권)
                </h3>
                <span className="text-[11px] text-[#B9A486]">클릭해 원하는 장수에게 즉시 전수</span>
              </div>
              <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-2">
                {storedBookEntries.map((entry) => {
                  const color = getSkillBookGradeColor(entry.grade);
                  return (
                    <div
                      key={entry.key}
                      className="rounded-lg bg-[#120C09] border border-[#4E3A25] p-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-[10.5px] font-mono-num font-black"
                            style={{ color }}
                          >
                            {getSkillBookGradeLabel(entry.grade)}
                          </span>
                          <span className="text-xs font-bold text-[#FAF0DC] truncate">
                            {entry.skill.name}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-[#B7A180] truncate mt-0.5">
                          {entry.skill.isPassive ? '상시 패시브' : SKILL_TYPE_KO[entry.skill.type]} · 보유{' '}
                          <strong className="font-mono-num text-[#F5D689]">{entry.count}권</strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setTeachModalBook({ skillId: entry.skillId, grade: entry.grade })
                        }
                        className="px-2.5 py-1 rounded bg-[#2D4B3A] hover:bg-[#3A614B] border border-[#5ED098]/60 text-[11px] font-bold text-[#BFF7D8] shrink-0 cursor-pointer"
                      >
                        장수 전수
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 18 Training Ground Skill Pool */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#F5D689]">
              연무장 전용 비전 스킬 도감 ({trainingSkillCatalog.length}종)
            </div>
            <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
              {trainingSkillCatalog.map((sk) => {
                const gradeColor = getSkillGradeColor(sk.baseGrade);
                return (
                  <div
                    key={sk.id}
                    className="p-3 rounded-lg bg-[#EBE2CC] border border-[#7A6645] flex items-start gap-2.5 text-[#2D2114]"
                  >
                    <ItemArt
                      src={SUPPLY_ART.scroll}
                      name={sk.name}
                      rarity={sk.baseGrade === 'S' ? 'LEGENDARY' : sk.baseGrade === 'A' ? 'EPIC' : 'RARE'}
                      size="xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#23170D] truncate">
                          {sk.name}
                        </span>
                        <span
                          className="text-[10px] font-mono-num font-black px-1.5 py-0.5 rounded bg-[#23160E] shrink-0"
                          style={{ color: gradeColor }}
                        >
                          {sk.isPassive ? '패시브' : `${sk.baseGrade}등급`}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4E3C2A] mt-0.5 line-clamp-2">
                        {sk.description}
                      </p>
                      <div className="text-[10px] text-[#7A5423] font-semibold mt-1">
                        {sk.scalingDetail}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PER-HERO TRAINING SKILL LOADOUT (UP TO 6) */}
      {subTab === 'EQUIP' && (
        <div className="grid grid-cols-1 @xl:grid-cols-12 gap-4">
          {/* Hero Selector */}
          <div className="@xl:col-span-4 rounded-xl bg-[#1A120D] border border-[#5C4429] p-3 space-y-2.5">
            <div className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#D4A853]" />
              편성 장수 선택 ({ownedHeroes.length}명)
            </div>
            <div className="grid grid-cols-1 gap-1.5 max-h-[520px] overflow-y-auto pr-1">
              {ownedHeroes.map((h) => {
                const tpl = HERO_TEMPLATES[h.id];
                if (!tpl) return null;
                const active = activeHero?.id === h.id;
                const eqCount = h.equippedTrainingSkillIds?.length ?? 0;
                const learnedCount = h.learnedTrainingSkillIds?.length ?? 0;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setSelectedHeroId(h.id)}
                    className={`flex items-center gap-2.5 p-2 rounded-lg border text-left transition-all cursor-pointer ${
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
                      <div className="text-xs font-bold truncate">
                        {tpl.name}{' '}
                        <span className="text-[10px] text-[#E0B96B] font-mono-num">
                          {getPromotionLabel(h.promotionTier ?? 0)}
                        </span>
                      </div>
                      <div className="text-[10.5px] font-mono-num text-[#A8967A]">
                        장착 {eqCount}/{MAX_TRAINING_SKILLS} · 습득 {learnedCount}종
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Hero's 6 Training Slots + Warehouse Training Books */}
          <div className="@xl:col-span-8 space-y-3">
            {activeHero && HERO_TEMPLATES[activeHero.id] ? (
              <>
                <div className="rounded-xl bg-[#1D140E] border-2 border-[#7A5934] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4E3A26] pb-2">
                    <div className="flex items-center gap-2.5">
                      <HeroPortrait
                        src={HERO_TEMPLATES[activeHero.id].portraitUrl}
                        name={HERO_TEMPLATES[activeHero.id].name}
                        promotionTier={activeHero.promotionTier}
                        size="sm"
                      />
                      <div>
                        <h3 className="text-sm font-extrabold text-[#FFF1D6]">
                          {HERO_TEMPLATES[activeHero.id].name} · 연무장 전용 슬롯 (
                          {activeHero.equippedTrainingSkillIds?.length ?? 0} / {MAX_TRAINING_SKILLS})
                        </h3>
                        <p className="text-[11px] text-[#C7B396]">
                          습득한 연무장 스킬 중 최대 6개를 활성화해 전투에 적용할 수 있습니다.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 6 Active Slots */}
                  <div className="grid grid-cols-2 @md:grid-cols-3 gap-2">
                    {Array.from({ length: MAX_TRAINING_SKILLS }).map((_, idx) => {
                      const sid = activeHero.equippedTrainingSkillIds?.[idx];
                      const sk = sid ? SKILLS[sid] : null;
                      const lv = sid ? activeHero.skillLevels[sid] ?? 1 : 1;
                      return (
                        <div
                          key={idx}
                          className={`rounded-lg border p-2.5 min-h-[72px] flex flex-col justify-between ${
                            sk
                              ? 'bg-[#291C12] border-[#D4A853]/70'
                              : 'bg-[#120D09] border-dashed border-[#463626]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono-num text-[#B59F80]">
                            <span>연무 슬롯 {idx + 1}</span>
                            {sk && (
                              <span
                                className="font-black"
                                style={{ color: getSkillGradeColor(getSkillGradeBadgeLabel(lv) as never) }}
                              >
                                {getSkillGradeBadgeLabel(lv)}
                              </span>
                            )}
                          </div>
                          {sk ? (
                            <div className="space-y-1 mt-1">
                              <div className="text-xs font-bold text-[#FFF1D6] truncate">
                                {sk.name}
                              </div>
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] text-[#9EE8C0]">
                                  {sk.isPassive ? '패시브' : SKILL_TYPE_KO[sk.type]}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onToggleTrainingSkill(activeHero.id, sk.id)}
                                  className="text-[10px] text-[#F7B6A8] hover:underline cursor-pointer"
                                >
                                  해제
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-[10.5px] text-[#786552] my-auto">빈 슬롯</div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Learned Training Skills List */}
                  <div className="space-y-2 pt-2 border-t border-[#4B3723]">
                    <div className="text-xs font-bold text-[#F5D689]">
                      습득한 연무장 비전 ({activeHero.learnedTrainingSkillIds?.length ?? 0}종)
                    </div>
                    {(activeHero.learnedTrainingSkillIds?.length ?? 0) === 0 ? (
                      <div className="rounded-lg bg-[#140E0A] border border-[#3E2E1F] p-3 text-xs text-[#A99579]">
                        아직 전수받은 연무장 스킬이 없습니다. 위 [연무장 스킬 뽑기]에서 획득한 비서를 전수해주세요!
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
                                    {getSkillGradeBadgeLabel(lv)} · {sk.isPassive ? '패시브' : `SP ${sk.spCost}`}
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
                                      title={`승급 비용: 은화 ${upCost.gold}${upCost.books > 0 ? ` · 제련석 ${upCost.books}` : ''}`}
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
                              <p className="text-[11px] text-[#CBB89D] line-clamp-2">
                                {sk.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Direct Apply Stored Training Books */}
                <div className="rounded-xl bg-[#1A120D] border border-[#5C4429] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold text-[#F5D689]">
                      서고 연무장 비서 → {HERO_TEMPLATES[activeHero.id].name}에게 바로 전수/승급
                    </h4>
                    <span className="text-[11px] font-mono-num text-[#B59F80]">
                      {totalStoredTrainingBooks}권 보유
                    </span>
                  </div>
                  {storedBookEntries.length === 0 ? (
                    <p className="text-xs text-[#9C896E]">
                      보유 중인 연무장 비서가 없습니다. [연무장 스킬 뽑기] 탭에서 뽑을 수 있습니다.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                      {storedBookEntries.map((entry) => {
                        const alreadyLearned =
                          activeHero.learnedTrainingSkillIds?.includes(entry.skillId) ?? false;
                        const curLv = activeHero.skillLevels[entry.skillId] ?? 1;
                        const maxed = alreadyLearned && curLv >= MAX_SKILL_LEVEL;
                        return (
                          <div
                            key={entry.key}
                            className="rounded-lg bg-[#120C09] border border-[#493724] p-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="text-[10px] font-mono-num font-black"
                                  style={{ color: getSkillBookGradeColor(entry.grade) }}
                                >
                                  {getSkillBookGradeLabel(entry.grade)}
                                </span>
                                <span className="text-xs font-bold text-[#FAF0DC] truncate">
                                  {entry.skill.name}
                                </span>
                              </div>
                              <div className="text-[10.5px] text-[#A89477]">
                                {alreadyLearned
                                  ? maxed
                                    ? '최고 등급 달성'
                                    : `보유 ${entry.count}권 · 중복 승급 가능`
                                  : `보유 ${entry.count}권 · 신규 전수`}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={maxed}
                              onClick={() => {
                                const msg = onUseStoredTrainingBook(
                                  entry.skillId,
                                  entry.grade,
                                  activeHero.id
                                );
                                setFeedback(msg);
                              }}
                              className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 ${
                                maxed
                                  ? 'bg-[#221A13] text-[#6E604F] cursor-not-allowed'
                                  : 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer'
                              }`}
                            >
                              {maxed ? 'MAX' : alreadyLearned ? '중복 승급' : '전수'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: SPARRING ARENA */}
      {subTab === 'ARENA' && (() => {
        const sparringAnalysis = runSparringAnalysis(
          saveSnapshot,
          selectedScenarioId,
          sparringSeed
        );
        const canClaimToday = lastArenaRewardDay < day;
        return (
          <div data-testid="training-arena-panel" className="rounded-xl bg-[#1F1711] border-2 border-[#7A5E39] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4E3B29] pb-2.5">
              <div>
                <h2 className="text-sm @xl:text-base font-bold text-[#F7E6C4] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#65D16E]" />
                  모의 대련 · 진형 및 연무 스킬 실전 테스트
                </h2>
                <p className="text-[11px] text-[#CBBAA0] mt-0.5">
                  연무장 스킬까지 적용된 실제 출정 부대로 5단계 정예 모의군과 모의전을 치러 전력을 검증하세요.
                </p>
              </div>
              <span className="text-xs font-mono-num text-[#F5D689]">
                금일 대련 보상: {canClaimToday ? '승리 시 수령 가능' : '수령 완료'}
              </span>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-3 @2xl:grid-cols-5 gap-2">
              {SPARRING_SCENARIOS.map((sc) => {
                const active = selectedScenarioId === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setSelectedScenarioId(sc.id);
                      setFeedback(null);
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#332417] border-[#F5D689] text-[#FFF3D6]'
                        : 'bg-[#15100C] border-[#423223] text-[#CBBAA0] hover:border-[#8F7043]'
                    }`}
                  >
                    <div className="text-xs font-bold truncate">{sc.title}</div>
                    <div className="text-[10.5px] font-mono-num text-[#E5BC66] mt-0.5">
                      난이도 {sc.difficulty} · 권장 Lv.{sc.recommendedLevel}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 @xl:grid-cols-12 gap-3 pt-1">
              <div className="@xl:col-span-7 rounded-lg bg-[#140F0B] border border-[#523E2A] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#FAF0DC]">
                    {sparringAnalysis.scenario.title}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded font-mono-num text-xs font-black ${
                      sparringAnalysis.result.winner === 'ALLY'
                        ? 'bg-[#193A28] border border-[#4CA97E] text-[#86EFAC]'
                        : 'bg-[#3D1A18] border border-[#E05A47] text-[#FFA598]'
                    }`}
                  >
                    {sparringAnalysis.result.winner === 'ALLY'
                      ? '모의전 승전!'
                      : sparringAnalysis.result.winner === 'DRAW'
                      ? '무승부 접전'
                      : '모의전 패퇴'}
                  </span>
                </div>
                <p className="text-xs text-[#CBBAA0]">{sparringAnalysis.scenario.description}</p>
                <div className="grid grid-cols-2 @sm:grid-cols-4 gap-2 text-xs font-mono-num">
                  <div className="rounded bg-[#1C150F] border border-[#3B2D1F] p-2">
                    <div className="text-[10px] text-[#9E8B6C]">소요 턴</div>
                    <div className="font-bold text-[#F5E6C8]">{sparringAnalysis.result.turns}턴</div>
                  </div>
                  <div className="rounded bg-[#1C150F] border border-[#3B2D1F] p-2">
                    <div className="text-[10px] text-[#9E8B6C]">아군 생존</div>
                    <div className="font-bold text-[#6FE3A8]">
                      {sparringAnalysis.result.aliveCount}/{sparringAnalysis.result.totalAllies}부대
                    </div>
                  </div>
                  <div className="rounded bg-[#1C150F] border border-[#3B2D1F] p-2">
                    <div className="text-[10px] text-[#9E8B6C]">잔여 병력</div>
                    <div className="font-bold text-[#7CC3F7]">{sparringAnalysis.result.allyHpPct}%</div>
                  </div>
                  <div className="rounded bg-[#1C150F] border border-[#3B2D1F] p-2">
                    <div className="text-[10px] text-[#9E8B6C]">적 주장</div>
                    <div className="font-bold text-[#FFA598]">Lv.{sparringAnalysis.result.bossLv}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSparringSeed((s) => s + 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#2A2016] hover:bg-[#3A2C1E] border border-[#8F7043] text-xs font-bold text-[#F5E6C8] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    다시 대련하기 (#{sparringSeed + 1})
                  </button>

                  <button
                    type="button"
                    disabled={!canClaimToday || sparringAnalysis.result.winner !== 'ALLY' || !onClaimSparringReward}
                    onClick={() => {
                      if (!onClaimSparringReward) return;
                      setFeedback(onClaimSparringReward(sparringAnalysis.scenario.title));
                    }}
                    className={`px-3 py-1.5 rounded text-xs font-bold ${
                      canClaimToday && sparringAnalysis.result.winner === 'ALLY' && onClaimSparringReward
                        ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer shadow'
                        : 'bg-[#1B1611] border border-[#362B20] text-[#7D6C58] cursor-not-allowed'
                    }`}
                  >
                    {!canClaimToday
                      ? '오늘 대련 보상 수령 완료'
                      : sparringAnalysis.result.winner === 'ALLY'
                      ? '일일 대련 보상 수령 (은화 180·위명 40·병서EXP)'
                      : '승리 시 보상 수령'}
                  </button>
                </div>
              </div>

              <div className="@xl:col-span-5 rounded-lg bg-[#140F0B] border border-[#523E2A] p-3.5 space-y-2">
                <div className="text-xs font-bold text-[#F5D689]">출정 전력 진단 & 진형 상성</div>
                <div className="text-[11px] text-[#E6DAC5]">{sparringAnalysis.matchupLabel}</div>
                <div className="space-y-1.5 pt-1">
                  {sparringAnalysis.readinessWarnings.length === 0 ? (
                    <div className="rounded bg-[#122017] border border-[#3E8F61] px-2.5 py-1.5 text-[11px] text-[#9BE8BA]">
                      · 편성 균형이 안정적입니다. 지금 바로 실전 출정이 가능합니다!
                    </div>
                  ) : (
                    sparringAnalysis.readinessWarnings.map((rec, i) => (
                      <div
                        key={i}
                        className="rounded bg-[#1B140E] border border-[#3C2E20] px-2.5 py-1.5 text-[11px] text-[#D8C7AE]"
                      >
                        · {rec}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Target Hero Modal for Teaching Stored Training Book */}
      {teachModalBook && SKILLS[teachModalBook.skillId] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-xl bg-[#1C140E] border-2 border-[#C89B4F] p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#4D3A27] pb-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#FFF1D6]">
                  [{SKILLS[teachModalBook.skillId].name}] ({getSkillBookGradeLabel(teachModalBook.grade)}) 전수 대상
                </h3>
                <p className="text-[11px] text-[#C8B598]">
                  장수별 연무장 스킬은 최대 {MAX_TRAINING_SKILLS}개까지 장착할 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTeachModalBook(null)}
                className="text-xs text-[#C7B398] hover:text-white cursor-pointer"
              >
                닫기
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
              {ownedHeroes.map((h) => {
                const tpl = HERO_TEMPLATES[h.id];
                if (!tpl) return null;
                const alreadyLearned = h.learnedTrainingSkillIds?.includes(teachModalBook.skillId) ?? false;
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
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{tpl.name}</div>
                        <div className="text-[10.5px] font-mono-num text-[#B5A184]">
                          연무 슬롯 {h.equippedTrainingSkillIds?.length ?? 0}/{MAX_TRAINING_SKILLS}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-[#F5C469] shrink-0">
                      {maxed
                        ? '최고 등급'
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
    </div>
  );
};
