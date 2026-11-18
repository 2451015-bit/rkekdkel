import React, { useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import {
  COMBO_SKILLS,
  ELEMENT_INFO,
  FORMATIONS,
  HERO_TEMPLATES,
  TRAITS,
  TROOP_CLASSES,
  WEATHER_INFO,
} from '../data/gameData';
import { ElementType, HeroInstance, InventoryItem } from '../types/game';
import { MAX_VARIANT_LEVEL, evaluateCollections } from '../utils/combatMath';

interface CodexViewProps {
  roster?: Record<string, HeroInstance>;
  inventory?: InventoryItem[];
}

export const CodexView: React.FC<CodexViewProps> = ({ roster = {}, inventory = [] }) => {
  const elementOrder: ElementType[] = ['FIRE', 'METAL', 'WOOD', 'EARTH', 'WATER'];
  const [sectionTab, setSectionTab] = useState<'COLLECTION' | 'TACTICS' | 'TROOPS' | 'BONDS'>('COLLECTION');

  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);

  return (
    <div className="space-y-6">
      {/* Sub Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262C37] pb-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0F1217] rounded-lg">
          {(
            [
              { id: 'COLLECTION', label: `컬렉션 전집 (${colEval.completedCount}/${colEval.totalCount})` },
              { id: 'TACTICS', label: '진형 · 치명타 · 오행' },
              { id: 'TROOPS', label: '병종 · 신규 변종 6종' },
              { id: 'BONDS', label: '합동기 · 특징 도감' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setSectionTab(t.id)}
              className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                sectionTab === t.id ? 'bg-[#D4A853] text-[#111317]' : 'text-[#9EA4B0] hover:text-[#EAE6DF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono-num text-[#4CA97E]">
          적용 중인 컬렉션 버프: 공 +{colEval.bonuses.atkPct}% · 책 +{colEval.bonuses.magPct}% · 방 +
          {colEval.bonuses.defPct}% · 병력 +{colEval.bonuses.hpPct}% · 치명 +{colEval.bonuses.critBonus}%
        </div>
      </div>

      {/* Section 1: Collections Audit & Lu Bu AoE Unlock */}
      {sectionTab === 'COLLECTION' && (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#181C24] border border-[#D4A853]/45 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-[#D4A853] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> 여포 무쌍 전집 특별 효과 (모든 여포 컬렉션 달성 보상)
              </div>
              <div className="text-base font-bold text-[#F3EFE8]">
                여포 공격 시 주변 광역딜(여파 35% 피해) 영구 해금
              </div>
              <p className="text-xs text-[#9EA4B0]">
                「봉의정 연환계 전집(여포·초선·동탁·왕윤)」과 「인중여포 마중적토(여포·방천화극·적토마)」를 모두 달성하면 전장에서 여포가 공격·스킬 발동 시 주변 적군에게 광역 피해를 줍니다.
              </p>
            </div>
            <div
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 border ${
                colEval.hasLubuMasterAoe
                  ? 'bg-[#1D2D24] border-[#4CA97E] text-[#4CA97E]'
                  : 'bg-[#16191E] border-[#2C333F] text-[#9EA4B0]'
              }`}
            >
              {colEval.hasLubuMasterAoe ? '광역딜 해금 완료!' : '여포 필수 컬렉션 진행 중'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {colEval.entries.map(({ def, completed, currentStep, targetStep, missingLabels }) => {
              const pct = targetStep > 0 ? Math.min(100, Math.round((currentStep / targetStep) * 100)) : 0;
              return (
                <div
                  key={def.id}
                  className={`p-5 rounded-xl border space-y-3 ${
                    completed
                      ? 'bg-[#1A2420] border-[#4CA97E]/70'
                      : def.category === 'LUBU_MASTER'
                      ? 'bg-[#1C1B17] border-[#D4A853]/45'
                      : 'bg-[#1C2026] border-[#2A303B]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[#F3EFE8] flex items-center gap-2">
                        {def.title}
                        {completed && <Check className="w-4 h-4 text-[#4CA97E]" />}
                      </div>
                      <p className="text-xs text-[#9EA4B0] mt-1 leading-relaxed">{def.description}</p>
                    </div>
                    <span className="text-xs font-mono-num font-bold text-[#D4A853] shrink-0">
                      {currentStep} / {targetStep}
                    </span>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-[#12151A] overflow-hidden">
                    <div
                      className={`h-full transition-all ${completed ? 'bg-[#4CA97E]' : 'bg-[#D4A853]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="text-xs text-[#4CA97E] font-medium">{def.rewardLabel}</div>

                  {!completed && missingLabels.length > 0 && (
                    <div className="text-[11px] text-[#9EA4B0] pt-1 border-t border-[#262C36]">
                      미달성 조건: <span className="text-[#EAE6DF]">{missingLabels.join(' · ')}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 2: Formations + Crit Cap Rules + Five Elements */}
      {sectionTab === 'TACTICS' && (
        <div className="space-y-6">
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#F3EFE8]">치명타 확률 기본 상한(40%) 및 특수 돌파 규칙</h2>
              <p className="text-xs text-[#9EA4B0] mt-1 leading-relaxed">
                치명타 확률은 <strong className="text-[#EAE6DF]">민첩 · 아이템 · 병종 · 언월진</strong>으로 높일 수 있으며 기본적으로{' '}
                <strong className="text-[#D4A853]">최대 40%</strong>까지만 적용됩니다. 단, 아래의 특수 조건을 달성하면 고유 명칭 효과와 함께 상한을 돌파합니다.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39] space-y-1">
                <div className="font-bold text-[#9EA4B0]">기본 치명타 상한 (40%)</div>
                <div className="text-[#C6CBD4]">일반 조건에서의 치명타 발동 확률 최대치 40% 제한.</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#16191E] border border-[#4F94D4]/50 space-y-1">
                <div className="font-bold text-[#4F94D4]">파죽지세 · 월영쇄 (상한 55%)</div>
                <div className="text-[#C6CBD4]">언월진 진형에서 S★ 이상 또는 변종 Lv.5+ 장수 운용 시 상한 55% 확장.</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#16191E] border border-[#E05A47]/50 space-y-1">
                <div className="font-bold text-[#E05A47]">사생결단 · 배수진 (상한 60%)</div>
                <div className="text-[#C6CBD4]">「불굴의 투지」 보유 장수가 체력 50% 이하일 때 치명 +25% & 상한 60%.</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#221A12] border border-[#D4A853] space-y-1">
                <div className="font-bold text-[#D4A853]">천하무쌍 · 월아천충 (80% 고정)</div>
                <div className="text-[#F5E6C8]">
                  여포가 <strong>극살극(변종 Lv.8+)</strong>으로 <strong>언월진</strong> 사용 시 치명타 확률 <strong>80% 고정</strong>! (타 극살극 Lv.8+은 상한 65% 「극살의 예기」)
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#F3EFE8]">팔진 4대 진법 및 전·후열 효과</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {Object.values(FORMATIONS).map((f) => (
                <div key={f.id} className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] space-y-2">
                  <div className="text-sm font-bold text-[#F3EFE8]">{f.name}</div>
                  <div className="text-xs text-[#D4A853]">{f.subtitle}</div>
                  <p className="text-xs text-[#9EA4B0] leading-relaxed">{f.detailedDescription}</p>
                  <div className="pt-2 border-t border-[#262C36] space-y-1 text-[11px]">
                    <div className="text-[#4CA97E]">{f.frontBonusLabel}</div>
                    <div className="text-[#4F94D4]">{f.backBonusLabel}</div>
                    <div className="text-[#D4A853]">{f.critRuleNote}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#F3EFE8]">오행 속성 상극 및 기상 시너지</h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                상극 우위 공격 시 피해 +30%, 열세 시 -20% 적용됩니다. (화 → 금 → 목 → 토 → 수 → 화)
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {elementOrder.map((el) => {
                const info = ELEMENT_INFO[el];
                const beats = ELEMENT_INFO[info.beats];
                const weak = ELEMENT_INFO[info.weakTo];
                return (
                  <div key={el} className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-sm font-bold" style={{ color: info.color }}>
                        {info.name}({info.hanja})
                      </span>
                      <div className="font-mono-num text-[#C6CBD4]">
                        우위: <span style={{ color: beats.color }}>{beats.name}({beats.hanja})</span>
                        <span className="mx-2 text-[#5C6473]">·</span>
                        약점: <span style={{ color: weak.color }}>{weak.name}({weak.hanja})</span>
                      </div>
                    </div>
                    <p className="text-xs text-[#9EA4B0] mt-1">{info.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#2A303B] pt-4">
              <h3 className="text-sm font-bold text-[#F3EFE8] mb-2">전장 기상 효과</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                {Object.entries(WEATHER_INFO).map(([k, w]) => (
                  <div key={k} className="p-3 rounded-lg bg-[#16191E] border border-[#282E39]">
                    <div className="font-semibold text-[#D4A853]">{w.name}</div>
                    <div className="text-[#9EA4B0] mt-0.5">{w.effectDesc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Troop Classes & 6 New Variants */}
      {sectionTab === 'TROOPS' && (
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#F3EFE8]">
              전 병종 체계 및 신규 변종 6종 (변종 만랩 Lv.{MAX_VARIANT_LEVEL})
            </h2>
            <p className="text-xs text-[#9EA4B0] mt-0.5">
              각 병종은 장수 육성 화면에서 Lv.{MAX_VARIANT_LEVEL} 만랩까지 수련할 수 있으며, 신규 변종 6종은 고유한 특수 기믹과 치명타 보정을 보유합니다.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.values(TROOP_CLASSES).map((c) => (
              <div
                key={c.id}
                className={`p-3.5 rounded-lg border space-y-1.5 ${
                  c.isVariant ? 'bg-[#1D1B16] border-[#D4A853]/45' : 'bg-[#16191E] border-[#282E39]'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="text-sm font-bold text-[#F3EFE8]">
                    {c.name}{' '}
                    <span className="text-xs font-normal text-[#8E96A4]">
                      ({c.isVariant ? '신규 변종' : c.tier === 2 ? '상급 정예' : '기본'} ·{' '}
                      {c.recommendedRow === 'FRONT' ? '전열' : '후열'})
                    </span>
                  </div>
                  <div className="text-xs font-mono-num text-[#D4A853] shrink-0">
                    이동 {c.moveRange} · 사거리 {c.attackRange} · 치명 +{c.statBonuses.critBonus ?? 0}%
                  </div>
                </div>
                <div className="text-xs text-[#4CA97E]">{c.uniqueMechanic}</div>
                <p className="text-[11px] text-[#9EA4B0]">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 4: Combo Ultimates & Traits */}
      {sectionTab === 'BONDS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#F3EFE8]">장수 인연 합동기 목록</h2>
            <p className="text-xs text-[#9EA4B0]">
              해당 두 장수가 인연 Lv.2 이상이고 전장에서 2칸 이내에 인접해 있을 때 발동할 수 있습니다.
            </p>
            <div className="space-y-2.5 pt-1">
              {COMBO_SKILLS.map((c) => (
                <div key={c.id} className="p-3.5 rounded-lg bg-[#16191E] border border-[#282E39]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-sm font-bold text-[#D4A853]">{c.name}</span>
                    <span className="text-[#4CA97E]">
                      {HERO_TEMPLATES[c.heroPair[0]]?.name} + {HERO_TEMPLATES[c.heroPair[1]]?.name}
                    </span>
                  </div>
                  <p className="text-xs text-[#AEB5C0] mt-1">{c.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#F3EFE8]">장수 고유 특징 도감</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {Object.values(TRAITS).map((tr) => (
                <div key={tr.id} className="p-3 rounded-lg bg-[#16191E] border border-[#282E39]">
                  <div className="text-xs font-bold text-[#F3EFE8]">{tr.name}</div>
                  <div className="text-[11px] text-[#4CA97E] mt-0.5">{tr.combatEffectLabel}</div>
                  <p className="text-[11px] text-[#9EA4B0] mt-1 leading-relaxed">{tr.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
