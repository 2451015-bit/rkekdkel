import { ENEMY_TEMPLATES, HERO_TEMPLATES } from '../data/gameData';
import {
  ElementType,
  HeroInstance,
  MissionDef,
  TroopClassId,
} from '../types/game';

interface FallbackEnemyGeneral {
  id: string;
  name: string;
  title: string;
  era: 'THREE_KINGDOMS' | 'ANCIENT_LEGEND';
  element: ElementType;
  preferredClasses: TroopClassId[];
}

/**
 * 아군 모집이 불가능한 순수 적군 대체 장수 풀.
 * 플레이어가 모든 명장(ENEMY_TEMPLATES 25인)을 등용해도 절대 중복되지 않도록 보장합니다.
 */
const FALLBACK_ENEMY_GENERALS: FallbackEnemyGeneral[] = [
  { id: 'npc_chunyuqiong', name: '순우경', title: '오소 군량도독', era: 'THREE_KINGDOMS', element: 'EARTH', preferredClasses: ['shield_infantry', 'spearman'] },
  { id: 'npc_gaolan', name: '고람', title: '하북 선봉장', era: 'THREE_KINGDOMS', element: 'METAL', preferredClasses: ['halberdier', 'heavy_cavalry'] },
  { id: 'npc_hanmeng', name: '한맹', title: '기주 군수대장', era: 'THREE_KINGDOMS', element: 'EARTH', preferredClasses: ['spearman', 'shield_infantry'] },
  { id: 'npc_lijue', name: '이각', title: '서량 군벌장', era: 'THREE_KINGDOMS', element: 'FIRE', preferredClasses: ['heavy_cavalry', 'blade_infantry'] },
  { id: 'npc_guosi', name: '곽사', title: '량주 철기장', era: 'THREE_KINGDOMS', element: 'FIRE', preferredClasses: ['light_cavalry', 'heavy_cavalry'] },
  { id: 'npc_fanchou', name: '번조', title: '장안 호위장', era: 'THREE_KINGDOMS', element: 'METAL', preferredClasses: ['halberdier', 'blade_infantry'] },
  { id: 'npc_zhangji', name: '장제', title: '함곡관 진압장', era: 'THREE_KINGDOMS', element: 'WOOD', preferredClasses: ['light_cavalry', 'archer'] },
  { id: 'npc_mawan', name: '마완', title: '동관 기마대장', era: 'THREE_KINGDOMS', element: 'WOOD', preferredClasses: ['heavy_cavalry', 'light_cavalry'] },
  { id: 'npc_yangqiu', name: '양추', title: '관중 돌격장', era: 'THREE_KINGDOMS', element: 'WOOD', preferredClasses: ['blade_infantry', 'spearman'] },
  { id: 'npc_yanbaihu', name: '엄백호', title: '오군 산악왕', era: 'THREE_KINGDOMS', element: 'WOOD', preferredClasses: ['archer', 'blade_infantry'] },
  { id: 'npc_liuyao', name: '유요', title: '양주 자사군장', era: 'THREE_KINGDOMS', element: 'WATER', preferredClasses: ['crossbowman', 'shield_infantry'] },
  { id: 'npc_wanglang', name: '왕랑', title: '회계 태수군장', era: 'THREE_KINGDOMS', element: 'WATER', preferredClasses: ['strategist', 'archer'] },
  { id: 'npc_caohong_sub', name: '하후무', title: '위군 도독부', era: 'THREE_KINGDOMS', element: 'METAL', preferredClasses: ['shield_infantry', 'spearman'] },
  { id: 'npc_zhangyan', name: '장연', title: '흑산군 두령', era: 'THREE_KINGDOMS', element: 'EARTH', preferredClasses: ['blade_infantry', 'archer'] },
  { id: 'npc_guandu_capt', name: '신평', title: '하북 모사장', era: 'THREE_KINGDOMS', element: 'WATER', preferredClasses: ['strategist', 'crossbowman'] },
  { id: 'npc_cai_mao', name: '채모', title: '형주 수군도독', era: 'THREE_KINGDOMS', element: 'WATER', preferredClasses: ['crossbowman', 'spearman'] },
  { id: 'npc_zhangyun', name: '장윤', title: '강릉 수군부장', era: 'THREE_KINGDOMS', element: 'WATER', preferredClasses: ['archer', 'shield_infantry'] },
  { id: 'npc_huangzu', name: '황조', title: '강하 태수장', era: 'THREE_KINGDOMS', element: 'WOOD', preferredClasses: ['archer', 'shield_infantry'] },
  { id: 'npc_chenlan', name: '진란', title: '회남 유격대장', era: 'THREE_KINGDOMS', element: 'WOOD', preferredClasses: ['light_cavalry', 'blade_infantry'] },
  { id: 'npc_leibo', name: '뇌박', title: '여강 산채수령', era: 'THREE_KINGDOMS', element: 'EARTH', preferredClasses: ['halberdier', 'spearman'] },
  { id: 'npc_xirong', name: '서영', title: '형양 매복장', era: 'THREE_KINGDOMS', element: 'FIRE', preferredClasses: ['heavy_cavalry', 'archer'] },
  { id: 'npc_lisu', name: '이숙', title: '호로관 유격장', era: 'THREE_KINGDOMS', element: 'WOOD', preferredClasses: ['light_cavalry', 'strategist'] },
  { id: 'npc_wu_lang', name: '오란', title: '한중 선봉부장', era: 'THREE_KINGDOMS', element: 'FIRE', preferredClasses: ['blade_infantry', 'heavy_cavalry'] },
  { id: 'npc_leitong', name: '뇌동', title: '촉군 검각수장', era: 'THREE_KINGDOMS', element: 'EARTH', preferredClasses: ['shield_infantry', 'spearman'] },
];

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function normalizeHeroName(name: string): string {
  return name.trim().replace(/\s+/g, '');
}

/**
 * 특수 시나리오(별개 전장 시스템) 예외 판별.
 * 천하비무탑, 연무장에 존재하는 모든 시나리오(특수전장·군웅쟁패전), 패왕토벌, 일기토는
 * 아군 모집 장수 중복 방지 규칙을 적용하지 않습니다.
 */
export function isSpecialScenarioExemptFromDedup(mission: MissionDef): boolean {
  if (mission.towerFloor != null || mission.id.startsWith('tower_')) return true;
  if (mission.isTrainingBattlefield || mission.id.startsWith('training_')) return true;
  if (mission.id.startsWith('wg_')) return true; // 연무장 신규 시나리오: 군웅 쟁패전
  if (mission.raidBossId || mission.id.startsWith('wb_') || mission.id.startsWith('world_boss_')) return true;
  if (mission.id.startsWith('duel_')) return true;
  return false;
}

/**
 * 현재 아군에 소집(보유)된 장수들의 ID 및 이름 집합을 반환합니다.
 * 예: `xuchu` 보유 시 `xuchu`, `en_xuchu`, `'허저'` 모두 적 출현 차단 대상.
 */
export function collectRecruitedHeroIdentities(
  roster: Record<string, HeroInstance>
): { baseIds: Set<string>; names: Set<string> } {
  const baseIds = new Set<string>();
  const names = new Set<string>();

  for (const heroId of Object.keys(roster)) {
    const cleanId = heroId.replace(/^en_/, '');
    baseIds.add(heroId);
    baseIds.add(cleanId);
    const tpl = HERO_TEMPLATES[heroId];
    if (tpl?.name) {
      names.add(normalizeHeroName(tpl.name));
    }
  }

  return { baseIds, names };
}

function isEnemyMatchingRecruited(
  enemyTemplateId: string,
  enemyName: string,
  recruited: { baseIds: Set<string>; names: Set<string> }
): boolean {
  const stripped = enemyTemplateId.replace(/^en_/, '');
  if (recruited.baseIds.has(enemyTemplateId) || recruited.baseIds.has(stripped)) {
    return true;
  }
  const normName = normalizeHeroName(enemyName);
  if (normName && recruited.names.has(normName)) {
    return true;
  }
  const tpl = ENEMY_TEMPLATES[enemyTemplateId];
  if (tpl?.name && recruited.names.has(normalizeHeroName(tpl.name))) {
    return true;
  }
  return false;
}

/**
 * 일반 시나리오/원정/치소 방어전에서 아군으로 모집된 장수가 적군으로 등장할 경우
 * 자동으로 다른 미모집 적장수 또는 전용 적군 장수로 대체합니다.
 * 특수 시나리오(천하비무탑·연무장 전체·패왕토벌·일기토)에는 적용되지 않습니다.
 */
export function deduplicateMissionEnemies(
  mission: MissionDef,
  roster: Record<string, HeroInstance>
): MissionDef {
  if (isSpecialScenarioExemptFromDedup(mission)) return mission;
  if (!mission.enemies || mission.enemies.length === 0) return mission;

  const recruited = collectRecruitedHeroIdentities(roster);
  if (recruited.baseIds.size === 0 && recruited.names.size === 0) return mission;

  // Check quickly if any enemy collides before allocating anything
  const hasAnyConflict = mission.enemies.some((en) =>
    isEnemyMatchingRecruited(en.enemyTemplateId, en.name, recruited)
  );
  if (!hasAnyConflict) return mission;

  // Track names/templates already used in this mission so replacements never collide internally
  const usedIds = new Set<string>();
  const usedNames = new Set<string>();
  for (const en of mission.enemies) {
    if (!isEnemyMatchingRecruited(en.enemyTemplateId, en.name, recruited)) {
      usedIds.add(en.enemyTemplateId);
      usedNames.add(normalizeHeroName(en.name));
    }
  }

  // Candidate named ENEMY_TEMPLATES not recruited and not already present
  const availableTemplates = Object.values(ENEMY_TEMPLATES).filter(
    (tpl) =>
      !isEnemyMatchingRecruited(tpl.id, tpl.name, recruited) &&
      !usedIds.has(tpl.id) &&
      !usedNames.has(normalizeHeroName(tpl.name))
  );

  let nextTitle = mission.title;
  let nextDesc = mission.description;
  const seedBase = hashSeed(mission.id);
  const replacedPairs: Array<{ from: string; to: string }> = [];

  const nextEnemies = mission.enemies.map((enemy, idx) => {
    if (!isEnemyMatchingRecruited(enemy.enemyTemplateId, enemy.name, recruited)) {
      return enemy;
    }

    const oldName = enemy.name;

    // 1st priority: pick an unrecruited named ENEMY_TEMPLATE matching troop class or era
    const sameEra = availableTemplates.filter(
      (t) =>
        !usedIds.has(t.id) &&
        !usedNames.has(normalizeHeroName(t.name)) &&
        (!enemy.era || (enemy.era === 'ANCIENT_LEGEND' ? t.era === 'ANCIENT_LEGEND' : t.era !== 'ANCIENT_LEGEND'))
    );
    const pool = sameEra.length > 0
      ? sameEra
      : availableTemplates.filter((t) => !usedIds.has(t.id) && !usedNames.has(normalizeHeroName(t.name)));

    if (pool.length > 0) {
      const picked = pool[(seedBase + idx * 7) % pool.length];
      usedIds.add(picked.id);
      usedNames.add(normalizeHeroName(picked.name));
      replacedPairs.push({ from: oldName, to: picked.name });
      return {
        ...enemy,
        enemyTemplateId: picked.id,
        name: picked.name,
        title: picked.title ?? enemy.title,
        element: picked.element ?? enemy.element,
        era: (picked.era === 'ANCIENT_LEGEND' ? 'ANCIENT_LEGEND' : 'THREE_KINGDOMS') as 'THREE_KINGDOMS' | 'ANCIENT_LEGEND',
        equippedSkillIds:
          enemy.equippedSkillIds && enemy.equippedSkillIds.length > 0
            ? enemy.equippedSkillIds
            : picked.equippedSkillIds,
      };
    }

    // 2nd priority: pick an original non-recruitable fallback enemy general
    const fallbackPool = FALLBACK_ENEMY_GENERALS.filter(
      (f) => !usedNames.has(normalizeHeroName(f.name)) && !recruited.names.has(normalizeHeroName(f.name))
    );
    const chosenFallback =
      fallbackPool.length > 0
        ? fallbackPool[(seedBase + idx * 11) % fallbackPool.length]
        : FALLBACK_ENEMY_GENERALS[(seedBase + idx) % FALLBACK_ENEMY_GENERALS.length];

    usedNames.add(normalizeHeroName(chosenFallback.name));
    replacedPairs.push({ from: oldName, to: chosenFallback.name });

    // Preserve a valid non-conflicting template id for avatar/stats fallback while overriding name/title/element
    return {
      ...enemy,
      enemyTemplateId: chosenFallback.id,
      name: chosenFallback.name,
      title: chosenFallback.title,
      element: chosenFallback.element,
      era: chosenFallback.era,
    };
  });

  for (const pair of replacedPairs) {
    if (pair.from && nextTitle.includes(pair.from)) {
      nextTitle = nextTitle.split(pair.from).join(pair.to);
    }
    if (pair.from && nextDesc.includes(pair.from)) {
      nextDesc = nextDesc.split(pair.from).join(pair.to);
    }
  }

  return {
    ...mission,
    title: nextTitle,
    description: nextDesc,
    enemies: nextEnemies,
  };
}
