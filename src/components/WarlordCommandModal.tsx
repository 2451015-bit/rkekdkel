import React, { useMemo, useState } from 'react';
import {
  Compass,
  Crown,
  Keyboard,
  Music,
  ScrollText,
  Shield,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DailyOmenInfo,
  KEYBOARD_SHORTCUTS,
  PATCH_NOTES_2026,
  PatchCategory,
  SeasonInfo,
  TeamBalanceAnalysis,
  WarlordRankProgress,
} from '../utils/rpgPolish2026';
import { ELEMENT_INFO } from '../data/gameData';
import {
  AURA_SYSTEM_STORAGE_KEY,
  BATTLE_AURA_DEFS,
  BATTLE_AURA_ORDER,
  MINIMAP_STORAGE_KEY,
  readBattleBooleanSetting,
  writeBattleBooleanSetting,
} from '../utils/battleAuraSystem';

type HubTab = 'STATUS' | 'PATCHES' | 'SETTINGS';

interface WarlordCommandModalProps {
  open: boolean;
  onClose: () => void;
  season: SeasonInfo;
  warlordRank: WarlordRankProgress;
  dailyOmen: DailyOmenInfo;
  teamBalance: TeamBalanceAnalysis;
  resourceHealth: { label: string; color: string };
  muted: boolean;
  sfxVolume: number;
  bgmEnabled: boolean;
  bgmVolume: number;
  onToggleMute: () => void;
  onChangeSfxVolume: (v: number) => void;
  onToggleBgm: () => void;
  onChangeBgmVolume: (v: number) => void;
  onQuickNavigate?: (focus: DailyOmenInfo['recommendedFocus']) => void;
  onOpenPatchTimeline?: () => void;
  onOpenWarCouncil?: () => void;
  unreadPatchCount?: number;
  lastSavedLabel?: string | null;
}

const PATCH_CATEGORIES: ('전체' | PatchCategory)[] = [
  '전체',
  '전투·VFX',
  '오디오',
  'UI·UX',
  'RPG·육성',
  '안정성·성능',
];

export const WarlordCommandModal: React.FC<WarlordCommandModalProps> = ({
  open,
  onClose,
  season,
  warlordRank,
  dailyOmen,
  teamBalance,
  resourceHealth,
  muted,
  sfxVolume,
  bgmEnabled,
  bgmVolume,
  onToggleMute,
  onChangeSfxVolume,
  onToggleBgm,
  onChangeBgmVolume,
  onQuickNavigate,
  onOpenPatchTimeline,
  onOpenWarCouncil,
  unreadPatchCount = 0,
  lastSavedLabel,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>('STATUS');
  const [patchCategory, setPatchCategory] = useState<'전체' | PatchCategory>('전체');
  const [auraEnabled, setAuraEnabled] = useState<boolean>(() =>
    readBattleBooleanSetting(AURA_SYSTEM_STORAGE_KEY, true)
  );
  const [minimapEnabled, setMinimapEnabled] = useState<boolean>(() =>
    readBattleBooleanSetting(MINIMAP_STORAGE_KEY, true)
  );

  const toggleAuraSetting = () => {
    setAuraEnabled((prev) => {
      const next = !prev;
      writeBattleBooleanSetting(AURA_SYSTEM_STORAGE_KEY, next);
      return next;
    });
  };
  const toggleMinimapSetting = () => {
    setMinimapEnabled((prev) => {
      const next = !prev;
      writeBattleBooleanSetting(MINIMAP_STORAGE_KEY, next);
      return next;
    });
  };

  const filteredPatches = useMemo(() => {
    if (patchCategory === '전체') return PATCH_NOTES_2026;
    return PATCH_NOTES_2026.filter((p) => p.category === patchCategory);
  }, [patchCategory]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#090705]/84 p-3 sm:p-5 anim-rpg-fade"
      role="dialog"
      aria-modal="true"
      aria-label="군주 현황 및 2026 패치 노트"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="anim-rpg-modal w-full max-w-3xl max-h-[88vh] flex flex-col rounded-xl border border-[#7A5E39] bg-[#14100C] text-[#EAE2D2] shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#3F3122] bg-[#1B1510]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Crown className="w-5 h-5 text-[#E5BC66] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#F5E6C8] truncate">
                군주 현황 · 2026 품질 패치
              </h2>
              <div className="text-[11px] text-[#B8A78D] truncate">
                {season.eraLabel} · {PATCH_NOTES_2026.length}개 항목 적용됨
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="rpg-btn-press p-1.5 rounded-lg border border-[#4D3B28] text-[#C8B99F] hover:text-[#FFF3D6] hover:border-[#D4A853] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub Navigation */}
        <div className="flex items-center gap-1 px-5 py-2 border-b border-[#2E241A] bg-[#17120E]">
          {(
            [
              { id: 'STATUS', label: '군주·편성 현황', icon: <Shield className="w-3.5 h-3.5" /> },
              {
                id: 'PATCHES',
                label: `패치 내역 (${PATCH_NOTES_2026.length})`,
                icon: <ScrollText className="w-3.5 h-3.5" />,
              },
              { id: 'SETTINGS', label: '오디오·단축키', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rpg-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#C99B42] text-[#17110B]'
                    : 'text-[#C4B49A] hover:text-[#FFF0CE] hover:bg-[#241C15]'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
          {onOpenWarCouncil && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWarCouncil();
              }}
              className="rpg-btn-press ml-1 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#4D3B28] text-xs font-medium text-[#E5BC66] hover:border-[#C99B42] whitespace-nowrap shrink-0"
            >
              참모실 (B)
            </button>
          )}
          {lastSavedLabel && (
            <span className="ml-auto text-[11px] text-[#9E8F78] hidden sm:inline whitespace-nowrap">
              최근 저장 · {lastSavedLabel}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {activeTab === 'STATUS' && (
            <>
              {/* Warlord Rank */}
              <section className="rounded-lg border border-[#3E3022] bg-[#1A1510] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-[#B8A78D]">현재 군웅 위명</div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span
                        className="font-display text-xl font-bold"
                        style={{ color: warlordRank.current.accentColor }}
                      >
                        {warlordRank.current.title}
                      </span>
                      <span className="text-xs text-[#9E8F78]">
                        {warlordRank.current.hanja} · {warlordRank.current.level}등급
                      </span>
                    </div>
                    <div className="text-xs text-[#C8B99F] mt-0.5">
                      {warlordRank.current.perkLabel}
                    </div>
                  </div>
                  <div className="text-right font-mono-num shrink-0">
                    <div className="text-sm font-bold text-[#F5D689]">
                      {warlordRank.points.toLocaleString()} 점
                    </div>
                    <div className="text-[11px] text-[#A89880]">
                      {warlordRank.next
                        ? `${warlordRank.next.title}까지 ${warlordRank.pointsToNext}점`
                        : '최고 위명 달성'}
                    </div>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-[#0F0C09] overflow-hidden border border-[#2F251A]">
                  <div
                    className="h-full rounded-full transition-transform duration-300 origin-left"
                    style={{
                      width: `${warlordRank.progressPct}%`,
                      background: `linear-gradient(90deg, #9C7228, ${warlordRank.current.accentColor})`,
                    }}
                  />
                </div>
              </section>

              {/* Season & Daily Omen */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <section className="rounded-lg border border-[#3E3022] bg-[#1A1510] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#C8B99F]">계절 및 군수</span>
                    <span
                      className="text-xs font-bold font-mono-num"
                      style={{ color: season.accentColor }}
                    >
                      {season.label} ({season.hanja})
                    </span>
                  </div>
                  <p className="text-xs text-[#EAE2D2]">{season.weatherFlavor}</p>
                  <div className="text-xs text-[#F5D689] font-medium">
                    효과 · {season.tacticalBonusLabel}
                  </div>
                  <div className="pt-1 border-t border-[#2E241A] flex items-center justify-between text-xs">
                    <span className="text-[#A89880]">군수 상태</span>
                    <span className="font-semibold" style={{ color: resourceHealth.color }}>
                      {resourceHealth.label}
                    </span>
                  </div>
                </section>

                <section className="rounded-lg border border-[#3E3022] bg-[#1A1510] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#C8B99F] inline-flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5 text-[#E5BC66]" />
                      오늘의 군점
                    </span>
                    <span className="text-xs font-bold" style={{ color: dailyOmen.accentColor }}>
                      {dailyOmen.grade}
                    </span>
                  </div>
                  <div className="font-display text-sm font-bold text-[#F5E6C8]">
                    {dailyOmen.title}
                  </div>
                  <p className="text-xs text-[#CFC0A8] leading-relaxed">{dailyOmen.guidance}</p>
                  {onQuickNavigate && (
                    <button
                      type="button"
                      onClick={() => {
                        onQuickNavigate(dailyOmen.recommendedFocus);
                        onClose();
                      }}
                      className="rpg-btn-press mt-1 px-3 py-1.5 rounded-md text-xs font-semibold border border-[#7A5E39] bg-[#241B13] text-[#F5D689] hover:border-[#E5BC66] whitespace-nowrap"
                    >
                      {dailyOmen.recommendedLabel} 이동
                    </button>
                  )}
                </section>
              </div>

              {/* Team Balance */}
              <section className="rounded-lg border border-[#3E3022] bg-[#1A1510] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-[#A89880]">출전 부대 균형 진단</div>
                    <div className="text-sm font-bold text-[#F5E6C8] mt-0.5">
                      {teamBalance.balanceLabel} · 출전 {teamBalance.deployedCount}명 · 평균 Lv.{teamBalance.avgLevel}
                    </div>
                  </div>
                  <div className="text-xs text-[#C8B99F] font-mono-num">
                    전열 {teamBalance.frontlineCount} / 후열 {teamBalance.backlineCount} / 책사 {teamBalance.strategistCount}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {(['WOOD', 'FIRE', 'EARTH', 'METAL', 'WATER'] as const).map((el) => {
                    const covered = teamBalance.coveredElements.includes(el);
                    const info = ELEMENT_INFO[el];
                    return (
                      <span
                        key={el}
                        className={`font-semibold ${covered ? '' : 'opacity-40 line-through'}`}
                        style={{ color: covered ? info.color : '#8E8272' }}
                      >
                        {info.name} {covered ? '보유' : '부재'}
                      </span>
                    );
                  })}
                </div>

                <ul className="space-y-1 text-xs text-[#D3C4AD]">
                  {teamBalance.tips.map((tip, i) => (
                    <li key={i}>· {tip}</li>
                  ))}
                </ul>
              </section>
            </>
          )}

          {activeTab === 'PATCHES' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {PATCH_CATEGORIES.map((cat) => {
                    const active = patchCategory === cat;
                    const count =
                      cat === '전체'
                        ? PATCH_NOTES_2026.length
                        : PATCH_NOTES_2026.filter((p) => p.category === cat).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setPatchCategory(cat)}
                        className={`rpg-btn-press px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-[#E5BC66] text-[#17110B]'
                            : 'bg-[#211A14] text-[#C8B99F] hover:text-[#FFF2D4]'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>
                {onOpenPatchTimeline && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPatchTimeline();
                    }}
                    className="rpg-btn-press px-2.5 py-1 rounded-md border border-[#C99B42] bg-[#2B2012] text-xs font-semibold text-[#FDE68A] hover:bg-[#3A2B18] whitespace-nowrap shrink-0"
                  >
                    날짜·시간별 연대기 (N){unreadPatchCount > 0 ? ` · +${unreadPatchCount}` : ''}
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#2B2219] rounded-lg border border-[#3B2E20] bg-[#18130E]">
                {filteredPatches.map((p) => (
                  <div key={p.id} className="px-4 py-2.5 flex items-start gap-3">
                    <span className="font-mono-num text-xs font-bold text-[#D4A853] w-7 shrink-0 pt-0.5">
                      {String(p.id).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-xs sm:text-sm font-semibold text-[#F5E8CE]">
                          {p.title}
                        </span>
                        <span className="text-[11px] text-[#9E8F78]">{p.category}</span>
                      </div>
                      <p className="text-xs text-[#BFB098] mt-0.5 leading-relaxed">{p.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'SETTINGS' && (
            <div className="space-y-5">
              {/* Audio Controls */}
              <section className="rounded-lg border border-[#3E3022] bg-[#1A1510] p-4 space-y-4">
                <div className="text-sm font-bold text-[#F5E6C8]">사운드 설정</div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#DCD0BC]">
                    {muted ? (
                      <VolumeX className="w-4 h-4 text-[#F87171]" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-[#E5BC66]" />
                    )}
                    <span>전체 효과음 (SFX)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(sfxVolume * 100)}
                      onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                      aria-label="효과음 음량"
                      className="w-28 accent-[#E5BC66]"
                    />
                    <span className="font-mono-num text-xs w-9 text-right text-[#E5BC66]">
                      {Math.round(sfxVolume * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={onToggleMute}
                      className={`rpg-btn-press px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${
                        muted
                          ? 'bg-[#45211D] text-[#FCA5A5] border border-[#C84B3C]/60'
                          : 'bg-[#1C3328] text-[#86EFAC] border border-[#3B8260]/60'
                      }`}
                    >
                      {muted ? '음소거 해제' : '음소거'}
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#2E241A] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#DCD0BC]">
                    <Music className="w-4 h-4 text-[#7DD3FC]" />
                    <span>5음계 고쟁이 배경음악 (BGM)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(bgmVolume * 100)}
                      onChange={(e) => onChangeBgmVolume(Number(e.target.value) / 100)}
                      aria-label="배경음악 음량"
                      className="w-28 accent-[#7DD3FC]"
                    />
                    <span className="font-mono-num text-xs w-9 text-right text-[#7DD3FC]">
                      {Math.round(bgmVolume * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={onToggleBgm}
                      className={`rpg-btn-press px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${
                        bgmEnabled
                          ? 'bg-[#1A2F42] text-[#93C5FD] border border-[#3B82F6]/60'
                          : 'bg-[#251E18] text-[#C8B99F] border border-[#4E3E2C]'
                      }`}
                    >
                      {bgmEnabled ? '끄기' : '켜기'}
                    </button>
                  </div>
                </div>
              </section>

              {/* Battlefield Visual Settings (Aura System ON/OFF & Circular Minimap) */}
              <section className="rounded-lg border border-[#3E3022] bg-[#1A1510] p-4 space-y-3">
                <div className="text-sm font-bold text-[#F5E6C8]">전장 시각 표시 설정</div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#EAE2D2]">전장 오라 시스템 (ON / OFF)</div>
                    <div className="text-[11px] text-[#A89880]">
                      우선순위: {BATTLE_AURA_ORDER.map((id) => BATTLE_AURA_DEFS[id].shortLabel).join(' → ')} · 화면 안 부대만 발현
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="settings-aura-toggle-btn"
                    onClick={toggleAuraSetting}
                    className={`rpg-btn-press px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${
                      auraEnabled
                        ? 'bg-[#3B2B14] text-[#FEF08A] border border-[#FACC15]/80'
                        : 'bg-[#251E18] text-[#C8B99F] border border-[#4E3E2C]'
                    }`}
                  >
                    {auraEnabled ? '오라 ON' : '오라 OFF'}
                  </button>
                </div>
                <div className="pt-2.5 border-t border-[#2E241A] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#EAE2D2]">원형 전술 미니맵</div>
                    <div className="text-[11px] text-[#A89880]">
                      전투 중 우측 하단 원형 지형·부대·카메라 시야 미니맵 표시
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="settings-minimap-toggle-btn"
                    onClick={toggleMinimapSetting}
                    className={`rpg-btn-press px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${
                      minimapEnabled
                        ? 'bg-[#1A2F42] text-[#93C5FD] border border-[#3B82F6]/60'
                        : 'bg-[#251E18] text-[#C8B99F] border border-[#4E3E2C]'
                    }`}
                  >
                    {minimapEnabled ? '미니맵 ON' : '미니맵 OFF'}
                  </button>
                </div>
              </section>

              {/* Keyboard Shortcuts */}
              <section className="rounded-lg border border-[#3E3022] bg-[#1A1510] p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
                  <Keyboard className="w-4 h-4 text-[#E5BC66]" />
                  <span>키보드 단축키</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                  {KEYBOARD_SHORTCUTS.map((sc) => (
                    <div
                      key={`${sc.scope}_${sc.key}`}
                      className="flex items-center justify-between gap-2 text-xs py-1 border-b border-[#2A2118]"
                    >
                      <span className="text-[#D4C6AF]">
                        {sc.label}{' '}
                        <span className="text-[10.5px] text-[#8F806B]">· {sc.scope}</span>
                      </span>
                      <kbd className="font-mono-num px-1.5 py-0.5 rounded bg-[#100D0A] border border-[#4F3F2B] text-[#F5D689] text-[11px]">
                        {sc.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
