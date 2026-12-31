import { HERO_TEMPLATES, MASTER_ELIGIBLE_HERO_IDS, isMasterEligibleHero } from '../data/gameData';

export type MasterPackageKind = 'ALLSTAR_5' | 'HERO_EXCLUSIVE' | 'GROWTH_BOOKS';

export interface MasterPackageDef {
  id: string;
  kind: MasterPackageKind;
  title: string;
  subtitle: string;
  badge: string;
  goldCost: number;
  heroIds: string[];
  targetHeroId?: string;
  shardsPerHero: number;
  extraShardsIfOwned?: number;
  recruitTickets: number;
  masterBooks: number;
  promotionSeals: number;
  warlordFactionTokens: number;
}

export const MASTER_ALLSTAR_PACKAGE_ID = 'MASTER_ALLSTAR_5';
export const MASTER_GROWTH_BOOKS_PACKAGE_ID = 'MASTER_GROWTH_BOOKS';

export function getMasterHeroPackageId(heroId: string): string {
  return `MASTER_PACK_${heroId}`;
}

/**
 * Returns the strictly configured Master-only heroes (공손찬·장량·곽가·소연화·여준·조성·이순신).
 * Non-master heroes can never enter Master packages.
 */
export function getConfiguredMasterHeroIds(): string[] {
  return MASTER_ELIGIBLE_HERO_IDS.filter((id) => isMasterEligibleHero(id) && Boolean(HERO_TEMPLATES[id]));
}

/**
 * Builds the complete catalog of dedicated Master-only recruitment & growth packages.
 * Guaranteed to reference ONLY configured Master heroes from MASTER_ELIGIBLE_HERO_IDS.
 */
export function getMasterPackageCatalog(): MasterPackageDef[] {
  const masterIds = getConfiguredMasterHeroIds();
  const packages: MasterPackageDef[] = [
    {
      id: MASTER_ALLSTAR_PACKAGE_ID,
      kind: 'ALLSTAR_5',
      title: '명장 7인 올스타 집결 패키지',
      subtitle: '설정된 명장 전용 · 전 명장 조각 & 등용패 특가',
      badge: '한정 올스타',
      goldCost: 2400,
      heroIds: [...masterIds],
      shardsPerHero: 2,
      recruitTickets: 5,
      masterBooks: 10,
      promotionSeals: 5,
      warlordFactionTokens: 1,
    },
    ...masterIds.map((heroId): MasterPackageDef => {
      const tpl = HERO_TEMPLATES[heroId];
      const name = tpl?.name ?? heroId;
      return {
        id: getMasterHeroPackageId(heroId),
        kind: 'HERO_EXCLUSIVE',
        title: `${name} 전용 명장 패키지`,
        subtitle: tpl?.title ? `${tpl.title} · 확정 영입/각성` : '설정된 명장 확정 영입/각성',
        badge: '명장 확정',
        goldCost: 1400,
        heroIds: [heroId],
        targetHeroId: heroId,
        shardsPerHero: 1,
        extraShardsIfOwned: 3,
        recruitTickets: 0,
        masterBooks: 4,
        promotionSeals: 3,
        warlordFactionTokens: 0,
      };
    }),
    {
      id: MASTER_GROWTH_BOOKS_PACKAGE_ID,
      kind: 'GROWTH_BOOKS',
      title: '명장 각성 비전서 패키지',
      subtitle: '명장 성급·전용 스킬 육성 핵심 재화 꾸러미',
      badge: '성장 지원',
      goldCost: 950,
      heroIds: [...masterIds],
      shardsPerHero: 0,
      recruitTickets: 0,
      masterBooks: 12,
      promotionSeals: 6,
      warlordFactionTokens: 2,
    },
  ];
  return packages;
}

export function resolveMasterPackageById(packageId: string): MasterPackageDef | null {
  if (!packageId) return null;
  const catalog = getMasterPackageCatalog();
  const found = catalog.find((pkg) => pkg.id === packageId) ?? null;
  if (!found) return null;
  if (found.targetHeroId && !isMasterEligibleHero(found.targetHeroId)) return null;
  if (found.heroIds.some((id) => !isMasterEligibleHero(id))) return null;
  return found;
}
