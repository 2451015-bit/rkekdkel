import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  HeartHandshake,
  Layers,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  COMBO_SKILLS,
  ELEMENT_INFO,
  FORMATIONS,
  FORMATION_GRADE_DEFS,
  HERO_TEMPLATES,
  TERRAIN_INFO,
  WEATHER_INFO,
} from '../data/gameData';
import {
  ElementType,
  FormationId,
  TerrainType,
  WeatherType,
} from '../types/game';
import { getElementMasteryBonusPct } from '../utils/combatMath';
import { computeTacticalInteractionPreview } from '../utils/tacticalGuideHelpers';
import { useDetailInspect } from '../context/DetailInspectContext';

interface TacticalGuideModalProps {
  onClose: () => void;
  compact?: boolean;
}

type GuideTab = 'OVERVIEW' | 'FORMATION' | 'BOND' | 'ELEMENT';

const FORMATION_LIST: FormationId[] = [
  'CRANE',
  'FISH',
  'SQUARE',
  'CRESCENT',
  'ARROW',
  'SNAKE',
  'ANHANG',
  'PURSUIT',
  'BAGUA',
  'BAISHUI',
  'HEXAGRAM',
  'IRON_BUCKET',
  'HWARYONG',
  'SAMJAE',
  'TAEGEUK',
];

const ELEMENT_CYCLE: ElementType[] = ['FIRE', 'METAL', 'WOOD', 'EARTH', 'WATER'];
const WEATHER_LIST: WeatherType[] = ['CLEAR', 'WIND', 'RAIN', 'SNOW', 'FOG'];
const TERRAIN_LIST: TerrainType[] = ['PLAIN', 'FOREST', 'MOUNTAIN', 'RIVER', 'FORTRESS', 'SCORCHED'];

export const TacticalGuideModal: React.FC<TacticalGuideModalProps> = ({
  onClose,
  compact = false,
}) => {
  const { inspectFormation, inspectComboSkill, inspectHero } = useDetailInspect();
  const [activeTab, setActiveTab] = useState<GuideTab>('OVERVIEW');

  // Interactive simulator inputs
  const [attackerFormation, setAttackerFormation] = useState<FormationId>('CRANE');
  const [defenderFormation, setDefenderFormation] = useState<FormationId>('SQUARE');
  const [attackerRow, setAttackerRow] = useState<'FRONT' | 'BACK'>('BACK');
  const [doctrineLevel, setDoctrineLevel] = useState<number>(3);
  const [attackerElement, setAttackerElement] = useState<ElementType>('FIRE');
  const [defenderElement, setDefenderElement] = useState<ElementType>('METAL');
  const [elementLevel, setElementLevel] = useState<number>(3);
  const [weather, setWeather] = useState<WeatherType>('WIND');
  const [terrain, setTerrain] = useState<TerrainType>('FOREST');
  const [adjacentBondLevel, setAdjacentBondLevel] = useState<0 | 1 | 2 | 3>(2);
  const [hasLoyalGuardianTrait, setHasLoyalGuardianTrait] = useState<boolean>(true);
  const [isHistoricalRivalEncounter, setIsHistoricalRivalEncounter] = useState<boolean>(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const simResult = useMemo(
    () =>
      computeTacticalInteractionPreview({
        attackerFormation,
        defenderFormation,
        attackerRow,
        doctrineLevel,
        attackerElement,
        defenderElement,
        elementLevel,
        weather,
        terrain,
        adjacentBondLevel,
        hasLoyalGuardianTrait,
        isHistoricalRivalEncounter,
      }),
    [
      attackerFormation,
      defenderFormation,
      attackerRow,
      doctrineLevel,
      attackerElement,
      defenderElement,
      elementLevel,
      weather,
      terrain,
      adjacentBondLevel,
      hasLoyalGuardianTrait,
      isHistoricalRivalEncounter,
    ]
  );

  const tabs: { id: GuideTab; label: string; icon: React.ReactNode }[] = [
    { id: 'OVERVIEW', label: '종합 상호작용', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'FORMATION', label: '진형 · 진법', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'BOND', label: '인연 · 합동기 · 숙적', icon: <HeartHandshake className="w-3.5 h-3.5" /> },
    { id: 'ELEMENT', label: '오행 · 단련', icon: <Flame className="w-3.5 h-3.5" /> },
  ];

  const totalCritMod = simResult.formationRowCritBonus + simResult.formationMatchupCritMod;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm ${
        compact ? 'p-1.5' : 'p-2 sm:p-4'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tactical-guide-title"
        data-testid="tactical-guide-modal"
        className="w-full max-w-4xl max-h-[94%] flex flex-col rounded-xl border-2 border-[#A68148] bg-gradient-to-b from-[#1E1712] via-[#171310] to-[#12100E] shadow-2xl overflow-hidden text-[#EAE0D0]"
      >
        {/* Modal Header */}
        <div
          className={`shrink-0 flex items-center justify-between gap-3 border-b border-[#634C32] bg-gradient-to-r from-[#261B12] via-[#342619] to-[#261B12] ${
            compact ? 'px-3 py-2' : 'px-5 py-3'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg border border-[#D4A853]/70 bg-[#2C2014] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-[#F3CA67]" />
            </div>
            <div className="min-w-0">
              <h2
                id="tactical-guide-title"
                className={`${compact ? 'text-sm' : 'text-base sm:text-lg'} font-bold text-[#F5E3BC] truncate`}
              >
                전술 가이드 · 진형 · 인연 · 오행 상호작용
              </h2>
              {!compact && (
                <p className="text-[11px] text-[#C5B398] truncate">
                  출정 전 진형 상성, 인접 인연, 오행 단련과 기상·지형이 실제 전투 피해량에 곱연산으로 결합되는 원리
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="전술 가이드 닫기"
            data-testid="close-tactical-guide-btn"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#745938] bg-[#281E15] hover:bg-[#3A2B1D] text-xs font-bold text-[#F3DFB1] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>닫기</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="전술 가이드 항목"
          className={`shrink-0 flex items-center gap-1.5 border-b border-[#4D3B28] bg-[#16120E] overflow-x-auto no-scrollbar ${
            compact ? 'px-2.5 py-1.5' : 'px-5 py-2'
          }`}
        >
          {tabs.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`guide-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'border-[#D4A853] bg-gradient-to-b from-[#493620] to-[#2F2214] text-[#FFF1D0] shadow-sm'
                    : 'border-[#3A2D20] bg-[#1D1712] text-[#A89882] hover:text-[#EAE0D0] hover:border-[#6A5134]'
                }`}
              >
                <span className={active ? 'text-[#F3CA67]' : 'text-[#9F8E78]'}>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${compact ? 'p-3 space-y-3' : 'p-5 space-y-4'}`}>
          {/* TAB 1: OVERVIEW + LIVE SIMULATOR */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-4">
              {/* 3-Step Multiplicative Combat Flow */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div className="rounded-lg border border-[#5B4730] bg-[#1E1712] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono-num font-bold text-[#F3CA67]">STEP 1 · 출정 전 능력치</span>
                    <Compass className="w-4 h-4 text-[#D4A853]" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#FFF2D8]">오행 단련 + 진형 전·후열</h3>
                  <p className="text-[11.5px] text-[#CBBBA3] leading-relaxed">
                    <strong className="text-[#75D488]">오행 단련(Lv.1~5)</strong>은 공격·책략·방어를 최대{' '}
                    <strong className="text-[#F5D689]">+12%</strong> 끌어올리고, 배치한{' '}
                    <strong className="text-[#63B3ED]">전열/후열과 진법 등급(C~SS)</strong>이 공격·방어·치명타·기력 회복을
                    곱연산으로 증폭합니다.
                  </p>
                </div>

                <div className="rounded-lg border border-[#5B4730] bg-[#1E1712] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono-num font-bold text-[#63B3ED]">STEP 2 · 전장 인접 시너지</span>
                    <HeartHandshake className="w-4 h-4 text-[#63B3ED]" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#FFF2D8]">인연 패시브 + 숙적 교전</h3>
                  <p className="text-[11.5px] text-[#CBBBA3] leading-relaxed">
                    인연 <strong className="text-[#F5D689]">Lv.2 이상</strong> 장수와 맨해튼 거리 1칸 내에 인접해 적을 공격할 수
                    있으면 공격력이 <strong className="text-[#75D488]">+8%</strong> 상승하고(충의 수호{' '}
                    <strong className="text-[#75D488]">+14%</strong>), Lv.3·전용 페어는 합동기를 해방합니다. 숙적과 맞서면 피해가{' '}
                    <strong className="text-[#FF8A75]">+15%</strong> 더 증가합니다.
                  </p>
                </div>

                <div className="rounded-lg border border-[#5B4730] bg-[#1E1712] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono-num font-bold text-[#FF8A75]">STEP 3 · 최종 피해 배율</span>
                    <Swords className="w-4 h-4 text-[#FF8A75]" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#FFF2D8]">진형 상성 × 오행·기상·지형</h3>
                  <p className="text-[11.5px] text-[#CBBBA3] leading-relaxed">
                    적 진형을 카운터치면 <strong className="text-[#75D488]">피해 ×1.24 · 치명 +8% · 적 방어 10% 관통</strong>이
                    적용되며, 여기에 <strong className="text-[#F5D689]">오행 상성(×1.30 / ×0.80)</strong>과 기상·지형 보정이
                    곱해져 폭발적인 일격을 냅니다.
                  </p>
                </div>
              </div>

              {/* Interactive Synergy Calculator */}
              <div
                data-testid="tactical-interaction-simulator"
                className="rounded-xl border border-[#7A5E3B] bg-gradient-to-b from-[#231B14] to-[#17120E] p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4D3B28] pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#F3CA67]" />
                    <h3 className="text-sm font-bold text-[#F5E3BC]">실전 상호작용 시뮬레이터</h3>
                  </div>
                  <span className="text-[11px] text-[#BBA98E]">
                    조건을 조합해 진형 · 인연 · 오행이 합산되는 실제 배율을 확인해 보세요
                  </span>
                </div>

                {/* Controls Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="block text-[10.5px] text-[#C5B398] font-semibold">아군 진형</span>
                    <select
                      aria-label="아군 진형"
                      value={attackerFormation}
                      onChange={(e) => setAttackerFormation(e.target.value as FormationId)}
                      className="w-full rounded border border-[#5B4630] bg-[#14100C] px-2 py-1 text-xs text-[#F5ECD9]"
                    >
                      {FORMATION_LIST.map((fid) => (
                        <option key={fid} value={fid}>
                          {FORMATIONS[fid].name.split(' ')[0]} ({FORMATIONS[fid].roleTag})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[10.5px] text-[#C5B398] font-semibold">적군 진형</span>
                    <select
                      aria-label="적군 진형"
                      value={defenderFormation}
                      onChange={(e) => setDefenderFormation(e.target.value as FormationId)}
                      className="w-full rounded border border-[#5B4630] bg-[#14100C] px-2 py-1 text-xs text-[#F5ECD9]"
                    >
                      {FORMATION_LIST.map((fid) => (
                        <option key={fid} value={fid}>
                          {FORMATIONS[fid].name.split(' ')[0]} ({FORMATIONS[fid].roleTag})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[10.5px] text-[#C5B398] font-semibold">배치 열 · 진법 등급</span>
                    <div className="flex gap-1">
                      <select
                        aria-label="배치 열"
                        value={attackerRow}
                        onChange={(e) => setAttackerRow(e.target.value as 'FRONT' | 'BACK')}
                        className="w-1/2 rounded border border-[#5B4630] bg-[#14100C] px-1.5 py-1 text-xs text-[#F5ECD9]"
                      >
                        <option value="FRONT">전열</option>
                        <option value="BACK">후열</option>
                      </select>
                      <select
                        aria-label="진법 등급"
                        value={doctrineLevel}
                        onChange={(e) => setDoctrineLevel(Number(e.target.value))}
                        className="w-1/2 rounded border border-[#5B4630] bg-[#14100C] px-1.5 py-1 text-xs text-[#F5ECD9]"
                      >
                        {FORMATION_GRADE_DEFS.map((g) => (
                          <option key={g.level} value={g.level}>
                            {g.grade}등급 (Lv.{g.level})
                          </option>
                        ))}
                      </select>
                    </div>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[10.5px] text-[#C5B398] font-semibold">아군 오행 · 단련</span>
                    <div className="flex gap-1">
                      <select
                        aria-label="아군 오행"
                        value={attackerElement}
                        onChange={(e) => setAttackerElement(e.target.value as ElementType)}
                        className="w-1/2 rounded border border-[#5B4630] bg-[#14100C] px-1.5 py-1 text-xs text-[#F5ECD9]"
                      >
                        {ELEMENT_CYCLE.map((el) => (
                          <option key={el} value={el}>
                            {ELEMENT_INFO[el].name}({ELEMENT_INFO[el].hanja})
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="오행 단련 레벨"
                        value={elementLevel}
                        onChange={(e) => setElementLevel(Number(e.target.value))}
                        className="w-1/2 rounded border border-[#5B4630] bg-[#14100C] px-1.5 py-1 text-xs text-[#F5ECD9]"
                      >
                        {[1, 2, 3, 4, 5].map((lv) => (
                          <option key={lv} value={lv}>
                            Lv.{lv} (+{getElementMasteryBonusPct(lv)}%)
                          </option>
                        ))}
                      </select>
                    </div>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[10.5px] text-[#C5B398] font-semibold">적군 오행</span>
                    <select
                      aria-label="적군 오행"
                      value={defenderElement}
                      onChange={(e) => setDefenderElement(e.target.value as ElementType)}
                      className="w-full rounded border border-[#5B4630] bg-[#14100C] px-2 py-1 text-xs text-[#F5ECD9]"
                    >
                      {ELEMENT_CYCLE.map((el) => (
                        <option key={el} value={el}>
                          {ELEMENT_INFO[el].name}({ELEMENT_INFO[el].hanja})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[10.5px] text-[#C5B398] font-semibold">전장 기상</span>
                    <select
                      aria-label="전장 기상"
                      value={weather}
                      onChange={(e) => setWeather(e.target.value as WeatherType)}
                      className="w-full rounded border border-[#5B4630] bg-[#14100C] px-2 py-1 text-xs text-[#F5ECD9]"
                    >
                      {WEATHER_LIST.map((w) => (
                        <option key={w} value={w}>
                          {WEATHER_INFO[w].name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[10.5px] text-[#C5B398] font-semibold">피격 지형</span>
                    <select
                      aria-label="피격 지형"
                      value={terrain}
                      onChange={(e) => setTerrain(e.target.value as TerrainType)}
                      className="w-full rounded border border-[#5B4630] bg-[#14100C] px-2 py-1 text-xs text-[#F5ECD9]"
                    >
                      {TERRAIN_LIST.map((t) => (
                        <option key={t} value={t}>
                          {TERRAIN_INFO[t].name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="block text-[10.5px] text-[#C5B398] font-semibold">인접 아군 인연</span>
                    <select
                      aria-label="인접 아군 인연"
                      value={adjacentBondLevel}
                      onChange={(e) => setAdjacentBondLevel(Number(e.target.value) as 0 | 1 | 2 | 3)}
                      className="w-full rounded border border-[#5B4630] bg-[#14100C] px-2 py-1 text-xs text-[#F5ECD9]"
                    >
                      <option value={0}>없음 (미인접)</option>
                      <option value={1}>Lv.1 인연 (수호 활성)</option>
                      <option value={2}>Lv.2 인연 (공 +8%)</option>
                      <option value={3}>Lv.3 인연 (합동기 + 공 8%)</option>
                    </select>
                  </label>
                </div>

                {/* Toggle Chips */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    aria-pressed={hasLoyalGuardianTrait}
                    onClick={() => setHasLoyalGuardianTrait((v) => !v)}
                    className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer transition-colors ${
                      hasLoyalGuardianTrait
                        ? 'border-[#5ED098] bg-[#183326] text-[#D7FFEB]'
                        : 'border-[#4D3D2D] bg-[#14100C] text-[#9E8E78]'
                    }`}
                  >
                    충의 수호 특성 {hasLoyalGuardianTrait ? '활성 (+14%)' : '비활성'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={isHistoricalRivalEncounter}
                    onClick={() => setIsHistoricalRivalEncounter((v) => !v)}
                    className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer transition-colors ${
                      isHistoricalRivalEncounter
                        ? 'border-[#FF7664] bg-[#3A1916] text-[#FFE5E2]'
                        : 'border-[#4D3D2D] bg-[#14100C] text-[#9E8E78]'
                    }`}
                  >
                    전장 숙적 대결 {isHistoricalRivalEncounter ? '발동 (+15%)' : '없음'}
                  </button>
                </div>

                {/* Output Summary Banner */}
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 rounded-lg border border-[#5B4730] bg-[#120E0B] p-2.5 font-mono-num">
                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-[#A89680]">진형 상성</span>
                    <span
                      className={`text-xs font-bold ${
                        simResult.formationRelation === 'ADVANTAGE'
                          ? 'text-[#65D16E]'
                          : simResult.formationRelation === 'DISADVANTAGE'
                          ? 'text-[#FF7664]'
                          : 'text-[#EAE0D0]'
                      }`}
                    >
                      ×{simResult.formationMatchupMult.toFixed(2)}
                      {simResult.formationPiercePct > 0 ? ` · 관통${simResult.formationPiercePct}%` : ''}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-[#A89680]">오행 × 기상·지형</span>
                    <span
                      className={`text-xs font-bold ${
                        simResult.elementMatchupMult > 1
                          ? 'text-[#65D16E]'
                          : simResult.elementMatchupMult < 1
                          ? 'text-[#FF7664]'
                          : 'text-[#EAE0D0]'
                      }`}
                    >
                      ×{simResult.elementMatchupMult.toFixed(2)} (단련 +{simResult.elementMasteryPct}%)
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-[#A89680]">인연 · 숙적 보너스</span>
                    <span className="text-xs font-bold text-[#63B3ED]">
                      +{simResult.adjacentBondAtkPct + simResult.rivalEncounterPct}%
                      {simResult.comboSkillUnlocked ? ' · 합동기 해방' : ''}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="block text-[10px] text-[#A89680]">치명타 보정</span>
                    <span className="text-xs font-bold text-[#F5D689]">
                      {totalCritMod >= 0 ? `+${totalCritMod}%` : `${totalCritMod}%`}
                    </span>
                  </div>

                  <div className="col-span-2 rounded border border-[#D4A853]/60 bg-[#271C11] px-2.5 py-1 space-y-0.5">
                    <span className="block text-[10px] text-[#F3CA67]">종합 전투 위력 배율</span>
                    <span
                      data-testid="sim-combined-mult"
                      className="text-sm font-black text-[#FFF2D2] whitespace-nowrap"
                    >
                      물리 ×{simResult.combinedPhysicalMult.toFixed(2)} / 책략 ×
                      {simResult.combinedStratagemMult.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FORMATION & DOCTRINE */}
          {activeTab === 'FORMATION' && (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#5B4730] bg-[#1C1611] p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#F5E3BC]">진형 상성 규칙 & 진법 등급 (C → SS)</h3>
                  <span className="text-[11px] font-mono-num text-[#65D16E]">
                    우위: 피해 ×1.24 (+24%) · 치명 +8% · 적 방어 10% 관통 | 불리: 피해 ×0.80 (-20%) · 치명 -5%
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
                  {FORMATION_GRADE_DEFS.map((g) => (
                    <div
                      key={g.level}
                      className="rounded border border-[#4D3B28] bg-[#14100C] p-2 space-y-0.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold">
                        <span className="whitespace-nowrap" style={{ color: g.color }}>
                          {g.grade}등급
                        </span>
                        <span className="font-mono-num text-[10px] text-[#A89680] whitespace-nowrap">
                          배율 +{((g.level - 1) * 5)}% · 치명 +{g.level - 1}%
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[#C5B398] leading-snug">{g.bonusDesc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FORMATION_LIST.map((fid) => {
                  const f = FORMATIONS[fid];
                  return (
                    <div
                      key={fid}
                      role="button"
                      tabIndex={0}
                      onClick={() => inspectFormation(fid)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          inspectFormation(fid);
                        }
                      }}
                      title={`${f.name} 상세정보`}
                      className="rounded-lg border border-[#55422D] hover:border-[#D4A853] bg-[#1B1510] hover:bg-[#231B14] p-3 space-y-1.5 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#F5E3BC]">{f.name}</span>
                        <span className="px-2 py-0.5 rounded bg-[#2B2117] border border-[#6C5335] text-[10px] font-bold text-[#F3CA67]">
                          {f.roleTag}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#CBBBA3]">{f.description}</p>
                      <div className="grid grid-cols-2 gap-1.5 text-[10.5px] pt-1">
                        <div className="rounded bg-[#13100C] border border-[#3E3022] px-2 py-1 text-[#F0D59C]">
                          {f.frontBonusLabel}
                        </div>
                        <div className="rounded bg-[#13100C] border border-[#3E3022] px-2 py-1 text-[#99C8F5]">
                          {f.backBonusLabel}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] pt-0.5">
                        <span className="text-[#65D16E]">
                          우위(+24%): {(f.beatsList ?? []).map((id) => FORMATIONS[id].name.split(' ')[0]).join(' · ')}
                        </span>
                        <span className="text-[#FF7664]">
                          취약(-20%): {(f.weakToList ?? []).map((id) => FORMATIONS[id].name.split(' ')[0]).join(' · ')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: BOND, COMBO & RIVAL */}
          {activeTab === 'BOND' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-lg border border-[#55422D] bg-[#1C1611] p-3 space-y-1">
                  <div className="text-xs font-bold text-[#63B3ED]">인연 Lv.1 (친밀도 60+)</div>
                  <p className="text-[11.5px] text-[#CBBBA3] leading-relaxed">
                    인접 아군(맨해튼 거리 1칸) 시너지가 활성화되어 <strong>충의 수호(+14% 공격)</strong> 특성과 전담
                    특수병종 효과가 발동합니다.
                  </p>
                </div>
                <div className="rounded-lg border border-[#55422D] bg-[#1C1611] p-3 space-y-1">
                  <div className="text-xs font-bold text-[#B589F2]">인연 Lv.2 (친밀도 120+)</div>
                  <p className="text-[11.5px] text-[#CBBBA3] leading-relaxed">
                    전장에서 인접하고 타깃을 함께 사정거리에 둔 인연 아군 1명당 <strong>공격력 +8%</strong> 패시브가
                    누적 적용되며, 역사적 연환 합동기가 해방됩니다.
                  </p>
                </div>
                <div className="rounded-lg border border-[#55422D] bg-[#1C1611] p-3 space-y-1">
                  <div className="text-xs font-bold text-[#F5B041]">인연 Lv.3 & 숙적 시너지</div>
                  <p className="text-[11.5px] text-[#CBBBA3] leading-relaxed">
                    Lv.3(친밀도 220+) 달성 시 주 숙적 핵심 스탯 +1이 추가됩니다. 숙적 보유 시 기본 공·책 +8%(동시 출정 시
                    +4%), 적 숙적과 직접 교전 시 <strong>피해 +15%</strong>를 획득합니다.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#F5E3BC]">주요 인연 합동기 목록 ({COMBO_SKILLS.length}종)</h3>
                  <span className="text-[11px] text-[#BBA98E]">파트너와 거리 2칸 이내 배치 시 SP를 소모해 발동</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {COMBO_SKILLS.map((combo) => {
                    const h1 = HERO_TEMPLATES[combo.heroPair[0]]?.name ?? combo.heroPair[0];
                    const h2 = HERO_TEMPLATES[combo.heroPair[1]]?.name ?? combo.heroPair[1];
                    const elemMeta = ELEMENT_INFO[combo.element];
                    return (
                      <div
                        key={combo.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => inspectComboSkill(combo.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            inspectComboSkill(combo.id);
                          }
                        }}
                        title={`${combo.name} 합동기 상세정보`}
                        className="rounded-lg border border-[#4E3C29] hover:border-[#D4A853] bg-[#19140F] hover:bg-[#221A13] p-2.5 space-y-1 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#FFF1D0]">{combo.name}</span>
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold"
                            style={{ color: elemMeta.color, backgroundColor: elemMeta.bgTint }}
                          >
                            {elemMeta.name}({elemMeta.hanja}) · 위력 {Math.round(combo.powerRatio * 100)}%
                          </span>
                        </div>
                        <div className="text-[10.5px] font-semibold text-[#63B3ED]">
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              inspectHero(combo.heroPair[0]);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                inspectHero(combo.heroPair[0]);
                              }
                            }}
                            className="hover:underline hover:text-[#90CDF4] cursor-pointer"
                            title={`${h1} 상세정보`}
                          >
                            {h1}
                          </span>{' '}
                          ×{' '}
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              inspectHero(combo.heroPair[1]);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                inspectHero(combo.heroPair[1]);
                              }
                            }}
                            className="hover:underline hover:text-[#90CDF4] cursor-pointer"
                            title={`${h2} 상세정보`}
                          >
                            {h2}
                          </span>{' '}
                          · 필요 인연 Lv.{combo.requiredBondLevel} · SP {combo.spCost} · 사거리 {combo.range}
                        </div>
                        <p className="text-[11px] text-[#C5B398] leading-snug">{combo.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ELEMENT MASTERY & CYCLE */}
          {activeTab === 'ELEMENT' && (
            <div className="space-y-4">
              {/* Element Mastery Table */}
              <div className="rounded-lg border border-[#5B4730] bg-[#1C1611] p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#F5E3BC]">오행 단련 단계 (Lv.1 → Lv.5)</h3>
                  <span className="text-[11px] text-[#75D488]">
                    무장 정보 → 특성 탭에서 재련석과 은화로 단련하여 공 · 책 · 방 전 스탯을 영구 강화
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((lv) => {
                    const pct = getElementMasteryBonusPct(lv);
                    return (
                      <div
                        key={lv}
                        className="rounded border border-[#4D3B28] bg-[#14100C] p-2 text-center space-y-0.5"
                      >
                        <div className="text-xs font-mono-num font-bold text-[#F3CA67]">Lv.{lv}</div>
                        <div className="text-sm font-mono-num font-black text-[#65D16E]">+{pct}%</div>
                        <div className="text-[10px] text-[#A89680]">공·책·방 상승</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5 Element Cycle */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <h3 className="text-sm font-bold text-[#F5E3BC]">오행 상극 순환 (화 → 금 → 목 → 토 → 수 → 화)</h3>
                  <span className="text-[11px] font-mono-num text-[#F3CA67]">
                    상극 우위: ×1.30 (+30%, 책사 +8% · 공성 +10% 추가) / 상극 열세: ×0.80 (-20%)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  {ELEMENT_CYCLE.map((el) => {
                    const info = ELEMENT_INFO[el];
                    const beats = ELEMENT_INFO[info.beats];
                    const weakTo = ELEMENT_INFO[info.weakTo];
                    return (
                      <div
                        key={el}
                        className="rounded-lg border border-[#4E3C29] bg-[#19140F] p-2.5 space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-black" style={{ color: info.color }}>
                            {info.name}({info.hanja})
                          </span>
                          <Shield className="w-3.5 h-3.5 opacity-75" style={{ color: info.color }} />
                        </div>
                        <div className="text-[10.5px] font-mono-num">
                          <span className="text-[#65D16E]">우위 ▶ {beats.name}({beats.hanja})</span>
                          <br />
                          <span className="text-[#FF7664]">취약 ◀ {weakTo.name}({weakTo.hanja})</span>
                        </div>
                        <p className="text-[10.5px] text-[#C5B398] leading-snug">{info.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weather & Terrain Modifiers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#4E3C29] bg-[#19140F] p-3 space-y-1.5">
                  <h4 className="text-xs font-bold text-[#F3CA67]">전장 기상 효과 (오행 피해 승수)</h4>
                  <div className="space-y-1 text-[11px]">
                    {WEATHER_LIST.map((w) => (
                      <div key={w} className="flex items-start gap-2 border-b border-[#2D2319] last:border-b-0 pb-1 last:pb-0">
                        <span className="font-bold text-[#FFF1D0] shrink-0 w-10">{WEATHER_INFO[w].name}</span>
                        <span className="text-[#C5B398]">{WEATHER_INFO[w].effectDesc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-[#4E3C29] bg-[#19140F] p-3 space-y-1.5">
                  <h4 className="text-xs font-bold text-[#F3CA67]">지형 보정 & 화(火)·수(水) 증폭</h4>
                  <div className="space-y-1 text-[11px]">
                    {TERRAIN_LIST.map((t) => (
                      <div key={t} className="flex items-start gap-2 border-b border-[#2D2319] last:border-b-0 pb-1 last:pb-0">
                        <span className="font-bold text-[#FFF1D0] shrink-0 w-14">{TERRAIN_INFO[t].name}</span>
                        <span className="text-[#C5B398]">{TERRAIN_INFO[t].desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
