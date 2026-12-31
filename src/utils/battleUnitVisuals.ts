import { FormationId } from '../types/game';
import { isMasterEligibleHero } from '../data/gameData';

/**
 * Distinct Shingi (신기) hero IDs designated separately in gameData.ts.
 */
export const SHINGI_HERO_IDS = [
  'xuchu_paladin',
  'diaochan_shingi',
  'tianfeng_shingi',
  'jushou_shingi',
] as const;

const SHINGI_HERO_SET: ReadonlySet<string> = new Set(SHINGI_HERO_IDS);

export function isShingiHeroId(heroId?: string | null): boolean {
  if (!heroId) return false;
  return SHINGI_HERO_SET.has(heroId) || heroId.endsWith('_shingi');
}

export type HeroPrestigeBadge =
  | { kind: 'SHINGI'; label: '신기'; shortLabel: '神'; color: string; bg: string; border: string }
  | { kind: 'MASTER'; label: '명장'; shortLabel: '名'; color: string; bg: string; border: string };

export function getHeroPrestigeBadge(heroId?: string | null, team?: 'ALLY' | 'ENEMY'): HeroPrestigeBadge | null {
  if (!heroId || team === 'ENEMY') return null;
  if (isShingiHeroId(heroId)) {
    return {
      kind: 'SHINGI',
      label: '신기',
      shortLabel: '神',
      color: '#CCFBF1',
      bg: 'rgba(13, 148, 136, 0.94)',
      border: '#5EEAD4',
    };
  }
  if (isMasterEligibleHero(heroId)) {
    return {
      kind: 'MASTER',
      label: '명장',
      shortLabel: '名',
      color: '#FEF3C7',
      bg: 'rgba(161, 98, 7, 0.95)',
      border: '#FCD34D',
    };
  }
  return null;
}

export interface RegimentBannerTheme {
  key: string;
  dark: string;
  main: string;
  light: string;
  trim: string;
  text: string;
  crest: string;
  label: string;
}

/**
 * Distinct, thematically matched colors & single-Hanja crests for EVERY player special regiment (병영/병종).
 * Flags on the battlefield ONLY appear when a general has one of these regiments equipped.
 */
export const SPECIAL_REGIMENT_BANNER_THEMES: Record<string, RegimentBannerTheme> = {
  // === hobun (호분영: 중보병·근위·극병) ===
  cheongju: {
    key: 'REG_CHEONGJU',
    dark: '#0C3B4D',
    main: '#147A9A',
    light: '#38BDF8',
    trim: '#BAE6FD',
    text: '#F0F9FF',
    crest: '靑',
    label: '청주군',
  },
  hamjin: {
    key: 'REG_HAMJIN',
    dark: '#450A0A',
    main: '#991B1B',
    light: '#DC2626',
    trim: '#FCA5A5',
    text: '#FEF2F2',
    crest: '陷',
    label: '함진영',
  },
  daegeuksa: {
    key: 'REG_DAEGEUKSA',
    dark: '#334155',
    main: '#64748B',
    light: '#94A3B8',
    trim: '#E2E8F0',
    text: '#F8FAFC',
    crest: '戟',
    label: '대극사',
  },

  // === cheolgi (철기영: 중기병·돌격) ===
  xiliang_cavalry: {
    key: 'REG_XILIANG',
    dark: '#2D2118',
    main: '#6B4423',
    light: '#A16B3A',
    trim: '#E7C8A0',
    text: '#FDF6EC',
    crest: '涼',
    label: '서량철기',
  },
  hopyogi: {
    key: 'REG_HOPYOGI',
    dark: '#1E1B4B',
    main: '#3730A3',
    light: '#6366F1',
    trim: '#C7D2FE',
    text: '#EEF2FF',
    crest: '虎',
    label: '호표기',
  },
  bingzhou_wolf: {
    key: 'REG_BINGZHOU',
    dark: '#3B0764',
    main: '#7E22CE',
    light: '#A855F7',
    trim: '#E9D5FF',
    text: '#FAF5FF',
    crest: '狼',
    label: '병주랑기',
  },

  // === jujak (주작영: 궁병·화살·친위) ===
  gongyaoji_guard: {
    key: 'REG_GONGYAOJI',
    dark: '#701A3B',
    main: '#BE185D',
    light: '#F472B6',
    trim: '#FBCFE8',
    text: '#FDF2F8',
    crest: '宮',
    label: '궁요희',
  },
  haebeon: {
    key: 'REG_HAEBEON',
    dark: '#0E4438',
    main: '#0F766E',
    light: '#2DD4BF',
    trim: '#99F6E4',
    text: '#F0FDFA',
    crest: '解',
    label: '해번군',
  },
  baegibyeong: {
    key: 'REG_BAEGIBYEONG',
    dark: '#37304D',
    main: '#6D6585',
    light: '#A9A2BD',
    trim: '#E7E4F0',
    text: '#F8F7FC',
    crest: '白',
    label: '백이병',
  },

  // === mudang (무당영: 비군·선등·등갑) ===
  wudang_flying: {
    key: 'REG_WUDANG',
    dark: '#0E2E5C',
    main: '#1D4ED8',
    light: '#60A5FA',
    trim: '#DBEAFE',
    text: '#EFF6FF',
    crest: '雷',
    label: '천뢰여군',
  },
  seondeung: {
    key: 'REG_SEONDEUNG',
    dark: '#4A2108',
    main: '#C2410C',
    light: '#FB923C',
    trim: '#FED7AA',
    text: '#FFF7ED',
    crest: '登',
    label: '선등사',
  },
  deunggap: {
    key: 'REG_DEUNGGAP',
    dark: '#2B3A14',
    main: '#4D7C0F',
    light: '#84CC16',
    trim: '#D9F99D',
    text: '#F7FEE7',
    crest: '藤',
    label: '등갑군',
  },

  // === biryong (비룡영: 백마·쌍극·금범) ===
  baekma: {
    key: 'REG_BAEKMA',
    dark: '#4E5D6C',
    main: '#B8C7D6',
    light: '#EFF6FF',
    trim: '#FCD34D',
    text: '#1E293B',
    crest: '馬',
    label: '백마의종',
  },
  akrae_ssanggeuk: {
    key: 'REG_AKRAE',
    dark: '#4C0519',
    main: '#9F1239',
    light: '#FB7185',
    trim: '#FFE4E6',
    text: '#FFF1F2',
    crest: '惡',
    label: '악래쌍극',
  },
  geumbum: {
    key: 'REG_GEUMBUM',
    dark: '#5C3D04',
    main: '#CA8A04',
    light: '#FACC15',
    trim: '#FEF08A',
    text: '#2E1A02',
    crest: '錦',
    label: '금범군',
  },

  // === jinsu (진수영: 호효·단양·현무) ===
  yeonin_hohyo: {
    key: 'REG_YEONIN',
    dark: '#143326',
    main: '#15803D',
    light: '#4ADE80',
    trim: '#BBF7D0',
    text: '#F0FDF4',
    crest: '孝',
    label: '연인호효',
  },
  danyang: {
    key: 'REG_DANYANG',
    dark: '#5C180E',
    main: '#B91C1C',
    light: '#F97316',
    trim: '#FDE68A',
    text: '#FFF7ED',
    crest: '丹',
    label: '단양병',
  },
  hyeonmu_cheolong: {
    key: 'REG_HYEONMU',
    dark: '#0A262A',
    main: '#115E59',
    light: '#14B8A6',
    trim: '#A7F3D0',
    text: '#ECFEFF',
    crest: '玄',
    label: '현무철옹',
  },

  // === simgong (심공영: 도술·기공·정신) ===
  simgong_school: {
    key: 'REG_SIMGONG',
    dark: '#2E1065',
    main: '#5B21B6',
    light: '#8B5CF6',
    trim: '#DDD6FE',
    text: '#F5F3FF',
    crest: '心',
    label: '심공유파',
  },
  simgong_guixin: {
    key: 'REG_GUIXIN',
    dark: '#1F1235',
    main: '#4C1D95',
    light: '#C084FC',
    trim: '#F5D0FE',
    text: '#FAF5FF',
    crest: '鬼',
    label: '귀심영',
  },
  simgong_cheonsim: {
    key: 'REG_CHEONSIM',
    dark: '#0C4A6E',
    main: '#0284C7',
    light: '#7DD3FC',
    trim: '#E0F2FE',
    text: '#F0F9FF',
    crest: '天',
    label: '천심도사',
  },

  // === 명장 전용 병영 4종 (masterEmblems.ts) ===
  hwanggeon_taepyeong: {
    key: 'REG_HWANGGEON',
    dark: '#5C4305',
    main: '#D49A08',
    light: '#FDE047',
    trim: '#FEF9C3',
    text: '#291D02',
    crest: '黃',
    label: '태평명장',
  },
  wei_cheongi_corps: {
    key: 'REG_CHEONGI',
    dark: '#0F2547',
    main: '#1E4E8C',
    light: '#60A5FA',
    trim: '#BFDBFE',
    text: '#EFF6FF',
    crest: '機',
    label: '봉효천기',
  },
  wu_cheongyeon_corps: {
    key: 'REG_CHEONGYEON',
    dark: '#6D1432',
    main: '#E11D48',
    light: '#FDA4AF',
    trim: '#FFE4E6',
    text: '#FFF1F2',
    crest: '蓮',
    label: '청련비창',
  },
  lyujun_hwageuk_corps: {
    key: 'REG_LYUJUN_HWAGEUK',
    dark: '#4A0E17',
    main: '#B45309',
    light: '#F59E0B',
    trim: '#FEF08A',
    text: '#FFFBEB',
    crest: '戟',
    label: '여준화극',
  },
};

export function getSpecialRegimentBannerTheme(regimentId?: string | null): RegimentBannerTheme | null {
  if (!regimentId) return null;
  return SPECIAL_REGIMENT_BANNER_THEMES[regimentId] ?? null;
}

/**
 * Raw tactical shapes matching FORMATION_CLUSTERS in BattleFormationSprite.tsx.
 * Coordinates are in logical [18..70] × [19..65] space, facing RIGHT for allies.
 */
export const BATTLE_FORMATION_SHAPES: Record<FormationId, { x: number; y: number }[]> = {
  PURSUIT: [
    { x: 66, y: 42 },
    { x: 52, y: 31 },
    { x: 52, y: 53 },
    { x: 38, y: 23 },
    { x: 38, y: 42 },
    { x: 38, y: 61 },
    { x: 24, y: 31 },
    { x: 24, y: 53 },
  ],
  SQUARE: [
    { x: 26, y: 24 },
    { x: 44, y: 24 },
    { x: 62, y: 24 },
    { x: 26, y: 42 },
    { x: 44, y: 42 },
    { x: 62, y: 42 },
    { x: 26, y: 60 },
    { x: 44, y: 60 },
    { x: 62, y: 60 },
  ],
  FISH: [
    { x: 65, y: 42 },
    { x: 52, y: 30 },
    { x: 52, y: 54 },
    { x: 39, y: 21 },
    { x: 39, y: 42 },
    { x: 39, y: 63 },
    { x: 25, y: 33 },
    { x: 25, y: 51 },
  ],
  ANHANG: [
    { x: 64, y: 22 },
    { x: 55, y: 32 },
    { x: 46, y: 42 },
    { x: 37, y: 52 },
    { x: 28, y: 62 },
    { x: 48, y: 24 },
    { x: 39, y: 34 },
    { x: 30, y: 44 },
  ],
  CRANE: [
    { x: 66, y: 19 },
    { x: 53, y: 27 },
    { x: 40, y: 35 },
    { x: 28, y: 42 },
    { x: 40, y: 49 },
    { x: 53, y: 57 },
    { x: 66, y: 65 },
    { x: 24, y: 30 },
    { x: 24, y: 54 },
  ],
  ARROW: [
    { x: 70, y: 42 },
    { x: 56, y: 30 },
    { x: 56, y: 54 },
    { x: 44, y: 42 },
    { x: 32, y: 42 },
    { x: 20, y: 42 },
    { x: 42, y: 24 },
    { x: 42, y: 60 },
  ],
  SNAKE: [
    { x: 68, y: 34 },
    { x: 58, y: 46 },
    { x: 48, y: 32 },
    { x: 38, y: 48 },
    { x: 28, y: 34 },
    { x: 18, y: 48 },
    { x: 56, y: 24 },
    { x: 30, y: 58 },
  ],
  CRESCENT: [
    { x: 60, y: 19 },
    { x: 48, y: 27 },
    { x: 38, y: 37 },
    { x: 36, y: 47 },
    { x: 48, y: 57 },
    { x: 60, y: 65 },
    { x: 25, y: 35 },
    { x: 25, y: 49 },
  ],
  BAGUA: [
    { x: 44, y: 19 },
    { x: 61, y: 27 },
    { x: 67, y: 42 },
    { x: 61, y: 57 },
    { x: 44, y: 65 },
    { x: 27, y: 57 },
    { x: 21, y: 42 },
    { x: 27, y: 27 },
  ],
  BAISHUI: [
    { x: 68, y: 22 },
    { x: 68, y: 35 },
    { x: 68, y: 49 },
    { x: 68, y: 62 },
    { x: 52, y: 28 },
    { x: 52, y: 42 },
    { x: 52, y: 56 },
    { x: 35, y: 42 },
  ],
  HEXAGRAM: [
    { x: 44, y: 42 },
    { x: 61, y: 42 },
    { x: 53, y: 24 },
    { x: 35, y: 24 },
    { x: 26, y: 42 },
    { x: 35, y: 60 },
    { x: 53, y: 60 },
  ],
  IRON_BUCKET: [
    { x: 44, y: 42 },
    { x: 44, y: 21 },
    { x: 62, y: 30 },
    { x: 64, y: 52 },
    { x: 44, y: 63 },
    { x: 24, y: 52 },
    { x: 26, y: 30 },
    { x: 52, y: 42 },
    { x: 34, y: 42 },
  ],
  HWARYONG: [
    { x: 69, y: 38 },
    { x: 59, y: 24 },
    { x: 58, y: 51 },
    { x: 47, y: 34 },
    { x: 37, y: 48 },
    { x: 26, y: 29 },
    { x: 26, y: 56 },
    { x: 18, y: 42 },
  ],
  SAMJAE: [
    { x: 65, y: 42 },
    { x: 50, y: 24 },
    { x: 50, y: 42 },
    { x: 50, y: 60 },
    { x: 34, y: 32 },
    { x: 34, y: 52 },
    { x: 22, y: 23 },
    { x: 22, y: 42 },
    { x: 22, y: 61 },
  ],
  TAEGEUK: [
    { x: 44, y: 21 },
    { x: 62, y: 31 },
    { x: 62, y: 53 },
    { x: 44, y: 63 },
    { x: 26, y: 53 },
    { x: 26, y: 31 },
    { x: 48, y: 36 },
    { x: 40, y: 48 },
  ],
};

/**
 * Returns soldier positions mapped onto the 64×68 BattleSquadSprite logical canvas (shifted y+8 inside sprite),
 * strictly sorted back-to-front by `y` for correct depth overlap, and horizontally mirrored for enemies.
 */
export function resolveSquadFormationPoints(
  formationId: FormationId | undefined | null,
  facingRight: boolean,
  hpRatio: number
): { x: number; y: number }[] {
  const base = (formationId && BATTLE_FORMATION_SHAPES[formationId]) || BATTLE_FORMATION_SHAPES.PURSUIT;
  const clampedRatio = Number.isFinite(hpRatio) ? Math.max(0, Math.min(1, hpRatio)) : 1;
  // Scale soldier count subtly down only when heavily depleted (keeps shape recognizable!)
  const keepCount =
    clampedRatio <= 0.25
      ? Math.max(4, Math.ceil(base.length * 0.55))
      : clampedRatio <= 0.5
      ? Math.max(6, Math.ceil(base.length * 0.78))
      : base.length;
  const sliced = base.slice(0, keepCount);

  return sliced
    .map((p) => {
      const nx = (p.x - 18) / 52; // 0..1
      const ny = (p.y - 19) / 46; // 0..1
      const fx = facingRight ? nx : 1 - nx;
      return {
        x: 11.5 + fx * 41,
        y: 35.5 + ny * 21.5,
      };
    })
    .sort((a, b) => a.y - b.y || a.x - b.x);
}

/** Returns the display label for a player special regiment banner theme. */
export function getRegimentBannerLabel(regimentId?: string | null): string | null {
  return getSpecialRegimentBannerTheme(regimentId)?.label ?? null;
}

