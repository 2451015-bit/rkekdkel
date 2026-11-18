import React, { useMemo, useState } from 'react';
import {
  RefreshCw,
  Swords,
  ShieldAlert,
  CloudRain,
  Wind,
  Sun,
  CloudFog,
  Sparkles,
  Wand2,
  X,
  Check,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  COMBO_SKILLS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  HERO_TEMPLATES,
  SKILLS,
  SPECIAL_TROOPS,
  TERRAIN_INFO,
  TROOP_CLASSES,
  WEATHER_INFO,
  makePairKey,
} from '../data/gameData';
import {
  BondState,
  BuildingId,
  FormationId,
  FormationSlot,
  HeroInstance,
  InventoryItem,
  MissionDef,
  WeatherType,
} from '../types/game';
import {
  calculateHeroCoreAndDerived,
  evaluateCollections,
  getFormationMatchup,
  getHeroActiveTroopClass,
  getSkillGrade,
  getSkillGradeColor,
  getSquadSynergySummary,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';

interface ExpeditionViewProps {
  missions: MissionDef[];
  roster: Record<string, HeroInstance>;
  formationId: FormationId;
  formationLevel?: number;
  formationSlots: FormationSlot[];
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  bonds: Record<string, BondState>;
  onChangeFormation: (id: FormationId) => void;
  onAssignSlot: (heroId: string, row: 'FRONT' | 'BACK', lane: number) => void;
  onRemoveFromFormation: (heroId: string) => void;
  onAutoFillFormation: () => void;
  onRefreshMissions: () => void;
  onStartBattle: (mission: MissionDef) => void;
}

const WEATHER_ICONS: Record<WeatherType, React.ReactNode> = {
  CLEAR: <Sun className="w-3.5 h-3.5 text-[#D4A853]" />,
  WIND: <Wind className="w-3.5 h-3.5 text-[#4CA97E]" />,
  RAIN: <CloudRain className="w-3.5 h-3.5 text-[#4F94D4]" />,
  FOG: <CloudFog className="w-3.5 h-3.5 text-[#9EA4B0]" />,
};

const DIFFICULTY_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: '초급 전장', color: '#4CA97E' },
  2: { label: '중급 전장', color: '#4F94D4' },
  3: { label: '고급 연무', color: '#D4A853' },
  4: { label: '패왕 난이도', color: '#E05A47' },
};

const RARITY_KO: Record<string, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
};

export const ExpeditionView: React.FC<ExpeditionViewProps> = ({
  missions,
  roster,
  formationId,
  formationLevel = 1,
  formationSlots,
  inventory,
  buildings,
  bonds,
  onChangeFormation,
  onAssignSlot,
  onRemoveFromFormation,
  onAutoFillFormation,
  onRefreshMissions,
  onStartBattle,
}) => {
  const [selectedMissionId, setSelectedMissionId] = useState<string>(missions[0]?.id ?? '');
  const [targetSlot, setTargetSlot] = useState<{ row: 'FRONT' | 'BACK'; lane: number } | null>(null);

  const selectedMission = useMemo(
    () => missions.find((m) => m.id === selectedMissionId) ?? missions[0],
    [missions, selectedMissionId]
  );

  const recruitedList = useMemo(() => Object.values(roster), [roster]);
  const deployedIds = useMemo(() => formationSlots.map((s) => s.heroId), [formationSlots]);
  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);

  const squadSynergies = useMemo(() => {
    const activeBonds: BondState[] = [];
    const availableCombos = [];

    for (let i = 0; i < deployedIds.length; i++) {
      for (let j = i + 1; j < deployedIds.length; j++) {
        const key = makePairKey(deployedIds[i], deployedIds[j]);
        const b = bonds[key];
        if (b && (b.level >= 1 || b.isHistoricalRival)) {
          activeBonds.push(b);
        }
      }
    }

    for (const combo of COMBO_SKILLS) {
      const [a, b] = combo.heroPair;
      if (deployedIds.includes(a) && deployedIds.includes(b)) {
        const bond = bonds[makePairKey(a, b)];
        if (bond && bond.level >= combo.requiredBondLevel) {
          availableCombos.push(combo);
        }
      }
    }

    const teamSynergies = getSquadSynergySummary(deployedIds);

    return { activeBonds, availableCombos, teamSynergies };
  }, [deployedIds, bonds]);

  if (!selectedMission) return null;

  const weatherInfo = WEATHER_INFO[selectedMission.weather];
  const terrainInfo = TERRAIN_INFO[selectedMission.terrainFocus];
  const diffMeta = DIFFICULTY_LABELS[selectedMission.difficulty];
  const currentFormation = FORMATIONS[formationId];
  const enemyFormationId: FormationId = selectedMission.enemyFormationId ?? 'SQUARE';
  const enemyFormation = FORMATIONS[enemyFormationId];
  const formationMatchup = getFormationMatchup(formationId, enemyFormationId);

  const handleHeroPoolClick = (heroId: string) => {
    const existing = formationSlots.find((s) => s.heroId === heroId);
    if (targetSlot) {
      onAssignSlot(heroId, targetSlot.row, targetSlot.lane);
      setTargetSlot(null);
      return;
    }

    if (existing) {
      onRemoveFromFormation(heroId);
      return;
    }

    const hero = roster[heroId];
    const activeClsId = hero ? getHeroActiveTroopClass(hero, inventory) : 'spearman';
    const prefRow = hero ? TROOP_CLASSES[activeClsId].recommendedRow : 'FRONT';
    const altRow = prefRow === 'FRONT' ? 'BACK' : 'FRONT';

    for (const row of [prefRow, altRow] as const) {
      for (let lane = 0; lane < 4; lane++) {
        const taken = formationSlots.some((s) => s.row === row && s.lane === lane);
        if (!taken) {
          onAssignSlot(heroId, row, lane);
          return;
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Top 2-Column Strategic Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Available Sandbox Expeditions */}
        <div className="lg:col-span-5 flex flex-col rounded-xl bg-[#1C2026] border border-[#2A303B] p-5">
          <div className="flex items-center justify-between border-b border-[#2A303B] pb-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#F3EFE8]">출정 전장 선택</h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                아군 모집 장수와 분리된 삼국·고대 명장 적군 전장
              </p>
            </div>
            <button
              onClick={onRefreshMissions}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#252A33] hover:bg-[#2F3642] text-xs font-medium text-[#EAE6DF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              전장 탐색
            </button>
          </div>

          <div className="space-y-3 flex-1">
            {missions.map((m) => {
              const active = m.id === selectedMission.id;
              const d = DIFFICULTY_LABELS[m.difficulty];
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedMissionId(m.id)}
                  className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#242A34] border-[#D4A853]'
                      : 'bg-[#171A20] border-[#282E39] hover:border-[#3D4657]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#F3EFE8] truncate">{m.title}</span>
                    <span className="text-xs font-medium shrink-0" style={{ color: d.color }}>
                      {d.label}
                    </span>
                  </div>
                  <div className="text-xs text-[#9EA4B0] mt-1.5 flex items-center gap-2">
                    <span>{m.region}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">권장 Lv.{m.recommendedLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span>적 {m.enemies.length}부대</span>
                    <span aria-hidden="true">·</span>
                    <span>{WEATHER_INFO[m.weather].name}</span>
                  </div>
                  <div className="text-xs text-[#8E96A4] mt-2 font-mono-num flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                    <span>은화 +{m.rewardsPreview.gold}</span>
                    <span>목 +{m.rewardsPreview.wood}</span>
                    <span>철 +{m.rewardsPreview.iron}</span>
                    <span>석 +{m.rewardsPreview.stoneMat}</span>
                    <span className="text-[#D4A853]">{RARITY_KO[m.rewardsPreview.lootTier]} 전리품</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Mission Recon & Tactical Preview */}
        <div className="lg:col-span-7 flex flex-col rounded-xl bg-[#1C2026] border border-[#2A303B] overflow-hidden">
          <div className="relative p-6 border-b border-[#2A303B]">
            <div
              className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none"
              style={{ backgroundImage: `url(${BACKDROP_WAR_MAP})` }}
            />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#9EA4B0] mb-1">
                  <span style={{ color: diffMeta.color }} className="font-semibold">
                    {diffMeta.label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedMission.region}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">권장 Lv.{selectedMission.recommendedLevel}</span>
                </div>
                <h3 className="text-2xl font-bold text-[#F3EFE8]">{selectedMission.title}</h3>
                <p className="text-sm text-[#C6CBD4] mt-2 leading-relaxed max-w-xl">
                  {selectedMission.description}
                </p>
              </div>
              <button
                disabled={formationSlots.length === 0}
                onClick={() => onStartBattle(selectedMission)}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                  formationSlots.length > 0
                    ? 'bg-[#C93B3B] hover:bg-[#DC4848] text-white cursor-pointer'
                    : 'bg-[#282E38] text-[#6B7280] cursor-not-allowed'
                }`}
              >
                <Swords className="w-4 h-4" />
                출정 개시 ({formationSlots.length}/8)
              </button>
            </div>

            {/* Weather, Terrain & Formation Matchup Briefing */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-4 border-t border-[#2E3542]/80">
              <div className="flex items-start gap-2.5 text-xs">
                <div className="mt-0.5">{WEATHER_ICONS[selectedMission.weather]}</div>
                <div>
                  <div className="font-semibold text-[#EAE6DF]">기상: {weatherInfo.name}</div>
                  <div className="text-[#9EA4B0] mt-0.5">{weatherInfo.effectDesc}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-xs">
                <ShieldAlert className="w-3.5 h-3.5 text-[#D4A853] mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold text-[#EAE6DF]">주요 지형: {terrainInfo.name}</div>
                  <div className="text-[#9EA4B0] mt-0.5">{terrainInfo.desc}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-xs">
                <Swords className="w-3.5 h-3.5 text-[#4CA97E] mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold text-[#EAE6DF] flex items-center gap-1.5">
                    <span>적 진형: {enemyFormation.name}</span>
                    <span
                      className={`text-[11px] font-mono-num ${
                        formationMatchup.relation === 'ADVANTAGE'
                          ? 'text-[#4CA97E]'
                          : formationMatchup.relation === 'DISADVANTAGE'
                          ? 'text-[#E05A47]'
                          : 'text-[#9EA4B0]'
                      }`}
                    >
                      ({formationMatchup.label})
                    </span>
                  </div>
                  <div className="text-[#9EA4B0] mt-0.5">
                    아군 {currentFormation.name}({currentFormation.roleTag}) vs {enemyFormation.roleTag}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enemy Force Recon (using ENEMY_TEMPLATES only) */}
          <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-[#EAE6DF]">
                  적군 정찰 정보 ({selectedMission.enemies.length}부대)
                </h4>
                <span className="text-xs text-[#9EA4B0]">적 영웅 보유 스킬 등급 표기 · 전장에서 즉시 시전</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectedMission.enemies.map((e, i) => {
                  const tpl = ENEMY_TEMPLATES[e.enemyTemplateId] ?? Object.values(ENEMY_TEMPLATES)[0];
                  const elem = ELEMENT_INFO[e.element];
                  const cls = TROOP_CLASSES[e.troopClass];
                  const isAncient = (e.era ?? tpl.era) === 'ANCIENT_LEGEND';
                  const skLv = e.skillGradeLevel ?? (e.isBoss ? 3 : 2);
                  const skGrade = getSkillGrade(skLv);
                  const skColor = getSkillGradeColor(skGrade);
                  const enemySkills = [
                    tpl.signatureSkillId,
                    ...(e.equippedSkillIds ?? tpl.equippedSkillIds ?? []),
                  ]
                    .map((sid) => SKILLS[sid])
                    .filter(Boolean);

                  return (
                    <div
                      key={`${e.enemyTemplateId}_${i}`}
                      className="flex flex-col gap-1.5 p-2.5 rounded-lg bg-[#16191E] border border-[#282E39]"
                    >
                      <div className="flex items-center gap-3">
                        <HeroPortrait src={tpl.portraitUrl} name={e.name} element={e.element} size="xs" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#F3EFE8] truncate">
                              {e.name}
                              {e.isBoss && e.title ? ` (${e.title})` : ''}
                            </span>
                            <span className="text-xs font-mono-num text-[#D4A853] shrink-0">Lv.{e.level}</span>
                          </div>
                          <div className="text-[11px] text-[#9EA4B0] mt-0.5 flex items-center gap-1.5 truncate">
                            <span>{cls.name}</span>
                            {e.specialTroopId && SPECIAL_TROOPS[e.specialTroopId] && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#4F94D4]">{SPECIAL_TROOPS[e.specialTroopId].name}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span style={{ color: elem.color }}>
                              {elem.name}({elem.hanja})
                            </span>
                            {isAncient && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#D4A853] font-medium">고대 명장</span>
                              </>
                            )}
                            {e.isBoss && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#E05A47] font-medium">주장</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      {enemySkills.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-[#222732] text-[10px] font-mono-num">
                          {enemySkills.map((sk) => (
                            <span
                              key={sk.id}
                              className="px-1.5 py-0.5 rounded bg-[#12151B] border border-[#272D38] text-[#C6CBD4]"
                            >
                              {sk.name} <strong style={{ color: skColor }}>{skGrade}</strong>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Synergy Summary for Deployed Squad */}
            <div className="border-t border-[#2A303B] pt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#D4A853] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> 출정 진형 세력·인연·합동기 시너지
                </span>
                <span className="text-xs text-[#8E96A4] font-mono-num">
                  세력 {squadSynergies.teamSynergies.length} · 인연 {squadSynergies.activeBonds.length}쌍 · 합동기{' '}
                  {squadSynergies.availableCombos.length}개
                </span>
              </div>
              {squadSynergies.teamSynergies.length === 0 &&
              squadSynergies.activeBonds.length === 0 &&
              squadSynergies.availableCombos.length === 0 ? (
                <p className="text-xs text-[#8E96A4]">
                  아직 활성화된 진영 시너지가 없습니다. 8인 진형에 명장을 추가하거나 인연 교류를 진행하세요.
                </p>
              ) : (
                <div className="space-y-1.5 text-xs">
                  {squadSynergies.teamSynergies.map((syn) => (
                    <div key={syn.id} className="text-[#EAE6DF]">
                      <span className="text-[#4F94D4] font-semibold">진형 시너지 [{syn.name}]</span>
                      <span className="text-[#8E96A4] mx-1.5">·</span>
                      <span className="text-[#C6CBD4]">{syn.desc}</span>
                    </div>
                  ))}
                  {squadSynergies.availableCombos.map((c) => (
                    <div key={c.id} className="text-[#EAE6DF]">
                      <span className="text-[#D4A853] font-semibold">합동기 [{c.name}]</span>
                      <span className="text-[#8E96A4] mx-1.5">·</span>
                      <span className="text-[#9EA4B0]">{c.description}</span>
                    </div>
                  ))}
                  {squadSynergies.activeBonds.slice(0, 3).map((b) => (
                    <div key={b.pairKey} className="text-[#9EA4B0]">
                      <span className="text-[#4CA97E] font-medium">
                        {HERO_TEMPLATES[b.heroes[0]]?.name}·{HERO_TEMPLATES[b.heroes[1]]?.name} ({b.title})
                      </span>
                      <span className="mx-1.5">·</span>
                      <span>{b.bonusLabel}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 8-Hero Tactical Formation & Battle Stance Section */}
      <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-5 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#2A303B] pb-4">
          <div>
            <h3 className="text-base font-bold text-[#F3EFE8]">
              팔진(8인) 진형 편성 및 진법 운용 · {currentFormation.name} Lv.{formationLevel}
            </h3>
            <p className="text-xs text-[#9EA4B0] mt-0.5">
              최대 8명의 장수를 전열(4석)·후열(4석)에 배치하세요. 진법 Lv.{formationLevel} 강화 효과가 전투에 반영됩니다.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-num text-[#D4A853]">
              배치 인원: {formationSlots.length} / 8명
            </span>
            <button
              onClick={onAutoFillFormation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#252A33] hover:bg-[#313846] text-xs font-medium text-[#EAE6DF] transition-colors cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#D4A853]" />
              병종 최적 자동배치
            </button>
          </div>
        </div>

        {/* 4 Stance Formations with detailed descriptions & crit rules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.values(FORMATIONS).map((f) => {
            const active = f.id === formationId;
            return (
              <button
                key={f.id}
                onClick={() => onChangeFormation(f.id)}
                className={`text-left p-4 rounded-lg border transition-colors flex flex-col justify-between cursor-pointer ${
                  active
                    ? 'bg-[#252A34] border-[#D4A853]'
                    : 'bg-[#16191E] border-[#282E39] hover:border-[#3D4657]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#F3EFE8]">{f.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono-num text-[#9EA4B0]">{f.roleTag}</span>
                      {active && <Check className="w-4 h-4 text-[#D4A853]" />}
                    </div>
                  </div>
                  <div className="text-[11px] text-[#D4A853] mt-0.5">
                    {f.subtitle}
                    {f.beats ? ` · ${FORMATIONS[f.beats].name} 상성 우위` : ' · 상성 중립'}
                  </div>
                  <p className="text-[11px] text-[#9EA4B0] mt-2 leading-relaxed">{f.detailedDescription}</p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#262C36] space-y-1">
                  <div className="text-[11px] text-[#4CA97E]">{f.frontBonusLabel}</div>
                  <div className="text-[11px] text-[#4F94D4]">{f.backBonusLabel}</div>
                  <div className="text-[10px] text-[#D4A853] pt-0.5">{f.critRuleNote}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 2-Column x 4-Lane Tactical Formation Grid (BACK on left, FRONT on right) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 bg-[#14171D] border border-[#262C36] rounded-xl p-4">
          {/* Back Row (Left) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-[#4F94D4]">후열 진형 (1열 · x=1 스폰)</span>
              <span className="text-[11px] text-[#9EA4B0]">{currentFormation.backBonusLabel}</span>
            </div>
            <div className="space-y-2">
              {[0, 1, 2, 3].map((lane) => {
                const slot = formationSlots.find((s) => s.row === 'BACK' && s.lane === lane);
                const hero = slot ? roster[slot.heroId] : null;
                const tpl = hero ? HERO_TEMPLATES[hero.id] : null;
                const cls = hero ? TROOP_CLASSES[getHeroActiveTroopClass(hero, inventory)] : null;
                const isTargeted = targetSlot?.row === 'BACK' && targetSlot.lane === lane;

                return (
                  <div
                    key={`BACK_${lane}`}
                    onClick={() => setTargetSlot({ row: 'BACK', lane })}
                    className={`flex items-center justify-between gap-3 p-3 rounded-lg border transition-colors cursor-pointer min-h-[68px] ${
                      isTargeted
                        ? 'bg-[#1E2733] border-[#4F94D4]'
                        : hero
                        ? 'bg-[#1C2026] border-[#2C333F] hover:border-[#4F94D4]/70'
                        : 'bg-[#16191E]/70 border-dashed border-[#2C333F] hover:border-[#4F94D4]/60'
                    }`}
                  >
                    {hero && tpl && cls ? (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={hero.promotionTier ?? 0}
                            awakened={Boolean(hero.legendAwakened)}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[#F3EFE8]">{tpl.name}</span>
                              <span className="text-[11px] font-mono-num text-[#D4A853]">Lv.{hero.level}</span>
                              <span className="text-[11px] text-[#9EA4B0]">{cls.name}</span>
                            </div>
                            <div className="text-[11px] text-[#8E96A4] mt-0.5">
                              {cls.recommendedRow === 'BACK' ? (
                                <span className="text-[#4CA97E]">후열 적정</span>
                              ) : (
                                <span className="text-[#D4A853]">전열 병종 (교차 배치)</span>
                              )}{' '}
                              · {cls.tacticalRole}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveFromFormation(hero.id);
                          }}
                          className="p-1.5 rounded text-[#8E96A4] hover:text-[#E05A47] hover:bg-[#252A33] cursor-pointer"
                          aria-label={`${tpl.name} 진형 제외`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <div className="text-xs text-[#6E7685] w-full flex items-center justify-between">
                        <span>
                          후열 {lane + 1}번 자리 — {isTargeted ? '아래에서 장수를 선택하세요' : '비어 있음 (클릭하여 배정)'}
                        </span>
                        <span className="font-mono-num text-[11px]">궁병·책사 권장</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Front Row (Right) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-[#E05A47]">전열 진형 (2열 · x=2 선봉)</span>
              <span className="text-[11px] text-[#9EA4B0]">{currentFormation.frontBonusLabel}</span>
            </div>
            <div className="space-y-2">
              {[0, 1, 2, 3].map((lane) => {
                const slot = formationSlots.find((s) => s.row === 'FRONT' && s.lane === lane);
                const hero = slot ? roster[slot.heroId] : null;
                const tpl = hero ? HERO_TEMPLATES[hero.id] : null;
                const cls = hero ? TROOP_CLASSES[getHeroActiveTroopClass(hero, inventory)] : null;
                const isTargeted = targetSlot?.row === 'FRONT' && targetSlot.lane === lane;

                return (
                  <div
                    key={`FRONT_${lane}`}
                    onClick={() => setTargetSlot({ row: 'FRONT', lane })}
                    className={`flex items-center justify-between gap-3 p-3 rounded-lg border transition-colors cursor-pointer min-h-[68px] ${
                      isTargeted
                        ? 'bg-[#2C2020] border-[#E05A47]'
                        : hero
                        ? 'bg-[#1C2026] border-[#2C333F] hover:border-[#E05A47]/70'
                        : 'bg-[#16191E]/70 border-dashed border-[#2C333F] hover:border-[#E05A47]/60'
                    }`}
                  >
                    {hero && tpl && cls ? (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={hero.promotionTier ?? 0}
                            awakened={Boolean(hero.legendAwakened)}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[#F3EFE8]">{tpl.name}</span>
                              <span className="text-[11px] font-mono-num text-[#D4A853]">Lv.{hero.level}</span>
                              <span className="text-[11px] text-[#9EA4B0]">{cls.name}</span>
                            </div>
                            <div className="text-[11px] text-[#8E96A4] mt-0.5">
                              {cls.recommendedRow === 'FRONT' ? (
                                <span className="text-[#4CA97E]">전열 적정</span>
                              ) : (
                                <span className="text-[#D4A853]">후열 병종 (전진 배치)</span>
                              )}{' '}
                              · {cls.tacticalRole}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveFromFormation(hero.id);
                          }}
                          className="p-1.5 rounded text-[#8E96A4] hover:text-[#E05A47] hover:bg-[#252A33] cursor-pointer"
                          aria-label={`${tpl.name} 진형 제외`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <div className="text-xs text-[#6E7685] w-full flex items-center justify-between">
                        <span>
                          전열 {lane + 1}번 자리 — {isTargeted ? '아래에서 장수를 선택하세요' : '비어 있음 (클릭하여 배정)'}
                        </span>
                        <span className="font-mono-num text-[11px]">창병·기병·무장 권장</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recruited Hero Pool */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-[#EAE6DF]">보유 명장 대기 목록 ({recruitedList.length}명)</h4>
            {targetSlot && (
              <button
                onClick={() => setTargetSlot(null)}
                className="text-xs text-[#D4A853] hover:underline cursor-pointer"
              >
                선택한 슬롯({targetSlot.row === 'FRONT' ? '전열' : '후열'} {targetSlot.lane + 1}번) 취소
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {recruitedList.map((hero) => {
              const tpl = HERO_TEMPLATES[hero.id];
              const cls = TROOP_CLASSES[getHeroActiveTroopClass(hero, inventory)];
              const elem = ELEMENT_INFO[tpl.element];
              const assignedSlot = formationSlots.find((s) => s.heroId === hero.id);
              const { derived } = calculateHeroCoreAndDerived(hero, inventory, buildings, {
                formationId,
                formationLevel,
                row: assignedSlot?.row ?? cls.recommendedRow,
                collectionBonuses: colEval.bonuses,
              });

              return (
                <button
                  key={hero.id}
                  onClick={() => handleHeroPoolClick(hero.id)}
                  className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    assignedSlot
                      ? 'bg-[#232933] border-[#D4A853]'
                      : 'bg-[#16191E] border-[#282E39] hover:border-[#3D4657]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <HeroPortrait
                      src={tpl.portraitUrl}
                      name={tpl.name}
                      element={tpl.element}
                      promotionTier={hero.promotionTier ?? 0}
                      awakened={Boolean(hero.legendAwakened)}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-bold text-[#F3EFE8] truncate">{tpl.name}</span>
                        {assignedSlot ? (
                          <span className="text-[11px] font-mono-num text-[#D4A853] shrink-0">
                            {assignedSlot.row === 'FRONT' ? '전열' : '후열'} {assignedSlot.lane + 1}
                          </span>
                        ) : (
                          <span className="text-xs font-mono-num text-[#8E96A4]">대기</span>
                        )}
                      </div>
                      <div className="text-xs text-[#9EA4B0] mt-0.5 flex items-center gap-1 truncate">
                        <span>Lv.{hero.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>{cls.name}</span>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: elem.color }}>{elem.hanja}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 text-[11px] text-[#4CA97E] truncate">
                    치명타 {derived.critRate}% (상한 {derived.critCap}%)
                  </div>
                  <div className="mt-2 pt-2 border-t border-[#262C36] grid grid-cols-3 gap-1 text-[11px] font-mono-num text-[#9EA4B0]">
                    <div>병력 {derived.maxHp}</div>
                    <div>공/책 {Math.max(derived.atk, derived.mag)}</div>
                    <div>방어 {derived.def}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
