import { HERO_TEMPLATES, TRAITS } from '../../data/gameData';
import { HeroDomesticStats, HeroInstance, HeroJobId } from '../../types/game';

/**
 * 기존 장수의 무·지·통·민 + 신분/특성/승급/호감도/내정 직무 경험을 바탕으로
 * 6대 능력치(무력·지력·통솔·민첩·정치·매력)를 산출합니다.
 * combatMath.ts의 전투 계산식과 충돌하지 않도록 독립적으로 동작합니다.
 */
export function getHeroDomesticStats(hero: HeroInstance): HeroDomesticStats {
  const tpl = HERO_TEMPLATES[hero.id];
  if (!tpl) {
    return {
      str: 50 + (hero.allocatedStats?.str ?? 0),
      int: 50 + (hero.allocatedStats?.int ?? 0),
      ldr: 50 + (hero.allocatedStats?.ldr ?? 0),
      agi: 50 + (hero.allocatedStats?.agi ?? 0),
      pol: 50 + (hero.domesticProfile?.polBonus ?? 0),
      chr: 50 + (hero.domesticProfile?.chrBonus ?? 0),
    };
  }

  const lvScale = Math.max(0, (hero.level ?? 1) - 1);
  const str = Math.round(tpl.baseStats.str + tpl.growthPerLevel.str * lvScale * 0.45 + (hero.allocatedStats?.str ?? 0));
  const int = Math.round(tpl.baseStats.int + tpl.growthPerLevel.int * lvScale * 0.45 + (hero.allocatedStats?.int ?? 0));
  const ldr = Math.round(tpl.baseStats.ldr + tpl.growthPerLevel.ldr * lvScale * 0.45 + (hero.allocatedStats?.ldr ?? 0));
  const agi = Math.round(tpl.baseStats.agi + tpl.growthPerLevel.agi * lvScale * 0.45 + (hero.allocatedStats?.agi ?? 0));

  // 정치력(pol) & 매력(chr): 지력·통솔·무장 특성·등급·호감도·내정 성장 보너스를 반영
  const gradeBaseBonus =
    tpl.baseGrade === 'UR'
      ? 15
      : tpl.baseGrade === 'EX'
      ? 12
      : tpl.baseGrade === 'S'
      ? 8
      : tpl.baseGrade === 'A'
      ? 4
      : 0;
  const classPoliticsBias =
    tpl.defaultClass === 'strategist'
      ? 10
      : tpl.defaultClass === 'siege' || tpl.defaultClass === 'archer' || tpl.defaultClass === 'crossbowman'
      ? 4
      : 0;
  const activeTraits = Array.isArray(hero.activeTraits) ? hero.activeTraits : [];
  const traitPolBonus = activeTraits.some((t) =>
    ['mastermind', 'benevolent_aura', 'royal_lineage', 'supply_master', 'calm_defense'].includes(t)
  )
    ? 8
    : 0;
  const traitChrBonus = activeTraits.some((t) =>
    ['benevolent_aura', 'royal_lineage', 'unstoppable_might', 'dragon_valor', 'sworn_brother'].includes(t)
  )
    ? 9
    : 0;

  const basePol = Math.min(
    99,
    Math.round(tpl.baseStats.int * 0.62 + tpl.baseStats.ldr * 0.34 + gradeBaseBonus + classPoliticsBias + traitPolBonus)
  );
  const baseChr = Math.min(
    99,
    Math.round(tpl.baseStats.ldr * 0.56 + tpl.baseStats.int * 0.32 + gradeBaseBonus + traitChrBonus)
  );

  const promoBonus = (hero.promotionTier ?? 0) * 2;
  const affectionBonus = Math.floor((hero.affection ?? 0) / 18);
  const pol = Math.min(
    140,
    basePol + promoBonus + Math.floor(lvScale * 0.35) + (hero.domesticProfile?.polBonus ?? 0)
  );
  const chr = Math.min(
    140,
    baseChr + promoBonus + affectionBonus + Math.floor(lvScale * 0.3) + (hero.domesticProfile?.chrBonus ?? 0)
  );

  return { str, int, ldr, agi, pol, chr };
}

export function getHeroLoyalty(hero: HeroInstance): number {
  if (typeof hero.loyalty === 'number' && Number.isFinite(hero.loyalty)) {
    return Math.max(0, Math.min(100, Math.round(hero.loyalty)));
  }
  const affBonus = Math.floor((hero.affection ?? 0) * 0.15);
  const promoBonus = (hero.promotionTier ?? 0) * 2;
  const jobBonus = hero.domesticProfile?.jobId ? 4 : 0;
  return Math.max(40, Math.min(100, 74 + affBonus + promoBonus + jobBonus));
}

export function getHeroBestDomesticTraitLabels(hero: HeroInstance): string[] {
  const fromInnate = (Array.isArray(hero.activeTraits) ? hero.activeTraits : [])
    .map((tid) => TRAITS[tid]?.name)
    .filter((v): v is string => Boolean(v));
  const fromDomestic = hero.domesticProfile?.unlockedDomesticTraits ?? [];
  return [...fromInnate, ...fromDomestic];
}

export function getJobStatXpTarget(jobId: HeroJobId): 'pol' | 'chr' | 'ldr' | 'int' | 'str' {
  switch (jobId) {
    case 'FARMING':
    case 'COMMERCE':
    case 'ADMIN':
    case 'CONSTRUCTION':
      return 'pol';
    case 'DIPLOMACY':
      return 'chr';
    case 'SCHOLAR':
      return 'int';
    case 'LOGISTICS':
      return 'ldr';
    case 'MILITARY':
      return 'str';
  }
}

export function getHeroRequiredExpForLevel(level: number): number {
  return Math.round(90 + level * 42 + level * level * 4);
}

/**
 * 비전투 내정 장수도 직무 활동을 통해 RPG 레벨·능력치(정치/매력/통솔/지력/무력)를 성장시킬 수 있습니다.
 */
export function grantHeroDomesticRpgExp(
  hero: HeroInstance,
  rpgExpGain: number,
  polDelta = 0,
  chrDelta = 0
): { hero: HeroInstance; leveledUp: boolean } {
  let nextLevel = Math.max(1, hero.level ?? 1);
  let nextExp = Math.max(0, (hero.exp ?? 0) + Math.max(0, Math.round(rpgExpGain)));
  let unspentPoints = hero.unspentPoints ?? 0;
  let leveledUp = false;

  while (nextLevel < 60 && nextExp >= getHeroRequiredExpForLevel(nextLevel)) {
    nextExp -= getHeroRequiredExpForLevel(nextLevel);
    nextLevel += 1;
    unspentPoints += 2;
    leveledUp = true;
  }

  const curProfile = hero.domesticProfile ?? {
    jobId: null,
    jobExp: 0,
    jobLevel: 1,
    proficiency: 0,
    tenureDays: 0,
    unlockedDomesticTraits: [],
    totalDomesticContribution: 0,
    polBonus: 0,
    chrBonus: 0,
  };

  return {
    leveledUp,
    hero: {
      ...hero,
      level: nextLevel,
      exp: nextExp,
      unspentPoints,
      domesticProfile: {
        ...curProfile,
        polBonus: Math.min(35, (curProfile.polBonus ?? 0) + Math.max(0, polDelta)),
        chrBonus: Math.min(35, (curProfile.chrBonus ?? 0) + Math.max(0, chrDelta)),
      },
    },
  };
}
