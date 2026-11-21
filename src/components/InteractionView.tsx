import React, { useMemo, useState } from 'react';
import { Swords, BookOpen, Wine, Handshake, Sparkles, Library, UserPlus, MessageCircle, Gift, Crown } from 'lucide-react';
import {
  COMBO_SKILLS,
  ELEMENT_INFO,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  SKILLS,
  SUPPLY_ART,
  TROOP_CLASSES,
  makePairKey,
} from '../data/gameData';
import { BondState, HeroInstance } from '../types/game';
import { AFFECTION_MAX, getAffectionLevel } from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';

interface InteractionViewProps {
  roster: Record<string, HeroInstance>;
  bonds: Record<string, BondState>;
  gold: number;
  giftWine: number;
  onPerformInteraction: (
    heroA: string,
    heroB: string,
    action: 'SPAR' | 'DEBATE' | 'BANQUET' | 'OATH'
  ) => string;
  onTalkOrGiftHero: (heroId: string, kind: 'TALK' | 'GIFT') => string;
  onAwakenLegendHero: (heroId: string) => string;
  onOpenRecruit: () => void;
}

const BOND_LEVEL_NAMES: Record<number, { label: string; color: string }> = {
  0: { label: '서먹한 동료 (Lv.0)', color: '#8E96A4' },
  1: { label: '신뢰의 전우 (Lv.1)', color: '#4F94D4' },
  2: { label: '생사지교 · 지음 (Lv.2)', color: '#4CA97E' },
  3: { label: '천하의 결의 (Lv.3)', color: '#D4A853' },
};

const CODEX_SQUAD_SYNERGIES = [
  {
    name: '도원삼결의',
    members: ['liubei', 'guanyu', 'zhangfei'],
    effect: '전 아군 최대병력 +8% · 물리 공격 +8% · 개전 기력 +6',
  },
  {
    name: '오호대장군의 기개',
    members: ['guanyu', 'zhangfei', 'zhaoyun', 'machao'],
    effect: '관우·장비·조운·마초 중 2인 이상 출정 시 전 아군 공격 +8% · 치명타 +5%',
  },
  {
    name: '위나라 패업군',
    members: ['caocao', 'simayi'],
    effect: '전 아군 책략 +10% · 방어 +8% · 개전 기력 +6',
  },
  {
    name: '강동 적벽 화공단',
    members: ['zhouyu', 'sunshangxiang'],
    effect: '전 아군 책략 +8% · 치명타 +6% · 개전 기력 +5',
  },
  {
    name: '봉의정 연환지계',
    members: ['lubu', 'diaochan', 'wangyun'],
    effect: '여포·초선과 왕윤/동탁 동시 출정 — 전 아군 공격 +8% · 치명 +5% · 기력 +8',
  },
  {
    name: '유주 백마의종단',
    members: ['gongsunzan', 'zhaoyun'],
    effect: '공손찬·조운 동시 출정 — 전 아군 물리공격 +7% · 치명타 +7% · 개전 기력 +6',
  },
  {
    name: '명장의 혈통 · 부녀 동반출정',
    members: ['guanyu', 'guanyinping', 'zhangfei', 'zhangxingcai'],
    effect: '관우·관은병 또는 장비·장성채 동시 출정 — 전 아군 공 +6% · 방 +6% · 치명 +4%',
  },
  {
    name: '동오 제왕의 수호',
    members: ['sunquan', 'zhouyu', 'sunshangxiang'],
    effect: '손권과 주유/손상향 동시 출정 — 전 아군 공 +5% · 책 +8% · 기력 +6 · 치명 +4%',
  },
  {
    name: '위 오자양장 철기창진',
    members: ['zhangliao', 'zhanghe'],
    effect: '장료·장합 동시 출정 — 전 아군 물리공격 +8% · 방어 +6% · 치명 +6%',
  },
  {
    name: '삼국 정립의 패자들',
    members: ['liubei', 'caocao', 'sunquan'],
    effect: '유비·조조·손권 동시 출정 — 전 아군 병력 +10% · 공/책/방 +7% · 기력 +10',
  },
];

export const InteractionView: React.FC<InteractionViewProps> = ({
  roster,
  bonds,
  gold,
  giftWine,
  onPerformInteraction,
  onTalkOrGiftHero,
  onAwakenLegendHero,
  onOpenRecruit,
}) => {
  const recruitedIds = useMemo(() => Object.keys(roster), [roster]);
  const [subTab, setSubTab] = useState<'CAMP' | 'CODEX'>('CAMP');
  const [codexHeroFilter, setCodexHeroFilter] = useState<string>('ALL');
  const [codexCatFilter, setCodexCatFilter] = useState<'ALL' | 'OATH_TRUST' | 'RIVAL' | 'COMBO'>('ALL');

  const [heroA, setHeroA] = useState<string>(recruitedIds[0] ?? '');
  const [heroB, setHeroB] = useState<string>(recruitedIds[1] ?? recruitedIds[0] ?? '');
  const [lastDialogue, setLastDialogue] = useState<string | null>(null);

  const validA = roster[heroA] ? heroA : recruitedIds[0];
  const validB =
    roster[heroB] && heroB !== validA
      ? heroB
      : recruitedIds.find((id) => id !== validA) ?? validA;

  const tplA = validA ? HERO_TEMPLATES[validA] : null;
  const tplB = validB ? HERO_TEMPLATES[validB] : null;

  const bond = validA && validB && validA !== validB ? bonds[makePairKey(validA, validB)] : undefined;
  const combo = COMBO_SKILLS.find(
    (c) =>
      (c.heroPair[0] === validA && c.heroPair[1] === validB) ||
      (c.heroPair[1] === validA && c.heroPair[0] === validB)
  );

  // Build complete historical bond codex list (18 key bonds across all 10 heroes)
  const codexEntries = useMemo(() => {
    return Object.entries(HISTORICAL_BONDS)
      .map(([pairKey, meta]) => {
        const [idA, idB] = pairKey.split('::');
        const live = bonds[pairKey];
        const linkedCombo = COMBO_SKILLS.find(
          (c) =>
            (c.heroPair[0] === idA && c.heroPair[1] === idB) ||
            (c.heroPair[1] === idA && c.heroPair[0] === idB)
        );
        const recruitedA = Boolean(roster[idA]);
        const recruitedB = Boolean(roster[idB]);
        return {
          pairKey,
          idA,
          idB,
          meta,
          live,
          linkedCombo,
          recruitedBoth: recruitedA && recruitedB,
          recruitedA,
          recruitedB,
        };
      })
      .filter((entry) => {
        if (codexHeroFilter !== 'ALL' && entry.idA !== codexHeroFilter && entry.idB !== codexHeroFilter) {
          return false;
        }
        if (codexCatFilter === 'RIVAL' && !entry.meta.isRival) return false;
        if (codexCatFilter === 'OATH_TRUST' && entry.meta.category !== 'OATH' && entry.meta.category !== 'TRUST') {
          return false;
        }
        if (codexCatFilter === 'COMBO' && !entry.linkedCombo) return false;
        return true;
      });
  }, [bonds, roster, codexHeroFilter, codexCatFilter]);

  const discoveredCount = Object.entries(HISTORICAL_BONDS).filter(([pairKey]) => {
    const [a, b] = pairKey.split('::');
    return Boolean(roster[a] && roster[b]);
  }).length;

  const handleAction = (action: 'SPAR' | 'DEBATE' | 'BANQUET' | 'OATH') => {
    if (!validA || !validB || validA === validB) return;
    const msg = onPerformInteraction(validA, validB, action);
    setLastDialogue(msg);
  };

  const bondTier = bond ? BOND_LEVEL_NAMES[bond.level] : BOND_LEVEL_NAMES[0];
  const affinityPct = bond ? Math.min(100, Math.round((bond.affinity / 300) * 100)) : 0;

  const canAwakenHero = (hid: string): boolean => {
    const h = roster[hid];
    if (!h || h.legendAwakened) return false;
    if ((h.affection ?? 0) >= AFFECTION_MAX) return true;
    return Object.values(bonds).some(
      (b) => (b.heroes[0] === hid || b.heroes[1] === hid) && b.level >= 3
    );
  };

  return (
    <div className="space-y-4 @3xl:space-y-6">
      {/* Sub-navigation Header */}
      <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-3 @2xl:gap-4 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-4">
        <div className="flex items-center gap-1 p-1 bg-[#14171C] rounded-lg w-fit">
          <button
            onClick={() => setSubTab('CAMP')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'CAMP' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <Handshake className="w-3.5 h-3.5" />
            막사 교류 실행
          </button>
          <button
            onClick={() => setSubTab('CODEX')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'CODEX' ? 'bg-[#282F3B] text-[#F3EFE8]' : 'text-[#8E96A4] hover:text-[#EAE6DF]'
            }`}
          >
            <Library className="w-3.5 h-3.5" />
            인연·합동기 도감 ({discoveredCount}/{Object.keys(HISTORICAL_BONDS).length})
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono-num text-[#9EA4B0]">
          <span>
            보유 두강주 <strong className="text-[#D4A853]">{giftWine}병</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            모집 영웅 <strong className="text-[#4CA97E]">{recruitedIds.length}/{Object.keys(HERO_TEMPLATES).length}명</strong>
          </span>
        </div>
      </div>

      {subTab === 'CAMP' && (
        <>
          {recruitedIds.length < 2 || !tplA || !tplB ? (
            <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-8 text-center">
              <p className="text-sm text-[#9EA4B0]">장수 간 교류를 진행하려면 최소 2명의 영웅이 필요합니다.</p>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-3 @2xl:gap-6 items-start">
              {/* Left: Pair Selector */}
              <div className="col-span-5 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-5 space-y-3 @2xl:space-y-4">
                <div>
                  <h2 className="text-sm @2xl:text-lg font-bold text-[#F3EFE8]">막사 교류 대상 선택</h2>
                  <p className="text-[11px] @2xl:text-xs text-[#9EA4B0] mt-0.5">
                    두 장수를 짝지어 대련·병법 토론·주연을 진행하면 경험치와 인연도가 함께 성장합니다.
                  </p>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#D4A853] mb-2">첫 번째 장수</div>
                  <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                    {recruitedIds.map((id) => {
                      const t = HERO_TEMPLATES[id];
                      const selected = id === validA;
                      return (
                        <button
                          key={id}
                          onClick={() => {
                            setHeroA(id);
                            if (id === validB) {
                              const alt = recruitedIds.find((x) => x !== id);
                              if (alt) setHeroB(alt);
                            }
                            setLastDialogue(null);
                          }}
                          className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#252B36] border-[#D4A853]'
                              : 'bg-[#16191E] border-[#282E39] hover:border-[#3D4657]'
                          }`}
                        >
                          <HeroPortrait
                            src={t.portraitUrl}
                            name={t.name}
                            element={t.element}
                            promotionTier={roster[id]?.promotionTier ?? 0}
                            awakened={Boolean(roster[id]?.legendAwakened)}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#F3EFE8] truncate">
                              {t.name}
                              {roster[id]?.legendAwakened && (
                                <span className="ml-1 text-[10px] text-[#F5B041]">[각성]</span>
                              )}
                            </div>
                            <div className="text-[10px] font-mono-num text-[#8E96A4] truncate">
                              Lv.{roster[id].level} · 호감 {roster[id].affection ?? 0}/{AFFECTION_MAX}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-[#2A303B] pt-3 @2xl:pt-4">
                  <div className="text-xs font-semibold text-[#4CA97E] mb-2">두 번째 장수</div>
                  <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                    {recruitedIds
                      .filter((id) => id !== validA)
                      .map((id) => {
                        const t = HERO_TEMPLATES[id];
                        const selected = id === validB;
                        const b = bonds[makePairKey(validA, id)];
                        return (
                          <button
                            key={id}
                            onClick={() => {
                              setHeroB(id);
                              setLastDialogue(null);
                            }}
                            className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#222B29] border-[#4CA97E]'
                                : 'bg-[#16191E] border-[#282E39] hover:border-[#3D4657]'
                            }`}
                          >
                            <HeroPortrait
                              src={t.portraitUrl}
                              name={t.name}
                              element={t.element}
                              promotionTier={roster[id]?.promotionTier ?? 0}
                              awakened={Boolean(roster[id]?.legendAwakened)}
                              size="xs"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#F3EFE8] truncate">{t.name}</div>
                              <div className="text-[10px] font-mono-num text-[#8E96A4] truncate">
                                인연 Lv.{b?.level ?? 0} · 호감 {roster[id].affection ?? 0}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* Right: Relationship Inspector, Affection Awakening & Interactive Actions */}
              <div className="col-span-7 rounded-xl bg-[#1C2026] border border-[#2A303B] p-3 @2xl:p-6 space-y-4 @2xl:space-y-5">
                <div className="flex flex-col @md:flex-row items-center justify-between gap-3 @2xl:gap-4 pb-3 @2xl:pb-5 border-b border-[#2A303B]">
                  <div className="flex items-center gap-3">
                    <HeroPortrait
                      src={tplA.portraitUrl}
                      name={tplA.name}
                      element={tplA.element}
                      promotionTier={roster[validA].promotionTier ?? 0}
                      awakened={Boolean(roster[validA].legendAwakened)}
                      size="md"
                    />
                    <div>
                      <div className="text-base font-bold text-[#F3EFE8]">{tplA.name}</div>
                      <div className="text-xs text-[#9EA4B0]">
                        {TROOP_CLASSES[roster[validA].troopClass].name} ·{' '}
                        <span style={{ color: ELEMENT_INFO[tplA.element].color }}>
                          {ELEMENT_INFO[tplA.element].name}({ELEMENT_INFO[tplA.element].hanja})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center px-4">
                    <div className="text-xs font-semibold" style={{ color: bondTier.color }}>
                      {bond?.title ?? '진영 동료'}
                    </div>
                    <div className="text-sm font-bold text-[#F3EFE8] mt-0.5">{bondTier.label}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-base font-bold text-[#F3EFE8]">{tplB.name}</div>
                      <div className="text-xs text-[#9EA4B0]">
                        {TROOP_CLASSES[roster[validB].troopClass].name} ·{' '}
                        <span style={{ color: ELEMENT_INFO[tplB.element].color }}>
                          {ELEMENT_INFO[tplB.element].name}({ELEMENT_INFO[tplB.element].hanja})
                        </span>
                      </div>
                    </div>
                    <HeroPortrait
                      src={tplB.portraitUrl}
                      name={tplB.name}
                      element={tplB.element}
                      promotionTier={roster[validB].promotionTier ?? 0}
                      awakened={Boolean(roster[validB].legendAwakened)}
                      size="md"
                    />
                  </div>
                </div>

                {/* Individual Affection & Legend Awakening Section */}
                {(() => {
                  const hA = roster[validA];
                  const affA = hA.affection ?? 0;
                  const affMeta = getAffectionLevel(affA);
                  const awkSkill = SKILLS[tplA.awakenedSkillId];
                  const readyAwaken = canAwakenHero(validA);
                  const pctA = Math.min(100, Math.round((affA / AFFECTION_MAX) * 100));

                  return (
                    <div
                      className={`p-4 rounded-xl border space-y-3 ${
                        hA.legendAwakened
                          ? 'bg-[#201A14] border-[#F5B041]/70'
                          : readyAwaken
                          ? 'bg-[#221A18] border-[#E05A47]/80'
                          : 'bg-[#16191E] border-[#2C333F]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Crown className={`w-4 h-4 ${hA.legendAwakened ? 'text-[#F5B041]' : 'text-[#D4A853]'}`} />
                          <span className="text-sm font-bold text-[#F3EFE8]">
                            {tplA.name} 호감도 · 명장 각성
                          </span>
                          <span className="text-xs font-mono-num text-[#D4A853]">
                            Lv.{affMeta.level} ({affMeta.label})
                          </span>
                        </div>
                        <span className="text-xs font-mono-num font-bold text-[#F5B041]">
                          {affA} / {AFFECTION_MAX}
                        </span>
                      </div>

                      <div className="h-2 w-full rounded-full bg-[#111419] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#D4A853] to-[#E05A47] transition-all duration-300"
                          style={{ width: `${pctA}%` }}
                        />
                      </div>

                      <div className="text-xs text-[#AEB5C0] flex flex-wrap items-center justify-between gap-2">
                        <span>
                          각성 효과: <strong className="text-[#F5B041]">전 스탯 +15%</strong> · 금·홍 오라 초상화 · 궁극기{' '}
                          <strong className="text-[#EAE6DF]">[{awkSkill?.name ?? '궁극기'}]</strong> 해금
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          disabled={gold < 100 || affA >= AFFECTION_MAX}
                          onClick={() => setLastDialogue(onTalkOrGiftHero(validA, 'TALK'))}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            gold >= 100 && affA < AFFECTION_MAX
                              ? 'bg-[#1C212A] border-[#343D4D] hover:border-[#D4A853] text-[#F3EFE8] cursor-pointer'
                              : 'bg-[#15181D] border-[#252A34] text-[#606877] cursor-not-allowed'
                          }`}
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#4F94D4]" />
                          장수 대화 (은화 100 · +18)
                        </button>

                        <button
                          disabled={giftWine < 1 || affA >= AFFECTION_MAX}
                          onClick={() => setLastDialogue(onTalkOrGiftHero(validA, 'GIFT'))}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            giftWine >= 1 && affA < AFFECTION_MAX
                              ? 'bg-[#1C212A] border-[#343D4D] hover:border-[#4CA97E] text-[#F3EFE8] cursor-pointer'
                              : 'bg-[#15181D] border-[#252A34] text-[#606877] cursor-not-allowed'
                          }`}
                        >
                          <Gift className="w-3.5 h-3.5 text-[#4CA97E]" />
                          두강주 선물 (1병 · +35)
                        </button>

                        {hA.legendAwakened ? (
                          <span className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2A2013] border border-[#F5B041]/60 text-xs font-bold text-[#F5B041] whitespace-nowrap shrink-0">
                            <Sparkles className="w-3.5 h-3.5" />
                            명장 각성 완료
                          </span>
                        ) : (
                          <button
                            disabled={!readyAwaken}
                            onClick={() => setLastDialogue(onAwakenLegendHero(validA))}
                            className={`ml-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                              readyAwaken
                                ? 'bg-gradient-to-r from-[#C93B3B] to-[#D4A853] hover:brightness-110 text-white shadow cursor-pointer'
                                : 'bg-[#222731] text-[#666F7E] cursor-not-allowed'
                            }`}
                          >
                            <Crown className="w-3.5 h-3.5" />
                            {readyAwaken ? '명장 각성 발동!' : '호감도 MAX 시 각성'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {bond && (
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-mono-num">
                      <span className="text-[#9EA4B0]">친밀도 / 인연 게이지</span>
                      <span className="text-[#D4A853] font-bold">{bond.affinity} / 300</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#12151A] overflow-hidden">
                      <div
                        className="h-full bg-[#4CA97E] transition-all duration-300"
                        style={{ width: `${affinityPct}%` }}
                      />
                    </div>

                    <div className="p-4 rounded-lg bg-[#16191E] border border-[#282E39] space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#EAE6DF]">전장 상호작용 효과</span>
                        <span className="text-[#4CA97E] font-mono-num">
                          {bond.level >= 1 ? '인접 협공 발동 가능' : 'Lv.1 달성 시 협공 해금'}
                        </span>
                      </div>
                      <p className="text-[#AEB5C0] leading-relaxed">{bond.bonusLabel}</p>
                      {bond.isHistoricalRival && (
                        <p className="text-[#E05A47]">
                          숙적 상시 시너지: 둘 다 보유만 해도 전장에 미출정 시에도 능력치(핵심 +2~4 · 공/책 +8% · 방 +5% · 치명 +4%)가 상시 상승하며, 동시 출정 시 추가 경쟁 보너스가 붙습니다.
                        </p>
                      )}
                    </div>

                    {combo && (
                      <div className="p-4 rounded-lg bg-[#181E24] border border-[#D4A853]/40 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#D4A853] flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" /> 전용 합동기: {combo.name}
                          </span>
                          <span className="font-mono-num text-[#9EA4B0]">
                            {bond.level >= combo.requiredBondLevel
                              ? '전장 사용 가능'
                              : `인연 Lv.${combo.requiredBondLevel} 필요`}
                          </span>
                        </div>
                        <p className="text-[#C6CBD4]">{combo.description}</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="border-t border-[#2A303B] pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#F3EFE8]">막사 상호작용 실행</h3>
                    <span className="text-xs font-mono-num text-[#9EA4B0]">
                      보유 은화 {gold.toLocaleString()} · 두강주(선물) {giftWine}병
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 @2xl:gap-3">
                    <button
                      disabled={gold < 120}
                      onClick={() => handleAction('SPAR')}
                      className={`flex items-start gap-3 p-3.5 rounded-lg border text-left transition-colors ${
                        gold >= 120
                          ? 'bg-[#16191E] border-[#2C333F] hover:border-[#D4A853] cursor-pointer'
                          : 'bg-[#15181D] border-[#232831] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <Swords className="w-4 h-4 text-[#E05A47] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-[#F3EFE8]">비무 대련 (은화 120)</div>
                        <div className="text-xs text-[#9EA4B0] mt-0.5">
                          두 장수 모두 EXP +45 · 인연도 +20 · 무력/민첩 실전 감각 향상
                        </div>
                      </div>
                    </button>

                    <button
                      disabled={gold < 120}
                      onClick={() => handleAction('DEBATE')}
                      className={`flex items-start gap-3 p-3.5 rounded-lg border text-left transition-colors ${
                        gold >= 120
                          ? 'bg-[#16191E] border-[#2C333F] hover:border-[#D4A853] cursor-pointer'
                          : 'bg-[#15181D] border-[#232831] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <BookOpen className="w-4 h-4 text-[#4F94D4] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-[#F3EFE8]">병법 토론 (은화 120)</div>
                        <div className="text-xs text-[#9EA4B0] mt-0.5">
                          두 장수 모두 EXP +45 · 인연도 +20 · 지력/통솔 통찰 공유
                        </div>
                      </div>
                    </button>

                    <button
                      disabled={giftWine < 1}
                      onClick={() => handleAction('BANQUET')}
                      className={`flex items-start gap-3 p-3.5 rounded-lg border text-left transition-colors ${
                        giftWine >= 1
                          ? 'bg-[#16191E] border-[#2C333F] hover:border-[#4CA97E] cursor-pointer'
                          : 'bg-[#15181D] border-[#232831] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <ItemArt src={SUPPLY_ART.supply} name="두강주" rarity="EPIC" size="xs" />
                      <div>
                        <div className="text-sm font-semibold text-[#F3EFE8] flex items-center gap-1.5">
                          <Wine className="w-3.5 h-3.5 text-[#D4A853]" />
                          주연 및 헌주 (두강주 1병)
                        </div>
                        <div className="text-xs text-[#9EA4B0] mt-0.5">
                          인연도 +45 대폭 상승 · 두 장수의 협공 호흡을 끌어올립니다.
                        </div>
                      </div>
                    </button>

                    <button
                      disabled={!bond || bond.affinity < 220 || bond.level >= 3}
                      onClick={() => handleAction('OATH')}
                      className={`flex items-start gap-3 p-3.5 rounded-lg border text-left transition-colors ${
                        bond && bond.affinity >= 220 && bond.level < 3
                          ? 'bg-[#222923] border-[#4CA97E] hover:bg-[#29332A] cursor-pointer'
                          : 'bg-[#15181D] border-[#232831] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <Handshake className="w-4 h-4 text-[#4CA97E] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-[#F3EFE8]">
                          {bond && bond.level >= 3 ? '결의 완료' : '의형제 · 지음 결의'}
                        </div>
                        <div className="text-xs text-[#9EA4B0] mt-0.5">
                          친밀도 220 이상 시 결의 성사 · 두 장수 영구 능력치 +3 및 인연 Lv.3 달성
                        </div>
                      </div>
                    </button>
                  </div>

                  {lastDialogue && (
                    <div className="mt-4 p-4 rounded-lg bg-[#161A21] border border-[#D4A853]/40 text-xs text-[#EAE6DF] leading-relaxed">
                      {lastDialogue}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {subTab === 'CODEX' && (
        <div className="space-y-6">
          {/* Squad / Faction Synergies in Codex */}
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 @2xl:p-5 space-y-3 @2xl:space-y-4">
            <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2 border-b border-[#2A303B] pb-3">
              <div>
                <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">팔진 세력 · 진영 시너지 도감</h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  8인 진형에 아래 조합을 함께 편성하면 전 아군에게 강력한 군단 버프가 적용됩니다.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 @2xl:gap-3.5">
              {CODEX_SQUAD_SYNERGIES.map((syn) => {
                const allOwned = syn.members.every((id) => Boolean(roster[id]));
                return (
                  <div
                    key={syn.name}
                    className={`p-4 rounded-lg border ${
                      allOwned ? 'bg-[#1B2229] border-[#4CA97E]/60' : 'bg-[#16191E] border-[#282E39]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-sm font-bold text-[#F3EFE8]">{syn.name}</span>
                      <span className={`text-xs font-medium ${allOwned ? 'text-[#4CA97E]' : 'text-[#8E96A4]'}`}>
                        {allOwned ? '전체 등용 완료' : '미달성 (모집 필요)'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mb-2.5">
                      {syn.members.map((id) => {
                        const h = HERO_TEMPLATES[id];
                        const owned = Boolean(roster[id]);
                        return (
                          <div
                            key={id}
                            className={`flex items-center gap-1.5 pr-2 rounded-md border ${
                              owned ? 'border-[#3A4352] bg-[#1C212A]' : 'border-[#252A33] bg-[#13161B] opacity-55'
                            }`}
                          >
                            <HeroPortrait src={h.portraitUrl} name={h.name} element={h.element} size="xs" />
                            <span className="text-xs text-[#EAE6DF]">{h.name}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-xs text-[#D4A853]">{syn.effect}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Designated Primary Rivals (Off-field Permanent Synergy) Directory */}
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 @2xl:p-5 space-y-3 @2xl:space-y-4">
            <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2 border-b border-[#2A303B] pb-3">
              <div>
                <h2 className="text-base @2xl:text-lg font-bold text-[#F3EFE8]">무장별 숙적 상시 시너지 (미출정 자동 발동)</h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  각 무장에게 지정된 숙적을 막사에 보유하기만 하면, 숙적이 전장에 출정하지 않아도 핵심 스탯(+2~4)과 전투력(공/책 +8% · 방 +5% · 치명 +4%)이 상시 상승합니다.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-2.5 @2xl:gap-3">
              {Object.values(HERO_TEMPLATES).map((h) => {
                const pr = HERO_PRIMARY_RIVAL[h.id];
                const rivalTpl = pr ? HERO_TEMPLATES[pr.rivalId] : undefined;
                if (!pr || !rivalTpl) return null;
                const active = Boolean(roster[h.id] && roster[rivalTpl.id]);
                return (
                  <div
                    key={h.id}
                    className={`p-3.5 rounded-lg border space-y-1.5 ${
                      active ? 'bg-[#211818] border-[#E05A47]/70' : 'bg-[#16191E] border-[#282E39]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#F3EFE8]">
                        {h.name} ↔ {rivalTpl.name}
                      </span>
                      <span className={`font-semibold ${active ? 'text-[#4CA97E]' : 'text-[#8E96A4]'}`}>
                        {active ? '미출정 상시 발동 중' : roster[h.id] ? `${rivalTpl.name} 미보유` : '미등용'}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#D4A853]">{pr.title}</div>
                    <p className="text-[11px] text-[#9EA4B0] leading-snug">{pr.offFieldFlavor}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Historical Pair Bonds & Combo Ultimates Encyclopedia */}
          <div className="rounded-xl bg-[#1C2026] border border-[#2A303B] p-3.5 @2xl:p-5 space-y-4 @2xl:space-y-5">
            <div className="flex flex-col @xl:flex-row @xl:items-center justify-between gap-3 @2xl:gap-4 border-b border-[#2A303B] pb-3 @2xl:pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#F3EFE8]">영웅 인연 · 합동기 도감</h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  등용된 명장 {recruitedIds.length}명 · 활성 인연 페어 {discoveredCount}쌍 / 총{' '}
                  {Object.keys(HISTORICAL_BONDS).length}쌍
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={codexHeroFilter}
                  onChange={(e) => setCodexHeroFilter(e.target.value)}
                  className="bg-[#16191E] border border-[#2F3642] rounded-md px-3 py-1.5 text-xs text-[#F3EFE8]"
                >
                  <option value="ALL">전체 영웅 ({Object.keys(HERO_TEMPLATES).length}명)</option>
                  {Object.values(HERO_TEMPLATES).map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({roster[h.id] ? '보유' : '미등용'})
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1 p-1 bg-[#14171C] rounded-lg">
                  {(
                    [
                      { id: 'ALL', label: '전체' },
                      { id: 'OATH_TRUST', label: '결의·신뢰' },
                      { id: 'RIVAL', label: '숙적' },
                      { id: 'COMBO', label: '합동기' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setCodexCatFilter(cat.id)}
                      className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                        codexCatFilter === cat.id
                          ? 'bg-[#282F3B] text-[#F3EFE8]'
                          : 'text-[#8E96A4] hover:text-[#EAE6DF]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 @2xl:gap-4">
              {codexEntries.map(({ pairKey, idA, idB, meta, live, linkedCombo, recruitedBoth, recruitedA, recruitedB }) => {
                const hA = HERO_TEMPLATES[idA];
                const hB = HERO_TEMPLATES[idB];
                const currentLv = live?.level ?? 0;

                return (
                  <div
                    key={pairKey}
                    className={`p-4 rounded-lg border space-y-3 ${
                      recruitedBoth
                        ? 'bg-[#181C22] border-[#343D4B]'
                        : 'bg-[#15181E] border-[#262B35] opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className={recruitedA ? '' : 'opacity-45 grayscale'}>
                          <HeroPortrait src={hA.portraitUrl} name={hA.name} element={hA.element} size="xs" />
                        </div>
                        <div className="text-xs font-bold text-[#F3EFE8]">
                          {hA.name} · {hB.name}
                        </div>
                        <div className={recruitedB ? '' : 'opacity-45 grayscale'}>
                          <HeroPortrait src={hB.portraitUrl} name={hB.name} element={hB.element} size="xs" />
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className={`text-xs font-bold ${meta.isRival ? 'text-[#E05A47]' : 'text-[#D4A853]'}`}>
                          {meta.title}
                        </div>
                        <div className="text-[11px] font-mono-num text-[#9EA4B0]">
                          {recruitedBoth ? `인연 Lv.${currentLv} (${live?.affinity ?? 0}/300)` : '영웅 미등용'}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#AEB5C0] leading-relaxed">{meta.bonusLabel}</p>

                    {linkedCombo && (
                      <div className="p-2.5 rounded bg-[#14171D] border border-[#D4A853]/35 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#D4A853] flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5" /> 합동기: {linkedCombo.name}
                          </span>
                          <span className="font-mono-num text-[11px] text-[#9EA4B0]">
                            인연 Lv.{linkedCombo.requiredBondLevel} 해금
                          </span>
                        </div>
                        <p className="text-[11px] text-[#9EA4B0] mt-1">{linkedCombo.description}</p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#252A34] flex items-center justify-between gap-2 text-xs">
                      {recruitedBoth ? (
                        <button
                          onClick={() => {
                            setHeroA(idA);
                            setHeroB(idB);
                            setSubTab('CAMP');
                          }}
                          className="text-xs font-semibold text-[#4CA97E] hover:underline cursor-pointer"
                        >
                          막사 교류로 바로 이동 →
                        </button>
                      ) : (
                        <>
                          <span className="text-[11px] text-[#8E96A4]">
                            미보유: {!recruitedA && hA.name}
                            {!recruitedA && !recruitedB && ', '}
                            {!recruitedB && hB.name}
                          </span>
                          <button
                            onClick={onOpenRecruit}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] text-[11px] font-semibold cursor-pointer"
                          >
                            <UserPlus className="w-3 h-3" />
                            명장 등용소
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
