/**
 * Resolves local raster asset URLs (/src/assets/images/* or /assets/aistudio/*)
 * to their optimized WebP counterpart when available while preserving original
 * URLs for assets that only ship as JPEG/PNG.
 */
const ASSETS_WITHOUT_WEBP = new Set<string>([
  'battle_arena_2026_hd_1797838946419.jpg',
  'battle_citadel_2026_hd_1797838946888.jpg',
  'duel_arena_2026_hd_1797838948289.jpg',
  'vfx_skill_dragon_flame_1797838947710.jpg',
  'vfx_skill_azure_tempest_1797838948012.jpg',
  'vfx_skill_jade_bloom_1797838946917.jpg',
  'hero_hall_2026_hd_1797867506218.jpg',
  'training_courtyard_2026_hd_1797867504509.jpg',
  'armory_forge_2026_hd_1797867507228.jpg',
  'banquet_hall_2026_hd_1797867505860.jpg',
  'world_boss_altar_2026_hd_1797867505970.jpg',
  'tower_citadel_2026_hd_1797867506420.jpg',
]);

export function resolveOptimizedAssetUrl(src?: string): string {
  if (!src) return '';
  if (src.startsWith('/src/assets/images/') && /\.(jpe?g|png)$/i.test(src)) {
    const fileName = src.slice('/src/assets/images/'.length);
    if (ASSETS_WITHOUT_WEBP.has(fileName)) {
      return src;
    }
    return src.replace(/\.(jpe?g|png)$/i, '.webp');
  }
  if (src === '/assets/aistudio/IMG_8594_444c7da1.jpeg') {
    return '/assets/aistudio/IMG_8594_444c7da1.webp';
  }
  return src;
}
