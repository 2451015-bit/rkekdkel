import React, { useState } from 'react';
import { X, UserPlus, Check, Sparkles, Star, Ticket, Coins, ArrowUpCircle } from 'lucide-react';
import {
  ELEMENT_INFO,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  SKILLS,
  TROOP_CLASSES,
  TRAITS,
} from '../data/gameData';
import { Faction, HeroInstance, HeroPromotionTier } from '../types/game';
import {
  getNextPromotionCost,
  getPromotionLabel,
  getPromotionStatMult,
  gradeToTier,
} from '../utils/combatMath';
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
            나머지 명장들도 명장 등용소 뽑기 및 직영입으로 언제든 합류시켜 최대 8인 진형으로 편성할 수 있습니다.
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
                        <HeroPortrait
                          src={h.portraitUrl}
                          name={h.name}
                          element={h.element}
                          promotionTier={gradeToTier(h.baseGrade)}
                          size="xs"
                        />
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

export interface GachaPullResult {
  heroId: string;
  isNew: boolean;
  materialGain: number;
  baseGrade: 'B' | 'A' | 'S';
}

interface RecruitModalProps {
  roster: Record<string, HeroInstance>;
  gold: number;
  fame: number;
  recruitTickets: number;
  heroMaterials: Record<string, number>;
  onRecruit: (heroId: string, useInstantGold?: boolean) => void;
  onGachaPull: (count: 1 | 10, currency: 'GOLD' | 'TICKET') => GachaPullResult[];
  onPromoteHero: (heroId: string) => void;
  onClose: () => void;
}

const TIER_COLORS: Record<HeroPromotionTier, string> = {
  0: '#9EA4B0',
  1: '#4F94D4',
  2: '#D4A853',
  3: '#F5B041',
  4: '#FF6B4A',
};

export const RecruitModal: React.FC<RecruitModalProps> = ({
  roster,
  gold,
  fame,
  recruitTickets,
  heroMaterials,
  onRecruit,
  onGachaPull,
  onPromoteHero,
  onClose,
}) => {
  const [modalTab, setModalTab] = useState<'GACHA' | 'ROSTER'>('GACHA');
  const [factionFilter, setFactionFilter] = useState<Faction | 'ALL'>('ALL');
  const [pullResults, setPullResults] = useState<GachaPullResult[]>([]);

  const allHeroes = Object.values(HERO_TEMPLATES);
  const filteredHeroes = allHeroes.filter(
    (h) => factionFilter === 'ALL' || h.faction === factionFilter
  );

  const recruitedCount = Object.keys(roster).length;

  const factionLabels: Record<Faction | 'ALL', string> = {
    ALL: `전체 (${allHeroes.length}명)`,
    SHU: '촉한',
    WEI: '조위',
    WU: '손오',
    WARLORD: '군웅',
  };

  const triggerPull = (count: 1 | 10, currency: 'GOLD' | 'TICKET') => {
    const res = onGachaPull(count, currency);
    if (res.length > 0) {
      setPullResults(res);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-xl bg-[#16191E] border border-[#2F3642] shadow-2xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-[#2A303B]">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-[#F3EFE8]">천하 명장 등용소 · 승급관</h2>
              <span className="text-xs font-mono-num text-[#4CA97E]">
                등용 {recruitedCount} / {allHeroes.length}명
              </span>
            </div>
            <div className="text-xs text-[#9EA4B0] mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono-num">
              <span>
                은화 <strong className="text-[#D4A853]">{gold.toLocaleString()}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                등용패 <strong className="text-[#4F94D4]">{recruitTickets}장</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                위명 <strong className="text-[#4CA97E]">{fame.toLocaleString()}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-lg">
              <button
                onClick={() => setModalTab('GACHA')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  modalTab === 'GACHA'
                    ? 'bg-[#D4A853] text-[#111317]'
                    : 'text-[#9EA4B0] hover:text-[#EAE6DF]'
                }`}
              >
                천하 명장 뽑기
              </button>
              <button
                onClick={() => setModalTab('ROSTER')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  modalTab === 'ROSTER'
                    ? 'bg-[#282F3B] text-[#F3EFE8]'
                    : 'text-[#9EA4B0] hover:text-[#EAE6DF]'
                }`}
              >
                등급 승급 · 명부 직영입
              </button>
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

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {modalTab === 'GACHA' && (
            <div className="space-y-6">
              {/* Gacha Banner & Rules */}
              <div className="rounded-xl bg-[#1C2026] border border-[#2C333F] p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#D4A853]">
                      전 영웅 등용 & 동일 재료 승급 시스템 (B → A → S → S★ → S★★)
                    </div>
                    <h3 className="text-lg font-bold text-[#F3EFE8]">영웅 모집 및 돌파 재료 획득</h3>
                    <p className="text-xs text-[#9EA4B0] leading-relaxed max-w-2xl">
                      이미 휘하에 있는 장수가 등장하면 <strong className="text-[#EAE6DF]">동일 장수 승급 재료(+1개)</strong>로 자동 전환됩니다.
                      재료를 모아 등급을 <strong className="text-[#D4A853]">S등급 → S ★ → S ★★ (최대 2별)</strong>까지 승급시키면 능력치 배율 최대 1.44배와 언월진 치명타 상한 확장 자격을 얻습니다.
                    </p>
                  </div>
                  <div className="text-xs font-mono-num bg-[#14171D] border border-[#272D38] rounded-lg px-4 py-3 space-y-1 shrink-0">
                    <div className="text-[#EAE6DF] font-semibold">등용 확률표 (10연차 A등급 이상 확정)</div>
                    <div className="text-[#D4A853]">S등급 명장: 18% (여포·관우·제갈량·조조 등)</div>
                    <div className="text-[#4F94D4]">A등급 명장: 42% (장비·조운·초선·동탁·손상향)</div>
                    <div className="text-[#9EA4B0]">B등급 명장: 40% (유비·왕윤 등 성장형)</div>
                  </div>
                </div>

                {/* Pull Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#2A303B]">
                  <button
                    disabled={recruitTickets < 1}
                    onClick={() => triggerPull(1, 'TICKET')}
                    className={`flex flex-col items-center justify-center gap-1 py-3 px-4 rounded-lg border text-xs font-semibold transition-colors ${
                      recruitTickets >= 1
                        ? 'bg-[#1A2433] border-[#4F94D4] hover:bg-[#223045] text-[#F3EFE8] cursor-pointer'
                        : 'bg-[#16191E] border-[#252A34] text-[#5C6473] cursor-not-allowed'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4F94D4]">
                      <Ticket className="w-4 h-4" />
                      1회 뽑기
                    </span>
                    <span className="font-mono-num">등용패 1장 (보유 {recruitTickets})</span>
                  </button>

                  <button
                    disabled={recruitTickets < 10}
                    onClick={() => triggerPull(10, 'TICKET')}
                    className={`flex flex-col items-center justify-center gap-1 py-3 px-4 rounded-lg border text-xs font-semibold transition-colors ${
                      recruitTickets >= 10
                        ? 'bg-[#212D40] border-[#4F94D4] hover:bg-[#293850] text-[#F3EFE8] cursor-pointer'
                        : 'bg-[#16191E] border-[#252A34] text-[#5C6473] cursor-not-allowed'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#68A8E8]">
                      <Ticket className="w-4 h-4" />
                      10연차 뽑기
                    </span>
                    <span className="font-mono-num">등용패 10장 (A등급 이상 확정)</span>
                  </button>

                  <button
                    disabled={gold < 250}
                    onClick={() => triggerPull(1, 'GOLD')}
                    className={`flex flex-col items-center justify-center gap-1 py-3 px-4 rounded-lg border text-xs font-semibold transition-colors ${
                      gold >= 250
                        ? 'bg-[#282115] border-[#D4A853] hover:bg-[#362C1B] text-[#F5E6C8] cursor-pointer'
                        : 'bg-[#16191E] border-[#252A34] text-[#5C6473] cursor-not-allowed'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#D4A853]">
                      <Coins className="w-4 h-4" />
                      은화 1회 뽑기
                    </span>
                    <span className="font-mono-num">은화 250</span>
                  </button>

                  <button
                    disabled={gold < 2250}
                    onClick={() => triggerPull(10, 'GOLD')}
                    className={`flex flex-col items-center justify-center gap-1 py-3 px-4 rounded-lg border text-xs font-semibold transition-colors ${
                      gold >= 2250
                        ? 'bg-[#D4A853] border-[#E1B764] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                        : 'bg-[#16191E] border-[#252A34] text-[#5C6473] cursor-not-allowed'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                      <Sparkles className="w-4 h-4" />
                      은화 10연차 (10% 할인)
                    </span>
                    <span className="font-mono-num">은화 2,250 · A+ 확정</span>
                  </button>
                </div>
              </div>

              {/* Latest Pull Result Display */}
              {pullResults.length > 0 && (
                <div className="rounded-xl bg-[#181C24] border border-[#D4A853]/50 p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#D4A853]">최근 등용 결과 ({pullResults.length}회)</h4>
                    <span className="text-xs text-[#9EA4B0]">
                      명부 승급 탭에서 모은 동일 재료로 S★ / S★★ 승급을 진행하세요
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                    {pullResults.map((res, idx) => {
                      const tpl = HERO_TEMPLATES[res.heroId];
                      const tier = gradeToTier(res.baseGrade);
                      return (
                        <div
                          key={`${res.heroId}_${idx}`}
                          className={`p-3 rounded-lg border flex flex-col items-center text-center gap-2 ${
                            res.baseGrade === 'S'
                              ? 'bg-[#251E14] border-[#D4A853]'
                              : res.baseGrade === 'A'
                              ? 'bg-[#19222E] border-[#4F94D4]/70'
                              : 'bg-[#16191E] border-[#2C333F]'
                          }`}
                        >
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={tier}
                            size="sm"
                          />
                          <div>
                            <div className="text-sm font-bold text-[#F3EFE8]">{tpl.name}</div>
                            <div
                              className="text-[11px] font-mono-num font-bold"
                              style={{ color: TIER_COLORS[tier] }}
                            >
                              태생 {res.baseGrade}등급
                            </div>
                          </div>
                          {res.isNew ? (
                            <span className="text-[11px] font-bold text-[#4CA97E]">신규 합류!</span>
                          ) : (
                            <span className="text-[11px] font-mono-num text-[#D4A853]">
                              승급 재료 +{res.materialGain} (보유 {heroMaterials[res.heroId] ?? 0})
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick Material Promotion Bar */}
              <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#F3EFE8]">보유 영웅 승급 현황 (S★ → S★★ 최대 2별)</h4>
                  <button
                    onClick={() => setModalTab('ROSTER')}
                    className="text-xs text-[#D4A853] hover:underline cursor-pointer"
                  >
                    전체 명부 보기 →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {Object.values(roster).map((h) => {
                    const tpl = HERO_TEMPLATES[h.id];
                    const mats = heroMaterials[h.id] ?? 0;
                    const tier = h.promotionTier ?? gradeToTier(tpl.baseGrade);
                    const nextCost = getNextPromotionCost(tier);
                    const canPromote =
                      nextCost !== null && mats >= nextCost.materialCost && gold >= nextCost.goldCost;

                    return (
                      <div
                        key={h.id}
                        className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#16191E] border border-[#282E39]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={tier}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#F3EFE8] flex items-center gap-1.5">
                              <span>{tpl.name}</span>
                              <span className="font-mono-num" style={{ color: TIER_COLORS[tier] }}>
                                {getPromotionLabel(tier)}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono-num text-[#9EA4B0]">
                              동일 재료: <strong className="text-[#D4A853]">{mats}개</strong>
                            </div>
                          </div>
                        </div>
                        {nextCost ? (
                          <button
                            disabled={!canPromote}
                            onClick={() => onPromoteHero(h.id)}
                            className={`px-2.5 py-1.5 rounded text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                              canPromote
                                ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                                : 'bg-[#222730] text-[#666F7E] cursor-not-allowed'
                            }`}
                            title={`재료 ${nextCost.materialCost}개 + 은화 ${nextCost.goldCost}`}
                          >
                            {getPromotionLabel(nextCost.nextTier)} ({nextCost.materialCost}개)
                          </button>
                        ) : (
                          <span className="text-[11px] font-bold text-[#FF6B4A] shrink-0">최고 별 달성</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {modalTab === 'ROSTER' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#9EA4B0]">
                  위명 조건이 부족하면 특별 초빙(은화 1.5배)으로 즉시 모집 가능하며, 보유 장수는 동일 재료로 최대 S★★(2별)까지 승급할 수 있습니다.
                </p>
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
                      {factionLabels[f]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredHeroes.map((h) => {
                  const inst = roster[h.id];
                  const recruited = Boolean(inst);
                  const tier: HeroPromotionTier = inst
                    ? inst.promotionTier ?? gradeToTier(h.baseGrade)
                    : gradeToTier(h.baseGrade);
                  const mats = heroMaterials[h.id] ?? 0;
                  const nextCost = recruited ? getNextPromotionCost(tier) : null;
                  const canPromote =
                    nextCost !== null && mats >= nextCost.materialCost && gold >= nextCost.goldCost;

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
                      return HERO_TEMPLATES[a === h.id ? b : a]?.name;
                    })
                    .filter(Boolean)
                    .slice(0, 4);

                  return (
                    <div
                      key={h.id}
                      className={`flex gap-4 p-4 rounded-lg border transition-colors ${
                        recruited
                          ? 'bg-[#191D23] border-[#303846]'
                          : 'bg-[#1C2026] border-[#2C333F] hover:border-[#414B5C]'
                      }`}
                    >
                      <HeroPortrait
                        src={h.portraitUrl}
                        name={h.name}
                        element={h.element}
                        promotionTier={tier}
                        size="md"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="truncate">
                            <span className="text-base font-bold text-[#F3EFE8]">{h.name}</span>
                            <span
                              className="ml-2 text-xs font-mono-num font-bold"
                              style={{ color: TIER_COLORS[tier] }}
                            >
                              {getPromotionLabel(tier)}
                            </span>
                            <span className="text-xs text-[#8E96A4] ml-2">{h.title}</span>
                          </div>
                        </div>

                        <div className="text-xs text-[#9EA4B0] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>
                            {cls.name} ({cls.recommendedRow === 'FRONT' ? '전열' : '후열'})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span style={{ color: elem.color }}>
                            {elem.name}({elem.hanja})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{h.innateTraits.map((t) => TRAITS[t]?.name).join(' / ')}</span>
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
                            <>
                              <div className="text-xs font-mono-num">
                                <span className="inline-flex items-center gap-1 text-[#4CA97E] font-medium">
                                  <Check className="w-3.5 h-3.5" /> Lv.{inst.level}
                                </span>
                                <span className="mx-1.5 text-[#5C6473]">·</span>
                                <span className="text-[#9EA4B0]">
                                  배율 {Math.round(getPromotionStatMult(tier) * 100)}% · 재료{' '}
                                  <strong className="text-[#D4A853]">{mats}개</strong>
                                </span>
                              </div>
                              {nextCost ? (
                                <button
                                  disabled={!canPromote}
                                  onClick={() => onPromoteHero(h.id)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                                    canPromote
                                      ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                                      : 'bg-[#262B34] text-[#6E7685] cursor-not-allowed'
                                  }`}
                                >
                                  <ArrowUpCircle className="w-3.5 h-3.5" />
                                  {getPromotionLabel(nextCost.nextTier)} 승급 (재료 {nextCost.materialCost} · 은화 {nextCost.goldCost})
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B4A]">
                                  <Star className="w-3.5 h-3.5 fill-current" />
                                  최고 등급 S ★★
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              <div className="text-xs font-mono-num text-[#9EA4B0]">
                                은화{' '}
                                <span className={gold >= h.recruitCostGold ? 'text-[#D4A853]' : 'text-[#E05A47]'}>
                                  {h.recruitCostGold}
                                </span>
                                {' · '}
                                위명{' '}
                                <span className={fame >= h.recruitRequiredFame ? 'text-[#4CA97E]' : 'text-[#E05A47]'}>
                                  {h.recruitRequiredFame}
                                </span>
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
          )}
        </div>
      </div>
    </div>
  );
};
