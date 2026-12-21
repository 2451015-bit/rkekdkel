import { ElementType, HeroInstance, TroopFamily } from '../types/game';
import { HERO_TEMPLATES, TROOP_CLASSES } from '../data/gameData';

// ============================================================================
// 2026 Flagship Three Kingdoms RPG Systems Module
// Pure, deterministic, save-compatible RPG immersion & tactical helpers.
// ============================================================================

export type SeasonId = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';

export interface SeasonInfo {
  id: SeasonId;
  label: string;
  hanja: string;
  year: number;
  month: number;
  dayOfMonth: number;
  totalDay: number;
  eraLabel: string;
  weatherFlavor: string;
  tacticalBonusLabel: string;
  combatEffect: {
    healPct: number;
    firePct: number;
    waterPct: number;
    defPct: number;
    goldPct: number;
  };
  accentColor: string;
  symbol: string;
}

const SEASON_DEFS: Record<
  SeasonId,
  Omit<SeasonInfo, 'year' | 'month' | 'dayOfMonth' | 'totalDay' | 'eraLabel'>
> = {
  SPRING: {
    id: 'SPRING',
    label: '봄',
    hanja: '春',
    weatherFlavor: '훈풍이 부는 출정의 계절',
    tacticalBonusLabel: '회복 효율 +3% · 사기 안정',
    combatEffect: { healPct: 3, firePct: 0, waterPct: 0, defPct: 0, goldPct: 0 },
    accentColor: '#6EE7B7',
    symbol: '木',
  },
  SUMMER: {
    id: 'SUMMER',
    label: '여름',
    hanja: '夏',
    weatherFlavor: '열기가 솟구치는 화공의 계절',
    tacticalBonusLabel: '화(火) 계책 +5% · 진군 기세',
    combatEffect: { healPct: 0, firePct: 5, waterPct: 0, defPct: 0, goldPct: 0 },
    accentColor: '#FB923C',
    symbol: '火',
  },
  AUTUMN: {
    id: 'AUTUMN',
    label: '가을',
    hanja: '秋',
    weatherFlavor: '풍요로운 군량과 결실의 계절',
    tacticalBonusLabel: '전리품 금화 +5% · 군량 풍작',
    combatEffect: { healPct: 0, firePct: 0, waterPct: 0, defPct: 0, goldPct: 5 },
    accentColor: '#F5C469',
    symbol: '金',
  },
  WINTER: {
    id: 'WINTER',
    label: '겨울',
    hanja: '冬',
    weatherFlavor: '혹한이 감도는 수성의 계절',
    tacticalBonusLabel: '수(水) 계책 +5% · 방어 +3%',
    combatEffect: { healPct: 0, firePct: 0, waterPct: 5, defPct: 3, goldPct: 0 },
    accentColor: '#7DD3FC',
    symbol: '水',
  },
};

export function getThreeKingdomsSeason(totalDays: number): SeasonInfo {
  const safeDay = Math.max(1, Math.floor(Number.isFinite(totalDays) ? totalDays : 1));
  const zeroBased = safeDay - 1;
  const year = 190 + Math.floor(zeroBased / 360);
  const dayOfYear = zeroBased % 360;
  const month = 1 + Math.floor(dayOfYear / 30);
  const dayOfMonth = 1 + (dayOfYear % 30);

  let seasonId: SeasonId = 'SPRING';
  if (month >= 4 && month <= 6) seasonId = 'SUMMER';
  else if (month >= 7 && month <= 9) seasonId = 'AUTUMN';
  else if (month >= 10) seasonId = 'WINTER';

  const eraOffset = Math.max(1, year - 189);
  const def = SEASON_DEFS[seasonId];

  return {
    ...def,
    year,
    month,
    dayOfMonth,
    totalDay: safeDay,
    eraLabel: `건안 원년 기점 제${eraOffset}년 · ${year}년 ${month}월 ${dayOfMonth}일`,
  };
}

// ============================================================================
// Warlord Command Rank (군웅 위명 등급 1~12)
// ============================================================================

export interface WarlordRankDef {
  level: number;
  title: string;
  hanja: string;
  minPoints: number;
  accentColor: string;
  perkLabel: string;
}

export const WARLORD_RANKS: WarlordRankDef[] = [
  { level: 1, title: '의용대장', hanja: '義勇隊長', minPoints: 0, accentColor: '#9CA3AF', perkLabel: '군웅의 첫 깃발' },
  { level: 2, title: '교위', hanja: '校尉', minPoints: 80, accentColor: '#A3E635', perkLabel: '기본 편제 운용' },
  { level: 3, title: '편장군', hanja: '偏將軍', minPoints: 180, accentColor: '#34D399', perkLabel: '유격 전술 해금 감각' },
  { level: 4, title: '비장군', hanja: '裨將軍', minPoints: 320, accentColor: '#38BDF8', perkLabel: '연계 진형 숙련' },
  { level: 5, title: '중랑장', hanja: '中郎將', minPoints: 500, accentColor: '#60A5FA', perkLabel: '중원 명망 형성' },
  { level: 6, title: '진동장군', hanja: '鎭東將軍', minPoints: 740, accentColor: '#818CF8', perkLabel: '방면군 총괄 지휘' },
  { level: 7, title: '정서장군', hanja: '征西將軍', minPoints: 1050, accentColor: '#A78BFA', perkLabel: '정예 군단장 반열' },
  { level: 8, title: '거기장군', hanja: '車騎將軍', minPoints: 1450, accentColor: '#E879F9', perkLabel: '천하 명장의 반열' },
  { level: 9, title: '대사마', hanja: '大司馬', minPoints: 1950, accentColor: '#FB923C', perkLabel: '삼군 총사령' },
  { level: 10, title: '승상', hanja: '丞相', minPoints: 2600, accentColor: '#F59E0B', perkLabel: '문무겸전 국정 총괄' },
  { level: 11, title: '패왕', hanja: '覇王', minPoints: 3400, accentColor: '#F87171', perkLabel: '만인을 호령하는 패업' },
  { level: 12, title: '천하제일패자', hanja: '天下第一', minPoints: 4500, accentColor: '#FDE047', perkLabel: '난세를 평정한 군주' },
];

export interface WarlordRankProgress {
  points: number;
  current: WarlordRankDef;
  next: WarlordRankDef | null;
  progressPct: number;
  pointsToNext: number;
}

export function evaluateWarlordRank(input: {
  wins?: number;
  heroCount?: number;
  avgHeroLevel?: number;
  bestTowerFloor?: number;
  achievementsUnlocked?: number;
  capturedRegions?: number;
  totalDay?: number;
}): WarlordRankProgress {
  const wins = Math.max(0, Math.floor(input.wins ?? 0));
  const heroCount = Math.max(0, Math.floor(input.heroCount ?? 0));
  const avgHeroLevel = Math.max(1, Number.isFinite(input.avgHeroLevel ?? 1) ? input.avgHeroLevel ?? 1 : 1);
  const bestTowerFloor = Math.max(0, Math.floor(input.bestTowerFloor ?? 0));
  const achievementsUnlocked = Math.max(0, Math.floor(input.achievementsUnlocked ?? 0));
  const capturedRegions = Math.max(0, Math.floor(input.capturedRegions ?? 0));
  const totalDay = Math.max(1, Math.floor(input.totalDay ?? 1));

  const points = Math.round(
    wins * 14 +
      heroCount * 12 +
      avgHeroLevel * 8 +
      bestTowerFloor * 18 +
      achievementsUnlocked * 22 +
      capturedRegions * 45 +
      Math.min(120, Math.floor(totalDay / 5))
  );

  let current = WARLORD_RANKS[0];
  let next: WarlordRankDef | null = null;
  for (let i = 0; i < WARLORD_RANKS.length; i++) {
    if (points >= WARLORD_RANKS[i].minPoints) {
      current = WARLORD_RANKS[i];
      next = WARLORD_RANKS[i + 1] ?? null;
    }
  }

  const progressPct = next
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(((points - current.minPoints) / Math.max(1, next.minPoints - current.minPoints)) * 100)
        )
      )
    : 100;

  return {
    points,
    current,
    next,
    progressPct,
    pointsToNext: next ? Math.max(0, next.minPoints - points) : 0,
  };
}

// ============================================================================
// Battle Performance Rating & MVP Summary (S+ / S / A / B / C)
// ============================================================================

export type BattlePerformanceGrade = 'S+' | 'S' | 'A' | 'B' | 'C';

export interface BattlePerformanceEvaluation {
  grade: BattlePerformanceGrade;
  score: number;
  label: string;
  accentColor: string;
  survivalRatePct: number;
  turnEfficiencyLabel: string;
  highlightNote: string;
}

export function evaluateBattlePerformance(input: {
  victory: boolean;
  turns: number;
  alliesAlive: number;
  alliesTotal: number;
  comboCount?: number;
  critCount?: number;
  totalDamage?: number;
}): BattlePerformanceEvaluation {
  const safeTotal = Math.max(1, Math.floor(input.alliesTotal || 1));
  const safeAlive = Math.max(0, Math.min(safeTotal, Math.floor(input.alliesAlive || 0)));
  const survivalRatePct = Math.round((safeAlive / safeTotal) * 100);
  const turns = Math.max(1, Math.floor(input.turns || 1));
  const combo = Math.max(0, Math.floor(input.comboCount ?? 0));
  const crits = Math.max(0, Math.floor(input.critCount ?? 0));

  if (!input.victory) {
    return {
      grade: 'C',
      score: Math.max(15, Math.round(survivalRatePct * 0.3 + Math.min(25, combo * 4))),
      label: '고전 끝에 퇴각',
      accentColor: '#F87171',
      survivalRatePct,
      turnEfficiencyLabel: `${turns}턴 교전`,
      highlightNote: '진형과 상성을 재정비하여 재도전하세요.',
    };
  }

  let score = 42;
  score += Math.round((survivalRatePct / 100) * 32);
  score += turns <= 3 ? 18 : turns <= 5 ? 14 : turns <= 8 ? 9 : turns <= 12 ? 4 : 0;
  score += Math.min(10, combo * 2);
  score += Math.min(6, crits);
  score = Math.max(0, Math.min(108, score));

  const turnEfficiencyLabel =
    turns <= 3 ? `속전속결 (${turns}턴)` : turns <= 6 ? `신속 제압 (${turns}턴)` : `지구전 승리 (${turns}턴)`;

  if (score >= 96) {
    return {
      grade: 'S+',
      score,
      label: '신기묘산 완승',
      accentColor: '#FDE047',
      survivalRatePct,
      turnEfficiencyLabel,
      highlightNote: '압도적인 지휘로 피해를 최소화하며 적진을 분쇄했습니다.',
    };
  }
  if (score >= 86) {
    return {
      grade: 'S',
      score,
      label: '명장급 대승',
      accentColor: '#F5B041',
      survivalRatePct,
      turnEfficiencyLabel,
      highlightNote: '우수한 생존율과 전술 연계로 승기를 확실히 굳혔습니다.',
    };
  }
  if (score >= 74) {
    return {
      grade: 'A',
      score,
      label: '안정적 승리',
      accentColor: '#6EE7B7',
      survivalRatePct,
      turnEfficiencyLabel,
      highlightNote: '탄탄한 전력 운용으로 임무를 성공적으로 완수했습니다.',
    };
  }
  if (score >= 60) {
    return {
      grade: 'B',
      score,
      label: '격전 끝 승전',
      accentColor: '#7DD3FC',
      survivalRatePct,
      turnEfficiencyLabel,
      highlightNote: '치열한 공방전 끝에 전장을 장악했습니다.',
    };
  }
  return {
    grade: 'C',
    score,
    label: '신승',
    accentColor: '#D1D5DB',
    survivalRatePct,
    turnEfficiencyLabel,
    highlightNote: '피해가 컸습니다. 보급과 병종 배치를 점검하세요.',
  };
}

// ============================================================================
// Battle Kill-Streak & Momentum Titles
// ============================================================================

export function getKillStreakTitle(streak: number): { label: string; color: string } | null {
  if (streak >= 8) return { label: '천하무적', color: '#FDE047' };
  if (streak >= 6) return { label: '무쌍난무', color: '#FB7185' };
  if (streak >= 4) return { label: '만부부당', color: '#FB923C' };
  if (streak >= 3) return { label: '일당백', color: '#F5B041' };
  if (streak >= 2) return { label: '연전연승', color: '#38BDF8' };
  if (streak === 1) return { label: '선봉 돌파', color: '#6EE7B7' };
  return null;
}

// ============================================================================
// Hero RPG Archetype Title Resolver
// ============================================================================

export interface HeroArchetypeInfo {
  id: 'VANGUARD' | 'STRATEGIST' | 'MARKSMAN' | 'CAVALRY' | 'GUARDIAN' | 'CELESTIAL' | 'COMMANDER';
  label: string;
  accentColor: string;
  description: string;
}

export function resolveHeroArchetype(hero: HeroInstance): HeroArchetypeInfo {
  const tpl = HERO_TEMPLATES[hero.id];
  const troopFamily: TroopFamily = TROOP_CLASSES[hero.troopClass]?.family ?? 'GUARDIAN';
  const tier = hero.promotionTier ?? 0;

  if (tier >= 5) {
    return {
      id: 'CELESTIAL',
      label: '천명 영웅',
      accentColor: '#22D3EE',
      description: '난세를 뒤흔드는 EX 각성 지휘관',
    };
  }
  if (troopFamily === 'STRATEGIST') {
    return {
      id: 'STRATEGIST',
      label: '군사·책사',
      accentColor: '#A78BFA',
      description: '계책과 치유로 전황을 설계하는 지략가',
    };
  }
  if (troopFamily === 'ARCHER') {
    return {
      id: 'MARKSMAN',
      label: '신궁·사수',
      accentColor: '#38BDF8',
      description: '원거리에서 적의 핵심을 저격하는 화력가',
    };
  }
  if (troopFamily === 'CAVALRY') {
    return {
      id: 'CAVALRY',
      label: '질풍 기병',
      accentColor: '#F59E0B',
      description: '높은 기동력으로 적진을 돌파하는 충격대',
    };
  }
  if (troopFamily === 'SPEAR') {
    return {
      id: 'VANGUARD',
      label: '선봉 맹장',
      accentColor: '#FB923C',
      description: '기병을 저지하고 전열을 뚫는 창병 정예',
    };
  }
  if (tpl && tpl.baseGrade === 'EX') {
    return {
      id: 'COMMANDER',
      label: '통솔 명장',
      accentColor: '#F5C469',
      description: '공수 전반의 중심을 잡는 핵심 지휘관',
    };
  }
  return {
    id: 'GUARDIAN',
    label: '철벽 수장',
    accentColor: '#6EE7B7',
    description: '전열을 굳건히 지키며 반격하는 방패 전력',
  };
}

// ============================================================================
// Daily Military Omen (오늘의 군점 / 점괘)
// ============================================================================

export interface DailyOmenInfo {
  id: string;
  grade: '대길' | '상길' | '중길' | '평길';
  title: string;
  guidance: string;
  recommendedFocus: 'BATTLE' | 'CITADEL' | 'TRAINING' | 'RECRUIT';
  recommendedLabel: string;
  accentColor: string;
}

const DAILY_OMENS: DailyOmenInfo[] = [
  {
    id: 'omen_fire_wind',
    grade: '대길',
    title: '동남풍이 부는 날',
    guidance: '화공과 계책의 기운이 높습니다. 정예 전장과 월드 보스 도전에 좋은 흐름입니다.',
    recommendedFocus: 'BATTLE',
    recommendedLabel: '출전 권장',
    accentColor: '#FDE047',
  },
  {
    id: 'omen_iron_forge',
    grade: '상길',
    title: '대장간 쇠소리 울리는 날',
    guidance: '내정과 제작의 기세가 왕성합니다. 치소 업그레이드와 병장기 단조에 적합합니다.',
    recommendedFocus: 'CITADEL',
    recommendedLabel: '치소 내정 권장',
    accentColor: '#FB923C',
  },
  {
    id: 'omen_dragon_drill',
    grade: '상길',
    title: '청룡이 연병장에 깃든 날',
    guidance: '장수들의 수련 몰입도가 높습니다. 훈련장과 진형 숙련도를 끌어올리세요.',
    recommendedFocus: 'TRAINING',
    recommendedLabel: '훈련장 권장',
    accentColor: '#6EE7B7',
  },
  {
    id: 'omen_banner_recruit',
    grade: '대길',
    title: '인재가 깃발 아래 모이는 날',
    guidance: '인연과 등용의 운이 따릅니다. 등용과 장수 교류로 결속을 다지기 좋습니다.',
    recommendedFocus: 'RECRUIT',
    recommendedLabel: '등용·교류 권장',
    accentColor: '#38BDF8',
  },
  {
    id: 'omen_steady_fort',
    grade: '평길',
    title: '성벽이 흔들림 없는 날',
    guidance: '방어와 보급을 다져 두면 다음 대승의 발판이 됩니다. 병종과 창고를 점검하세요.',
    recommendedFocus: 'CITADEL',
    recommendedLabel: '전력 정비 권장',
    accentColor: '#C4B5FD',
  },
  {
    id: 'omen_swift_cavalry',
    grade: '중길',
    title: '천리마가 바람을 가르는 날',
    guidance: '기동 전술과 단판 승부에 유리합니다. 일기토나 속전속결 원정에 도전하세요.',
    recommendedFocus: 'BATTLE',
    recommendedLabel: '일기토·원정 권장',
    accentColor: '#F5B041',
  },
];

export function getDailyMilitaryOmen(totalDays: number): DailyOmenInfo {
  const safeDay = Math.max(1, Math.floor(Number.isFinite(totalDays) ? totalDays : 1));
  const idx = (safeDay * 7 + 3) % DAILY_OMENS.length;
  return DAILY_OMENS[idx];
}

// ============================================================================
// Team Balance & 5-Element Coverage Analyzer
// ============================================================================

export interface TeamBalanceAnalysis {
  deployedCount: number;
  elementCoverageCount: number;
  coveredElements: ElementType[];
  missingElements: ElementType[];
  frontlineCount: number;
  backlineCount: number;
  strategistCount: number;
  avgLevel: number;
  balanceLabel: '황금 편성' | '우수 편성' | '균형 양호' | '보완 필요';
  tips: string[];
}

const ALL_ELEMENTS: ElementType[] = ['WOOD', 'FIRE', 'EARTH', 'METAL', 'WATER'];

export function analyzeDeployedTeamBalance(
  roster: Record<string, HeroInstance>,
  deployedIds: string[]
): TeamBalanceAnalysis {
  const team = deployedIds
    .map((id) => roster[id])
    .filter((h): h is HeroInstance => Boolean(h));

  const elementSet = new Set<ElementType>();
  let frontlineCount = 0;
  let backlineCount = 0;
  let strategistCount = 0;
  let levelSum = 0;

  for (const h of team) {
    const tpl = HERO_TEMPLATES[h.id];
    const elem = tpl?.element ?? 'EARTH';
    elementSet.add(elem);
    const family = TROOP_CLASSES[h.troopClass]?.family ?? 'GUARDIAN';
    if (family === 'GUARDIAN' || family === 'SPEAR' || family === 'CAVALRY') {
      frontlineCount += 1;
    } else {
      backlineCount += 1;
    }
    if (family === 'STRATEGIST') strategistCount += 1;
    levelSum += h.level || 1;
  }

  const coveredElements = ALL_ELEMENTS.filter((el) => elementSet.has(el));
  const missingElements = ALL_ELEMENTS.filter((el) => !elementSet.has(el));
  const avgLevel = team.length > 0 ? Math.round((levelSum / team.length) * 10) / 10 : 0;

  const tips: string[] = [];
  if (team.length < 4) tips.push('출전 슬롯을 채워 연계 효과를 높이세요.');
  if (frontlineCount === 0 && team.length > 0) tips.push('전열(방패·창·기병) 장수를 최소 1명 배치하세요.');
  if (backlineCount === 0 && team.length > 0) tips.push('원거리(궁병) 또는 책사 장수를 더하면 화력과 치유가 안정됩니다.');
  if (strategistCount === 0 && team.length >= 3) tips.push('책사 병종이 있으면 계책·회복·정화 대응이 한결 수월합니다.');
  if (missingElements.length >= 3 && team.length >= 3) {
    tips.push('오행 속성을 고르게 조합하면 상성 대처력이 크게 향상됩니다.');
  }
  if (tips.length === 0 && team.length > 0) {
    tips.push('전열·후열·오행 균형이 뛰어난 편성입니다. 진형과 장비만 맞춰 출정하세요.');
  }

  let balanceLabel: TeamBalanceAnalysis['balanceLabel'] = '보완 필요';
  if (team.length >= 4 && frontlineCount >= 1 && backlineCount >= 1 && coveredElements.length >= 4) {
    balanceLabel = '황금 편성';
  } else if (team.length >= 3 && frontlineCount >= 1 && backlineCount >= 1 && coveredElements.length >= 3) {
    balanceLabel = '우수 편성';
  } else if (team.length >= 2 && (frontlineCount >= 1 || backlineCount >= 1)) {
    balanceLabel = '균형 양호';
  }

  return {
    deployedCount: team.length,
    elementCoverageCount: coveredElements.length,
    coveredElements,
    missingElements,
    frontlineCount,
    backlineCount,
    strategistCount,
    avgLevel,
    balanceLabel,
    tips,
  };
}

// ============================================================================
// Relationship Mood & Loyalty Descriptor
// ============================================================================

export function getBondAffinityMood(affinity: number): { label: string; color: string } {
  const a = Math.max(0, Math.floor(Number.isFinite(affinity) ? affinity : 0));
  if (a >= 90) return { label: '생사여탈의 의', color: '#FDE047' };
  if (a >= 70) return { label: '의형제 결속', color: '#F59E0B' };
  if (a >= 50) return { label: '깊은 신뢰', color: '#6EE7B7' };
  if (a >= 30) return { label: '전우애 형성', color: '#38BDF8' };
  if (a >= 10) return { label: '안면 교류', color: '#A5B4FC' };
  return { label: '교류 전', color: '#9CA3AF' };
}

// ============================================================================
// Resource Prosperity Status (Non-hue-only explicit state labels)
// ============================================================================

export function getResourceHealthStatus(
  gold: number,
  grain: number
): { label: string; status: 'ABUNDANT' | 'STABLE' | 'CAUTION' | 'CRITICAL'; color: string } {
  const g = Math.max(0, gold);
  const f = Math.max(0, grain);
  if (g >= 5000 && f >= 1200) {
    return { label: '국고 풍족', status: 'ABUNDANT', color: '#FDE047' };
  }
  if (g >= 1500 && f >= 400) {
    return { label: '군수 안정', status: 'STABLE', color: '#6EE7B7' };
  }
  if (g >= 400 && f >= 120) {
    return { label: '보급 유의', status: 'CAUTION', color: '#FBBF24' };
  }
  return { label: '군수 긴급', status: 'CRITICAL', color: '#F87171' };
}

// ============================================================================
// Context-Aware Battle Tactical Tip Selector
// ============================================================================

export function getContextBattleTip(input: {
  turn: number;
  lowHpAlliesCount: number;
  enemyBossPresent: boolean;
  weatherLabel?: string;
  autoBattle?: boolean;
}): string {
  if (input.autoBattle) {
    return '자동 전투 진행 중 — A 키로 수동 지휘로 전환하거나 F 키로 전투 속도를 조절할 수 있습니다.';
  }
  if (input.lowHpAlliesCount >= 2) {
    return '위험 아군 다수 — 치유·정화 계책이나 방어형 진형 전환으로 손실을 먼저 줄이세요.';
  }
  if (input.enemyBossPresent && input.turn === 1) {
    return '적 수장 출현 — 오행 상성과 디버프·집중 일점사로 초기 기세를 꺾으세요.';
  }
  if (input.lowHpAlliesCount === 1) {
    return '부상 아군 확인 — 후열로 물려 생존시키면 최종 전과 등급(S/S+)이 크게 오릅니다.';
  }
  if (input.weatherLabel) {
    return `현재 기상(${input.weatherLabel}) — 계절·기상과 호응하는 속성 스킬을 우선 활용하세요.`;
  }
  if (input.turn >= 6) {
    return '장기전 진입 — SP 회복·연계기 타이밍을 모아 적 핵심 부대부터 각개격파하세요.';
  }
  return '단축키 안내 — Space(턴 종료) · A(자동 전투) · F(배속 전환) · Esc(창 닫기)';
}

// ============================================================================
// Keyboard Shortcut Registry (Single Source of Truth)
// ============================================================================

export interface KeyboardShortcutItem {
  key: string;
  label: string;
  scope: '전역' | '전투';
}

export const KEYBOARD_SHORTCUTS: KeyboardShortcutItem[] = [
  { key: '1', label: '출전', scope: '전역' },
  { key: '2', label: '시나리오', scope: '전역' },
  { key: '3', label: '치소', scope: '전역' },
  { key: '4', label: '훈련장', scope: '전역' },
  { key: '5', label: '장수', scope: '전역' },
  { key: '6', label: '병종', scope: '전역' },
  { key: '7', label: '창고', scope: '전역' },
  { key: '8', label: '교류', scope: '전역' },
  { key: '9', label: '도감', scope: '전역' },
  { key: 'P', label: '군주 현황·패치 노트', scope: '전역' },
  { key: 'N', label: '날짜·시간별 패치노트', scope: '전역' },
  { key: 'B', label: '군주 참모실 브리핑', scope: '전역' },
  { key: 'L', label: '전쟁 일지·저장', scope: '전역' },
  { key: 'Q', label: '임무·업적', scope: '전역' },
  { key: 'G', label: '전술 가이드', scope: '전역' },
  { key: 'M', label: '효과음 음소거 전환', scope: '전역' },
  { key: 'Esc', label: '열린 창 닫기', scope: '전역' },
  { key: 'Space', label: '전투 턴 종료', scope: '전투' },
  { key: 'A', label: '자동 전투 전환', scope: '전투' },
  { key: 'F', label: '전투 배속 전환', scope: '전투' },
];

// ============================================================================
// 2026 Patch Log Registry (60 Verified Improvements)
// ============================================================================

export type PatchCategory = '전투·VFX' | '오디오' | 'UI·UX' | 'RPG·육성' | '안정성·성능';

export interface PatchNoteEntry {
  id: number;
  category: PatchCategory;
  title: string;
  detail: string;
}

export const PATCH_NOTES_2026: PatchNoteEntry[] = [
  // 전투·VFX (14)
  { id: 1, category: '전투·VFX', title: '수묵 검기(INK_SLASH) 스킬 VFX 추가', detail: '묵향 궤적과 날카로운 칼날 파편을 표현하는 신규 SVG 스킬 이펙트 도입' },
  { id: 2, category: '전투·VFX', title: '용성 포효(DRAGON_ROAR) 스킬 VFX 추가', detail: '황금빛 원형 파동과 충격 고리로 궁극기 위용 강화' },
  { id: 3, category: '전투·VFX', title: '옥새 직인(SEAL_STAMP) 스킬 VFX 추가', detail: '군령·책략·강화 계열 발동 시 전장에 황금 직인 잔상 연출' },
  { id: 4, category: '전투·VFX', title: '천뢰 낙하(THUNDER_STRIKE) 스킬 VFX 추가', detail: '뇌전 번개 궤적과 강렬한 코어 플래시 타격 연출' },
  { id: 5, category: '전투·VFX', title: '전투 궤적 색각 접근성 강화', detail: '색상 외 점선·이중선·화살깃·초승달 실루엣으로 궤적 구분 가능' },
  { id: 6, category: '전투·VFX', title: '전과 등급(S+/S/A/B/C) 평가 시스템', detail: '생존율·턴 효율·연계·치명타를 종합해 승패 화면에 전과 등급 표시' },
  { id: 7, category: '전투·VFX', title: '연속 격파 기세 칭호(선봉 돌파~천하무적)', detail: '연승·연격 단계에 따라 전장 칭호와 강조 색상 산출' },
  { id: 8, category: '전투·VFX', title: '상황 맞춤형 전술 팁 바 도입', detail: '부상 아군 수·보스 출현·기상·턴 수에 맞는 실시간 조언 표시' },
  { id: 9, category: '전투·VFX', title: '전투 키보드 단축키 지원', detail: 'Space(턴 종료), A(자동 전환), F(배속 전환) 입력 포커스 보호 적용' },
  { id: 10, category: '전투·VFX', title: '타격 피격감 및 후광 애니메이션 보강', detail: '수묵 슬래시·직인 낙하·뇌격·황금 깃발 키프레임 추가' },
  { id: 11, category: '전투·VFX', title: '저체력 아군 경고 연출 가독성 개선', detail: '색상 의존을 줄이고 수치·테두리·텍스트로 위급 상태 명확히 표기' },
  { id: 12, category: '전투·VFX', title: '기상·계절 상성 안내 연동', detail: '전투 중 현재 계절 보너스를 팁과 현황판에 자연스럽게 반영' },
  { id: 13, category: '전투·VFX', title: '전투 대미지 텍스트 윤곽선 시인성 강화', detail: '화염·폭풍 VFX 위에서도 숫자가 선명히 읽히도록 대비 보정' },
  { id: 14, category: '전투·VFX', title: '전투 타일 호버 깊이감 및 포커스 정리', detail: '선택·대상 지정 타일의 시각 위계를 정돈해 오클릭 방지' },

  // 오디오 (10)
  { id: 15, category: '오디오', title: '동양 5음계 효과음 16종 신규 합성', detail: '옥새·두루마리·금화·대장간·활시위·방패·기병·턴차임 등 추가' },
  { id: 16, category: '오디오', title: '효과음 음소거 상태 영구 저장', detail: 'localStorage에 설정을 보존해 재접속 시에도 음소거 유지' },
  { id: 17, category: '오디오', title: 'SFX 볼륨 슬라이더(0~100%) 제어', detail: '마스터 게인 노드와 컴프레서를 통한 동적 음량 조절' },
  { id: 18, category: '오디오', title: '컴프레서 기반 클리핑 방지 적용', detail: '연타 스킬·폭발음 동시 재생 시 찢어짐 없는 출력 확보' },
  { id: 19, category: '오디오', title: '연속 타격 미세 피치 변주', detail: '동일 효과음 반복 시 자연스러운 음높이 변화로 몰입감 증대' },
  { id: 20, category: '오디오', title: '다층 징(Gong) 및 북 공명 강화', detail: '치명타·궁극기·승리 사운드에 저음 타격과 배음 레이어 보강' },
  { id: 21, category: '오디오', title: '5음계 가야금·고쟁이풍 앰비언트 BGM 엔진', detail: '토글 가능한 프로시저럴 배경음악 합성기 신규 내장' },
  { id: 22, category: '오디오', title: 'BGM 전용 볼륨 및 자동 일시정지', detail: '브라우저 탭 비활성화 시 자동으로 BGM을 멈춰 피로도 방지' },
  { id: 23, category: '오디오', title: '모바일·iFrame 자동 오디오 잠금 해제', detail: '첫 사용자 상호작용 시 안전하게 AudioContext 활성화' },
  { id: 24, category: '오디오', title: '탭 전환·창 열기·실패 UI 피드백음 연결', detail: '주요 내비게이션과 모달에 은은한 촉각 사운드 적용' },

  // UI·UX (14)
  { id: 25, category: 'UI·UX', title: '군주 현황 & 2026 패치 노트 허브 모달', detail: '위명 등급·계절·군점·오디오·단축키·편성 분석·패치 로그 통합 제공' },
  { id: 26, category: 'UI·UX', title: 'RPG 토스트 알림 스택 시스템', detail: '등급별 아이콘·진행 바·클릭 닫기를 지원하는 비차단 알림 UI' },
  { id: 27, category: 'UI·UX', title: '상단 헤더 군주 위명·계절·오디오 퀵바', detail: '한 줄로 정돈된 정보 바에서 계절·위명·BGM/SFX 즉시 제어' },
  { id: 28, category: 'UI·UX', title: '전역 키보드 단축키(1~9, P, L, Q, G, M, Esc)', detail: '마우스 없이도 모든 주요 화면과 모달을 신속하게 전환' },
  { id: 29, category: 'UI·UX', title: '실시간 자동 저장 시각 표시기', detail: '실제 저장 갱신 시각을 조용한 문구로 헤더에 표시' },
  { id: 30, category: 'UI·UX', title: '네비게이션 접근성(aria-current) 강화', detail: '현재 활성 탭과 버튼 상태를 스크린리더·키보드에 정확히 전달' },
  { id: 31, category: 'UI·UX', title: '전역 포커스 링(임페리얼 골드) 정비', detail: '모든 대화형 요소에 고대비 :focus-visible 윤곽선 적용' },
  { id: 32, category: 'UI·UX', title: '버튼 촉각 마이크로 피드백(.rpg-btn-press)', detail: '140ms 이내 부드러운 눌림 감각과 컴포지터 전용 전환' },
  { id: 33, category: 'UI·UX', title: '임페리얼 비네트·미세 질감 배경 레이어', detail: '레이아웃 비용 없는 CSS 기반 시네마틱 프레임 깊이감 부여' },
  { id: 34, category: 'UI·UX', title: '지연 로딩 화면 수묵 문장 폴백 개선', detail: '탭 전환 시 갑작스러운 빈 화면 대신 우아한 인장 로딩 연출' },
  { id: 35, category: 'UI·UX', title: '모바일 theme-color 메타 태그 최적화', detail: '상단 상태바를 게임 톤(#111317)과 일체화해 몰입감 향상' },
  { id: 36, category: 'UI·UX', title: '장수 초상화 키보드 조작 및 폴백 개선', detail: '클릭 가능한 초상화에 role/tabIndex/Enter·Space 조작 지원' },
  { id: 37, category: 'UI·UX', title: 'SmartImg 범용 대체 그래픽 폴백 추가', detail: '이미지 로드 실패 시에도 빈 박스 없이 정돈된 대체 UI 유지' },
  { id: 38, category: 'UI·UX', title: '패치 로그 카테고리 필터(5종) 구현', detail: '전투·오디오·UI·RPG·안정성 분야별로 60개 패치 내역 열람 가능' },

  // RPG·육성 (14)
  { id: 39, category: 'RPG·육성', title: '삼국지 사계절(봄·여름·가을·겨울) 시스템', detail: '진행 일수에 따라 연·월·일·계절과 계절별 전술/경제 효과 계산' },
  { id: 40, category: 'RPG·육성', title: '군웅 위명 12등급 승급 체계', detail: '의용대장부터 천하제일패자까지 전적·병력·업적·통일도 종합 평가' },
  { id: 41, category: 'RPG·육성', title: '오늘의 군점(길흉 점괘) 시스템', detail: '인게임 날짜별 결정론적 군점과 추천 활동(출전/치소/훈련/등용)' },
  { id: 42, category: 'RPG·육성', title: '출전 부대 오행·전열·책사 균형 분석기', detail: '황금/우수/양호/보완 필요 판정 및 맞춤형 편성 조언 제공' },
  { id: 43, category: 'RPG·육성', title: '장수 RPG 아키타입(역할군) 판별기', detail: '천명/책사/신궁/질풍 기병/선봉 맹장/철벽 수장 자동 분류' },
  { id: 44, category: 'RPG·육성', title: '인연 친밀도 서사 등급 문구 확장', detail: '교류 전부터 생사여탈의 의까지 몰입감 높은 관계 표현 제공' },
  { id: 45, category: 'RPG·육성', title: '국고·군량 건전성 지표(4단계) 추가', detail: '국고 풍족~군수 긴급까지 색상과 텍스트를 함께 표시' },
  { id: 46, category: 'RPG·육성', title: '장수단 화면 편성 균형 요약 바 추가', detail: '출전 인원·오행 커버리지·전/후열 구성을 즉시 확인' },
  { id: 47, category: 'RPG·육성', title: '치소 화면 계절 내정 안내 연동', detail: '현재 계절의 기상 분위기와 전술·경제 이점을 상단에 표시' },
  { id: 48, category: 'RPG·육성', title: '일기토 전장 오디오 연출 보강', detail: '도전·진입 시 북소리·옥새·금속 충돌 사운드 싱크 개선' },
  { id: 49, category: 'RPG·육성', title: '위명 다음 등급까지 남은 수치·진행률 바', detail: '성취 목표가 한눈에 보이도록 실시간 백분율 표시' },
  { id: 50, category: 'RPG·육성', title: '오행 미보유 속성 즉시 표시', detail: '편성에서 빠져 있는 속성을 명확히 알려 상성 보완 유도' },
  { id: 51, category: 'RPG·육성', title: 'EX/명장 초상화 오라 시머 효과', detail: '고등급 장수 카드에 은은한 광택 호버 연출 추가' },
  { id: 52, category: 'RPG·육성', title: '기상·계절 연계 전투 전략 안내 통합', detail: '전황에 맞춰 활용할 속성과 대응 팁을 자연스럽게 안내' },

  // 안정성·성능 (8)
  { id: 53, category: '안정성·성능', title: '전역 React ErrorBoundary 보호막 구축', detail: '예기치 못한 렌더링 오류 시 백지 화면 대신 안전한 복구 UI 제공' },
  { id: 54, category: '안정성·성능', title: 'prefers-reduced-motion 전면 준수', detail: '신규 전투·초상화·배너 애니메이션 모두 모션 축소 환경 대응' },
  { id: 55, category: '안정성·성능', title: '컴포지터 전용 애니메이션 규율 유지', detail: 'transform/opacity/filter 위주로 프레임 드롭 최소화' },
  { id: 56, category: '안정성·성능', title: '신규 2026 RPG 모듈 단위 테스트 추가', detail: '계절·위명·전과등급·군점·편성분석·패치로그 등 전수 검증' },
  { id: 57, category: '안정성·성능', title: '기존 15개 테스트 스위트 무손실 호환', detail: '전투 수학·저장 복구·훈련·경제 로직 회귀 없음 검증' },
  { id: 58, category: '안정성·성능', title: 'bun.lock 정리 및 npm 환경 정규화', detail: 'Node.js 22·Vite 8·포트 3000 환경 안정화 완료' },
  { id: 59, category: '안정성·성능', title: '저장 호환성 100% 보존(무파괴 패치)', detail: '기존 localStorage 세이브 구조를 변경하지 않고 기능 확장' },
  { id: 60, category: '안정성·성능', title: '단축키 입력 포커스 충돌 방지 가드', detail: '검색창·입력창 작성 중에는 단축키가 오작동하지 않도록 차단' },
];
