import { HERO_TEMPLATES } from '../../data/gameData';
import { HeroInstance, HeroJobId, NationalPolicyId } from '../../types/game';
import { getJobStatXpTarget, grantHeroDomesticRpgExp } from './heroGrowthSystem';
import { HERO_JOB_DEFS, normalizeHeroDomesticProfile } from './heroJobSystem';

export function getProficiencyTierLabel(proficiency: number): {
  label: string;
  color: string;
} {
  if (proficiency >= 90) return { label: '국사 (國士)', color: '#F59E0B' };
  if (proficiency >= 70) return { label: '달인 (達人)', color: '#C084FC' };
  if (proficiency >= 45) return { label: '숙련 (熟練)', color: '#60A5FA' };
  if (proficiency >= 20) return { label: '중급 (中級)', color: '#34D399' };
  return { label: '초급 (初級)', color: '#94A3B8' };
}

/**
 * 일일 턴 5~6단계: 직무 수행 장수의 직무 경험치·숙련도·근속 보너스·내정 특성 해금·비전투 RPG 성장을 처리합니다.
 */
export function advanceHeroDomesticJobsOnDay(params: {
  roster: Record<string, HeroInstance>;
  nationalPolicyId?: NationalPolicyId;
  seedDay: number;
}): {
  nextRoster: Record<string, HeroInstance>;
  fameEarned: number;
  events: string[];
} {
  const { roster, nationalPolicyId, seedDay } = params;
  const nextRoster: Record<string, HeroInstance> = {};
  let fameEarned = 0;
  const events: string[] = [];

  const jobExpPolicyMult =
    nationalPolicyId === 'TALENT_PATRONAGE' ? 1.35 : nationalPolicyId === 'TECH_FOCUS' ? 1.2 : 1.0;

  for (const [hid, hero] of Object.entries(roster)) {
    const profile = normalizeHeroDomesticProfile(hero.domesticProfile);
    if (!profile.jobId) {
      nextRoster[hid] = hero;
      continue;
    }

    const jobDef = HERO_JOB_DEFS[profile.jobId as HeroJobId];
    const nextTenure = profile.tenureDays + 1;
    const expGain = Math.round((24 + Math.min(18, nextTenure * 2)) * jobExpPolicyMult);
    let nextJobExp = profile.jobExp + expGain;
    let nextJobLv = profile.jobLevel;
    while (nextJobLv < 20 && nextJobExp >= 60 + nextJobLv * 25) {
      nextJobExp -= 60 + nextJobLv * 25;
      nextJobLv += 1;
    }

    const profGain = Math.min(8, 4 + Math.floor(nextTenure / 5));
    const nextProf = Math.min(100, profile.proficiency + profGain);
    const unlockedTraits = [...profile.unlockedDomesticTraits];
    const heroName = HERO_TEMPLATES[hid]?.name ?? hid;

    if (nextProf >= 35 && !unlockedTraits.includes(jobDef.unlockTraitName)) {
      unlockedTraits.push(jobDef.unlockTraitName);
      fameEarned += 10;
      events.push(`${heroName} [${jobDef.name}] 내정 특성 [${jobDef.unlockTraitName}] 해금!`);
    }

    // 비전투 내정 RPG 성장
    const statTarget = getJobStatXpTarget(profile.jobId);
    const polDelta = statTarget === 'pol' || nextTenure % 3 === 0 ? 1 : 0;
    const chrDelta = statTarget === 'chr' || nextTenure % 4 === 0 ? 1 : 0;
    const rpgXp = Math.round((32 + nextJobLv * 5) * jobExpPolicyMult);

    const updatedHeroBase: HeroInstance = {
      ...hero,
      loyalty: Math.min(100, (hero.loyalty ?? 76) + (nextTenure % 4 === 0 ? 1 : 0)),
      domesticProfile: {
        ...profile,
        jobExp: nextJobExp,
        jobLevel: nextJobLv,
        proficiency: nextProf,
        tenureDays: nextTenure,
        unlockedDomesticTraits: unlockedTraits,
        totalDomesticContribution: profile.totalDomesticContribution + Math.round(12 + nextProf * 0.4),
      },
    };

    const grown = grantHeroDomesticRpgExp(updatedHeroBase, rpgXp, polDelta, chrDelta);
    nextRoster[hid] = grown.hero;

    if (grown.leveledUp) {
      fameEarned += 4;
      events.push(`${heroName} 내정 공로로 Lv.${grown.hero.level} 승급!`);
    } else if (nextTenure > 0 && nextTenure % 7 === 0) {
      fameEarned += 6;
      events.push(`${heroName} [${jobDef.name}] 장기 근속 ${nextTenure}일 표창 (명성 +6)`);
    } else if (seedDay % 5 === 0 && nextJobLv > profile.jobLevel) {
      fameEarned += 3;
    }
  }

  return { nextRoster, fameEarned, events };
}
