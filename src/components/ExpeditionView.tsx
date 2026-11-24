import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Swords, Shield, Flame, Users, Coins, Award, Gem, Sparkles, MapPin, CloudSun } from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  TROOP_CLASSES,
  WEATHER_INFO,
  scaleMissionToDifficulty,
} from '../data/gameData';
import { FormationSlot, MissionCategory, MissionDef } from '../types/game';
import { HeroPortrait } from './HeroPortrait';

interface ExpeditionViewProps {
  missions: MissionDef[];
  formationSlots: FormationSlot[];
  compact?: boolean;
  onRefreshMissions: () => void;
  onStartBattle: (mission: MissionDef) => void;
}

const DIFFICULTY_LEVELS: (1 | 2 | 3 | 4 | 5)[] = [1, 2, 3, 4, 5];

const DIFFICULTY_META: Record<
  number,
  { roman: string; label: string; color: string; pinBg: string; ringColor: string }
> = {
  1: {
    roman: 'Ⅰ',
    label: '초급',
    color: '#5ED098',
    pinBg: 'from-[#1B3A2C] to-[#12241C]',
    ringColor: 'rgba(94, 208, 152, 0.5)',
  },
  2: {
    roman: 'Ⅱ',
    label: '중급',
    color: '#6BB5F5',
    pinBg: 'from-[#182E49] to-[#101E30]',
    ringColor: 'rgba(107, 181, 245, 0.5)',
  },
  3: {
    roman: 'Ⅲ',
    label: '고급',
    color: '#F2C15A',
    pinBg: 'from-[#3B2A14] to-[#23180B]',
    ringColor: 'rgba(242, 193, 90, 0.55)',
  },
  4: {
    roman: 'Ⅳ',
    label: '패왕',
    color: '#F06A59',
    pinBg: 'from-[#421B18] to-[#27100E]',
    ringColor: 'rgba(240, 106, 89, 0.6)',
  },
  5: {
    roman: 'Ⅴ',
    label: '폐업',
    color: '#E879F9',
    pinBg: 'from-[#3D1236] to-[#210A1E]',
    ringColor: 'rgba(232, 121, 249, 0.6)',
  },
};

const RARITY_META: Record<string, { label: string; color: string }> = {
  COMMON: { label: '일반', color: '#C2BCB2' },
  RARE: { label: '희귀', color: '#63B3ED' },
  EPIC: { label: '영웅', color: '#BA85E8' },
  LEGENDARY: { label: '전설', color: '#F2C15A' },
};

const THEATERS: {
  id: MissionCategory;
  title: string;
  tagline: string;
  accent: string;
  tabActive: string;
  routeStroke: string;
  coords: { x: number; y: number }[];
  icon: React.ReactNode;
}[] = [
  {
    id: 'STANDARD',
    title: '일반 전장',
    tagline: '중원 군벌 토벌 · 정규 전역',
    accent: '#5ED098',
    tabActive: 'border-[#5ED098] bg-[#192B23] text-[#E6FFF2]',
    routeStroke: '#5ED098',
    coords: [
      { x: 14, y: 66 },
      { x: 32, y: 36 },
      { x: 52, y: 62 },
      { x: 70, y: 31 },
      { x: 87, y: 54 },
    ],
    icon: <Shield className="w-4 h-4" />,
  },
  {
    id: 'HERO_PATH',
    title: '영웅의 길',
    tagline: '천하 명장 대결 · 정예 시련',
    accent: '#F2C15A',
    tabActive: 'border-[#F2C15A] bg-[#2D2212] text-[#FFF4DC]',
    routeStroke: '#F2C15A',
    coords: [
      { x: 15, y: 33 },
      { x: 34, y: 65 },
      { x: 52, y: 32 },
      { x: 71, y: 64 },
      { x: 87, y: 34 },
    ],
    icon: <Flame className="w-4 h-4" />,
  },
  {
    id: 'PEOPLES_REBELLION',
    title: '백성들의 난',
    tagline: '민란 진압 · 의병 항쟁',
    accent: '#6BB5F5',
    tabActive: 'border-[#6BB5F5] bg-[#162538] text-[#E8F4FF]',
    routeStroke: '#6BB5F5',
    coords: [
      { x: 14, y: 50 },
      { x: 32, y: 26 },
      { x: 51, y: 67 },
      { x: 70, y: 35 },
      { x: 87, y: 58 },
    ],
    icon: <Users className="w-4 h-4" />,
  },
];

export const ExpeditionView: React.FC<ExpeditionViewProps> = ({
  missions,
  formationSlots,
  compact = false,
  onRefreshMissions,
  onStartBattle,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MissionCategory>('STANDARD');
  const [selectedMissionId, setSelectedMissionId] = useState<string>(missions[0]?.id ?? '');
  const [difficultyOverride, setDifficultyOverride] = useState<Record<string, 1 | 2 | 3 | 4 | 5>>({});

  const groupedMissions = useMemo(() => {
    const map: Record<MissionCategory, MissionDef[]> = {
      STANDARD: [],
      HERO_PATH: [],
      PEOPLES_REBELLION: [],
    };
    for (const m of missions) {
      const cat: MissionCategory = m.category ?? 'STANDARD';
      if (map[cat]) map[cat].push(m);
    }
    for (const cat of Object.keys(map) as MissionCategory[]) {
      map[cat].sort((a, b) => a.difficulty - b.difficulty);
    }
    return map;
  }, [missions]);

  const theaterList = groupedMissions[selectedCategory];

  const baseMission = useMemo(() => {
    return (
      theaterList.find((m) => m.id === selectedMissionId) ??
      theaterList[0] ??
      missions[0]
    );
  }, [theaterList, selectedMissionId, missions]);

  useEffect(() => {
    if (baseMission && baseMission.id !== selectedMissionId) {
      setSelectedMissionId(baseMission.id);
    }
  }, [baseMission, selectedMissionId]);

  const chosenDifficulty = (baseMission
    ? difficultyOverride[baseMission.id] ?? baseMission.difficulty
    : 1) as 1 | 2 | 3 | 4 | 5;

  const selectedMission = useMemo(() => {
    if (!baseMission) return null;
    return scaleMissionToDifficulty(baseMission, chosenDifficulty);
  }, [baseMission, chosenDifficulty]);

  if (!baseMission || !selectedMission) return null;

  const activeTheater =
    THEATERS.find((t) => t.id === selectedCategory) ?? THEATERS[0];
  const diffMeta = DIFFICULTY_META[selectedMission.difficulty] ?? DIFFICULTY_META[1];
  const rarityMeta = RARITY_META[selectedMission.rewardsPreview.lootTier] ?? RARITY_META.COMMON;
  const leadEnemy =
    selectedMission.enemies.find((e) => e.isBoss) ?? selectedMission.enemies[0];
  const leadTpl = leadEnemy
    ? ENEMY_TEMPLATES[leadEnemy.enemyTemplateId] ?? Object.values(ENEMY_TEMPLATES)[0]
    : null;
  const leadClass = leadEnemy
    ? TROOP_CLASSES[leadEnemy.troopClass]
    : null;
  const leadElem = leadTpl ? ELEMENT_INFO[leadTpl.element] : null;
  const enemyFormName =
    FORMATIONS[selectedMission.enemyFormationId ?? 'SQUARE'].name.split(' ')[0];

  const handleSelectTheater = (cat: MissionCategory) => {
    setSelectedCategory(cat);
    const firstInCat = groupedMissions[cat][0];
    if (firstInCat) setSelectedMissionId(firstInCat.id);
  };

  return (
    <div
      data-testid="expedition-difficulty-hub"
      className="flex-1 min-h-0 h-full max-h-[750px] flex flex-col rounded-xl bg-[#16181E] border-2 border-[#7A5F3A]/85 shadow-2xl overflow-hidden"
    >
      {/* Top Theater Bar (Strictly essential switcher + refresh) */}
      <div
        className={`shrink-0 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#1A1410] via-[#281E16] to-[#1A1410] border-b border-[#6E5434] ${
          compact ? 'px-2.5 py-1' : 'px-4 py-2.5'
        }`}
      >
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {THEATERS.map((theater) => {
            const active = theater.id === selectedCategory;
            return (
              <button
                key={theater.id}
                type="button"
                onClick={() => handleSelectTheater(theater.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border font-bold transition-all cursor-pointer whitespace-nowrap ${
                  compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3.5 py-1.5 text-xs @2xl:text-sm'
                } ${
                  active
                    ? theater.tabActive
                    : 'border-[#3A3025] bg-[#161310]/80 text-[#9F9280] hover:text-[#EAE0D0] hover:border-[#6B5439]'
                }`}
              >
                <span style={{ color: active ? theater.accent : undefined }}>{theater.icon}</span>
                <span>{theater.title}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`font-mono-num rounded border border-[#4A3B2B] bg-[#14110E] text-[#D8C5A6] ${
              compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
            }`}
          >
            출정 <strong className="text-[#E5BC66]">{formationSlots.length}</strong>/8
          </span>
          <button
            type="button"
            onClick={onRefreshMissions}
            className={`inline-flex items-center gap-1.5 rounded-lg border border-[#6E5333] bg-[#281E15] hover:bg-[#382A1D] font-bold text-[#F3DFB1] transition-colors whitespace-nowrap cursor-pointer ${
              compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#D4A853]" />
            <span>전장 탐색</span>
          </button>
        </div>
      </div>

      {/* Main Campaign Stage: War Map Table (Left) + Compact Sortie Dossier (Right) */}
      <div className="flex-1 min-h-0 grid grid-cols-12 overflow-hidden">
        {/* Left War Map Canvas */}
        <div
          data-testid={`battlefield-column-${selectedCategory}`}
          className="col-span-7 relative min-h-0 h-full overflow-hidden border-r border-[#57422B] bg-[#120F0C]"
        >
          <img
            src={BACKDROP_WAR_MAP}
            alt="삼국 전략 전장 지도"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(16,13,10,0.18) 25%, rgba(12,10,8,0.78) 100%)',
            }}
          />

          {/* Top-left Map Theater Plaque */}
          <div className={`relative z-10 flex items-center justify-between ${compact ? 'p-2' : 'p-3.5'}`}>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[#7A5E3B]/85 bg-[#17120D]/90 backdrop-blur-sm shadow">
              <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: activeTheater.accent }} />
              <span className={`${compact ? 'text-[11px]' : 'text-xs'} font-bold text-[#F3E6CC]`}>
                {activeTheater.title}
              </span>
              {!compact && (
                <span className="text-[11px] text-[#A89780]">· {activeTheater.tagline}</span>
              )}
            </div>
          </div>

          {/* Campaign Route SVG Lines connecting 5 nodes */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-10"
          >
            <polyline
              fill="none"
              stroke="rgba(16, 12, 8, 0.75)"
              strokeWidth="1.2"
              points={theaterList
                .map((_, i) => {
                  const pt = activeTheater.coords[i] ?? { x: 14 + i * 18, y: 50 };
                  return `${pt.x},${pt.y}`;
                })
                .join(' ')}
            />
            <polyline
              fill="none"
              stroke={activeTheater.routeStroke}
              strokeOpacity="0.72"
              strokeWidth="0.6"
              strokeDasharray="1.8 1.5"
              points={theaterList
                .map((_, i) => {
                  const pt = activeTheater.coords[i] ?? { x: 14 + i * 18, y: 50 };
                  return `${pt.x},${pt.y}`;
                })
                .join(' ')}
            />
          </svg>

          {/* 5 Selectable Stage Pins on Map (Including 5th 폐업 Battlefield) */}
          {theaterList.map((m, idx) => {
            const pt = activeTheater.coords[idx] ?? { x: 14 + idx * 18, y: 50 };
            const active = m.id === baseMission.id;
            const nodeDiff = (difficultyOverride[m.id] ?? m.difficulty) as 1 | 2 | 3 | 4 | 5;
            const dMeta = DIFFICULTY_META[nodeDiff] ?? DIFFICULTY_META[1];
            const displayNodeMission = nodeDiff === m.difficulty ? m : scaleMissionToDifficulty(m, nodeDiff);
            const nodeEnemy = m.enemies.find((e) => e.isBoss) ?? m.enemies[0];
            const nodeBossTpl = nodeEnemy
              ? ENEMY_TEMPLATES[nodeEnemy.enemyTemplateId]
              : undefined;

            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMissionId(m.id)}
                aria-pressed={active}
                style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center cursor-pointer focus:outline-none"
              >
                {/* Node Emblem Pin */}
                <div
                  className={`relative rounded-full flex items-center justify-center border-2 bg-gradient-to-b ${dMeta.pinBg} transition-transform duration-150 ${
                    compact ? 'w-9 h-9' : 'w-12 h-12 @2xl:w-14 @2xl:h-14'
                  } ${
                    active
                      ? 'scale-110 border-[#F7D788]'
                      : 'border-[#8D6E42]/80 group-hover:scale-105 group-hover:border-[#E5BC66]'
                  }`}
                  style={{
                    boxShadow: active
                      ? `0 0 0 4px ${dMeta.ringColor}, 0 8px 18px rgba(0,0,0,0.75)`
                      : '0 6px 14px rgba(0,0,0,0.65)',
                  }}
                >
                  <span
                    className={`${compact ? 'text-xs' : 'text-sm @2xl:text-base'} font-black font-display tracking-tight`}
                    style={{ color: dMeta.color }}
                  >
                    {dMeta.roman}
                  </span>
                  {active && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#C93B3B] border border-[#F8D78A] flex items-center justify-center shadow">
                      <Swords className="w-2.5 h-2.5 text-[#FFF7E2]" />
                    </span>
                  )}
                </div>

                {/* Compact Battlefield Banner Plate */}
                <div
                  className={`mt-1.5 rounded border text-center backdrop-blur-sm transition-colors shadow-lg ${
                    compact ? 'px-1.5 py-0.5 max-w-[116px]' : 'px-2.5 py-1 max-w-[154px]'
                  } ${
                    active
                      ? 'bg-[#211710]/95 border-[#E5BC66]'
                      : 'bg-[#14110E]/90 border-[#54412D] group-hover:border-[#9E7C48]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 leading-none">
                    <span
                      className="text-[9.5px] font-bold"
                      style={{ color: dMeta.color }}
                    >
                      {dMeta.label}
                    </span>
                    <span className="text-[9.5px] font-mono-num text-[#DFCAA2]">
                      Lv.{displayNodeMission.recommendedLevel}
                    </span>
                  </div>
                  <div
                    className={`${compact ? 'text-[10.5px]' : 'text-xs'} font-bold text-[#F5ECD9] truncate mt-0.5`}
                  >
                    {m.title}
                  </div>
                  {!compact && nodeBossTpl && (
                    <div className="text-[9.5px] text-[#B7A68F] truncate">
                      {m.region} · {nodeEnemy?.name ?? nodeBossTpl.name}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Compact Tactical Dossier (Only essentials, zero wall of text) */}
        <div
          className={`col-span-5 flex flex-col justify-between min-h-0 overflow-y-auto overscroll-contain bg-gradient-to-b from-[#231B14] via-[#1C1610] to-[#15110C] ${
            compact ? 'p-2 gap-1.5' : 'p-4 @2xl:p-5 gap-3.5'
          }`}
        >
          <div className={compact ? 'space-y-1.5' : 'space-y-3.5'}>
            {/* Mission Header */}
            <div className={`border-b border-[#4A3828] ${compact ? 'space-y-0.5 pb-1.5' : 'space-y-1 pb-2.5'}`}>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded border font-bold ${compact ? 'px-1.5 py-0 text-[10px]' : 'px-2 py-0.5 text-[10.5px]'}`}
                  style={{
                    color: diffMeta.color,
                    borderColor: `${diffMeta.color}66`,
                    backgroundColor: 'rgba(18,14,10,0.85)',
                  }}
                >
                  {activeTheater.title} · {diffMeta.label} {diffMeta.roman}
                </span>
                <span className={`${compact ? 'text-[11px]' : 'text-xs'} font-mono-num font-bold text-[#E5BC66]`}>
                  권장 Lv.{selectedMission.recommendedLevel}
                </span>
              </div>

              <h2 className={`${compact ? 'text-[13px] leading-tight' : 'text-lg @2xl:text-xl'} font-bold text-[#F8EBD2] tracking-tight truncate`}>
                {selectedMission.title}
              </h2>

              <div className={`flex flex-wrap items-center gap-1.5 text-[#C4B49C] ${compact ? 'text-[10px] leading-none' : 'text-[11px] gap-2'}`}>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#D4A853]" />
                  {selectedMission.region}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <CloudSun className="w-3 h-3 text-[#6BB5F5]" />
                  기상 {WEATHER_INFO[selectedMission.weather].name}
                </span>
              </div>

              {/* Per-Battlefield 5-Tier Difficulty Selector (초급~폐업) */}
              <div className={`${compact ? 'pt-1' : 'pt-1.5'} space-y-1`}>
                <div className="flex items-center justify-between text-[10px] text-[#C8B89A]">
                  <span className="font-bold">전장 난이도 선택</span>
                  {selectedMission.difficulty === 5 && (
                    <span className="font-bold text-[#E879F9]">최고 난이도 보상 배율 적용</span>
                  )}
                </div>
                <div
                  data-testid="battlefield-difficulty-selector"
                  className="grid grid-cols-5 gap-1 rounded-lg bg-[#120E0A] p-0.5 border border-[#493725]"
                >
                  {DIFFICULTY_LEVELS.map((d) => {
                    const meta = DIFFICULTY_META[d];
                    const isSel = chosenDifficulty === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setDifficultyOverride((prev) => ({
                            ...prev,
                            [baseMission.id]: d,
                          }))
                        }
                        className={`rounded font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                          compact ? 'py-0.5 px-1 text-[9.5px]' : 'py-1 px-1.5 text-[10.5px]'
                        } ${
                          isSel
                            ? 'bg-[#2C2014] border shadow-sm'
                            : 'border border-transparent text-[#8F806C] hover:text-[#EAE0D0]'
                        }`}
                        style={
                          isSel
                            ? {
                                color: meta.color,
                                borderColor: meta.color,
                              }
                            : undefined
                        }
                      >
                        {meta.roman} {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Enemy Commander Card */}
            {leadEnemy && leadTpl && (
              <div className={`rounded-lg border border-[#5C432B] bg-[#18120D]/90 ${compact ? 'p-1.5' : 'p-3'}`}>
                <div className={`flex items-center justify-between ${compact ? 'mb-1 text-[10px]' : 'mb-1.5 text-[10.5px]'}`}>
                  <span className="font-bold text-[#E88272] tracking-wide">적장 정보</span>
                  <span className="font-mono-num text-[#B7A68F]">
                    적 {selectedMission.enemies.length}부대 · {enemyFormName}
                  </span>
                </div>
                <div className={`flex items-center ${compact ? 'gap-2' : 'gap-2.5'}`}>
                  <HeroPortrait
                    src={leadTpl.portraitUrl}
                    name={leadEnemy.name}
                    element={leadTpl.element}
                    size={compact ? 'xs' : 'md'}
                    className="border-[#A65143]"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5 leading-tight">
                      <span className={`${compact ? 'text-[11.5px]' : 'text-sm'} font-bold text-[#FFF0DB] truncate`}>
                        {leadEnemy.name}
                      </span>
                      <span className="text-[10px] font-mono-num text-[#E5BC66] shrink-0">
                        Lv.{leadEnemy.level}
                      </span>
                    </div>
                    {!compact && (
                      <div className="text-[11px] text-[#B7A68F] truncate">
                        {leadEnemy.title ?? leadTpl.title}
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-[10px]">
                      {leadClass && (
                        <span className="px-1.5 py-0 rounded bg-[#271D15] border border-[#4D3B2A] text-[#E6CE9E]">
                          {leadClass.name}
                        </span>
                      )}
                      {leadElem && (
                        <span
                          className="px-1.5 py-0 rounded bg-[#15181E] border border-[#2D333F] font-semibold"
                          style={{ color: leadElem.color }}
                        >
                          {leadElem.name}({leadElem.hanja})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Essential Rewards Grid */}
            <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
              <div className={`${compact ? 'text-[10px] leading-none' : 'text-[11px]'} font-bold text-[#D9BE8A]`}>
                예상 승전 보상
              </div>
              <div className={`grid grid-cols-2 ${compact ? 'gap-1' : 'gap-1.5'}`}>
                <div className={`${compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-1.5 text-xs'} rounded border border-[#453526] bg-[#16110C] flex items-center justify-between`}>
                  <span className="inline-flex items-center gap-1 text-[#B7A68F]">
                    <Coins className="w-3 h-3 text-[#D4A853]" />
                    은화
                  </span>
                  <span className="font-mono-num font-bold text-[#F2C15A]">
                    +{selectedMission.rewardsPreview.gold}
                  </span>
                </div>
                <div className={`${compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-1.5 text-xs'} rounded border border-[#453526] bg-[#16110C] flex items-center justify-between`}>
                  <span className="inline-flex items-center gap-1 text-[#B7A68F]">
                    <Award className="w-3 h-3 text-[#5ED098]" />
                    위명
                  </span>
                  <span className="font-mono-num font-bold text-[#5ED098]">
                    +{selectedMission.rewardsPreview.fame}
                  </span>
                </div>
                <div className={`${compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-1.5 text-xs'} rounded border border-[#453526] bg-[#16110C] flex items-center justify-between`}>
                  <span className="inline-flex items-center gap-1 text-[#B7A68F]">
                    <Gem className="w-3 h-3 text-[#6BB5F5]" />
                    제련석
                  </span>
                  <span className="font-mono-num font-bold text-[#6BB5F5]">
                    +{selectedMission.rewardsPreview.stones}
                  </span>
                </div>
                <div className={`${compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-1.5 text-xs'} rounded border border-[#453526] bg-[#16110C] flex items-center justify-between`}>
                  <span className="inline-flex items-center gap-1 text-[#B7A68F]">
                    <Sparkles className="w-3 h-3 text-[#BA85E8]" />
                    전리품
                  </span>
                  <span className="font-bold" style={{ color: rarityMeta.color }}>
                    {rarityMeta.label}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sortie Launch CTA */}
          <div className={`shrink-0 border-t border-[#4A3828] ${compact ? 'pt-1.5 space-y-1' : 'pt-2 space-y-1.5'}`}>
            {formationSlots.length === 0 && (
              <div className="text-[10.5px] text-[#F06A59] text-center">
                장수 육성 → 배치에서 최소 1명의 장수를 편성하세요.
              </div>
            )}
            <button
              type="button"
              disabled={formationSlots.length === 0}
              onClick={() => onStartBattle(selectedMission)}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-lg font-bold tracking-wide transition-all ${
                compact ? 'py-1.5 text-xs' : 'py-3 text-sm @2xl:text-base'
              } ${
                formationSlots.length > 0
                  ? 'bg-gradient-to-r from-[#B83232] via-[#D64242] to-[#B83232] hover:brightness-110 border border-[#E8A559]/75 text-[#FFF7E8] shadow-[0_6px_20px_rgba(201,59,59,0.45)] cursor-pointer'
                  : 'bg-[#262019] border border-[#3E3328] text-[#7A6B5A] cursor-not-allowed'
              }`}
            >
              <Swords className="w-4 h-4" />
              <span>출정 개시 ({formationSlots.length}/8)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
