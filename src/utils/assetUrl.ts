/**
 * Resolves local raster asset URLs (/src/assets/images/* or /assets/aistudio/*)
 * to their optimized WebP counterpart when available while preserving original
 * URLs for assets that only ship as JPEG/PNG.
 */
const ASSETS_WITHOUT_WEBP = new Set([
  'arm_qingluan_cloud_cloak_1797000109378.jpg',
  'arm_xuanhuang_sacred_plate_1797000110729.jpg',
  'backdrop_banquet_hall_1797048137392.jpg',
  'backdrop_barracks_armory_1797048137063.jpg',
  'backdrop_duel_arena_1797048136456.jpg',
  'backdrop_hero_hall_1797048137232.jpg',
  'backdrop_imperial_scroll_1797048137950.jpg',
  'backdrop_training_courtyard_1797048136225.jpg',
  'goguryeo_salsu_battle_1796915560133.jpg',
  'hero_gaoshun_portrait_1797337636295.jpg',
  'hero_guojia_young_1797000110891.jpg',
  'hero_huanggai_portrait_1797337635896.jpg',
  'hero_lidian_portrait_1797337633525.jpg',
  'hero_lingtong_portrait_1797337635050.jpg',
  'hero_tianyu_1796915559081.jpg',
  'hero_wangping_portrait_1797337633707.jpg',
  'hero_xuesolan_1796915559419.jpg',
  'hero_xuexu_1796915559606.jpg',
  'hero_xueying_1796915559758.jpg',
  'hero_xuezong_1796915559651.jpg',
  'tech_burn_ward_vessel_1797094328538.jpg',
  'tech_commerce_coins_1797094326860.jpg',
  'tech_farming_plow_1797094325819.jpg',
  'tech_granary_rice_1797094328747.jpg',
  'tech_herbs_mortar_1797094328317.jpg',
  'tech_war_drum_rally_1797094329288.jpg',
  'tr_guojia_young_scroll_1797000112191.jpg',
  'troop_simgong_cheonsim_1796921302072.jpg',
  'troop_simgong_guixin_1796921300752.jpg',
  'troop_simgong_school_1796921299285.jpg',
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
