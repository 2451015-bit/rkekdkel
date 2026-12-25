import { LegendarySecretArtId, LegendarySecretArtState, WeatherType } from '../types/game';

export const MAX_LEGENDARY_SECRET_ART_LEVEL = 5;

export interface LegendaryArtLevelSpec {
  level: number;
  maxChargesPerBattle: number;
  cooldownTurns: number;
  summary: string;
  specialFeature?: string;
  /** 우길(yuji) 전용: 턴 시작 자동 낙뢰 발동 확률(%) */
  passiveLightningChancePct?: number;
  /** 우길(yuji) 전용: 낙뢰 대상 수 */
  lightningTargets?: number;
  /** 우길(yuji) 전용: 적 최대 병력 비례 기본 피해율(%) */
  lightningMaxHpPct?: number;
  /** 우길(yuji) 전용: 기절/감전 등 부가 효과 */
  lightningArmorShredPct?: number;
  lightningStunChancePct?: number;
  weatherAllyAtkMagBonusPct?: number;
  /** 좌자(zuoci) 전용 */
  healMaxHpPct?: number;
  spRestore?: number;
  defEvadeBoostPct?: number;
  cleanseCount?: number;
  atkMagBoostPct?: number;
  buffDurationTurns?: number;
  /** 남화노선(nanhua) 전용 */
  infernoTargets?: number;
  infernoMaxHpPct?: number;
  enemySpDrain?: number;
  enemyAtkMagDebuffPct?: number;
  /** 자허상인(zixu) 전용 */
  critBoostPct?: number;
  refreshActedCount?: number;
  moveBoost?: number;
}

export interface LegendarySecretArtDef {
  id: LegendarySecretArtId;
  name: string;
  title: string;
  epithet: string;
  secretArtName: string;
  roleLabel: string;
  elementLabel: string;
  accentColor: string;
  accentBg: string;
  accentBorder: string;
  portraitUrl: string;
  lore: string;
  activationHint: string;
  unlockCostGold: number;
  unlockCostManuals: number;
  unlockCostStones: number;
  upgradeCosts: Record<number, { gold: number; manuals: number; stones: number }>;
  levels: LegendaryArtLevelSpec[];
}

export const LEGENDARY_SECRET_ARTS: LegendarySecretArtDef[] = [
  {
    id: 'yuji',
    name: '우길',
    title: '풍우신군',
    epithet: '천뢰·기상 지배자',
    secretArtName: '호풍환우 · 천뢰',
    roleLabel: '기상 변경 · 100% 낙뢰',
    elementLabel: '뢰·풍',
    accentColor: '#7DD3FC',
    accentBg: '#0E2438',
    accentBorder: '#38BDF8',
    portraitUrl: '/src/assets/images/legend_yuji_weather_1798200682005.jpg',
    lore: '전설 속에서 비바람과 천둥을 부렸다고 전해지는 강동의 도사. 전장의 날씨를 자유로이 뒤바꾸고, 기상이 바뀌는 순간 어김없이 하늘에서 천뢰를 떨어뜨려 적진을 강타합니다.',
    activationHint: '전투 중 좌하단 초상화 클릭 → 원하는 날씨 선택 시 즉시 변경 + 100% 낙뢰 발동',
    unlockCostGold: 1200,
    unlockCostManuals: 4,
    unlockCostStones: 6,
    upgradeCosts: {
      2: { gold: 1800, manuals: 5, stones: 8 },
      3: { gold: 2800, manuals: 7, stones: 12 },
      4: { gold: 4200, manuals: 10, stones: 18 },
      5: { gold: 6500, manuals: 14, stones: 25 },
    },
    levels: [
      {
        level: 1,
        maxChargesPerBattle: 2,
        cooldownTurns: 1,
        summary: '원하는 날씨로 변경 · 변경 시 적 1명 100% 낙뢰 (12%+) · 매 턴 20% 자동 낙뢰',
        specialFeature: '기상 전환 즉시 낙뢰 확정',
        passiveLightningChancePct: 20,
        lightningTargets: 1,
        lightningMaxHpPct: 12,
      },
      {
        level: 2,
        maxChargesPerBattle: 2,
        cooldownTurns: 1,
        summary: '낙뢰 피해 강화 (15%+) · 피격 적 방어 -15%(감전) · 매 턴 30% 자동 낙뢰',
        specialFeature: '천뢰 감전(방어 약화)',
        passiveLightningChancePct: 30,
        lightningTargets: 1,
        lightningMaxHpPct: 15,
        lightningArmorShredPct: 15,
      },
      {
        level: 3,
        maxChargesPerBattle: 3,
        cooldownTurns: 1,
        summary: '사용 3회 · 변경 시 적 2명 연쇄 낙뢰 (17%+) · 매 턴 40% 자동 낙뢰',
        specialFeature: '2연쇄 천뢰 · 충전 +1',
        passiveLightningChancePct: 40,
        lightningTargets: 2,
        lightningMaxHpPct: 17,
        lightningArmorShredPct: 15,
      },
      {
        level: 4,
        maxChargesPerBattle: 3,
        cooldownTurns: 1,
        summary: '적 2명 강타 (20%+) · 기상 가호(아군 공/책 +8%) · 매 턴 50% 자동 낙뢰',
        specialFeature: '기상 가호(전군 공·책 +8%)',
        passiveLightningChancePct: 50,
        lightningTargets: 2,
        lightningMaxHpPct: 20,
        lightningArmorShredPct: 18,
        weatherAllyAtkMagBonusPct: 8,
      },
      {
        level: 5,
        maxChargesPerBattle: 4,
        cooldownTurns: 0,
        summary: '대천뢰 · 적 3명 강타 (24%+) + 35% 기절 · 매 턴 65% 자동 낙뢰 · 쿨타임 제거',
        specialFeature: '대천뢰(3인 강타·기절·연속 발동)',
        passiveLightningChancePct: 65,
        lightningTargets: 3,
        lightningMaxHpPct: 24,
        lightningArmorShredPct: 22,
        lightningStunChancePct: 35,
        weatherAllyAtkMagBonusPct: 12,
      },
    ],
  },
  {
    id: 'zuoci',
    name: '좌자',
    title: '태평도인',
    epithet: '둔갑·영혼 결계사',
    secretArtName: '둔갑천서 · 영혼 결계',
    roleLabel: '전군 치유 · 정화 · 결계',
    elementLabel: '옥·수',
    accentColor: '#6EE7B7',
    accentBg: '#0C2B22',
    accentBorder: '#34D399',
    portraitUrl: '/src/assets/images/legend_zuoci_illusion_1798200681017.jpg',
    lore: '수많은 환술과 부적으로 난세를 유랑한 신비로운 선인. 푸른 학의 안개로 아군을 감싸 상처를 치유하고 약화를 씻어내며 강철 같은 영혼 결계를 펼칩니다.',
    activationHint: '전투 중 좌하단 초상화 클릭 → 전군 즉시 회복 + 기력 + 결계 부여',
    unlockCostGold: 1300,
    unlockCostManuals: 4,
    unlockCostStones: 6,
    upgradeCosts: {
      2: { gold: 1900, manuals: 5, stones: 8 },
      3: { gold: 3000, manuals: 7, stones: 12 },
      4: { gold: 4500, manuals: 10, stones: 18 },
      5: { gold: 6800, manuals: 14, stones: 25 },
    },
    levels: [
      {
        level: 1,
        maxChargesPerBattle: 1,
        cooldownTurns: 2,
        summary: '전군 병력 14% 회복 · 기력 +15 부여',
        specialFeature: '선계 치유 · 기력 보충',
        healMaxHpPct: 14,
        spRestore: 15,
      },
      {
        level: 2,
        maxChargesPerBattle: 1,
        cooldownTurns: 2,
        summary: '병력 18% 회복 · 기력 +18 · 방어/회피 +12%(1턴)',
        specialFeature: '둔갑 장막(방어·회피)',
        healMaxHpPct: 18,
        spRestore: 18,
        defEvadeBoostPct: 12,
        buffDurationTurns: 1,
      },
      {
        level: 3,
        maxChargesPerBattle: 2,
        cooldownTurns: 2,
        summary: '사용 2회 · 병력 22% 회복 · 약화 1종 정화 · 방어 +15%',
        specialFeature: '약화 정화 · 충전 +1',
        healMaxHpPct: 22,
        spRestore: 20,
        defEvadeBoostPct: 15,
        cleanseCount: 1,
        buffDurationTurns: 1,
      },
      {
        level: 4,
        maxChargesPerBattle: 2,
        cooldownTurns: 2,
        summary: '병력 26% 회복 · 기력 +25 · 약화 2종 정화 · 방어 +18%(2턴)',
        specialFeature: '영혼 결계 2턴 지속',
        healMaxHpPct: 26,
        spRestore: 25,
        defEvadeBoostPct: 18,
        cleanseCount: 2,
        buffDurationTurns: 2,
      },
      {
        level: 5,
        maxChargesPerBattle: 2,
        cooldownTurns: 1,
        summary: '병력 32% 회복 · 전체 약화 해제 · 공·책 +15% & 방어 +22%(2턴)',
        specialFeature: '태평신선 가호(완전 정화·공방 강화)',
        healMaxHpPct: 32,
        spRestore: 30,
        defEvadeBoostPct: 22,
        cleanseCount: 99,
        atkMagBoostPct: 15,
        buffDurationTurns: 2,
      },
    ],
  },
  {
    id: 'nanhua',
    name: '남화노선',
    title: '청화은자',
    epithet: '업화·태평요술 선인',
    secretArtName: '태평요술 · 업화진',
    roleLabel: '광역 화염 · 화계 · 기력 소각',
    elementLabel: '화·염',
    accentColor: '#FCA5A5',
    accentBg: '#36130E',
    accentBorder: '#F87171',
    portraitUrl: '/src/assets/images/legend_nanhua_flame_1798200684602.jpg',
    lore: '장각에게 태평요술서를 전해주었다고 알려진 고대 선인. 두루마리를 펼치면 불사조의 화염이 전장을 휩쓸어 적진을 불태우고 사기를 꺾어놓습니다.',
    activationHint: '전투 중 좌하단 초상화 클릭 → 적 강자 우선 업화 강타 + 화계 점화',
    unlockCostGold: 1300,
    unlockCostManuals: 4,
    unlockCostStones: 6,
    upgradeCosts: {
      2: { gold: 1900, manuals: 5, stones: 8 },
      3: { gold: 3000, manuals: 7, stones: 12 },
      4: { gold: 4500, manuals: 10, stones: 18 },
      5: { gold: 6800, manuals: 14, stones: 25 },
    },
    levels: [
      {
        level: 1,
        maxChargesPerBattle: 1,
        cooldownTurns: 2,
        summary: '적 2명 업화 피해(14%) · 타일 화계 점화(물·늪 제외)',
        specialFeature: '태평 불사조 화염',
        infernoTargets: 2,
        infernoMaxHpPct: 14,
      },
      {
        level: 2,
        maxChargesPerBattle: 1,
        cooldownTurns: 2,
        summary: '적 2명 피해(17%) · 적 기력 -15 · 화계 점화',
        specialFeature: '기력 소각',
        infernoTargets: 2,
        infernoMaxHpPct: 17,
        enemySpDrain: 15,
      },
      {
        level: 3,
        maxChargesPerBattle: 2,
        cooldownTurns: 2,
        summary: '사용 2회 · 적 3명 강타(19%) · 적 기력 -18',
        specialFeature: '3인 업화진 · 충전 +1',
        infernoTargets: 3,
        infernoMaxHpPct: 19,
        enemySpDrain: 18,
      },
      {
        level: 4,
        maxChargesPerBattle: 2,
        cooldownTurns: 2,
        summary: '적 3명 강타(22%) · 적 공/책 -12%(1턴) · 기력 -22',
        specialFeature: '적 전의 상실(공·책 약화)',
        infernoTargets: 3,
        infernoMaxHpPct: 22,
        enemySpDrain: 22,
        enemyAtkMagDebuffPct: 12,
      },
      {
        level: 5,
        maxChargesPerBattle: 2,
        cooldownTurns: 1,
        summary: '적 4명 천화 강타(26%) · 적 공/책 -18% · 기력 -30',
        specialFeature: '천화멸진(4인 초토화)',
        infernoTargets: 4,
        infernoMaxHpPct: 26,
        enemySpDrain: 30,
        enemyAtkMagDebuffPct: 18,
      },
    ],
  },
  {
    id: 'zixu',
    name: '자허상인',
    title: '성수예언자',
    epithet: '운명·재행동 지휘관',
    secretArtName: '성수천기 · 회천',
    roleLabel: '공·치명 폭증 · 재행동',
    elementLabel: '성·천',
    accentColor: '#D8B4FE',
    accentBg: '#231338',
    accentBorder: '#A855F7',
    portraitUrl: '/src/assets/images/legend_zixu_oracle_1798200685004.jpg',
    lore: '별자리를 읽어 천하의 흥망을 내다본다는 전설 속 예언자. 혼천의를 회전시켜 아군의 공세를 극대화하고 이미 움직인 장수에게 다시 한 번 천명의 기회를 부여합니다.',
    activationHint: '전투 중 좌하단 초상화 클릭 → 전군 공·치명 증폭 + 완료 아군 재행동',
    unlockCostGold: 1500,
    unlockCostManuals: 5,
    unlockCostStones: 8,
    upgradeCosts: {
      2: { gold: 2100, manuals: 6, stones: 10 },
      3: { gold: 3200, manuals: 8, stones: 14 },
      4: { gold: 4800, manuals: 11, stones: 20 },
      5: { gold: 7200, manuals: 15, stones: 28 },
    },
    levels: [
      {
        level: 1,
        maxChargesPerBattle: 1,
        cooldownTurns: 2,
        summary: '전군 공격·책략 +12%, 치명타 +10%(2턴)',
        specialFeature: '성수 강화',
        atkMagBoostPct: 12,
        critBoostPct: 10,
        buffDurationTurns: 2,
      },
      {
        level: 2,
        maxChargesPerBattle: 1,
        cooldownTurns: 2,
        summary: '전군 공·책 +16%, 치명타 +15%, 기력 +15',
        specialFeature: '천기 기력 순환',
        atkMagBoostPct: 16,
        critBoostPct: 15,
        spRestore: 15,
        buffDurationTurns: 2,
      },
      {
        level: 3,
        maxChargesPerBattle: 1,
        cooldownTurns: 2,
        summary: '전군 공·책 +20% · 행동 완료 최강 아군 1명 재행동',
        specialFeature: '회천(1인 즉시 재행동)',
        atkMagBoostPct: 20,
        critBoostPct: 18,
        spRestore: 15,
        refreshActedCount: 1,
        buffDurationTurns: 2,
      },
      {
        level: 4,
        maxChargesPerBattle: 2,
        cooldownTurns: 2,
        summary: '사용 2회 · 공·책 +24%, 치명타 +22% · 완료 아군 1명 재행동',
        specialFeature: '천운 2회 · 충전 +1',
        atkMagBoostPct: 24,
        critBoostPct: 22,
        spRestore: 20,
        refreshActedCount: 1,
        moveBoost: 1,
        buffDurationTurns: 2,
      },
      {
        level: 5,
        maxChargesPerBattle: 2,
        cooldownTurns: 1,
        summary: '공·책 +28%, 치명타 +25% · 행동 완료 아군 최대 2명 재행동!',
        specialFeature: '쌍성회천(2인 즉시 재행동)',
        atkMagBoostPct: 28,
        critBoostPct: 25,
        spRestore: 25,
        refreshActedCount: 2,
        moveBoost: 1,
        buffDurationTurns: 2,
      },
    ],
  },
];

export const LEGENDARY_SECRET_ART_MAP: Record<LegendarySecretArtId, LegendarySecretArtDef> =
  LEGENDARY_SECRET_ARTS.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<LegendarySecretArtId, LegendarySecretArtDef>);

export const ALL_LEGENDARY_SECRET_ART_IDS: LegendarySecretArtId[] = ['yuji', 'zuoci', 'nanhua', 'zixu'];

export const WEATHER_PICK_OPTIONS: { id: WeatherType; label: string; badge: string; color: string }[] = [
  { id: 'CLEAR', label: '맑음', badge: '☀', color: '#FDE68A' },
  { id: 'WIND', label: '강풍', badge: '🌪', color: '#F59E0B' },
  { id: 'RAIN', label: '비', badge: '🌧', color: '#60A5FA' },
  { id: 'SNOW', label: '폭설', badge: '❄', color: '#BAE6FD' },
  { id: 'FOG', label: '안개', badge: '🌫', color: '#CBD5E1' },
];

export function createDefaultLegendarySecretArtsState(): Record<
  LegendarySecretArtId,
  LegendarySecretArtState
> {
  return {
    yuji: { id: 'yuji', unlocked: false, level: 1, totalActivations: 0 },
    zuoci: { id: 'zuoci', unlocked: false, level: 1, totalActivations: 0 },
    nanhua: { id: 'nanhua', unlocked: false, level: 1, totalActivations: 0 },
    zixu: { id: 'zixu', unlocked: false, level: 1, totalActivations: 0 },
  };
}

export function normalizeLegendarySecretArtsState(
  raw?: Partial<Record<LegendarySecretArtId, Partial<LegendarySecretArtState>>>
): Record<LegendarySecretArtId, LegendarySecretArtState> {
  const defaults = createDefaultLegendarySecretArtsState();
  for (const id of ALL_LEGENDARY_SECRET_ART_IDS) {
    const src = raw?.[id];
    if (!src) continue;
    const lv = Math.max(
      1,
      Math.min(MAX_LEGENDARY_SECRET_ART_LEVEL, Math.floor(Number(src.level) || 1))
    );
    defaults[id] = {
      id,
      unlocked: Boolean(src.unlocked),
      level: lv,
      totalActivations: Math.max(0, Math.floor(Number(src.totalActivations) || 0)),
    };
  }
  return defaults;
}

export function getLegendArtLevelSpec(
  id: LegendarySecretArtId,
  level: number
): LegendaryArtLevelSpec {
  const def = LEGENDARY_SECRET_ART_MAP[id];
  const clamped = Math.max(1, Math.min(def.levels.length, Math.floor(level || 1)));
  return def.levels[clamped - 1];
}
