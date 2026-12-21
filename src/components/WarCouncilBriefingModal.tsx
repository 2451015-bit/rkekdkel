import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Compass,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { GameSaveState } from '../types/game';
import { HERO_TEMPLATES } from '../data/gameData';
import { resolveHeroArchetype } from '../utils/rpgPolish2026';
import {
  BriefingActionTarget,
  buildDailyCommandBriefing,
  computeHeroMoraleStatus,
  computeHeroNextMilestone,
  diagnoseSaveHealth,
  evaluateEquipmentReadiness,
  evaluateSquadDoctrineResonance,
  getProverbForDay,
} from '../utils/rpgMajorWave2';

type CouncilTab = 'BRIEFING' | 'DOCTRINES' | 'ROSTER' | 'DIAGNOSTICS';

interface WarCouncilBriefingModalProps {
  open: boolean;
  onClose: () => void;
  save: GameSaveState;
  claimableRewardsTotal: number;
  onActionJump: (target: BriefingActionTarget) => void;
  onSelectHero?: (heroId: string) => void;
}

const PRIORITY_META = {
  URGENT: { label: '긴급', color: '#FCA5A5' },
  RECOMMENDED: { label: '권장', color: '#FDE047' },
  INFO: { label: '안내', color: '#7DD3FC' },
} as const;

export const WarCouncilBriefingModal: React.FC<WarCouncilBriefingModalProps> = ({
  open,
  onClose,
  save,
  claimableRewardsTotal,
  onActionJump,
  onSelectHero,
}) => {
  const [activeTab, setActiveTab] = useState<CouncilTab>('BRIEFING');
  const [proverbOffset, setProverbOffset] = useState(0);

  const briefing = useMemo(
    () => (open ? buildDailyCommandBriefing(save, claimableRewardsTotal) : { headline: '', items: [] }),
    [open, save, claimableRewardsTotal]
  );

  const doctrines = useMemo(
    () => (open ? evaluateSquadDoctrineResonance(save.roster, save.deployedIds) : []),
    [open, save.roster, save.deployedIds]
  );

  const activeDoctrineCount = useMemo(
    () => doctrines.filter((d) => d.active).length,
    [doctrines]
  );

  const diagnostics = useMemo(
    () => (open && activeTab === 'DIAGNOSTICS' ? diagnoseSaveHealth(save) : null),
    [open, activeTab, save]
  );

  const proverb = useMemo(
    () => getProverbForDay(save.day, proverbOffset),
    [save.day, proverbOffset]
  );

  const heroConditionRows = useMemo(() => {
    if (!open || activeTab !== 'ROSTER') return [];
    const deployedSet = new Set(save.deployedIds);
    return Object.values(save.roster)
      .sort((a, b) => {
        const aDep = deployedSet.has(a.id) ? 1 : 0;
        const bDep = deployedSet.has(b.id) ? 1 : 0;
        if (aDep !== bDep) return bDep - aDep;
        return (b.level || 1) - (a.level || 1);
      })
      .slice(0, 18)
      .map((hero) => {
        const tpl = HERO_TEMPLATES[hero.id];
        return {
          hero,
          name: tpl?.name ?? hero.id,
          isDeployed: deployedSet.has(hero.id),
          archetype: resolveHeroArchetype(hero),
          morale: computeHeroMoraleStatus(hero, save.day),
          readiness: evaluateEquipmentReadiness(hero),
          milestone: computeHeroNextMilestone(hero),
        };
      });
  }, [open, activeTab, save.roster, save.deployedIds, save.day]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[114] flex items-center justify-center bg-[#090705]/86 p-2.5 sm:p-5 anim-rpg-fade"
      role="dialog"
      aria-modal="true"
      aria-label="군주 참모실 브리핑"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="anim-rpg-modal w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border border-[#7A5E39] bg-[#13100C] text-[#EAE2D2] shadow-[0_24px_68px_rgba(0,0,0,0.78)] overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#3F3122] bg-[#1B1510]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Compass className="w-5 h-5 text-[#E5BC66] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#F5E6C8] truncate">
                군주 참모실
              </h2>
              <div className="text-[11px] text-[#B8A78D] truncate">
                {briefing.headline} · 공명 {activeDoctrineCount}/{doctrines.length}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="참모실 닫기"
            className="rpg-btn-press p-1.5 rounded-lg border border-[#4D3B28] text-[#C8B99F] hover:text-[#FFF3D6] hover:border-[#D4A853] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Sub Tabs */}
        <div className="flex items-center gap-1 px-4 sm:px-5 py-2 border-b border-[#2E241A] bg-[#16120D] overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'BRIEFING', label: `아침 브리핑 (${briefing.items.length})`, icon: <Sparkles className="w-3.5 h-3.5" /> },
              { id: 'DOCTRINES', label: `부대 공명 (${activeDoctrineCount}/${doctrines.length})`, icon: <Swords className="w-3.5 h-3.5" /> },
              { id: 'ROSTER', label: '장수 컨디션', icon: <Users className="w-3.5 h-3.5" /> },
              {
                id: 'DIAGNOSTICS',
                label: diagnostics
                  ? diagnostics.status === 'HEALTHY'
                    ? '세이브 진단 · 정상'
                    : '세이브 진단 · 주의'
                  : '세이브 진단',
                icon: <ShieldCheck className="w-3.5 h-3.5" />,
              },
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
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeTab === 'BRIEFING' && (
            <>
              {/* Rotating Classical Proverb */}
              <section className="rounded-lg border border-[#4D3B28] bg-[#1B1510] px-4 py-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="text-[11px] text-[#C99B42] font-semibold">
                    오늘의 병법 · {proverb.theme}
                  </div>
                  <p className="font-display text-sm sm:text-base text-[#F5E8CE] leading-relaxed">
                    “{proverb.quote}”
                  </p>
                  <div className="text-xs text-[#A89880]">— {proverb.author}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setProverbOffset((prev) => prev + 1)}
                  aria-label="다른 병법 명언 보기"
                  className="rpg-btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#4D3B28] bg-[#241B13] text-[11px] font-medium text-[#E5BC66] hover:border-[#C99B42] whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  다음 명언
                </button>
              </section>

              {/* Prioritized Briefing Checklist */}
              <section className="rounded-lg border border-[#3E3022] bg-[#18130E] divide-y divide-[#2B2219]">
                {briefing.items.map((item) => {
                  const pMeta = PRIORITY_META[item.priority];
                  return (
                    <div
                      key={item.id}
                      className="px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span
                            className="text-[11px] font-bold whitespace-nowrap"
                            style={{ color: pMeta.color }}
                          >
                            {pMeta.label}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-[#F5E8CE]">
                            {item.title}
                          </span>
                        </div>
                        <p className="text-xs text-[#B8A78D] leading-relaxed">{item.detail}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onActionJump(item.target);
                          onClose();
                        }}
                        className="rpg-btn-press px-3 py-1.5 rounded-md border border-[#7A5E39] bg-[#241B13] text-xs font-semibold text-[#F5D689] hover:border-[#E5BC66] whitespace-nowrap shrink-0"
                      >
                        {item.ctaLabel}
                      </button>
                    </div>
                  );
                })}
              </section>
            </>
          )}

          {activeTab === 'DOCTRINES' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {doctrines.map((doc) => (
                <article
                  key={doc.id}
                  className={`rounded-lg border p-3.5 space-y-1.5 ${
                    doc.active
                      ? 'border-[#8A6A3B] bg-[#1D1610]'
                      : 'border-[#33271C] bg-[#16120E] opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-display text-sm font-bold truncate"
                      style={{ color: doc.active ? doc.accentColor : '#B8A78D' }}
                    >
                      {doc.name}
                    </span>
                    <span className="font-mono-num text-[11px] font-semibold text-[#D9CBB2] whitespace-nowrap shrink-0">
                      {doc.active ? '활성 · ' : '미달 · '}
                      {doc.progressText}
                    </span>
                  </div>
                  <div className="text-xs text-[#EDE1C8]">{doc.effectLabel}</div>
                  <div className="text-[11px] text-[#9E8F78]">조건 · {doc.requirement}</div>
                </article>
              ))}
            </div>
          )}

          {activeTab === 'ROSTER' && (
            <div className="space-y-2.5">
              <div className="text-xs text-[#A89880]">
                출전 장수를 우선 정렬했습니다. 카드를 누르면 해당 장수 육성 화면으로 이동합니다.
              </div>
              <div className="rounded-lg border border-[#3E3022] bg-[#18130E] divide-y divide-[#2B2219]">
                {heroConditionRows.map(({ hero, name, isDeployed, archetype, morale, readiness, milestone }) => (
                  <button
                    key={hero.id}
                    type="button"
                    onClick={() => {
                      if (onSelectHero) {
                        onSelectHero(hero.id);
                      } else {
                        onActionJump('ROSTER');
                      }
                      onClose();
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-[#211A14] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-sm font-bold text-[#F5E8CE]">{name}</span>
                        <span className="font-mono-num text-[11px] text-[#D4A853]">
                          Lv.{hero.level}
                        </span>
                        <span className="text-[11px] text-[#9E8F78]">
                          · {archetype.label}
                          {isDeployed ? ' · 출전 중' : ''}
                        </span>
                      </div>
                      <div className="text-xs text-[#C7B89F]">
                        사기{' '}
                        <span className="font-semibold" style={{ color: morale.accentColor }}>
                          {morale.label}
                        </span>{' '}
                        · 장비 준비도{' '}
                        <span className="font-mono-num font-semibold text-[#E8DBC2]">
                          {readiness.filledSlots}/{readiness.totalSlots} ({readiness.pct}%)
                        </span>{' '}
                        · {readiness.label}
                      </div>
                    </div>
                    <div className="sm:text-right shrink-0 space-y-0.5">
                      <div className="text-[11px] font-semibold text-[#F5D689]">
                        1순위 · {milestone.title}
                      </div>
                      <div className="text-[11px] text-[#9E8F78]">{milestone.reason}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'DIAGNOSTICS' && diagnostics && (
            <div className="space-y-4">
              <section className="rounded-lg border border-[#3E3022] bg-[#1B1510] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Activity
                    className={`w-5 h-5 ${
                      diagnostics.status === 'HEALTHY' ? 'text-[#6EE7B7]' : 'text-[#FBBF24]'
                    }`}
                  />
                  <div>
                    <div className="text-sm font-bold text-[#F5E8CE]">
                      {diagnostics.status === 'HEALTHY'
                        ? '저장 데이터 이상 없음'
                        : '일부 항목 확인 권장'}
                    </div>
                    <div className="text-xs text-[#A89880]">
                      모든 진단은 읽기 전용(비파괴)으로 실행됩니다.
                    </div>
                  </div>
                </div>
                <div className="font-mono-num text-right text-xs text-[#D9CBB2]">
                  <div>추정 용량 · {diagnostics.estimatedSizeKb} KB</div>
                  <div>보유 장수 · {diagnostics.heroCount}명</div>
                </div>
              </section>

              <section className="rounded-lg border border-[#3E3022] bg-[#18130E] divide-y divide-[#2B2219]">
                {diagnostics.checks.map((chk) => (
                  <div key={chk.label} className="px-4 py-3 flex items-start gap-3">
                    {chk.ok ? (
                      <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-[#F5E8CE]">
                          {chk.label}
                        </span>
                        <span
                          className={`text-[11px] font-semibold ${
                            chk.ok ? 'text-[#6EE7B7]' : 'text-[#FBBF24]'
                          }`}
                        >
                          {chk.ok ? '정상' : '주의'}
                        </span>
                      </div>
                      <p className="text-xs text-[#B8A78D] mt-0.5">{chk.detail}</p>
                    </div>
                  </div>
                ))}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
