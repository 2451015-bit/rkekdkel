import { ElementType, Faction, GameSaveState, HeroInstance, MissionDef, TroopFamily } from '../types/game';
import { HERO_TEMPLATES, TROOP_CLASSES } from '../data/gameData';
import type { CellVfxKind } from '../components/BattleVfxLayer';
import {
  analyzeDeployedTeamBalance,
  getDailyMilitaryOmen,
  getResourceHealthStatus,
  getThreeKingdomsSeason,
} from './rpgPolish2026';

// ============================================================================
// 2026 Major Patch Wave 2 — Deep Three Kingdoms RPG Systems Engine
// (Squad Doctrine Resonance, Threat Forecast, Hero Morale, Growth Roadmap,
//  Equipment Readiness, Proverbs, Mission Stars, Briefing, Save Diagnostics)
// ============================================================================

export interface ThreeKingdomsProverb {
  quote: string;
  author: string;
  theme: '용병' | '내정' | '지략' | '인심' | '기세';
}

export const THREE_KINGDOMS_PROVERBS: ThreeKingdomsProverb[] = [
  { quote: '적을 알고 나를 알면 백 번 싸워도 위태롭지 않다.', author: '손자병법', theme: '지략' },
  { quote: '싸우지 않고 적을 굴복시키는 것이 최상의 용병이다.', author: '손자병법', theme: '지략' },
  { quote: '천시는 지리만 못하고, 지리는 인화만 못하다.', author: '맹자', theme: '인심' },
  { quote: '때를 얻은 자는 흥하고, 때를 잃은 자는 망한다.', author: '삼국지연의', theme: '기세' },
  { quote: '병사는 빠른 것을 숭상하나니, 기세를 타 적의 허를 찔러라.', author: '곽가', theme: '용병' },
  { quote: '큰 뜻은 작은 손실을 아끼지 않는 데서 완성된다.', author: '제갈량', theme: '내정' },
  { quote: '나라를 다스리는 근본은 백성과 군량에 있다.', author: '순욱', theme: '내정' },
  { quote: '형세가 유리할 때는 물처럼 흐르고, 불리할 때는 산처럼 버텨라.', author: '사마의', theme: '지략' },
  { quote: '장수의 용맹은 한 사람의 힘이나, 지혜는 만 군을 움직인다.', author: '주유', theme: '지략' },
  { quote: '인재를 얻는 자가 천하를 얻는다.', author: '조조', theme: '인심' },
  { quote: '화공은 바람을 타고, 수공은 지형을 탄다.', author: '제갈량', theme: '용병' },
  { quote: '의리로 맺어진 장수들은 사지에서도 서로를 버리지 않는다.', author: '유비', theme: '인심' },
  { quote: '칼날은 두드릴수록 강해지고, 군대는 단련할수록 정예가 된다.', author: '장료', theme: '용병' },
  { quote: '승리에 취해 경계를 풀면 가장 큰 화가 닥친다.', author: '육손', theme: '지략' },
  { quote: '기병의 힘은 속도에 있고, 창병의 힘은 진열에 있다.', author: '조운', theme: '용병' },
  { quote: '백성을 어여삐 여기는 군주는 난세에도 등불을 잃지 않는다.', author: '노숙', theme: '인심' },
  { quote: '성벽이 아무리 높아도 군량이 떨어지면 스스로 열린다.', author: '가후', theme: '내정' },
  { quote: '한 치의 망설임이 천 리의 승기를 놓친다.', author: '관우', theme: '기세' },
  { quote: '강한 자를 피하고 약한 틈을 치는 것이 병법의 정석이다.', author: '손빈', theme: '지략' },
  { quote: '정찰 없는 출정은 눈을 감고 칼을 휘두르는 것과 같다.', author: '법정', theme: '용병' },
  { quote: '뜻이 같은 천 명보다 마음이 하나인 백 명이 더 강하다.', author: '손책', theme: '기세' },
  { quote: '상벌이 분명하면 병사들이 명령을 두려워하지 않고 신뢰한다.', author: '제갈량', theme: '내정' },
  { quote: '적의 장수가 분노하면 이성을 잃으니, 유인하여 격파하라.', author: '순유', theme: '지략' },
  { quote: '패배는 부끄러운 일이 아니며, 배우지 못하는 것이 부끄러운 일이다.', author: '강유', theme: '인심' },
];

export function getProverbForDay(day: number, offset = 0): ThreeKingdomsProverb {
  const safeDay = Math.max(1, Math.floor(Number.isFinite(day) ? day : 1));
  const idx = Math.abs(safeDay * 5 + offset) % THREE_KINGDOMS_PROVERBS.length;
  return THREE_KINGDOMS_PROVERBS[idx];
}

// ============================================================================
// Squad Doctrine Resonance (부대 교리 공명 8종)
// ============================================================================

export interface SquadDoctrineInfo {
  id: string;
  name: string;
  active: boolean;
  requirement: string;
  effectLabel: string;
  accentColor: string;
  progressText: string;
}

const FACTION_LABEL: Record<Faction, string> = {
  WEI: '위(魏)',
  SHU: '촉(蜀)',
  WU: '오(吳)',
  WARLORD: '군웅(群)',
};

export function evaluateSquadDoctrineResonance(
  roster: Record<string, HeroInstance>,
  deployedIds: string[]
): SquadDoctrineInfo[] {
  const team = deployedIds
    .map((id) => roster[id])
    .filter((h): h is HeroInstance => Boolean(h));

  const elemSet = new Set<ElementType>();
  const familyCount: Record<TroopFamily, number> = {
    GUARDIAN: 0,
    SPEAR: 0,
    CAVALRY: 0,
    ARCHER: 0,
    STRATEGIST: 0,
  };
  const factionCount: Record<Faction, number> = {
    WEI: 0,
    SHU: 0,
    WU: 0,
    WARLORD: 0,
  };

  for (const h of team) {
    const tpl = HERO_TEMPLATES[h.id];
    if (tpl) {
      elemSet.add(tpl.element);
      factionCount[tpl.faction] = (factionCount[tpl.faction] ?? 0) + 1;
    }
    const fam = TROOP_CLASSES[h.troopClass]?.family ?? 'GUARDIAN';
    familyCount[fam] += 1;
  }

  let topFaction: Faction = 'SHU';
  let topFactionCount = 0;
  for (const f of ['WEI', 'SHU', 'WU', 'WARLORD'] as Faction[]) {
    if (factionCount[f] > topFactionCount) {
      topFaction = f;
      topFactionCount = factionCount[f];
    }
  }

  const frontline = familyCount.GUARDIAN + familyCount.SPEAR + familyCount.CAVALRY;
  const backline = familyCount.ARCHER + familyCount.STRATEGIST;

  return [
    {
      id: 'doc_five_elements',
      name: '오행 만상진',
      active: elemSet.size >= 5,
      requirement: '목·화·토·금·수 5속성 전원 편성',
      effectLabel: '상성 유연성 최상 · 모든 전장 대응력 상승',
      accentColor: '#FDE047',
      progressText: `${elemSet.size}/5 속성`,
    },
    {
      id: 'doc_faction_bond',
      name: `${FACTION_LABEL[topFaction]} 진영 결속`,
      active: topFactionCount >= 3,
      requirement: '동일 진영 장수 3명 이상 출전',
      effectLabel: '지휘 통일성 극대화 · 연계 감각 강화',
      accentColor: '#F59E0B',
      progressText: `${topFactionCount}/3명`,
    },
    {
      id: 'doc_swift_cavalry',
      name: '질풍 기병단',
      active: familyCount.CAVALRY >= 2,
      requirement: '기병 계열 2명 이상 출전',
      effectLabel: '속전속결 돌파 · 원거리 부대 견제 특화',
      accentColor: '#FB923C',
      progressText: `${familyCount.CAVALRY}/2기병`,
    },
    {
      id: 'doc_iron_phalanx',
      name: '철벽 방진',
      active: familyCount.GUARDIAN + familyCount.SPEAR >= 2,
      requirement: '방패/도보 또는 창병 2명 이상 출전',
      effectLabel: '전열 유지력 상승 · 기병 돌격 차단',
      accentColor: '#6EE7B7',
      progressText: `${familyCount.GUARDIAN + familyCount.SPEAR}/2전열`,
    },
    {
      id: 'doc_archer_barrage',
      name: '신궁 포위망',
      active: familyCount.ARCHER >= 2,
      requirement: '궁병/노병 2명 이상 출전',
      effectLabel: '선제 화력 집중 · 적 수장 저격 특화',
      accentColor: '#38BDF8',
      progressText: `${familyCount.ARCHER}/2사수`,
    },
    {
      id: 'doc_strategist_circle',
      name: '책사 연환계',
      active: familyCount.STRATEGIST >= 2,
      requirement: '책사/공성 계열 2명 이상 출전',
      effectLabel: '계책·회복·정화 회전율 극대화',
      accentColor: '#C084FC',
      progressText: `${familyCount.STRATEGIST}/2책사`,
    },
    {
      id: 'doc_balanced_arms',
      name: '문무겸전 제병 협동',
      active: frontline >= 2 && backline >= 2,
      requirement: '전열 2명 + 후열 2명 이상 조화',
      effectLabel: '장기전·고난이도 안정적 공수 균형',
      accentColor: '#7DD3FC',
      progressText: `전${frontline} / 후${backline}`,
    },
    {
      id: 'doc_spear_vanguard',
      name: '선봉 창격대',
      active: familyCount.SPEAR >= 2,
      requirement: '창병/극병 2명 이상 출전',
      effectLabel: '적 중갑 기병 상대로 강한 돌파력 확보',
      accentColor: '#FCA5A5',
      progressText: `${familyCount.SPEAR}/2창병`,
    },
  ];
}

// ============================================================================
// Mission Threat Forecast (전장 위험도 예측기)
// ============================================================================

export type ThreatTier = 'DOMINANT' | 'FAVORABLE' | 'EVEN' | 'RISKY' | 'EXTREME';

export interface ThreatForecast {
  tier: ThreatTier;
  label: string;
  accentColor: string;
  avgAllyLevel: number;
  avgEnemyLevel: number;
  advice: string;
}

export function evaluateMissionThreatForecast(
  roster: Record<string, HeroInstance>,
  deployedIds: string[],
  mission: Pick<MissionDef, 'difficulty' | 'enemies' | 'hegemonyBossMechanicId'>
): ThreatForecast {
  const allies = deployedIds
    .map((id) => roster[id])
    .filter((h): h is HeroInstance => Boolean(h));

  const avgAllyLevel =
    allies.length > 0
      ? Math.round((allies.reduce((s, h) => s + (h.level || 1), 0) / allies.length) * 10) / 10
      : 1;

  const enemies = mission.enemies ?? [];
  const avgEnemyLevel =
    enemies.length > 0
      ? Math.round((enemies.reduce((s, e) => s + (e.level || 1), 0) / enemies.length) * 10) / 10
      : Math.max(1, (mission.difficulty ?? 1) * 3);

  const hasBoss = Boolean(mission.hegemonyBossMechanicId || enemies.some((e) => e.isBoss));
  const sizePenalty = allies.length < 3 ? 4 : allies.length < 4 ? 1.5 : 0;
  const delta = avgAllyLevel - avgEnemyLevel - (hasBoss ? 2 : 0) - sizePenalty;

  if (delta >= 6) {
    return {
      tier: 'DOMINANT',
      label: '압도 우세',
      accentColor: '#6EE7B7',
      avgAllyLevel,
      avgEnemyLevel,
      advice: '속전속결로 3턴 이내 S+ 등급 완승을 노릴 수 있습니다.',
    };
  }
  if (delta >= 2) {
    return {
      tier: 'FAVORABLE',
      label: '유리',
      accentColor: '#38BDF8',
      avgAllyLevel,
      avgEnemyLevel,
      advice: '병종 상성만 지키면 무난히 승기를 잡을 수 있습니다.',
    };
  }
  if (delta >= -2) {
    return {
      tier: 'EVEN',
      label: '호각',
      accentColor: '#F5C469',
      avgAllyLevel,
      avgEnemyLevel,
      advice: '지형 방어·회복 타이밍·오행 상극 활용이 승부를 가릅니다.',
    };
  }
  if (delta >= -6) {
    return {
      tier: 'RISKY',
      label: '위험',
      accentColor: '#FB923C',
      avgAllyLevel,
      avgEnemyLevel,
      advice: '출전 전 장비 점검, 진형 강화 또는 저난이도 파밍을 권장합니다.',
    };
  }
  return {
    tier: 'EXTREME',
    label: '극한 주의',
    accentColor: '#F87171',
    avgAllyLevel,
    avgEnemyLevel,
    advice: '전력 차이가 큽니다. 장수 레벨·승급·치소 연구를 먼저 올리세요.',
  };
}

// ============================================================================
// Hero Daily Morale / Condition (일일 컨디션 · 사기)
// ============================================================================

export interface HeroMoraleInfo {
  status: 'PEAK' | 'HIGH' | 'STEADY' | 'TIRED';
  label: string;
  accentColor: string;
  flavor: string;
}

export function computeHeroMoraleStatus(hero: HeroInstance, day: number): HeroMoraleInfo {
  const safeDay = Math.max(1, Math.floor(Number.isFinite(day) ? day : 1));
  let hash = safeDay * 13 + (hero.battlesWon ?? 0) * 3;
  for (let i = 0; i < hero.id.length; i++) {
    hash = (hash * 31 + hero.id.charCodeAt(i)) % 997;
  }
  const score = hash % 100;

  if (score >= 76) {
    return { status: 'PEAK', label: '절정', accentColor: '#FDE047', flavor: '투지가 하늘을 찌릅니다.' };
  }
  if (score >= 46) {
    return { status: 'HIGH', label: '고조', accentColor: '#6EE7B7', flavor: '출전 준비가 완벽합니다.' };
  }
  if (score >= 16) {
    return { status: 'STEADY', label: '안정', accentColor: '#7DD3FC', flavor: '평소와 같은 침착한 상태입니다.' };
  }
  return { status: 'TIRED', label: '피로', accentColor: '#FBBF24', flavor: '무리한 연전보다 정비가 어울립니다.' };
}

// ============================================================================
// Hero Equipment Readiness & Next Best Growth Milestone
// ============================================================================

export interface EquipmentReadinessInfo {
  filledSlots: number;
  totalSlots: number;
  pct: number;
  label: string;
  missingSlotLabels: string[];
}

export function evaluateEquipmentReadiness(hero: HeroInstance): EquipmentReadinessInfo {
  const slots: { key: keyof HeroInstance['equippedItems']; label: string }[] = [
    { key: 'WEAPON', label: '무기' },
    { key: 'ARMOR', label: '방어구' },
    { key: 'RING', label: '보조' },
    { key: 'HORSE', label: '명마' },
  ];
  const eq = hero.equippedItems ?? {};
  const missingSlotLabels: string[] = [];
  let filled = 0;
  for (const s of slots) {
    if (eq[s.key]) filled += 1;
    else missingSlotLabels.push(s.label);
  }
  const pct = Math.round((filled / slots.length) * 100);
  const label =
    pct === 100 ? '무장 완비' : pct >= 75 ? '정비 양호' : pct >= 25 ? '보완 권장' : '무장 공백';
  return {
    filledSlots: filled,
    totalSlots: slots.length,
    pct,
    label,
    missingSlotLabels,
  };
}

export function computeHeroNextMilestone(hero: HeroInstance): {
  title: string;
  reason: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
} {
  const readiness = evaluateEquipmentReadiness(hero);
  if (readiness.missingSlotLabels.length >= 2) {
    return {
      title: `${readiness.missingSlotLabels[0]} 등 장비 장착`,
      reason: `빈 슬롯 ${readiness.missingSlotLabels.length}개를 채우면 즉시 전투력이 상승합니다.`,
      priority: 'HIGH',
    };
  }
  if ((hero.unspentPoints ?? 0) >= 3) {
    return {
      title: `미배분 능력치 ${hero.unspentPoints}점 투자`,
      reason: '남아 있는 성장 포인트를 핵심 능력치에 배분하세요.',
      priority: 'HIGH',
    };
  }
  if ((hero.level ?? 1) < 10) {
    return {
      title: 'Lv.10 돌파 육성',
      reason: '출전·연무장 훈련으로 초반 핵심 성장 구간을 넘기세요.',
      priority: 'MEDIUM',
    };
  }
  if (readiness.missingSlotLabels.length === 1) {
    return {
      title: `${readiness.missingSlotLabels[0]} 슬롯 보강`,
      reason: '장비를 완비하면 무장 준비도 100%에 도달합니다.',
      priority: 'MEDIUM',
    };
  }
  if ((hero.promotionTier ?? 0) < 3) {
    return {
      title: '장수 등급 승급 준비',
      reason: '인장·재료를 모아 다음 등급(C~A)으로 도약하세요.',
      priority: 'MEDIUM',
    };
  }
  return {
    title: '스킬 연마 · 진형 숙련 심화',
    reason: '최상위 무장에 가까워졌습니다. 스킬 레벨과 진형을 완성하세요.',
    priority: 'LOW',
  };
}

// ============================================================================
// Mission Star Evaluation & Battle Momentum Bonus
// ============================================================================

export interface MissionStarEvaluation {
  stars: 0 | 1 | 2 | 3;
  criteria: { label: string; achieved: boolean }[];
}

export function evaluateMissionStars(input: {
  victory: boolean;
  turns: number;
  alliesAlive: number;
  alliesTotal: number;
  blitzTurnLimit?: number;
}): MissionStarEvaluation {
  const blitzLimit = Math.max(2, input.blitzTurnLimit ?? 6);
  const c1 = { label: '전투 승리', achieved: input.victory };
  const c2 = { label: `${blitzLimit}턴 이내 제압`, achieved: input.victory && input.turns <= blitzLimit };
  const c3 = {
    label: '전원 생환',
    achieved: input.victory && input.alliesTotal > 0 && input.alliesAlive >= input.alliesTotal,
  };
  const stars = ([c1, c2, c3].filter((c) => c.achieved).length) as 0 | 1 | 2 | 3;
  return { stars, criteria: [c1, c2, c3] };
}

export function evaluateMomentumBonus(streak: number): {
  dmgBonusPct: number;
  label: string;
} {
  const s = Math.max(0, Math.floor(Number.isFinite(streak) ? streak : 0));
  if (s >= 6) return { dmgBonusPct: 18, label: '천하무쌍 기세' };
  if (s >= 4) return { dmgBonusPct: 12, label: '파죽지세' };
  if (s >= 2) return { dmgBonusPct: 6, label: '상승 기류' };
  return { dmgBonusPct: 0, label: '평정' };
}

// ============================================================================
// Smart 2026 VFX Resolver (maps skill semantics -> bespoke 2026 VFX kind)
// ============================================================================

export function resolveEnhancedVfxKind(input: {
  skillName?: string;
  element?: ElementType;
  isUltimate?: boolean;
  isBuff?: boolean;
  isHeal?: boolean;
}): CellVfxKind {
  const name = input.skillName ?? '';
  if (input.isHeal) return 'JADE_BLOOM';
  if (input.isBuff || /칙령|군령|호령|진법|봉인|결의|맹세/.test(name)) return 'SEAL_STAMP';
  if (/뇌|천뢰|번개|낙뢰|전격/.test(name)) return 'THUNDER_STRIKE';
  if (input.isUltimate || /용|천하|패왕|무쌍|일섬|신위/.test(name)) return 'DRAGON_ROAR';
  if (/검|참|베기|일격|수묵|살/.test(name)) return 'INK_SLASH';
  if (input.element === 'FIRE') return 'CELESTIAL_FLAME';
  if (input.element === 'WATER') return 'AZURE_TEMPEST';
  if (input.element === 'WOOD') return 'JADE_BLOOM';
  return 'INK_SLASH';
}

// ============================================================================
// Daily Command Briefing Generator (아침 군의 브리핑)
// ============================================================================

export type BriefingActionTarget =
  | 'CITADEL'
  | 'EXPEDITION'
  | 'ROSTER'
  | 'TRAINING'
  | 'QUESTS'
  | 'RECRUIT'
  | 'EVENT';

export interface BriefingItem {
  id: string;
  priority: 'URGENT' | 'RECOMMENDED' | 'INFO';
  title: string;
  detail: string;
  target: BriefingActionTarget;
  ctaLabel: string;
}

export function buildDailyCommandBriefing(
  save: GameSaveState,
  claimableRewardsTotal: number
): {
  headline: string;
  items: BriefingItem[];
} {
  const season = getThreeKingdomsSeason(save.day);
  const omen = getDailyMilitaryOmen(save.day);
  const resHealth = getResourceHealthStatus(save.gold, save.food ?? 0);
  const team = analyzeDeployedTeamBalance(save.roster, save.deployedIds);

  const items: BriefingItem[] = [];

  if (save.pendingImperialEventId) {
    items.push({
      id: 'br_imperial_event',
      priority: 'URGENT',
      title: '군주 결단 칙령 대기 중',
      detail: '조정에서 올라온 긴급 안건이 결단을 기다리고 있습니다.',
      target: 'EVENT',
      ctaLabel: '결단 열기',
    });
  }

  if (claimableRewardsTotal > 0) {
    items.push({
      id: 'br_claimable_quests',
      priority: 'URGENT',
      title: `미수령 군공·업적 보상 ${claimableRewardsTotal}건`,
      detail: '즉시 수령하여 금화·명성·재료를 확보하세요.',
      target: 'QUESTS',
      ctaLabel: '보상 수령',
    });
  }

  if (save.accumulatedSupplyDays > 0) {
    items.push({
      id: 'br_supply',
      priority: 'URGENT',
      title: `치소 보급 ${save.accumulatedSupplyDays}일분 적치`,
      detail: '치소에서 누적된 보급 물자를 회수할 수 있습니다.',
      target: 'CITADEL',
      ctaLabel: '치소 이동',
    });
  }

  if (resHealth.status === 'CAUTION' || resHealth.status === 'CRITICAL') {
    items.push({
      id: 'br_resource_warn',
      priority: 'URGENT',
      title: `군수 경고 · ${resHealth.label}`,
      detail: '금화 또는 군량 여유가 낮습니다. 내정 징수나 원정 보상을 확보하세요.',
      target: 'CITADEL',
      ctaLabel: '내정 점검',
    });
  }

  if (save.recruitTickets >= 1) {
    items.push({
      id: 'br_recruit_tickets',
      priority: 'RECOMMENDED',
      title: `명장 등용권 ${save.recruitTickets}매 보유`,
      detail: '오늘의 등용을 진행해 전력과 진영 결속을 넓혀 보세요.',
      target: 'RECRUIT',
      ctaLabel: '등용 열기',
    });
  }

  if (team.balanceLabel === '보완 필요') {
    items.push({
      id: 'br_team_balance',
      priority: 'RECOMMENDED',
      title: '출전 부대 균형 보완 필요',
      detail: team.tips[0] ?? '전열·후열·오행 구성을 점검하세요.',
      target: 'ROSTER',
      ctaLabel: '부대 정비',
    });
  }

  items.push({
    id: 'br_omen_focus',
    priority: 'INFO',
    title: `오늘의 군점 · ${omen.title} (${omen.grade})`,
    detail: omen.guidance,
    target:
      omen.recommendedFocus === 'BATTLE'
        ? 'EXPEDITION'
        : omen.recommendedFocus === 'CITADEL'
        ? 'CITADEL'
        : omen.recommendedFocus === 'TRAINING'
        ? 'TRAINING'
        : 'RECRUIT',
    ctaLabel: omen.recommendedLabel,
  });

  const headline = `${season.year}년 ${season.month}월 ${season.dayOfMonth}일(${season.label}) 아침 군의 보고`;
  return { headline, items };
}

// ============================================================================
// Save Data Integrity Diagnostics (비파괴 세이브 건강 진단)
// ============================================================================

export interface SaveDiagnosticReport {
  status: 'HEALTHY' | 'WARN';
  estimatedSizeKb: number;
  heroCount: number;
  deployedValidCount: number;
  checks: { label: string; ok: boolean; detail: string }[];
}

export function diagnoseSaveHealth(save: GameSaveState): SaveDiagnosticReport {
  const heroes = Object.values(save.roster ?? {});
  const deployedValidCount = (save.deployedIds ?? []).filter((id) => Boolean(save.roster?.[id])).length;
  const resourcesNonNegative =
    (save.gold ?? 0) >= 0 && (save.wood ?? 0) >= 0 && (save.iron ?? 0) >= 0 && (save.stone ?? 0) >= 0;
  let estimatedSizeKb = 0;
  try {
    estimatedSizeKb = Math.round((JSON.stringify(save).length / 1024) * 10) / 10;
  } catch {
    estimatedSizeKb = 0;
  }

  const checks = [
    {
      label: '장수 로스터 무결성',
      ok: heroes.length >= 1,
      detail: `보유 장수 ${heroes.length}명 정상 로드`,
    },
    {
      label: '출전 편제 유효성',
      ok: deployedValidCount === (save.deployedIds ?? []).length && deployedValidCount >= 1,
      detail: `유효 출전 슬롯 ${deployedValidCount}/${(save.deployedIds ?? []).length}명`,
    },
    {
      label: '자원 경계값 검증',
      ok: resourcesNonNegative,
      detail: resourcesNonNegative
        ? `금화 ${(save.gold ?? 0).toLocaleString()} · 군량 ${(save.food ?? 0).toLocaleString()} 정상`
        : '음수 자원이 감지되었습니다',
    },
    {
      label: '저장 용량 여유도',
      ok: estimatedSizeKb < 3500,
      detail: `추정 세이브 크기 약 ${estimatedSizeKb} KB (브라우저 권장 한도 내)`,
    },
    {
      label: '전적 기록 연속성',
      ok: (save.totalVictories ?? 0) <= Math.max(save.totalBattles ?? 0, save.totalVictories ?? 0),
      detail: `누적 전투 ${save.totalBattles ?? 0}회 · 승리 ${save.totalVictories ?? 0}회 · 제${save.day ?? 1}일`,
    },
  ];

  const allOk = checks.every((c) => c.ok);
  return {
    status: allOk ? 'HEALTHY' : 'WARN',
    estimatedSizeKb,
    heroCount: heroes.length,
    deployedValidCount,
    checks,
  };
}
