import React, { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  Swords,
  Shield,
  Flame,
  Users,
  Coins,
  Award,
  Gem,
  Sparkles,
  MapPin,
  CloudSun,
  Skull,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  CITADEL_EDICTS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  FORMATIONS,
  TROOP_CLASSES,
  WEATHER_INFO,
  scaleMissionToDifficulty,
} from '../data/gameData';
import { CitadelEdictId, FormationSlot, MissionCategory, MissionDef, MissionDifficulty } from '../types/game';
import { HeroPortrait } from './HeroPortrait';

interface ExpeditionViewProps {
  missions: MissionDef[];
  formationSlots: FormationSlot[];
  activeCitadelEdicts?: CitadelEdictId[];
  compact?: boolean;
  onRefreshMissions: () => void;
  onStartBattle: (mission: MissionDef) => void;
}

const NORMAL_DIFFICULTIES: MissionDifficulty[] = [1, 2, 3, 4, 5];
const NIGHTMARE_DIFFICULTIES: MissionDifficulty[] = [6, 7, 8, 9, 10];

const DIFFICULTY_META: Record<
  MissionDifficulty,
  { roman: string; pinRoman: string; label: string; color: string; pinBg: string; ringColor: string }
> = {
  1: {
    roman: 'Ⅰ',
    pinRoman: 'Ⅰ',
    label: '초급',
    color: '#5ED098',
    pinBg: 'from-[#1B3A2C] to-[#12241C]',
    ringColor: 'rgba(94, 208, 152, 0.5)',
  },
  2: {
    roman: 'Ⅱ',
    pinRoman: 'Ⅱ',
    label: '중급',
    color: '#6BB5F5',
    pinBg: 'from-[#182E49] to-[#101E30]',
    ringColor: 'rgba(107, 181, 245, 0.5)',
  },
  3: {
    roman: 'Ⅲ',
    pinRoman: 'Ⅲ',
    label: '고급',
    color: '#F2C15A',
    pinBg: 'from-[#3B2A14] to-[#23180B]',
    ringColor: 'rgba(242, 193, 90, 0.55)',
  },
  4: {
    roman: 'Ⅳ',
    pinRoman: 'Ⅳ',
    label: '패왕',
    color: '#F06A59',
    pinBg: 'from-[#421B18] to-[#27100E]',
    ringColor: 'rgba(240, 106, 89, 0.6)',
  },
  5: {
    roman: 'Ⅴ',
    pinRoman: 'Ⅴ',
    label: '폐업',
    color: '#E879F9',
    pinBg: 'from-[#3D1236] to-[#210A1E]',
    ringColor: 'rgba(232, 121, 249, 0.6)',
  },
  6: {
    roman: 'Ⅵ',
    pinRoman: '악Ⅰ',
    label: '악몽Ⅰ',
    color: '#FB7185',
    pinBg: 'from-[#48121D] to-[#260910]',
    ringColor: 'rgba(251, 113, 133, 0.65)',
  },
  7: {
    roman: 'Ⅶ',
    pinRoman: '악Ⅱ',
    label: '악몽Ⅱ',
    color: '#F43F5E',
    pinBg: 'from-[#511120] to-[#2B0811]',
    ringColor: 'rgba(244, 63, 94, 0.68)',
  },
  8: {
    roman: 'Ⅷ',
    pinRoman: '악Ⅲ',
    label: '악몽Ⅲ',
    color: '#EF4444',
    pinBg: 'from-[#5A1116] to-[#2F080A]',
    ringColor: 'rgba(239, 68, 68, 0.72)',
  },
  9: {
    roman: 'Ⅸ',
    pinRoman: '악Ⅳ',
    label: '악몽Ⅳ',
    color: '#F97316',
    pinBg: 'from-[#551D0F] to-[#2C0E06]',
    ringColor: 'rgba(249, 115, 22, 0.75)',
  },
  10: {
    roman: 'Ⅹ',
    pinRoman: '악Ⅴ',
    label: '악몽Ⅴ',
    color: '#FF4D6D',
    pinBg: 'from-[#640D22] to-[#30040E]',
    ringColor: 'rgba(255, 77, 109, 0.85)',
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
    tagline: '중원 군벌 토벌 · 정규 및 악몽 전역',
    accent: '#5ED098',
    tabActive: 'border-[#5ED098] bg-[#192B23] text-[#E6FFF2]',
    routeStroke: '#5ED098',
    coords: [
      { x: 11, y: 66 },
      { x: 27, y: 34 },
      { x: 43, y: 65 },
      { x: 59, y: 31 },
      { x: 75, y: 62 },
      { x: 90, y: 36 },
    ],
    icon: <Shield className="w-4 h-4" />,
  },
  {
    id: 'HERO_PATH',
    title: '영웅의 길',
    tagline: '천하 명장 대결 · 무신 극한 시련',
    accent: '#F2C15A',
    tabActive: 'border-[#F2C15A] bg-[#2D2212] text-[#FFF4DC]',
    routeStroke: '#F2C15A',
    coords: [
      { x: 11, y: 32 },
      { x: 27, y: 65 },
      { x: 43, y: 31 },
      { x: 59, y: 64 },
      { x: 75, y: 30 },
      { x: 90, y: 58 },
    ],
    icon: <Flame className="w-4 h-4" />,
  },
  {
    id: 'PEOPLES_REBELLION',
    title: '백성들의 난',
    tagline: '민란 진압 · 천하대란 공성전',
    accent: '#6BB5F5',
    tabActive: 'border-[#6BB5F5] bg-[#162538] text-[#E8F4FF]',
    routeStroke: '#6BB5F5',
    coords: [
      { x: 11, y: 52 },
      { x: 27, y: 26 },
      { x: 43, y: 68 },
      { x: 59, y: 34 },
      { x: 75, y: 64 },
      { x: 90, y: 32 },
    ],
    icon: <Users className="w-4 h-4" />,
  },
  {
    id: 'HUNTING_GROUND',
    title: '사냥터 · 비경',
    tagline: '병서·재련석·공훈인장·장비 특화 수련장',
    accent: '#FB7185',
    tabActive: 'border-[#FB7185] bg-[#31131B] text-[#FFE8ED]',
    routeStroke: '#FB7185',
    coords: [
      { x: 11, y: 64 },
      { x: 27, y: 32 },
      { x: 43, y: 62 },
      { x: 59, y: 29 },
      { x: 75, y: 63 },
      { x: 90, y: 34 },
    ],
    icon: <Skull className="w-4 h-4" />,
  },
];

export const ExpeditionView: React.FC<ExpeditionViewProps> = ({
  missions,
  formationSlots,
  activeCitadelEdicts = [],
  compact = false,
  onRefreshMissions,
  onStartBattle,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MissionCategory>('STANDARD');
  const [selectedMissionId, setSelectedMissionId] = useState<string>(missions[0]?.id ?? '');
  const [difficultyOverride, setDifficultyOverride] = useState<Record<string, MissionDifficulty>>({});

  const groupedMissions = useMemo(() => {
    const map: Record<MissionCategory, MissionDef[]> = {
      STANDARD: [],
      HERO_PATH: [],
      PEOPLES_REBELLION: [],
      HUNTING_GROUND: [],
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
    : 1) as MissionDifficulty;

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
            {!compact && (
              <span className="text-[10.5px] font-display tracking-widest text-[#DFCAA2]/80 px-2.5 py-0.5 rounded bg-[#14100C]/80 border border-[#57422B]/70">
                중원 전략도 · 沙盤
              </span>
            )}
          </div>

          {/* Subtle Cartography Corner Accents */}
          <div className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t border-r border-[#D4A853]/35 z-10" />
          <div className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b border-l border-[#D4A853]/35 z-10" />
          <div className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b border-r border-[#D4A853]/35 z-10" />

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

          {/* 6 Selectable Stage Pins on Map (초급~폐업 + 악몽 단계) */}
          {theaterList.map((m, idx) => {
            const pt = activeTheater.coords[idx] ?? { x: 11 + idx * 15, y: 50 };
            const active = m.id === baseMission.id;
            const nodeDiff = (difficultyOverride[m.id] ?? m.difficulty) as MissionDifficulty;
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
                    compact ? 'w-8 h-8' : 'w-11 h-11 @2xl:w-12 @2xl:h-12'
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
                    className={`${
                      nodeDiff >= 6
                        ? compact
                          ? 'text-[9.5px]'
                          : 'text-[11px] @2xl:text-xs'
                        : compact
                        ? 'text-xs'
                        : 'text-sm @2xl:text-base'
                    } font-black font-display tracking-tight`}
                    style={{ color: dMeta.color }}
                  >
                    {dMeta.pinRoman}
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

              {/* Per-Battlefield 10-Tier Difficulty Selector (일반 5단계 + 악몽 5단계) */}
              <div className={`${compact ? 'pt-1' : 'pt-1.5'} space-y-1`}>
                <div className="flex items-center justify-between text-[10px] text-[#C8B89A]">
                  <span className="font-bold">전장 난이도 선택</span>
                  {selectedMission.difficulty >= 6 ? (
                    <span className="font-bold text-[#FB7185]">
                      악몽 {selectedMission.difficulty - 5}단계 · 초고난도 보상 배율
                    </span>
                  ) : selectedMission.difficulty === 5 ? (
                    <span className="font-bold text-[#E879F9]">폐업 난이도 · 최상위 일반 보상</span>
                  ) : null}
                </div>
                <div
                  data-testid="battlefield-difficulty-selector"
                  className="space-y-1 rounded-lg bg-[#120E0A] p-1 border border-[#493725]"
                >
                  <div className="grid grid-cols-5 gap-1">
                    {NORMAL_DIFFICULTIES.map((d) => {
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
                            compact ? 'py-0.5 px-0.5 text-[9px]' : 'py-1 px-1 text-[10px]'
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
                  <div className="grid grid-cols-5 gap-1 pt-0.5 border-t border-[#2E1E16]">
                    {NIGHTMARE_DIFFICULTIES.map((d) => {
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
                            compact ? 'py-0.5 px-0.5 text-[9px]' : 'py-1 px-1 text-[10px]'
                          } ${
                            isSel
                              ? 'bg-[#361019] border shadow-sm'
                              : 'border border-[#3A1B22]/60 bg-[#1B0D11]/70 text-[#B87C88] hover:text-[#FFD6DE]'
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
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Enemy Commander Card */}
            {leadEnemy && leadTpl && (
              <div className={`rounded-lg border border-[#5C432B] bg-[#18120D]/90 ${compact ? 'p-1.5' : 'p-3'}`}>
                <div className={`flex items-center justify-between gap-1 ${compact ? 'mb-1 text-[10px]' : 'mb-1.5 text-[10.5px]'}`}>
                  <span className="font-bold text-[#E88272] tracking-wide">적장 · 적진 편제</span>
                  <span className="font-mono-num text-[#B7A68F] truncate">
                    적 {selectedMission.enemies.length}부대 · {enemyFormName}
                    {selectedMission.tacticalDoctrine ? ` · ${selectedMission.tacticalDoctrine}` : ''}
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
                        {selectedMission.tacticalDoctrineDesc ?? leadEnemy.title ?? leadTpl.title}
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
                {!compact && selectedMission.enemies.length > 1 && (
                  <div className="mt-2 pt-1.5 border-t border-[#3B2B1C] flex items-center justify-between gap-2">
                    <div className="flex items-center -space-x-1.5">
                      {selectedMission.enemies.slice(0, 6).map((en, eIdx) => {
                        const enTpl = ENEMY_TEMPLATES[en.enemyTemplateId];
                        return (
                          <HeroPortrait
                            key={`${en.enemyTemplateId}_${eIdx}`}
                            src={enTpl?.portraitUrl ?? ''}
                            name={en.name}
                            element={en.element}
                            size="xs"
                            className={`!w-6 !h-6 ring-1 ring-[#18120D] ${
                              en.isBoss ? 'border-[#F2C15A]' : 'border-[#7A443B]'
                            }`}
                          />
                        );
                      })}
                      {selectedMission.enemies.length > 6 && (
                        <span className="pl-2.5 text-[10px] font-mono-num text-[#B7A68F]">
                          +{selectedMission.enemies.length - 6}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-[#B7A68F] truncate">
                      {selectedMission.enemies
                        .slice(0, 4)
                        .map((e) => e.roleTag ?? TROOP_CLASSES[e.troopClass].name.slice(0, 2))
                        .join(' · ')}
                    </span>
                  </div>
                )}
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
              {selectedMission.bonusDropHint && (
                <div className="px-2 py-1 rounded border border-[#56333D] bg-[#211116] text-[10px] font-semibold text-[#F9B4C2] truncate">
                  특화 드랍: {selectedMission.bonusDropHint}
                </div>
              )}
            </div>
          </div>

          {/* Sortie Launch CTA */}
          <div className={`shrink-0 border-t border-[#4A3828] ${compact ? 'pt-1.5 space-y-1' : 'pt-2 space-y-1.5'}`}>
            {activeCitadelEdicts.length > 0 && (
              <div className="text-[10.5px] text-[#F2C15A] font-medium truncate text-center">
                발동 군령:{' '}
                {activeCitadelEdicts
                  .map((id) => CITADEL_EDICTS.find((e) => e.id === id)?.name)
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            )}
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
