import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Compass, Crown, Shield, Swords, X } from 'lucide-react';
import { BACKDROP_IMPERIAL_SCROLL } from '../data/gameData';
import { SmartImg } from './SmartImg';
import { getPortraitImgStyle } from './HeroPortrait';
import { useDetailInspect } from '../context/DetailInspectContext';
import { STRATEGY_TECH_DEFS } from '../data/strategyExpansionData';
import { GameSaveState, StrategyTechBranch } from '../types/game';
import {
  canResearchTech,
  getImperialRank,
  getMaxDailySweeps,
  getTechUpgradeCost,
} from '../utils/progressionLogic';

interface StrategyTechModalProps {
  save: GameSaveState;
  compact?: boolean;
  onResearchTech: (techId: string) => string;
  onClose: () => void;
}

const BRANCH_META: {
  id: StrategyTechBranch;
  label: string;
  subtitle: string;
  accent: string;
}[] = [
  {
    id: 'MILITARY',
    label: '군사 병법',
    subtitle: '전군 생명 · 공격 · 방어 · 개전 기력',
    accent: '#F06A59',
  },
  {
    id: 'GOVERNANCE',
    label: '내정 치세',
    subtitle: '자재 증산 · 은화 · 위명 · 일일 소탕',
    accent: '#5ED098',
  },
  {
    id: 'STRATAGEM',
    label: '전장 계략',
    subtitle: '기동 · 회피 · 스킬 위력 · 핵심 능력치',
    accent: '#6BB5F5',
  },
  {
    id: 'DEBUFF_CURE',
    label: '디버프 해결',
    subtitle: '화상 · 기절 · 혼란 · 악천후 · 보스 패턴 파훼',
    accent: '#E8A84C',
  },
];

export const StrategyTechModal: React.FC<StrategyTechModalProps> = ({
  save,
  compact = false,
  onResearchTech,
  onClose,
}) => {
  const { inspectGeneric } = useDetailInspect();
  const [branch, setBranch] = useState<StrategyTechBranch>('MILITARY');
  const [notice, setNotice] = useState<string | null>(null);

  const techLevels = save.strategyTechLevels ?? {};
  const totalTechLv = useMemo(
    () => Object.values(techLevels).reduce((s, lv) => s + (lv ?? 0), 0),
    [techLevels]
  );
  const maxTotalLv = STRATEGY_TECH_DEFS.reduce((s, t) => s + t.maxLevel, 0);
  const rankInfo = useMemo(
    () => getImperialRank(save.conqueredProvinceIds ?? []),
    [save.conqueredProvinceIds]
  );
  const maxSweeps = useMemo(() => getMaxDailySweeps(save), [save]);

  const branchTechs = useMemo(
    () =>
      STRATEGY_TECH_DEFS.filter((t) => t.branch === branch).sort((a, b) => a.tier - b.tier),
    [branch]
  );

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 ${
        compact ? 'p-1.5' : 'p-3 @xl:p-4'
      }`}
    >
      <div
        data-testid="strategy-tech-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-xl bg-[#18130E] border-2 border-[#8D6C3E] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="relative overflow-hidden shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-[#4C3926] bg-[#1D140D]">
          <SmartImg
            src={BACKDROP_IMPERIAL_SCROLL}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A120B]/92 via-[#241A12]/80 to-[#1A120B]/92" />
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#140F0A]/90 border-2 border-[#D4A853]/80 flex items-center justify-center font-display text-base font-black text-[#F5D689] shadow shrink-0">
              策
            </div>
            <div className="min-w-0">
              <h2 className="text-base @xl:text-lg font-bold text-[#F8EBD2] flex items-center gap-2 truncate">
                <Compass className="w-4 h-4 text-[#F2C15A] shrink-0" />
                <span>군주의 길 · 패도 연구 · 군주 작위</span>
              </h2>
              <p className="text-xs text-[#BDA98B] mt-0.5 truncate">
                전장에서 모은 위명과 은화를 투자해 전군 영구 패시브와 치소 내정 효율을 끌어올리세요.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="relative z-10 p-1.5 rounded-lg text-[#B7A68F] hover:text-white hover:bg-[#2A2017] cursor-pointer shrink-0"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Summary Strip */}
        <div className="shrink-0 grid grid-cols-2 @xl:grid-cols-4 gap-2 px-4 py-2.5 border-b border-[#34271B] bg-[#130F0B] text-xs">
          <div className="rounded-lg border border-[#3E3022] bg-[#18130E] px-3 py-2">
            <div className="text-[10.5px] text-[#9E8E78] flex items-center gap-1">
              <Crown className="w-3 h-3 text-[#F2C15A]" />
              <span>현재 군주 작위</span>
            </div>
            <div className="font-bold text-[#FAF0DC] mt-0.5">
              {rankInfo.current.title}{' '}
              <span className="text-[#E5BC66] font-mono-num">
                (+{rankInfo.current.allStatsPct}%)
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-[#3E3022] bg-[#18130E] px-3 py-2">
            <div className="text-[10.5px] text-[#9E8E78] flex items-center gap-1">
              <Award className="w-3 h-3 text-[#4CA97E]" />
              <span>보유 위명 / 은화</span>
            </div>
            <div className="font-bold font-mono-num text-[#FAF0DC] mt-0.5">
              <span className="text-[#5ED098]">{save.fame.toLocaleString()}</span> /{' '}
              <span className="text-[#F2C15A]">{save.gold.toLocaleString()}</span>
            </div>
          </div>

          <div className="rounded-lg border border-[#3E3022] bg-[#18130E] px-3 py-2">
            <div className="text-[10.5px] text-[#9E8E78] flex items-center gap-1">
              <Swords className="w-3 h-3 text-[#6BB5F5]" />
              <span>연구 진행도</span>
            </div>
            <div className="font-bold font-mono-num text-[#6BB5F5] mt-0.5">
              {totalTechLv} / {maxTotalLv} 단계
            </div>
          </div>

          <div className="rounded-lg border border-[#3E3022] bg-[#18130E] px-3 py-2">
            <div className="text-[10.5px] text-[#9E8E78] flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#E5BC66]" />
              <span>일일 최대 소탕</span>
            </div>
            <div className="font-bold font-mono-num text-[#E5BC66] mt-0.5">
              하루 {maxSweeps}회
            </div>
          </div>
        </div>

        {/* Branch Switcher */}
        <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-b border-[#34271B] bg-[#15110D] overflow-x-auto">
          {BRANCH_META.map((b) => {
            const active = branch === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setBranch(b.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#2C2014] border-[#D4A853] text-[#FFF2D6]'
                    : 'bg-[#17130F] border-[#3B2E20] text-[#9F9280] hover:text-[#EAE0D0]'
                }`}
              >
                <span style={{ color: active ? b.accent : undefined }}>{b.label}</span>
                {!compact && (
                  <span className="ml-1.5 font-normal text-[10.5px] text-[#9E8E78]">
                    · {b.subtitle}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {notice && (
          <div className="shrink-0 mx-4 mt-2.5 px-3 py-2 rounded-lg border border-[#4CA97E]/70 bg-[#15281F] text-xs font-semibold text-[#89E8BA] flex items-center justify-between">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-[#89E8BA] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tech Tree Cards */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-2.5">
          {branchTechs.map((tech) => {
            const curLv = techLevels[tech.id] ?? 0;
            const isMax = curLv >= tech.maxLevel;
            const check = canResearchTech(save, tech.id);
            const { fameCost, goldCost } = getTechUpgradeCost(tech, curLv);
            const branchAccent = BRANCH_META.find((b) => b.id === tech.branch)?.accent ?? '#D4A853';

            return (
              <div
                key={tech.id}
                className={`rounded-xl border overflow-hidden ${
                  isMax
                    ? 'bg-[#15221B] border-[#3C7B5C]'
                    : check.ok
                    ? 'bg-[#211A12] border-[#BA8B36]'
                    : 'bg-[#16120E] border-[#382C20]'
                }`}
              >
                <div
                  className="px-3.5 py-1.5 border-b border-black/45 flex items-center justify-between gap-2 text-[11px]"
                  style={{
                    background: `linear-gradient(135deg, ${branchAccent}24 0%, #19120C 100%)`,
                  }}
                >
                  <span className="font-bold" style={{ color: branchAccent }}>
                    {tech.tier}단계 · {tech.hanja}
                  </span>
                  <span className="font-mono-num font-bold text-[#F2C15A]">
                    Lv.{curLv} / {tech.maxLevel}
                  </span>
                </div>
                <div className="p-3.5 flex flex-col @sm:flex-row @sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 flex items-center gap-3">
                    {tech.portraitUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          inspectGeneric({
                            title: tech.title,
                            hanja: tech.hanja,
                            subtitle: tech.statAttribute ?? `${tech.tier}단계 패도 연구`,
                            badge: `패도 연구 · Lv.${curLv}/${tech.maxLevel}`,
                            accentColor: branchAccent,
                            imageUrl: tech.portraitUrl,
                            summary: tech.description,
                            details: [
                              `단계당 효과: ${tech.effectPerLevelLabel}`,
                              isMax
                                ? '연구 마스터 완료'
                                : `다음 단계 비용: 위명 ${fameCost.toLocaleString()} · 은화 ${goldCost.toLocaleString()}`,
                            ],
                            sourceText: '군주의 길 · 패도 연구',
                          })
                        }
                        title={`${tech.title} 상세정보`}
                        className="w-14 h-14 rounded-lg overflow-hidden border-2 border-[#8D6C3E] hover:border-[#FFE08A] bg-[#120D09] shrink-0 shadow cursor-pointer transition-colors"
                      >
                        <SmartImg
                          src={tech.portraitUrl}
                          alt={tech.title}
                          style={getPortraitImgStyle(tech.portraitUrl, 'square')}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#FAF0DC]">
                          {tech.title}
                        </span>
                        {tech.statAttribute && (
                          <span className="px-1.5 py-0.5 rounded bg-[#2A2016] border border-[#5B452B] text-[10px] font-bold text-[#E8C57B]">
                            {tech.statAttribute}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#B7A68F]">{tech.description}</p>
                      <div className="text-xs font-semibold text-[#5ED098]">
                        단계당 효과: {tech.effectPerLevelLabel}
                      </div>
                    </div>
                  </div>

                <div className="shrink-0 flex flex-col @sm:items-end gap-1.5">
                  {isMax ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#345946] bg-[#14251D] text-xs font-bold text-[#6BD8A2]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      연구 마스터
                    </span>
                  ) : (
                    <>
                      <div className="text-[11px] font-mono-num text-[#DFCAA2]">
                        비용: 위명 {fameCost} · 은화 {goldCost}
                      </div>
                      <button
                        type="button"
                        disabled={!check.ok}
                        title={check.reason}
                        onClick={() => setNotice(onResearchTech(tech.id))}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                          check.ok
                            ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-[#17110A] cursor-pointer shadow'
                            : 'bg-[#211B15] border border-[#3B2E20] text-[#7A6B5A] cursor-not-allowed'
                        }`}
                      >
                        {check.ok ? '연구 진행' : check.reason ?? '조건 부족'}
                      </button>
                    </>
                  )}
                </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
