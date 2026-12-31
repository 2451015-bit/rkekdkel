import { FormationId, TroopFamily } from '../types/game';

/**
 * Independent Enemy Corps / Doctrine System.
 * Completely decoupled from the player's own barracks/specialRegiments/flags/items system.
 */
export type EnemyCorpsTier = 'MILITIA' | 'REGULAR' | 'ELITE' | 'IMPERIAL' | 'MYTHIC';

export interface EnemyCorpsDef {
  id: string;
  name: string;
  hanja: string;
  crest: string;
  tier: EnemyCorpsTier;
  tierLabel: string;
  color: string;
  darkColor: string;
  lightColor: string;
  trimColor: string;
  textColor: string;
  preferredFamilies: TroopFamily[];
  doctrineTag: string;
  summary: string;
  traits: { name: string; desc: string }[];
  statBonus: {
    atkPct: number;
    defPct: number;
    hpPct: number;
    magPct: number;
    critBonus: number;
    dmgReductionPct: number;
  };
}

export const ENEMY_TIER_LABELS: Record<EnemyCorpsTier, string> = {
  MILITIA: '토벌군',
  REGULAR: '정규군',
  ELITE: '정예군단',
  IMPERIAL: '금위친위',
  MYTHIC: '패왕신군',
};

export const ENEMY_CORPS_DEFS: Record<string, EnemyCorpsDef> = {
  ec_frontier_watch: {
    id: 'ec_frontier_watch',
    name: '관문 수비대',
    hanja: '關門守備隊',
    crest: '守',
    tier: 'MILITIA',
    tierLabel: '토벌군',
    color: '#6B7280',
    darkColor: '#374151',
    lightColor: '#9CA3AF',
    trimColor: '#E5E7EB',
    textColor: '#F9FAFB',
    preferredFamilies: ['GUARDIAN', 'SPEAR'],
    doctrineTag: '방벽 고수',
    summary: '성문과 요충지를 지키는 적 방어 편제입니다. 지형 방어 효율이 높으나 기동력이 낮습니다.',
    traits: [
      { name: '성루 진지', desc: '받는 피해 -4%, 방어 +6%' },
      { name: '수성 규율', desc: '체력 +5% 보정' },
    ],
    statBonus: { atkPct: 0, defPct: 6, hpPct: 5, magPct: 0, critBonus: 0, dmgReductionPct: 4 },
  },
  ec_iron_phalanx: {
    id: 'ec_iron_phalanx',
    name: '적갑 철창대',
    hanja: '赤甲鐵槍隊',
    crest: '槍',
    tier: 'REGULAR',
    tierLabel: '정규군',
    color: '#B4322A',
    darkColor: '#691814',
    lightColor: '#E05B52',
    trimColor: '#FECACA',
    textColor: '#FFF5F5',
    preferredFamilies: ['SPEAR', 'GUARDIAN'],
    doctrineTag: '전열 돌파',
    summary: '장창과 중갑으로 전열을 밀어붙이는 적 정규 군단입니다.',
    traits: [
      { name: '창벽 밀집', desc: '공격 +6%, 방어 +5%' },
      { name: '전선 압박', desc: '체력 +6%' },
    ],
    statBonus: { atkPct: 6, defPct: 5, hpPct: 6, magPct: 0, critBonus: 2, dmgReductionPct: 2 },
  },
  ec_shadow_archers: {
    id: 'ec_shadow_archers',
    name: '흑우 강노군',
    hanja: '黑羽强弩軍',
    crest: '弩',
    tier: 'REGULAR',
    tierLabel: '정규군',
    color: '#2E6A60',
    darkColor: '#163B35',
    lightColor: '#4BA192',
    trimColor: '#B8F0E5',
    textColor: '#F0FDFA',
    preferredFamilies: ['ARCHER'],
    doctrineTag: '집중 제압사격',
    summary: '원거리에서 연사 제압을 수행하는 적 사격 편제입니다.',
    traits: [
      { name: '연노 일제사', desc: '공격 +8%, 치명 +4%' },
      { name: '사거리 경계', desc: '후열 화력 유지' },
    ],
    statBonus: { atkPct: 8, defPct: 2, hpPct: 3, magPct: 2, critBonus: 4, dmgReductionPct: 0 },
  },
  ec_crimson_raiders: {
    id: 'ec_crimson_raiders',
    name: '혈풍 돌격기',
    hanja: '血風突擊騎',
    crest: '騎',
    tier: 'ELITE',
    tierLabel: '정예군단',
    color: '#9A3412',
    darkColor: '#5C1E0A',
    lightColor: '#EA580C',
    trimColor: '#FED7AA',
    textColor: '#FFF7ED',
    preferredFamilies: ['CAVALRY'],
    doctrineTag: '측면 강습',
    summary: '기동 돌격으로 후열을 노리는 적 정예 기병 군단입니다.',
    traits: [
      { name: '철제 강습', desc: '공격 +10%, 치명 +5%' },
      { name: '추격 기세', desc: '체력 +8%, 방어 +4%' },
    ],
    statBonus: { atkPct: 10, defPct: 4, hpPct: 8, magPct: 0, critBonus: 5, dmgReductionPct: 2 },
  },
  ec_arcane_strategists: {
    id: 'ec_arcane_strategists',
    name: '현음 책사영',
    hanja: '玄陰策士營',
    crest: '策',
    tier: 'ELITE',
    tierLabel: '정예군단',
    color: '#4338A8',
    darkColor: '#251E66',
    lightColor: '#7265E3',
    trimColor: '#D6D2FF',
    textColor: '#F5F3FF',
    preferredFamilies: ['STRATEGIST'],
    doctrineTag: '책략 교란',
    summary: '화계와 혼란 계책으로 진형을 흔드는 적 정예 참모 부대입니다.',
    traits: [
      { name: '기문 교란진', desc: '책략 +12%, 치명 +4%' },
      { name: '진법 통찰', desc: '받는 피해 -4%' },
    ],
    statBonus: { atkPct: 2, defPct: 5, hpPct: 5, magPct: 12, critBonus: 4, dmgReductionPct: 4 },
  },
  ec_imperial_guard: {
    id: 'ec_imperial_guard',
    name: '황실 금위군',
    hanja: '皇室禁衛軍',
    crest: '禁',
    tier: 'IMPERIAL',
    tierLabel: '금위친위',
    color: '#7E226B',
    darkColor: '#4A103F',
    lightColor: '#BD46A4',
    trimColor: '#F5D0FE',
    textColor: '#FDF4FF',
    preferredFamilies: ['GUARDIAN', 'CAVALRY', 'SPEAR'],
    doctrineTag: '철혈 친위',
    summary: '적 주장을 호위하는 최정예 금위 편제로 공방이 모두 견고합니다.',
    traits: [
      { name: '금위 결속', desc: '공격 +12%, 방어 +10%, 체력 +12%' },
      { name: '호위 불굴', desc: '받는 피해 -6%, 치명 +6%' },
    ],
    statBonus: { atkPct: 12, defPct: 10, hpPct: 12, magPct: 8, critBonus: 6, dmgReductionPct: 6 },
  },
  ec_overlord_legion: {
    id: 'ec_overlord_legion',
    name: '패왕 신벌군',
    hanja: '覇王神罰軍',
    crest: '覇',
    tier: 'MYTHIC',
    tierLabel: '패왕신군',
    color: '#9F6D13',
    darkColor: '#5B3D08',
    lightColor: '#E5B03B',
    trimColor: '#FEF08A',
    textColor: '#FFFBEB',
    preferredFamilies: ['CAVALRY', 'SPEAR', 'STRATEGIST', 'ARCHER', 'GUARDIAN'],
    doctrineTag: '패도 천벌',
    summary: '최고 난이도 및 보스 직속으로 편성된 적 전용 신군입니다. 특수진형과 시너지를 발휘합니다.',
    traits: [
      { name: '패왕 위압', desc: '공격 +15%, 책략 +12%, 치명 +8%' },
      { name: '신벌 갑주', desc: '방어 +12%, 체력 +16%, 피해 경감 -8%' },
    ],
    statBonus: { atkPct: 15, defPct: 12, hpPct: 16, magPct: 12, critBonus: 8, dmgReductionPct: 8 },
  },
};

export const SPECIAL_FORMATIONS_SET: ReadonlySet<FormationId> = new Set<FormationId>([
  'BAISHUI',
  'BAGUA',
  'HEXAGRAM',
  'IRON_BUCKET',
  'HWARYONG',
  'SAMJAE',
  'TAEGEUK',
]);

export function isSpecialFormation(formationId?: FormationId): boolean {
  return Boolean(formationId && SPECIAL_FORMATIONS_SET.has(formationId));
}

const STANDARD_POOL_LOW: FormationId[] = ['PURSUIT', 'SQUARE', 'FISH', 'CRANE'];
const STANDARD_POOL_MID: FormationId[] = [
  'PURSUIT',
  'SQUARE',
  'FISH',
  'CRANE',
  'ANHANG',
  'ARROW',
  'SNAKE',
  'CRESCENT',
];
const SPECIAL_POOL_TIER3: FormationId[] = ['BAISHUI', 'IRON_BUCKET'];
const SPECIAL_POOL_TIER4: FormationId[] = ['BAISHUI', 'IRON_BUCKET', 'HEXAGRAM', 'SAMJAE'];
const SPECIAL_POOL_TIER5: FormationId[] = [
  'BAISHUI',
  'BAGUA',
  'HEXAGRAM',
  'IRON_BUCKET',
  'HWARYONG',
  'SAMJAE',
  'TAEGEUK',
];

function hashPick(seed: number, len: number): number {
  const n = Math.abs(Math.sin(seed * 12.9898 + 78.233) * 43758.5453123);
  return Math.floor((n - Math.floor(n)) * len) % len;
}

/**
 * Randomizes an enemy unit/mission formation based on stage difficulty.
 * Higher difficulties progressively mix in special formations (특수진형) with matching threat tiers.
 */
export function pickEnemyFormationForDifficulty(
  difficulty: number,
  seed: number,
  unitIndex = 0,
  isBoss = false
): {
  formationId: FormationId;
  isSpecial: boolean;
  tierLabel: string;
  note: string;
} {
  const d = Math.max(1, Math.min(7, Math.round(difficulty || 1)));
  const rollSeed = seed * 37 + unitIndex * 19 + (isBoss ? 101 : 7) + d * 13;
  const specialChance =
    d <= 1 ? 0 : d === 2 ? 0.12 : d === 3 ? 0.35 : d === 4 ? 0.55 : d === 5 ? 0.72 : 0.9;
  const frac = Math.abs(Math.sin(rollSeed * 91.7) * 10000) % 1;

  let formationId: FormationId;
  if (frac < specialChance || (isBoss && d >= 4)) {
    const specialPool =
      d >= 5 ? SPECIAL_POOL_TIER5 : d === 4 ? SPECIAL_POOL_TIER4 : SPECIAL_POOL_TIER3;
    formationId = specialPool[hashPick(rollSeed + 5, specialPool.length)];
  } else {
    const stdPool = d <= 1 ? STANDARD_POOL_LOW : STANDARD_POOL_MID;
    formationId = stdPool[hashPick(rollSeed + 3, stdPool.length)];
  }

  const isSpecial = isSpecialFormation(formationId);
  const tierLabel = isSpecial
    ? d >= 6
      ? '특수진형 · 패왕급'
      : d >= 5
      ? '특수진형 · 극의'
      : d >= 4
      ? '특수진형 · 정예'
      : '특수진형 · 응용'
    : d >= 4
    ? '표준진형 · 숙련'
    : d >= 2
    ? '표준진형 · 정규'
    : '표준진형 · 기본';

  const note = isSpecial
    ? `난이도 ${d}단계 전용 적 특수진형 편성`
    : `난이도 ${d}단계 적 무작위 전술진형 편성`;

  return { formationId, isSpecial, tierLabel, note };
}

/**
 * Assigns an independent Enemy Corps definition strictly based on enemy role, troop family, and difficulty.
 * Never references player regiments, items, or barracks unlocks.
 */
export function resolveEnemyCorps(params: {
  difficulty: number;
  troopFamily: TroopFamily;
  isBoss?: boolean;
  era?: 'THREE_KINGDOMS' | 'ANCIENT_LEGEND';
  seed?: number;
}): EnemyCorpsDef {
  const { difficulty, troopFamily, isBoss, era, seed = 0 } = params;
  const d = Math.max(1, Math.min(7, Math.round(difficulty || 1)));

  if (era === 'ANCIENT_LEGEND' || (isBoss && d >= 5)) {
    return ENEMY_CORPS_DEFS.ec_overlord_legion;
  }
  if (isBoss && d >= 3) {
    return ENEMY_CORPS_DEFS.ec_imperial_guard;
  }
  if (d >= 5 && hashPick(seed + d * 11, 10) >= 6) {
    return ENEMY_CORPS_DEFS.ec_imperial_guard;
  }
  if (troopFamily === 'STRATEGIST' && d >= 2) {
    return ENEMY_CORPS_DEFS.ec_arcane_strategists;
  }
  if (troopFamily === 'CAVALRY' && d >= 2) {
    return ENEMY_CORPS_DEFS.ec_crimson_raiders;
  }
  if (troopFamily === 'ARCHER') {
    return d >= 2 ? ENEMY_CORPS_DEFS.ec_shadow_archers : ENEMY_CORPS_DEFS.ec_frontier_watch;
  }
  if (troopFamily === 'SPEAR') {
    return d >= 2 ? ENEMY_CORPS_DEFS.ec_iron_phalanx : ENEMY_CORPS_DEFS.ec_frontier_watch;
  }
  if (troopFamily === 'GUARDIAN') {
    return d >= 4 ? ENEMY_CORPS_DEFS.ec_iron_phalanx : ENEMY_CORPS_DEFS.ec_frontier_watch;
  }
  return ENEMY_CORPS_DEFS.ec_iron_phalanx;
}

/** Looks up an independent Enemy Corps definition by ID. */
export function resolveEnemyCorpsById(corpsId?: string | null): EnemyCorpsDef | null {
  if (!corpsId) return null;
  return ENEMY_CORPS_DEFS[corpsId] ?? null;
}

/** Returns the independent Enemy Corps flat damage reduction percentage (0..20). */
export function getEnemyCorpsDamageReductionPct(corpsId?: string | null): number {
  const def = resolveEnemyCorpsById(corpsId);
  if (!def) return 0;
  return Math.max(0, Math.min(20, def.statBonus.dmgReductionPct));
}

