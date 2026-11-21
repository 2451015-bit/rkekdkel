import React, { useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import {
  COMBO_SKILLS,
  ELEMENT_INFO,
  FORMATIONS,
  HERO_TEMPLATES,
  MILITARY_BOOKS,
  SPECIAL_TROOPS,
  TERRAIN_INFO,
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
              { id: 'TACTICS', label: '진형 · 지형 · 오행' },
              { id: 'TROOPS', label: '병종 · 특수병종 · 병서' },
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
          <div className="rounded-xl bg-[#181C24] border border-[#D4A853]/45 p-3.5 @2xl:p-5 flex flex-col @lg:flex-row @lg:items-center justify-between gap-3 @2xl:gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-[#D4A853] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> 여포 무쌍 전집 특별 효과 (모든 여포 컬렉션 달성 보상)
              </div>
              <div className="text-sm @2xl:text-base font-bold text-[#F3EFE8]">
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

          <div className="grid grid-cols-2 gap-3 @2xl:gap-4">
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
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">치명타 확률 기본 상한(40%) 및 특수 돌파 규칙</h2>
              <p className="text-xs text-[#9EA4B0] mt-1 leading-relaxed">
                치명타 확률은 <strong className="text-[#EAE6DF]">민첩 · 아이템 · 병종 · 언월진</strong>으로 높일 수 있으며 기본적으로{' '}
                <strong className="text-[#D4A853]">최대 40%</strong>까지만 적용됩니다. 단, 아래의 특수 조건을 달성하면 고유 명칭 효과와 함께 상한을 돌파합니다.
              </p>
            </div>
            <div className="grid grid-cols-2 @3xl:grid-cols-4 gap-3 text-xs">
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

          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">장수 육성 · 숙적 상시 시너지 · 병종 인장 · 스킬 등급제</h2>
              <p className="text-xs text-[#9EA4B0] mt-1 leading-relaxed">
                모든 아군 영웅은 <strong className="text-[#EAE6DF]">무조건 C등급</strong>부터 출발하여{' '}
                <strong className="text-[#D4A853]">C → B → A → S → S★ → S★★</strong>까지 직접 승급시키며,
                모든 영웅에는 전장에 출정하지 않아도 <strong className="text-[#E05A47]">진영에 보유하기만 하면 상시 발동하는 숙적 1인 시너지</strong>(핵심 스탯 +2~4 · 공/책 +8% · 방 +5% · 치명 +4%)가 부여됩니다.
              </p>
            </div>
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">팔진 8대 진법 및 상호 상성 체계 (우위 +24%·치명 +8%·방어관통 10% / 불리 -20%·치명 -5%)</h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                각 장수별로 8대 진법을 자유롭게 선택할 수 있으며, 모든 진법은 각각 3종 진법에 우위, 3종 진법에 열세를 갖는 대칭 상성망을 이룹니다.
              </p>
            </div>
            <div className="grid grid-cols-2 @3xl:grid-cols-4 gap-3.5">
              {Object.values(FORMATIONS).map((f) => (
                <div key={f.id} className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#F3EFE8]">{f.name}</span>
                    <span className="text-[11px] font-semibold text-[#D4A853]">{f.roleTag}</span>
                  </div>
                  <div className="text-xs text-[#C8B89A]">{f.subtitle}</div>
                  <p className="text-xs text-[#9EA4B0] leading-relaxed">{f.detailedDescription}</p>
                  <div className="pt-2 border-t border-[#262C36] space-y-1 text-[11px]">
                    <div className="text-[#4CA97E]">{f.frontBonusLabel}</div>
                    <div className="text-[#4F94D4]">{f.backBonusLabel}</div>
                    <div className="text-[#7BE38D]">
                      유리: {f.beatsList.map((id) => FORMATIONS[id].name).join(' · ')}
                    </div>
                    <div className="text-[#E05A47]">
                      불리: {f.weakToList.map((id) => FORMATIONS[id].name).join(' · ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">오행 속성 상극 및 기상 시너지</h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                상극 우위 공격 시 피해 +30%, 열세 시 -20% 적용됩니다. (화 → 금 → 목 → 토 → 수 → 화)
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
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
              <h3 className="text-sm font-bold text-[#F3EFE8] mb-2">전장 지형 및 기상 효과</h3>
              <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-2.5 text-xs mb-3">
                {Object.entries(TERRAIN_INFO).map(([k, t]) => (
                  <div key={k} className="p-3 rounded-lg bg-[#16191E] border border-[#282E39]">
                    <div className="font-semibold text-[#4CA97E]">
                      {t.name} (이동소모 {t.moveCost} · 회피 +{t.evadeBonus}% · 방어 +{t.defBonus}%)
                    </div>
                    <div className="text-[#9EA4B0] mt-0.5">{t.desc}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 @3xl:grid-cols-4 gap-2.5 text-xs">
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

      {/* Section 3: Troop Classes, Special Regiments & Military Books */}
      {sectionTab === 'TROOPS' && (
        <div className="space-y-6">
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">특수 병종 정예군 6종 및 병서(패시브 특성) 6종</h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                각 장수 상세 육성에서 특수 병종 1종과 병서 최대 2종을 배속·강화하여 전술 특화를 구성합니다.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(SPECIAL_TROOPS).map((sp) => (
                <div key={sp.id} className="p-3.5 rounded-lg bg-[#16191E] border border-[#2E3645] space-y-1">
                  <div className="flex items-center justify-between text-sm font-bold text-[#4F94D4]">
                    <span>특수병종 · {sp.name}</span>
                    <span className="text-[11px] font-mono-num text-[#D4A853]">해금 {sp.unlockGold} 은화</span>
                  </div>
                  <div className="text-xs text-[#4CA97E]">
                    {sp.strongMatchupLabel} · <span className="text-[#E05A47]">{sp.weaknessLabel}</span>
                  </div>
                  <div className="text-[11px] text-[#9EA4B0]">{sp.tacticalMechanic}</div>
                </div>
              ))}
              {Object.values(MILITARY_BOOKS).map((bk) => (
                <div key={bk.id} className="p-3.5 rounded-lg bg-[#16191E] border border-[#D4A853]/35 space-y-1">
                  <div className="flex items-center justify-between text-sm font-bold text-[#D4A853]">
                    <span>병서 · {bk.name}</span>
                    <span className="text-[11px] font-mono-num text-[#9EA4B0]">해금 {bk.unlockGold} 은화</span>
                  </div>
                  <div className="text-xs text-[#4CA97E]">{bk.summary}</div>
                  <div className="text-[11px] text-[#9EA4B0]">{bk.description}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-6 space-y-4">
            <div>
              <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">
                전 병종 인장 아이템 체계 및 신규 변종 6종 (만랩 Lv.{MAX_VARIANT_LEVEL})
              </h2>
              <p className="text-xs text-[#9EA4B0] mt-0.5">
                16종 모든 병종이 장비 슬롯(병종·변종 인장) 아이템으로 제공되며, +9강(Lv.{MAX_VARIANT_LEVEL}) 제련 및 수련 시 공격·방어·특수 기믹이 극대화됩니다.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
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
                        ({c.isVariant ? '신규 변종 인장' : c.tier === 2 ? '상급 정예 인장' : '기본 인장'} ·{' '}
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
        </div>
      )}

      {/* Section 4: Combo Ultimates & Traits */}
      {sectionTab === 'BONDS' && (
        <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-4 @2xl:gap-6">
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-6 space-y-3">
            <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">장수 인연 합동기 목록</h2>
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

          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-4 @2xl:p-6 space-y-3">
            <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">장수 고유 특징 도감</h2>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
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
