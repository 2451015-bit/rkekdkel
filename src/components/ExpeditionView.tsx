import React, { useMemo, useState } from 'react';
import { RefreshCw, Swords, Compass, Shield, Flame, Users } from 'lucide-react';
import { WEATHER_INFO } from '../data/gameData';
import { FormationSlot, MissionCategory, MissionDef } from '../types/game';

interface ExpeditionViewProps {
  missions: MissionDef[];
  formationSlots: FormationSlot[];
  compact?: boolean;
  onRefreshMissions: () => void;
  onStartBattle: (mission: MissionDef) => void;
}

const DIFFICULTY_META: Record<number, { label: string; color: string; badgeBg: string }> = {
  1: { label: '초급', color: '#4CA97E', badgeBg: 'bg-[#173026] border-[#4CA97E]/45' },
  2: { label: '중급', color: '#4F94D4', badgeBg: 'bg-[#16273B] border-[#4F94D4]/45' },
  3: { label: '고급', color: '#D4A853', badgeBg: 'bg-[#302413] border-[#D4A853]/45' },
  4: { label: '패왕', color: '#E05A47', badgeBg: 'bg-[#361A18] border-[#E05A47]/45' },
};

const RARITY_KO: Record<string, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
};

const CATEGORY_COLUMNS: {
  id: MissionCategory;
  title: string;
  subtitle: string;
  accent: string;
  headerBg: string;
  borderActive: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'STANDARD',
    title: '일반 전장',
    subtitle: '군벌 토벌 · 정규 전역',
    accent: '#4CA97E',
    headerBg: 'from-[#182822] to-[#15181E]',
    borderActive: 'border-[#4CA97E] ring-1 ring-[#4CA97E]/35 bg-[#1B2823]',
    icon: <Shield className="w-4 h-4 text-[#4CA97E]" />,
  },
  {
    id: 'HERO_PATH',
    title: '영웅의 길',
    subtitle: '천하 명장 · 정예 시련',
    accent: '#D4A853',
    headerBg: 'from-[#2B2214] to-[#15181E]',
    borderActive: 'border-[#D4A853] ring-1 ring-[#D4A853]/35 bg-[#262017]',
    icon: <Flame className="w-4 h-4 text-[#D4A853]" />,
  },
  {
    id: 'PEOPLES_REBELLION',
    title: '백성들의 난',
    subtitle: '민란 진압 · 의병 항쟁',
    accent: '#5CA8E6',
    headerBg: 'from-[#162436] to-[#15181E]',
    borderActive: 'border-[#5CA8E6] ring-1 ring-[#5CA8E6]/35 bg-[#192434]',
    icon: <Users className="w-4 h-4 text-[#5CA8E6]" />,
  },
];

export const ExpeditionView: React.FC<ExpeditionViewProps> = ({
  missions,
  formationSlots,
  compact = false,
  onRefreshMissions,
  onStartBattle,
}) => {
  const [selectedMissionId, setSelectedMissionId] = useState<string>(missions[0]?.id ?? '');

  const selectedMission = useMemo(
    () => missions.find((m) => m.id === selectedMissionId) ?? missions[0],
    [missions, selectedMissionId]
  );

  const groupedMissions = useMemo(() => {
    const map: Record<MissionCategory, MissionDef[]> = {
      STANDARD: [],
      HERO_PATH: [],
      PEOPLES_REBELLION: [],
    };
    for (const m of missions) {
      const cat: MissionCategory = m.category ?? 'STANDARD';
      if (map[cat]) {
        map[cat].push(m);
      }
    }
    for (const cat of Object.keys(map) as MissionCategory[]) {
      map[cat].sort((a, b) => a.difficulty - b.difficulty);
    }
    return map;
  }, [missions]);

  if (!selectedMission) return null;

  const selectedDiff = DIFFICULTY_META[selectedMission.difficulty] ?? DIFFICULTY_META[1];
  const selectedCatMeta =
    CATEGORY_COLUMNS.find((c) => c.id === (selectedMission.category ?? 'STANDARD')) ?? CATEGORY_COLUMNS[0];

  return (
    <div className={`flex-1 min-h-0 flex flex-col ${compact ? 'gap-2' : 'gap-3.5'}`}>
      {/* Top Action Bar + Selected Difficulty Summary */}
      <section
        data-testid="expedition-difficulty-hub"
        className="flex-1 min-h-0 flex flex-col rounded-xl bg-[#1C2026] border border-[#2A303B] overflow-hidden shadow-lg"
      >
        <div
          className={`shrink-0 flex items-center justify-between gap-2.5 bg-[#171A20] border-b border-[#2A303B] ${
            compact ? 'px-3 py-2' : 'px-5 py-3.5'
          }`}
        >
          <div className="min-w-0 flex items-center gap-2.5">
            <Compass className="w-4 h-4 text-[#D4A853] shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className={`${compact ? 'text-xs' : 'text-base'} font-bold text-[#F3EFE8] truncate`}>
                  출정 전장 · 난이도 선택
                </h2>
                <span className="text-[11px] text-[#8E96A4] hidden @lg:inline">·</span>
                <span className="text-[11px] font-semibold truncate" style={{ color: selectedCatMeta.accent }}>
                  [{selectedCatMeta.title}] {selectedMission.title}
                </span>
                <span
                  className="text-[10.5px] font-bold px-1.5 py-0.5 rounded border shrink-0"
                  style={{
                    color: selectedDiff.color,
                    borderColor: `${selectedDiff.color}66`,
                    backgroundColor: 'rgba(17,20,25,0.75)',
                  }}
                >
                  {selectedDiff.label} · Lv.{selectedMission.recommendedLevel}
                </span>
              </div>
              {!compact && (
                <p className="text-xs text-[#9EA4B0] mt-0.5 truncate">
                  {selectedMission.region} · 적 {selectedMission.enemies.length}부대 · 기상{' '}
                  {WEATHER_INFO[selectedMission.weather].name} · 보상 은화+
                  {selectedMission.rewardsPreview.gold} · {RARITY_KO[selectedMission.rewardsPreview.lootTier]} 전리품
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefreshMissions}
              className={`inline-flex items-center gap-1.5 rounded-lg bg-[#252A33] hover:bg-[#2F3642] border border-[#343C4A] font-semibold text-[#EAE6DF] transition-colors whitespace-nowrap cursor-pointer ${
                compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#D4A853]" />
              전장 탐색
            </button>
            <button
              type="button"
              disabled={formationSlots.length === 0}
              onClick={() => onStartBattle(selectedMission)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-bold transition-colors whitespace-nowrap shrink-0 ${
                compact ? 'px-3.5 py-1.5 text-xs' : 'px-5 py-2 text-sm'
              } ${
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

        {/* 3 Separated Battlefield Columns: 일반 전장 | 영웅의 길 | 백성들의 난 */}
        <div
          className={`flex-1 min-h-0 grid grid-cols-3 ${
            compact ? 'gap-2 p-2' : 'gap-3.5 p-4'
          } bg-[#14171D] overflow-y-auto overscroll-contain`}
        >
          {CATEGORY_COLUMNS.map((col) => {
            const list = groupedMissions[col.id];
            return (
              <div
                key={col.id}
                data-testid={`battlefield-column-${col.id}`}
                className="flex flex-col rounded-xl bg-[#191D24] border border-[#2A303B] overflow-hidden min-h-0"
              >
                {/* Column Header */}
                <div
                  className={`shrink-0 bg-gradient-to-r ${col.headerBg} border-b border-[#2A303B] ${
                    compact ? 'px-2.5 py-2' : 'px-3.5 py-3'
                  } flex items-center justify-between gap-2`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">{col.icon}</span>
                    <div className="min-w-0">
                      <h3
                        className={`${compact ? 'text-xs' : 'text-sm'} font-bold truncate`}
                        style={{ color: col.accent }}
                      >
                        {col.title}
                      </h3>
                      {!compact && (
                        <p className="text-[11px] text-[#9EA4B0] truncate">{col.subtitle}</p>
                      )}
                    </div>
                  </div>
                  <span className="text-[10.5px] font-mono-num text-[#8E96A4] shrink-0">
                    {list.length}종
                  </span>
                </div>

                {/* Difficulty Cards inside this Column */}
                <div className={`flex-1 min-h-0 overflow-y-auto ${compact ? 'p-1.5 space-y-1.5' : 'p-2.5 space-y-2'}`}>
                  {list.map((m) => {
                    const active = m.id === selectedMission.id;
                    const diff = DIFFICULTY_META[m.difficulty] ?? DIFFICULTY_META[1];
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMissionId(m.id)}
                        aria-pressed={active}
                        className={`w-full text-left rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                          compact ? 'p-2 gap-1' : 'p-3 gap-1.5'
                        } ${
                          active
                            ? col.borderActive
                            : 'bg-[#15181E] border-[#262C37] hover:border-[#3E4758]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-bold shrink-0 ${diff.badgeBg}`}
                            style={{ color: diff.color }}
                          >
                            {diff.label}
                          </span>
                          <span className="text-[10.5px] font-mono-num text-[#D4A853] shrink-0">
                            Lv.{m.recommendedLevel} · {m.enemies.length}부대
                          </span>
                        </div>

                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-[#F3EFE8] truncate`}>
                          {m.title}
                        </div>

                        {!compact && (
                          <p className="text-[11px] text-[#9EA4B0] line-clamp-2 leading-snug">
                            {m.description}
                          </p>
                        )}

                        <div className="pt-1 border-t border-[#252B36] flex items-center justify-between gap-1 text-[10.5px] font-mono-num">
                          <span className="text-[#9EA4B0] truncate">
                            {m.region} · {WEATHER_INFO[m.weather].name}
                          </span>
                          <span className="text-[#E5BC66] shrink-0">
                            은+{m.rewardsPreview.gold} · {RARITY_KO[m.rewardsPreview.lootTier]}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
