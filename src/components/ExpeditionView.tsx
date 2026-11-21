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
  Compass,
  Coins,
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
  formationLevels?: Record<FormationId, number>;
  formationSlots: FormationSlot[];
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  bonds: Record<string, BondState>;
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

const shortFormName = (fid: FormationId) =>
  FORMATIONS[fid].name.replace(/ \(.*\)/, '').replace('진', '');

export const ExpeditionView: React.FC<ExpeditionViewProps> = ({
  missions,
  roster,
  formationId,
  formationLevel = 1,
  formationLevels,
  formationSlots,
  inventory,
  buildings,
  bonds,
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

  const activeRivalCount = useMemo(() => {
    return formationSlots.filter((s) => {
      const hero = roster[s.heroId];
      if (!hero) return false;
      const res = calculateHeroCoreAndDerived(hero, inventory, buildings, {
        roster,
        bonds,
        deployedIds,
      });
      return res.rivalSynergy.activeOwnedCount > 0;
    }).length;
  }, [formationSlots, roster, inventory, buildings, bonds, deployedIds]);

  if (!selectedMission) return null;

  const weatherInfo = WEATHER_INFO[selectedMission.weather];
  const terrainInfo = TERRAIN_INFO[selectedMission.terrainFocus];
  const diffMeta = DIFFICULTY_LABELS[selectedMission.difficulty];
  const enemyFormationId: FormationId = selectedMission.enemyFormationId ?? 'SQUARE';
  const enemyFormation = FORMATIONS[enemyFormationId];

  const deployedMatchupSummary = formationSlots.reduce(
    (acc, s) => {
      const hf = roster[s.heroId]?.formationId ?? formationId;
      const m = getFormationMatchup(hf, enemyFormationId);
      if (m.relation === 'ADVANTAGE') acc.adv += 1;
      else if (m.relation === 'DISADVANTAGE') acc.dis += 1;
      else acc.neu += 1;
      return acc;
    },
    { adv: 0, neu: 0, dis: 0 }
  );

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
    <div className="space-y-5">
      {/* Unified Expedition Hub: Mission Select + Launch CTA + Enemy Force Recon in ONE Frame */}
      <section
        data-testid="unified-expedition-hub"
        className="rounded-xl bg-[#1C2026] border border-[#2A303B] overflow-hidden shadow-lg"
      >
        {/* Top Bar: Title + Refresh + Prominent Primary Launch CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 bg-[#171A20] border-b border-[#2A303B]">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#D4A853]" />
              <h2 className="text-lg font-bold text-[#F3EFE8]">출정 전장 선택 · 적군 정찰 · 출정 개시</h2>
            </div>
            <p className="text-xs text-[#9EA4B0] mt-0.5">
              전장을 선택하면 적군 정찰 정보와 상성이 즉시 갱신되며, 바로 출정을 개시할 수 있습니다.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onRefreshMissions}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#252A33] hover:bg-[#2F3642] border border-[#343C4A] text-xs font-semibold text-[#EAE6DF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#D4A853]" />
              전장 탐색
            </button>
            <button
              type="button"
              disabled={formationSlots.length === 0}
              onClick={() => onStartBattle(selectedMission)}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                formationSlots.length > 0
                  ? 'bg-[#C93B3B] hover:bg-[#DC4848] text-white shadow cursor-pointer'
                  : 'bg-[#282E38] text-[#6B7280] cursor-not-allowed'
              }`}
            >
              <Swords className="w-4 h-4" />
              출정 개시 ({formationSlots.length}/8)
            </button>
          </div>
        </div>

        {/* Mission Selector Strip (4 Horizontal Cards) */}
        <div className="p-4 bg-[#15181E] border-b border-[#2A303B]">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {missions.map((m) => {
              const active = m.id === selectedMission.id;
              const d = DIFFICULTY_LABELS[m.difficulty];
              const enemyForm = FORMATIONS[m.enemyFormationId ?? 'SQUARE'];
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMissionId(m.id)}
                  aria-pressed={active}
                  className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                    active
                      ? 'bg-[#242A34] border-[#D4A853] ring-1 ring-[#D4A853]/30'
                      : 'bg-[#191D24] border-[#282E39] hover:border-[#3D4657]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#F3EFE8] truncate">{m.title}</span>
                      <span className="text-[11px] font-semibold shrink-0" style={{ color: d.color }}>
                        {d.label}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#9EA4B0] mt-1 flex flex-wrap items-center gap-x-1.5">
                      <span>{m.region}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">Lv.{m.recommendedLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span>적 {m.enemies.length}부대</span>
                      <span aria-hidden="true">·</span>
                      <span>{WEATHER_INFO[m.weather].name}</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#8E96A4] font-mono-num flex items-center justify-between gap-2 pt-1.5 border-t border-[#262C36]">
                    <span className="truncate">적 진형: {shortFormName(enemyForm.id)}진</span>
                    <span className="text-[#D4A853] shrink-0">
                      은화+{m.rewardsPreview.gold} · {RARITY_KO[m.rewardsPreview.lootTier]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Mission Tactical Briefing Banner */}
        <div className="relative p-5 border-b border-[#2A303B]">
          <div
            className="absolute inset-0 opacity-15 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url(${BACKDROP_WAR_MAP})` }}
          />
          <div className="relative z-10 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9EA4B0] mb-1">
                  <span style={{ color: diffMeta.color }} className="font-semibold">
                    {diffMeta.label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedMission.region}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">권장 Lv.{selectedMission.recommendedLevel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-[#D4A853]">
                    {RARITY_KO[selectedMission.rewardsPreview.lootTier]} 전리품 기대
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#F3EFE8]">{selectedMission.title}</h3>
                <p className="text-xs sm:text-sm text-[#C6CBD4] mt-1 leading-relaxed">
                  {selectedMission.description}
                </p>
              </div>

              <div className="shrink-0 rounded-lg bg-[#14171D]/90 border border-[#2C333F] px-3.5 py-2.5 text-xs font-mono-num space-y-1">
                <div className="flex items-center gap-1.5 text-[#D4A853] font-semibold">
                  <Coins className="w-3.5 h-3.5" />
                  <span>승리 예상 전리품</span>
                </div>
                <div className="text-[#EAE6DF] flex flex-wrap items-center gap-x-2.5">
                  <span>은화 +{selectedMission.rewardsPreview.gold}</span>
                  <span>목 +{selectedMission.rewardsPreview.wood}</span>
                  <span>철 +{selectedMission.rewardsPreview.iron}</span>
                  <span>석 +{selectedMission.rewardsPreview.stoneMat}</span>
                </div>
              </div>
            </div>

            {/* Weather, Terrain & Formation Matchup Summary (Read-Only) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-[#2E3542]/80">
              <div className="flex items-start gap-2.5 text-xs bg-[#14171D]/70 rounded-lg p-2.5 border border-[#252B36]">
                <div className="mt-0.5 shrink-0">{WEATHER_ICONS[selectedMission.weather]}</div>
                <div>
                  <div className="font-semibold text-[#EAE6DF]">기상: {weatherInfo.name}</div>
                  <div className="text-[#9EA4B0] mt-0.5">{weatherInfo.effectDesc}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-xs bg-[#14171D]/70 rounded-lg p-2.5 border border-[#252B36]">
                <ShieldAlert className="w-3.5 h-3.5 text-[#D4A853] mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold text-[#EAE6DF]">주요 지형: {terrainInfo.name}</div>
                  <div className="text-[#9EA4B0] mt-0.5">{terrainInfo.desc}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-xs bg-[#14171D]/70 rounded-lg p-2.5 border border-[#252B36]">
                <Swords className="w-3.5 h-3.5 text-[#4CA97E] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-semibold text-[#EAE6DF] flex flex-wrap items-center gap-1.5">
                    <span>적 진형: {enemyFormation.name}</span>
                    <span
                      className={`text-[11px] font-mono-num ${
                        deployedMatchupSummary.adv > deployedMatchupSummary.dis
                          ? 'text-[#4CA97E]'
                          : deployedMatchupSummary.dis > deployedMatchupSummary.adv
                          ? 'text-[#E05A47]'
                          : 'text-[#9EA4B0]'
                      }`}
                    >
                      (우위 {deployedMatchupSummary.adv} · 대등 {deployedMatchupSummary.neu} · 불리{' '}
                      {deployedMatchupSummary.dis})
                    </span>
                  </div>
                  <div className="text-[#9EA4B0] mt-0.5">
                    개별 진형 변경은 <span className="text-[#D4A853]">[장수 육성 → 능력]</span> 탭에서 설정
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enemy Force Recon + Active Squad Synergy inside the SAME unified card */}
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#EAE6DF]">
              적군 정찰 정보 ({selectedMission.enemies.length}부대)
            </h4>
            <span className="text-xs text-[#9EA4B0]">
              적 장수 보유 스킬·등급·병종 확인 (전장에서 즉시 시전)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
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

          {/* Active Synergy Summary Strip */}
          <div className="border-t border-[#2A303B] pt-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-[#D4A853] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> 출정 편성 세력·인연·합동기·숙적 시너지
              </span>
              <span className="text-xs text-[#8E96A4] font-mono-num">
                세력 {squadSynergies.teamSynergies.length} · 인연 {squadSynergies.activeBonds.length}쌍 · 합동기{' '}
                {squadSynergies.availableCombos.length}개 · 숙적 자극 {activeRivalCount}명
              </span>
            </div>
            {squadSynergies.teamSynergies.length === 0 &&
            squadSynergies.activeBonds.length === 0 &&
            squadSynergies.availableCombos.length === 0 &&
            activeRivalCount === 0 ? (
              <p className="text-xs text-[#8E96A4]">
                아직 활성화된 진영 시너지가 없습니다. 8인 배치에 명장을 추가하거나 인연 교류를 진행하세요.
              </p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-1.5 text-xs">
                {squadSynergies.teamSynergies.map((syn) => (
                  <div key={syn.id} className="text-[#EAE6DF] bg-[#16191E] border border-[#262C36] rounded px-2.5 py-1.5">
                    <span className="text-[#4F94D4] font-semibold">세력 [{syn.name}]</span>
                    <span className="text-[#8E96A4] mx-1.5">·</span>
                    <span className="text-[#C6CBD4]">{syn.desc}</span>
                  </div>
                ))}
                {squadSynergies.availableCombos.map((c) => (
                  <div key={c.id} className="text-[#EAE6DF] bg-[#16191E] border border-[#262C36] rounded px-2.5 py-1.5">
                    <span className="text-[#D4A853] font-semibold">합동기 [{c.name}]</span>
                    <span className="text-[#8E96A4] mx-1.5">·</span>
                    <span className="text-[#9EA4B0]">{c.description}</span>
                  </div>
                ))}
                {squadSynergies.activeBonds.slice(0, 3).map((b) => (
                  <div key={b.pairKey} className="text-[#9EA4B0] bg-[#16191E] border border-[#262C36] rounded px-2.5 py-1.5">
                    <span className="text-[#4CA97E] font-medium">
                      {HERO_TEMPLATES[b.heroes[0]]?.name}·{HERO_TEMPLATES[b.heroes[1]]?.name} ({b.title})
                    </span>
                    <span className="mx-1.5">·</span>
                    <span>{b.bonusLabel}</span>
                  </div>
                ))}
                {activeRivalCount > 0 && (
                  <div className="text-[#EAE6DF] bg-[#16191E] border border-[#262C36] rounded px-2.5 py-1.5">
                    <span className="text-[#E05A47] font-semibold">숙적 상시 시너지 (미출정 포함)</span>
                    <span className="text-[#8E96A4] mx-1.5">·</span>
                    <span className="text-[#C6CBD4]">
                      출정 {activeRivalCount}명의 장수가 영입된 숙적 자극으로 공·책 +8%+ / 방 +5% / 치명 +4%+ 적용 중
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 8-Hero Slot Assignment Only (No Formation Picker — Managed in 장수 육성) */}
      <section className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2A303B] pb-3.5">
          <div>
            <h3 className="text-base font-bold text-[#F3EFE8]">팔진(8인) 전열·후열 출정 배치</h3>
            <p className="text-xs text-[#9EA4B0] mt-0.5">
              각 장수의 전열/후열 위치만 편성합니다. 장수별 진법 변경은{' '}
              <span className="text-[#D4A853]">장수 육성 → 능력</span> 탭에서 진행할 수 있습니다.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs font-mono-num text-[#D4A853]">
              배치: {formationSlots.length}/8
            </span>
            <button
              type="button"
              onClick={onAutoFillFormation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#252A33] hover:bg-[#313846] text-xs font-medium text-[#EAE6DF] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#D4A853]" />
              병종 최적 자동배치
            </button>
          </div>
        </div>

        {/* 2-Column x 4-Lane Tactical Placement Grid (BACK on left, FRONT on right) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 bg-[#14171D] border border-[#262C36] rounded-xl p-4">
          {/* Back Row (Left) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-[#4F94D4]">후열 배치 (1열 · x=1 스폰)</span>
              <span className="text-[11px] text-[#9EA4B0]">궁병·책사 권장</span>
            </div>
            <div className="space-y-2">
              {[0, 1, 2, 3].map((lane) => {
                const slot = formationSlots.find((s) => s.row === 'BACK' && s.lane === lane);
                const hero = slot ? roster[slot.heroId] : null;
                const tpl = hero ? HERO_TEMPLATES[hero.id] : null;
                const cls = hero ? TROOP_CLASSES[getHeroActiveTroopClass(hero, inventory)] : null;
                const heroFormId: FormationId = hero?.formationId ?? formationId;
                const vs = getFormationMatchup(heroFormId, enemyFormationId);
                const isTargeted = targetSlot?.row === 'BACK' && targetSlot.lane === lane;

                return (
                  <div
                    key={`BACK_${lane}`}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border transition-colors min-h-[64px] ${
                      isTargeted
                        ? 'bg-[#1E2733] border-[#4F94D4]'
                        : hero
                        ? 'bg-[#1C2026] border-[#2C333F]'
                        : 'bg-[#16191E]/70 border-dashed border-[#2C333F]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setTargetSlot({ row: 'BACK', lane })}
                      className="flex-1 flex items-center gap-3 text-left min-w-0 cursor-pointer"
                    >
                      {hero && tpl && cls ? (
                        <>
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={hero.promotionTier ?? 0}
                            awakened={Boolean(hero.legendAwakened)}
                            size="xs"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[#F3EFE8] truncate">{tpl.name}</span>
                              <span className="text-[11px] font-mono-num text-[#D4A853] shrink-0">
                                Lv.{hero.level}
                              </span>
                              <span className="text-[11px] text-[#9EA4B0] truncate">{cls.name}</span>
                            </div>
                            <div className="text-[11px] text-[#8E96A4] mt-0.5 truncate">
                              {cls.recommendedRow === 'BACK' ? (
                                <span className="text-[#4CA97E]">후열 적정</span>
                              ) : (
                                <span className="text-[#D4A853]">전열 병종</span>
                              )}{' '}
                              · {FORMATIONS[heroFormId].backBonusLabel.replace('후열: ', '')}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-[#6E7685] w-full flex items-center justify-between">
                          <span>
                            후열 {lane + 1}번 자리 —{' '}
                            {isTargeted ? '아래에서 장수를 선택하세요' : '비어 있음 (클릭하여 배정)'}
                          </span>
                        </div>
                      )}
                    </button>

                    {hero && tpl && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded bg-[#12151B] border border-[#2C3442] text-[11px] font-semibold whitespace-nowrap ${
                            vs.relation === 'ADVANTAGE'
                              ? 'text-[#4CA97E]'
                              : vs.relation === 'DISADVANTAGE'
                              ? 'text-[#E05A47]'
                              : 'text-[#D4A853]'
                          }`}
                        >
                          {shortFormName(heroFormId)}진 ·{' '}
                          {vs.relation === 'ADVANTAGE'
                            ? '▲우위'
                            : vs.relation === 'DISADVANTAGE'
                            ? '▼불리'
                            : '대등'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveFromFormation(hero.id)}
                          className="p-1.5 rounded text-[#8E96A4] hover:text-[#E05A47] hover:bg-[#252A33] cursor-pointer"
                          aria-label={`${tpl.name} 진형 제외`}
                        >
                          <X className="w-4 h-4" />
                        </button>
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
              <span className="text-xs font-bold text-[#E05A47]">전열 배치 (2열 · x=2 선봉)</span>
              <span className="text-[11px] text-[#9EA4B0]">창병·기병·무장 권장</span>
            </div>
            <div className="space-y-2">
              {[0, 1, 2, 3].map((lane) => {
                const slot = formationSlots.find((s) => s.row === 'FRONT' && s.lane === lane);
                const hero = slot ? roster[slot.heroId] : null;
                const tpl = hero ? HERO_TEMPLATES[hero.id] : null;
                const cls = hero ? TROOP_CLASSES[getHeroActiveTroopClass(hero, inventory)] : null;
                const heroFormId: FormationId = hero?.formationId ?? formationId;
                const vs = getFormationMatchup(heroFormId, enemyFormationId);
                const isTargeted = targetSlot?.row === 'FRONT' && targetSlot.lane === lane;

                return (
                  <div
                    key={`FRONT_${lane}`}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border transition-colors min-h-[64px] ${
                      isTargeted
                        ? 'bg-[#2C2020] border-[#E05A47]'
                        : hero
                        ? 'bg-[#1C2026] border-[#2C333F]'
                        : 'bg-[#16191E]/70 border-dashed border-[#2C333F]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setTargetSlot({ row: 'FRONT', lane })}
                      className="flex-1 flex items-center gap-3 text-left min-w-0 cursor-pointer"
                    >
                      {hero && tpl && cls ? (
                        <>
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={hero.promotionTier ?? 0}
                            awakened={Boolean(hero.legendAwakened)}
                            size="xs"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[#F3EFE8] truncate">{tpl.name}</span>
                              <span className="text-[11px] font-mono-num text-[#D4A853] shrink-0">
                                Lv.{hero.level}
                              </span>
                              <span className="text-[11px] text-[#9EA4B0] truncate">{cls.name}</span>
                            </div>
                            <div className="text-[11px] text-[#8E96A4] mt-0.5 truncate">
                              {cls.recommendedRow === 'FRONT' ? (
                                <span className="text-[#4CA97E]">전열 적정</span>
                              ) : (
                                <span className="text-[#D4A853]">후열 병종</span>
                              )}{' '}
                              · {FORMATIONS[heroFormId].frontBonusLabel.replace('전열: ', '')}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-[#6E7685] w-full flex items-center justify-between">
                          <span>
                            전열 {lane + 1}번 자리 —{' '}
                            {isTargeted ? '아래에서 장수를 선택하세요' : '비어 있음 (클릭하여 배정)'}
                          </span>
                        </div>
                      )}
                    </button>

                    {hero && tpl && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded bg-[#12151B] border border-[#2C3442] text-[11px] font-semibold whitespace-nowrap ${
                            vs.relation === 'ADVANTAGE'
                              ? 'text-[#4CA97E]'
                              : vs.relation === 'DISADVANTAGE'
                              ? 'text-[#E05A47]'
                              : 'text-[#D4A853]'
                          }`}
                        >
                          {shortFormName(heroFormId)}진 ·{' '}
                          {vs.relation === 'ADVANTAGE'
                            ? '▲우위'
                            : vs.relation === 'DISADVANTAGE'
                            ? '▼불리'
                            : '대등'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveFromFormation(hero.id)}
                          className="p-1.5 rounded text-[#8E96A4] hover:text-[#E05A47] hover:bg-[#252A33] cursor-pointer"
                          aria-label={`${tpl.name} 진형 제외`}
                        >
                          <X className="w-4 h-4" />
                        </button>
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
                type="button"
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
              const heroFormId: FormationId = hero.formationId ?? formationId;
              const heroDocLv = formationLevels?.[heroFormId] ?? formationLevel;
              const vs = getFormationMatchup(heroFormId, enemyFormationId);
              const { derived, rivalSynergy } = calculateHeroCoreAndDerived(hero, inventory, buildings, {
                formationId: heroFormId,
                formationLevel: heroDocLv,
                row: assignedSlot?.row ?? cls.recommendedRow,
                collectionBonuses: colEval.bonuses,
                roster,
                bonds,
                deployedIds,
              });

              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => handleHeroPoolClick(hero.id)}
                  className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                    assignedSlot
                      ? 'bg-[#232933] border-[#D4A853]'
                      : 'bg-[#16191E] border-[#282E39] hover:border-[#3D4657]'
                  }`}
                >
                  <div className="w-full">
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
                    <div className="mt-2 text-[11px] flex items-center justify-between gap-1 truncate">
                      <span
                        className={
                          vs.relation === 'ADVANTAGE'
                            ? 'text-[#4CA97E]'
                            : vs.relation === 'DISADVANTAGE'
                            ? 'text-[#E05A47]'
                            : 'text-[#C6CBD4]'
                        }
                      >
                        {shortFormName(heroFormId)}진 (
                        {vs.relation === 'ADVANTAGE'
                          ? '▲우위'
                          : vs.relation === 'DISADVANTAGE'
                          ? '▼불리'
                          : '대등'}
                        ) · 치명 {derived.critRate}%
                      </span>
                      {rivalSynergy.activeOwnedCount > 0 && (
                        <span className="text-[#E05A47] font-semibold shrink-0">
                          숙적+{rivalSynergy.atkPct}%
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 pt-1.5 border-t border-[#262C36] grid grid-cols-3 gap-1 text-[11px] font-mono-num text-[#9EA4B0]">
                      <div>병력 {derived.maxHp}</div>
                      <div>공/책 {Math.max(derived.atk, derived.mag)}</div>
                      <div>방어 {derived.def}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
