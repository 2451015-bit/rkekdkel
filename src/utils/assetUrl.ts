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
  'event_christmas_banner_1798070245922.jpg',
  'event_newyear_banner_1798070243482.jpg',
  'event_special_troop_banner_1798070246877.jpg',
  'hero_guanyu_dynamic_1798200685699.jpg',
  'hero_zhugeliang_dynamic_1798200686976.jpg',
  'legend_nanhua_flame_1798200684602.jpg',
  'legend_yuji_weather_1798200682005.jpg',
  'legend_zixu_oracle_1798200685004.jpg',
  'legend_zuoci_illusion_1798200681017.jpg',
  'reg_cheonroe_fan_woman_1798203489193.jpg',
  'reg_haebeongun_zhouyu_storm_1798205109124.jpg',
  'relic_mystic_eye_1798041368792.jpg',
  'relic_soulstone_1798041368584.jpg',
  'hero_caocao_manhwa_1798207378732.jpg',
  'hero_diaochan_manhwa_1798207380911.jpg',
  'hero_gongsunzan_manhwa_1798207382212.jpg',
  'hero_lubu_manhwa_1798207381264.jpg',
  'hero_simayi_manhwa_1798207377142.jpg',
  'hero_zhaoyun_manhwa_1798207378425.jpg',
  'hero_xiaoqiao_manhwa_1798208642448.jpg',
  'hero_daqiao_manhwa_1798208643816.jpg',
  'hero_zhenji_manhwa_1798208642279.jpg',
  'hero_huangyueying_manhwa_1798208643900.jpg',
  'hero_lvlingqi_manhwa_1798208660181.jpg',
  'hero_wangyuanji_manhwa_1798208641935.jpg',
  'hero_sunquan_manhwa_1798209737233.jpg',
  'hero_zhangliao_manhwa_1798209738673.jpg',
  'hero_luxun_manhwa_1798209737850.jpg',
  'hero_xunyu_manhwa_1798209738841.jpg',
  'hero_guojia_manhwa_1798209739151.jpg',
  'hero_machao_manhwa_1798209742371.jpg',
  'hero_diaochan_shingi_manhwa_1798237138713.jpg',
  'hero_caoxing_master_1798418803719.jpg',
  'hrs_mythic_chitu_sovereign_1798418804548.jpg',
  'hrs_mythic_xuanwu_steed_1798418804666.jpg',
  'wpn_mythic_pancheon_blade_1798418804471.jpg',
  'wpn_mythic_houyi_bow_1798418806027.jpg',
  'arm_mythic_zhuque_robe_1798418806391.jpg',
  'hero_nakrang_princess_1798357167773.jpg',
  'hero_hodong_prince_1798357166783.jpg',
  'hero_xuchu_paladin_v2_1798377668228.jpg',
  'hero_tianfeng_shingi_1798377669511.jpg',
  'hero_jushou_shingi_1798377670004.jpg',
  'hero_pyeonggang_princess_1798377672355.jpg',
  'hero_ondal_general_1798377671168.jpg',
  'hero_chunhyang_1798377672314.jpg',
  'wpn_mythic_xuanyuan_1798422013046.jpg',
  'wpn_mythic_kunlun_fan_1798422013229.jpg',
  'arm_mythic_xuanwu_mail_1798422013805.jpg',
  'arm_mythic_baihu_plate_1798422014939.jpg',
  'wpn_mythic_yulong_spear_1798422015573.jpg',
  'wpn_mythic_qilin_crossbow_1798422016319.jpg',
  'openworld_map_mountain_1798443843977.jpg',
  'openworld_map_desert_1798444646695.jpg',
  'openworld_map_forest_1798444646262.jpg',
  'openworld_map_forest_stream_1798444646387.jpg',
  'openworld_map_full_water_1798444646439.jpg',
  'hero_yisunsin_master_1798724320991.jpg',
  'hero_charles_valois_1798724321440.jpg',
  'hero_suriya_racha_1798724322935.jpg',
  'hero_granan_prince_1798724324351.jpg',
  'hero_xishi_beauty_1798724324127.jpg',
  'wpn_turtle_blade_1798724323243.jpg',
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
