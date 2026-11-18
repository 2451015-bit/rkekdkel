import React, { useState } from 'react';
import { X, UserPlus, Check, Sparkles } from 'lucide-react';
import {
  ELEMENT_INFO,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  SKILLS,
  TROOP_CLASSES,
  TRAITS,
} from '../data/gameData';
import { Faction, HeroInstance } from '../types/game';
import { HeroPortrait } from './HeroPortrait';

interface StarterModalProps {
  onSelectStarter: (heroIds: string[], factionLabel: string) => void;
}

const STARTER_CAMPS = [
  {
    id: 'shu_oath',
    title: '도원결의 결사대',
    subtitle: '유비 · 관우 · 장비',
    desc: '강력한 도원결의 합동기와 치유·돌파 밸런스로 안정적인 초반 육성이 가능한 진영입니다.',
    heroes: ['liubei', 'guanyu', 'zhangfei'],
    accent: '#2E8B6E',
  },
  {
    id: 'wei_dominion',
    title: '패업의 모사단',
    subtitle: '조조 · 사마의 · 조운',
    desc: '지략과 기동력을 바탕으로 적의 약점을 찌르고 화력을 집중하는 전략형 출발입니다.',
    heroes: ['caocao', 'simayi', 'zhaoyun'],
    accent: '#4F94D4',
  },
  {
    id: 'wu_crimson',
    title: '강동 적벽 화공단',
    subtitle: '주유 · 손상향 · 조운',
    desc: '화(火) 속성 광역 화공과 장거리 저격, 신출귀몰한 기동타격이 돋보이는 진영입니다.',
    heroes: ['zhouyu', 'sunshangxiang', 'zhaoyun'],
    accent: '#C93B3B',
  },
];

export const StarterCampModal: React.FC<StarterModalProps> = ({ onSelectStarter }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-xl bg-[#16191E] border border-[#2F3642] p-6 md:p-8 shadow-2xl">
        <div className="border-b border-[#2A303B] pb-5 mb-6">
          <p className="text-xs text-[#D4A853] font-medium mb-1">난세 영웅 육성 샌드박스</p>
          <h2 className="text-2xl md:text-3xl font-bold text-[#F3EFE8]">초기 출정 진영 선택</h2>
          <p className="text-sm text-[#9EA4B0] mt-2 max-w-2xl leading-relaxed">
            고정된 시나리오 대신 원하는 전장에 출정하여 영웅을 한 명씩 성장시킵니다. 출발할 핵심 장수 3인을 선택하세요.
            나머지 명장들도 명장 등용소에서 언제든 합류시켜 최대 8인 진형으로 편성할 수 있습니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STARTER_CAMPS.map((camp) => (
            <div
              key={camp.id}
              className="flex flex-col justify-between rounded-lg bg-[#1C2026] border border-[#2C333F] p-5 hover:border-[#D4A853]/60 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-lg font-bold text-[#F3EFE8]">{camp.title}</h3>
                </div>
                <p className="text-xs font-medium mb-3" style={{ color: camp.accent }}>
                  {camp.subtitle}
                </p>
                <p className="text-xs text-[#9EA4B0] leading-relaxed mb-4">{camp.desc}</p>

                <div className="space-y-2.5 border-t border-[#2A303B] pt-3.5 mb-5">
                  {camp.heroes.map((hid) => {
                    const h = HERO_TEMPLATES[hid];
                    const elem = ELEMENT_INFO[h.element];
                    const cls = TROOP_CLASSES[h.defaultClass];
                    return (
                      <div key={hid} className="flex items-center gap-3">
                        <HeroPortrait src={h.portraitUrl} name={h.name} element={h.element} size="xs" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#EAE6DF] flex items-center gap-1.5">
                            <span>{h.name}</span>
                            <span className="text-[11px] text-[#8E96A4] font-normal">{h.title}</span>
                          </div>
                          <div className="text-[11px] text-[#9EA4B0] flex items-center gap-1.5">
                            <span>{cls.name}</span>
                            <span aria-hidden="true">·</span>
                            <span style={{ color: elem.color }}>
                              {elem.name}({elem.hanja})
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{TRAITS[h.innateTraits[0]].name}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => onSelectStarter(camp.heroes, camp.title)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                이 진영으로 시작
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface RecruitModalProps {
  roster: Record<string, HeroInstance>;
  gold: number;
  fame: number;
  onRecruit: (heroId: string, useInstantGold?: boolean) => void;
  onClose: () => void;
}

const FACTION_KO: Record<Faction | 'ALL', string> = {
  ALL: '전체 (10명)',
  SHU: '촉한',
  WEI: '조위',
  WU: '손오',
  WARLORD: '군웅',
};

export const RecruitModal: React.FC<RecruitModalProps> = ({
  roster,
  gold,
  fame,
  onRecruit,
  onClose,
}) => {
  const [factionFilter, setFactionFilter] = useState<Faction | 'ALL'>('ALL');
  const allHeroes = Object.values(HERO_TEMPLATES);
  const filteredHeroes = allHeroes.filter(
    (h) => factionFilter === 'ALL' || h.faction === factionFilter
  );

  const recruitedCount = Object.keys(roster).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-xl bg-[#16191E] border border-[#2F3642] shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-[#2A303B]">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-[#F3EFE8]">천하 명장 등용소</h2>
              <span className="text-xs font-mono-num text-[#4CA97E]">
                등용 현황 {recruitedCount} / {allHeroes.length}명
              </span>
            </div>
            <p className="text-xs text-[#9EA4B0] mt-0.5">
              보유 은화 <span className="font-mono-num text-[#D4A853]">{gold.toLocaleString()}</span> · 보유 위명{' '}
              <span className="font-mono-num text-[#4CA97E]">{fame.toLocaleString()}</span> · 위명 조건이 부족하면 특별 초빙(은화 1.5배)으로 즉시 모집 가능
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-lg">
              {(['ALL', 'SHU', 'WEI', 'WU', 'WARLORD'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFactionFilter(f)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                    factionFilter === f
                      ? 'bg-[#282F3B] text-[#F3EFE8]'
                      : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                  }`}
                >
                  {FACTION_KO[f]}
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-[#9EA4B0] hover:text-white hover:bg-[#232832] transition-colors cursor-pointer"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredHeroes.map((h) => {
            const recruited = Boolean(roster[h.id]);
            const canAffordStandard = gold >= h.recruitCostGold && fame >= h.recruitRequiredFame;
            const instantGoldCost = Math.round(h.recruitCostGold * 1.5);
            const canAffordInstant = gold >= instantGoldCost;
            const elem = ELEMENT_INFO[h.element];
            const cls = TROOP_CLASSES[h.defaultClass];
            const sig = SKILLS[h.signatureSkillId];

            const partnerNames = Object.entries(HISTORICAL_BONDS)
              .filter(([k]) => k.split('::').includes(h.id))
              .map(([k]) => {
                const [a, b] = k.split('::');
                return HERO_TEMPLATES[a === h.id ? b : a].name;
              })
              .slice(0, 4);

            return (
              <div
                key={h.id}
                className={`flex gap-4 p-4 rounded-lg border transition-colors ${
                  recruited
                    ? 'bg-[#191D23] border-[#2A303B] opacity-80'
                    : 'bg-[#1C2026] border-[#2C333F] hover:border-[#414B5C]'
                }`}
              >
                <HeroPortrait src={h.portraitUrl} name={h.name} element={h.element} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="truncate">
                      <span className="text-base font-bold text-[#F3EFE8]">{h.name}</span>
                      <span className="text-xs text-[#8E96A4] ml-2">
                        {h.courtesyName} · {h.title}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-[#9EA4B0] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{cls.name} ({cls.recommendedRow === 'FRONT' ? '전열' : '후열'})</span>
                    <span aria-hidden="true">·</span>
                    <span style={{ color: elem.color }}>
                      {elem.name}({elem.hanja})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{h.innateTraits.map((t) => TRAITS[t].name).join(' / ')}</span>
                  </div>

                  <div className="text-[11px] text-[#C6CBD4] mt-1.5">
                    필살기: <span className="text-[#D4A853] font-medium">{sig.name}</span>
                    {partnerNames.length > 0 && (
                      <>
                        <span className="mx-1.5 text-[#5C6473]">·</span>
                        <span className="text-[#4CA97E]">인연: {partnerNames.join(', ')}</span>
                      </>
                    )}
                  </div>

                  <p className="text-xs text-[#9EA4B0] mt-1.5 line-clamp-2 leading-relaxed">{h.bio}</p>

                  <div className="mt-3 pt-2.5 border-t border-[#2A303B] flex flex-wrap items-center justify-between gap-2">
                    {recruited ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4CA97E]">
                        <Check className="w-3.5 h-3.5" /> 아군 휘하 소속 (Lv.{roster[h.id].level})
                      </span>
                    ) : (
                      <>
                        <div className="text-xs font-mono-num text-[#9EA4B0]">
                          은화 <span className={gold >= h.recruitCostGold ? 'text-[#D4A853]' : 'text-[#E05A47]'}>{h.recruitCostGold}</span>
                          {' · '}
                          위명 <span className={fame >= h.recruitRequiredFame ? 'text-[#4CA97E]' : 'text-[#E05A47]'}>{h.recruitRequiredFame}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            disabled={!canAffordStandard}
                            onClick={() => onRecruit(h.id, false)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                              canAffordStandard
                                ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                                : 'bg-[#262B34] text-[#6E7685] cursor-not-allowed'
                            }`}
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            등용
                          </button>
                          {!canAffordStandard && (
                            <button
                              disabled={!canAffordInstant}
                              onClick={() => onRecruit(h.id, true)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                                canAffordInstant
                                  ? 'bg-[#2E8B6E] hover:bg-[#38A381] text-white cursor-pointer'
                                  : 'bg-[#222730] text-[#5C6473] cursor-not-allowed'
                              }`}
                              title="위명 조건 없이 은화 1.5배로 즉시 영입"
                            >
                              <Sparkles className="w-3 h-3" />
                              특채 ({instantGoldCost})
                            </button>
                          )}
                        </div>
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
