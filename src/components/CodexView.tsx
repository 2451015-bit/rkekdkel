import React from 'react';
import {
  COMBO_SKILLS,
  ELEMENT_INFO,
  FORMATIONS,
  HERO_TEMPLATES,
  TRAITS,
  TROOP_CLASSES,
  WEATHER_INFO,
} from '../data/gameData';
import { ElementType } from '../types/game';

export const CodexView: React.FC = () => {
  const elementOrder: ElementType[] = ['FIRE', 'METAL', 'WOOD', 'EARTH', 'WATER'];

  return (
    <div className="space-y-6">
      {/* 4 Battle Formations */}
      <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#F3EFE8]">팔진 4대 진법 및 전·후열 효과</h2>
          <p className="text-xs text-[#9EA4B0] mt-0.5">
            출정 작전 화면에서 최대 8인의 장수를 전열(4석)·후열(4석)에 편성하고 전장에 맞는 진법을 선택할 수 있습니다.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {Object.values(FORMATIONS).map((f) => (
            <div key={f.id} className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] space-y-2">
              <div className="text-sm font-bold text-[#F3EFE8]">{f.name}</div>
              <div className="text-xs text-[#D4A853]">{f.subtitle}</div>
              <p className="text-xs text-[#9EA4B0] leading-relaxed">{f.description}</p>
              <div className="pt-2 border-t border-[#262C36] space-y-1 text-[11px]">
                <div className="text-[#4CA97E]">{f.frontBonusLabel}</div>
                <div className="text-[#4F94D4]">{f.backBonusLabel}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Five Elements Matrix */}
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#F3EFE8]">오행 속성 상극 및 기상 시너지</h2>
            <p className="text-xs text-[#9EA4B0] mt-0.5">
              상극 우위 공격 시 피해 +30%, 열세 시 -20% 적용됩니다. (화 → 금 → 목 → 토 → 수 → 화)
            </p>
          </div>
          <div className="space-y-2.5">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {Object.entries(WEATHER_INFO).map(([k, w]) => (
                <div key={k} className="p-3 rounded-lg bg-[#16191E] border border-[#282E39]">
                  <div className="font-semibold text-[#D4A853]">{w.name}</div>
                  <div className="text-[#9EA4B0] mt-0.5">{w.effectDesc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Troop Class Triangle + Tactical Mechanics */}
        <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#F3EFE8]">병종 상성 및 고유 전술 기믹</h2>
            <p className="text-xs text-[#9EA4B0] mt-0.5">
              각 병종은 고유한 전술 기믹(엄호·재이동·지원사격·기력순환·연환참격)을 보유하며 Lv.5에 정예 승급 가능합니다.
            </p>
          </div>
          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {Object.values(TROOP_CLASSES).map((c) => (
              <div key={c.id} className="p-3 rounded-lg bg-[#16191E] border border-[#282E39] space-y-1">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-sm font-bold text-[#F3EFE8]">
                    {c.name}{' '}
                    <span className="text-xs font-normal text-[#8E96A4]">
                      ({c.tier === 2 ? '상급' : '기본'} · {c.recommendedRow === 'FRONT' ? '전열' : '후열'} · {c.tacticalRole})
                    </span>
                  </div>
                  <div className="text-xs font-mono-num text-[#D4A853] shrink-0">
                    이동 {c.moveRange} · 사거리 {c.attackRange}
                  </div>
                </div>
                <div className="text-xs text-[#4CA97E]">{c.uniqueMechanic}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Combo Ultimates & Traits */}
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
                    {HERO_TEMPLATES[c.heroPair[0]].name} + {HERO_TEMPLATES[c.heroPair[1]].name}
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
    </div>
  );
};
