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
  'cheongju_manhwa_portrait_1797473556064.jpg',
  'goguryeo_salsu_battle_1796915560133.jpg',
  'heojeo_paladin_portrait_1797473554533.jpg',
  'hero_caoren_unique_1797473994614.jpg',
  'hero_dianwei_unique_1797473993885.jpg',
  'hero_ganning_unique_1797473994545.jpg',
  'hero_gaoshun_portrait_1797337636295.jpg',
  'hero_guojia_young_1797000110891.jpg',
  'hero_huanggai_portrait_1797337635896.jpg',
  'hero_lidian_portrait_1797337633525.jpg',
  'hero_lingtong_portrait_1797337635050.jpg',
  'hero_pangde_unique_1797473994445.jpg',
  'hero_pangtong_unique_1797473994641.jpg',
  'hero_taishici_unique_1797473994121.jpg',
  'hero_tianyu_1796915559081.jpg',
  'hero_wangping_portrait_1797337633707.jpg',
  'hero_xuesolan_1796915559419.jpg',
  'hero_xuexu_1796915559606.jpg',
  'hero_xueying_1796915559758.jpg',
  'hero_xuezong_1796915559651.jpg',
  'hobun_halberd_manhwa_1797569241519.jpg',
  'jiangwei_unique_portrait_1797473557851.jpg',
  'navy_strategist_manhwa_1797569244748.jpg',
  'paladin_oath_plate_1797473556042.jpg',
  'paladin_oath_warhammer_1797473556421.jpg',
  'paladin_shingi_sanctuary_1797473556642.jpg',
  'pet_jade_rabbit_1797569243423.jpg',
  'sacred_shingi_manhwa_1797569244698.jpg',
  'tech_burn_ward_vessel_1797094328538.jpg',
  'tech_commerce_coins_1797094326860.jpg',
  'tech_farming_plow_1797094325819.jpg',
  'tech_granary_rice_1797094328747.jpg',
  'tech_herbs_mortar_1797094328317.jpg',
  'tech_war_drum_rally_1797094329288.jpg',
  'tr_guojia_young_scroll_1797000112191.jpg',
  'tr_horse_celestial_dragon_1797428629541.jpg',
  'tr_horse_chitu_full_1797428629669.jpg',
  'tr_horse_dilu_1797428630539.jpg',
  'tr_horse_fergana_1797428630164.jpg',
  'tr_horse_ilma_steed_1797428633086.jpg',
  'tr_horse_jueying_1797428631420.jpg',
  'troop_simgong_cheonsim_1796921302072.jpg',
  'troop_simgong_guixin_1796921300752.jpg',
  'troop_simgong_school_1796921299285.jpg',
  'war_scroll_manhwa_1797569243700.jpg',
  'xiliang_cavalry_manhwa_1797569241792.jpg',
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
