import { HERO_TEMPLATES } from '../../data/gameData';
import { GameSaveState, HeroInstance, HeroJobId } from '../../types/game';
import { getHeroDomesticStats } from '../rpg/heroGrowthSystem';
import { evaluateHeroJobEfficiency, HERO_JOB_DEFS, normalizeHeroDomesticProfile } from '../rpg/heroJobSystem';

export interface NationalOfficerSummary {
  monarchHeroId: string | null;
  chancellorHeroId: string | null;
  monarchAuthorityPct: number;
  chancellorAdminPct: number;
  jobTotals: Record<HeroJobId, { count: number; totalEfficiency: number; officerNames: string[] }>;
  totalAssignedJobs: number;
  diplomacyDiscountPct: number;
  researchCostDiscountPct: number;
}

export function resolveEffectiveMonarchId(save: Pick<GameSaveState, 'monarchHeroId' | 'roster'>): string | null {
  if (save.monarchHeroId && save.roster[save.monarchHeroId]) {
    return save.monarchHeroId;
  }
  const preferred = ['liubei', 'caocao', 'sunquan', 'gongsunzan', 'yuan_shao', 'dongzhuo'];
  for (const id of preferred) {
    if (save.roster[id]) return id;
  }
  const all = Object.values(save.roster);
  if (all.length === 0) return null;
  return all.sort((a, b) => getHeroDomesticStats(b).chr - getHeroDomesticStats(a).chr)[0].id;
}

export function resolveEffectiveChancellorId(
  save: Pick<GameSaveState, 'chancellorHeroId' | 'citadelCouncilStrategistId' | 'roster'>,
  monarchId: string | null
): string | null {
  if (save.chancellorHeroId && save.roster[save.chancellorHeroId] && save.chancellorHeroId !== monarchId) {
    return save.chancellorHeroId;
  }
  if (
    save.citadelCouncilStrategistId &&
    save.roster[save.citadelCouncilStrategistId] &&
    save.citadelCouncilStrategistId !== monarchId
  ) {
    return save.citadelCouncilStrategistId;
  }
  const candidates = Object.values(save.roster).filter((h) => h.id !== monarchId);
  if (candidates.length === 0) return null;
  return candidates.sort((a, b) => {
    const sa = getHeroDomesticStats(a);
    const sb = getHeroDomesticStats(b);
    return sb.pol + sb.int - (sa.pol + sa.int);
  })[0].id;
}

export function appointNationalHighOffice(
  save: GameSaveState,
  role: 'MONARCH' | 'CHANCELLOR',
  heroId: string | null
): { ok: boolean; message: string; nextSave: GameSaveState } {
  if (heroId && !save.roster[heroId]) {
    return { ok: false, message: '보유하지 않은 장수입니다.', nextSave: save };
  }
  const heroName = heroId ? HERO_TEMPLATES[heroId]?.name ?? heroId : '공석';
  const curMonarch = resolveEffectiveMonarchId(save);
  const curChancellor = resolveEffectiveChancellorId(save, curMonarch);

  if (role === 'MONARCH') {
    if (heroId && heroId === curChancellor) {
      return { ok: false, message: '승상과 군주는 동일 인물이 겸임할 수 없습니다.', nextSave: save };
    }
    return {
      ok: true,
      message: heroId ? `${heroName} 장수를 국가 군주(君主)로 추대했습니다.` : '군주 직위를 해제했습니다.',
      nextSave: {
        ...save,
        monarchHeroId: heroId,
      },
    };
  }

  if (heroId && heroId === curMonarch) {
    return { ok: false, message: '군주와 승상은 동일 인물이 겸임할 수 없습니다.', nextSave: save };
  }
  return {
    ok: true,
    message: heroId ? `${heroName} 장수를 대승상(大丞相)으로 임명했습니다.` : '승상 직위를 해제했습니다.',
    nextSave: {
      ...save,
      chancellorHeroId: heroId,
    },
  };
}

export function evaluateNationalOfficers(save: GameSaveState): NationalOfficerSummary {
  const monarchHeroId = resolveEffectiveMonarchId(save);
  const chancellorHeroId = resolveEffectiveChancellorId(save, monarchHeroId);

  const monarchHero = monarchHeroId ? save.roster[monarchHeroId] : undefined;
  const chancellorHero = chancellorHeroId ? save.roster[chancellorHeroId] : undefined;

  const monarchAuthorityPct = monarchHero
    ? Math.min(24, Math.round(getHeroDomesticStats(monarchHero).chr * 0.18))
    : 0;
  const chancellorAdminPct = chancellorHero
    ? Math.min(28, Math.round((getHeroDomesticStats(chancellorHero).pol + getHeroDomesticStats(chancellorHero).int) * 0.12))
    : 0;

  const jobTotals = Object.fromEntries(
    (Object.keys(HERO_JOB_DEFS) as HeroJobId[]).map((jid) => [
      jid,
      { count: 0, totalEfficiency: 0, officerNames: [] as string[] },
    ])
  ) as Record<HeroJobId, { count: number; totalEfficiency: number; officerNames: string[] }>;

  let totalAssignedJobs = 0;
  for (const hero of Object.values(save.roster)) {
    const profile = normalizeHeroDomesticProfile(hero.domesticProfile);
    if (!profile.jobId) continue;
    const eff = evaluateHeroJobEfficiency({
      hero,
      jobId: profile.jobId,
      buildings: save.buildings,
      nationalPolicyId: save.nationalPolicyId,
      strategyTechLevels: save.strategyTechLevels,
    });
    jobTotals[profile.jobId].count += 1;
    jobTotals[profile.jobId].totalEfficiency = Number(
      (jobTotals[profile.jobId].totalEfficiency + eff.efficiencyMult).toFixed(2)
    );
    jobTotals[profile.jobId].officerNames.push(HERO_TEMPLATES[hero.id]?.name ?? hero.id);
    totalAssignedJobs += 1;
  }

  const scholarEff = jobTotals.SCHOLAR.totalEfficiency;
  const diploEff = jobTotals.DIPLOMACY.totalEfficiency;

  return {
    monarchHeroId,
    chancellorHeroId,
    monarchAuthorityPct,
    chancellorAdminPct,
    jobTotals,
    totalAssignedJobs,
    diplomacyDiscountPct: Math.min(25, Math.round(diploEff * 8 + monarchAuthorityPct * 0.3)),
    researchCostDiscountPct: Math.min(30, Math.round(scholarEff * 8 + chancellorAdminPct * 0.4)),
  };
}
