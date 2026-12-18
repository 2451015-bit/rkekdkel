import {
  ComboSkillDef,
  SkillAcquisitionSource,
  SkillDef,
  SkillEffectFamily,
  SkillExtraEffect,
} from '../types/game';

export const SKILL_EFFECT_FAMILY_LABELS: Record<SkillEffectFamily, string> = {
  FIRE_BURN: '화염 공격 · 화상',
  FREEZE_SLOW: '빙결 · 둔화',
  LIGHTNING_STUN: '낙뢰 · 기절',
  AOE_CONFUSION: '광역 혼란',
  SINGLE_CONFUSION: '단일 혼란',
  MORALE_DOWN: '사기 저하',
  ROUT: '궤주 · 붕괴',
  AOE_PHYSICAL: '광역 물리 공격',
  SINGLE_PHYSICAL: '단일 물리 공격',
  RANGED_ATTACK: '원거리 공격',
  HEAL: '치유 · 회복',
  CLEANSE: '정화 · 해제',
  SHIELD: '보호막 전개',
  ATK_UP: '공격력 강화',
  DEF_UP: '방어력 강화',
  COUNTER: '반격 · 반사',
  EVADE: '회피 · 기동',
  SP_RESTORE: '기력(SP) 회복',
  DOT: '지속 피해',
  BONUS_DAMAGE: '추가 피해 · 연격',
  PASSIVE_STAT: '패시브 능력치 강화',
};

export const SKILL_EFFECT_FAMILY_ORDER: SkillEffectFamily[] = [
  'FIRE_BURN',
  'FREEZE_SLOW',
  'LIGHTNING_STUN',
  'AOE_CONFUSION',
  'SINGLE_CONFUSION',
  'MORALE_DOWN',
  'ROUT',
  'AOE_PHYSICAL',
  'SINGLE_PHYSICAL',
  'RANGED_ATTACK',
  'HEAL',
  'CLEANSE',
  'SHIELD',
  'ATK_UP',
  'DEF_UP',
  'COUNTER',
  'EVADE',
  'SP_RESTORE',
  'DOT',
  'BONUS_DAMAGE',
  'PASSIVE_STAT',
];

export const SKILL_ACQUISITION_LABELS: Record<SkillAcquisitionSource, string> = {
  BASIC: '장수 기본 전술',
  GACHA: '일반 뽑기 · 전술 비서',
  SIGNATURE: '장수 고유기',
  NURTURE: '영웅 육성 해금',
  AWAKENED: '명장 각성기',
  TRAINING: '연무장 전용 습득',
  EQUIPMENT: '장비 · 보물 장착',
  MASTER: '명장 비결',
  REGIMENT: '특수 병종 전용',
};

export const FULL_CLEANSE_IDS_LIST: string[] = [
  'tac_calm',
  'bk_mythic_hetu_oracle',
  'tg_cleanse_rain',
  'rlt_sk_secret_manual',
];

export const SINGLE_CLEANSE_IDS_LIST: string[] = [
  'wpn_starlight_mend',
  'bk_qingnang_heal',
];

export const RANGED_ATTACK_SKILL_IDS = new Set<string>([
  'tac_rain_arrows',
  'sig_phoenix_volley',
  'awk_crimson_bowstorm',
  'sig_white_horse_raid',
  'awk_white_horse_storm',
  'sig_jiangdong_phoenix_bow',
  'sig_juyi_seondeung_volley',
  'awk_juyi_skyfall_barrage',
  'wpn_yeonju',
  'wpn_seondeung_mythic_volley',
  'wpn_zhuge_burst',
  'tg_piercing_volley',
  'tg_ambush_snipe',
  'sig_taishici_piercing_draw',
  'awk_taishici_storm_arrow_rain',
  'sig_seolcheonga_frost_arrow',
  'awk_seolcheonga_aurora_volley',
  'hrs_cheonma_ganggung',
  'hrs_cheonma_bunsa',
]);

export const SKILL_CRIT_BONUS_MAP: Record<string, number> = {
  tac_crit_focus: 15,
  tg_ambush_snipe: 15,
  wpn_yitian_verdict: 15,
  hrs_jueying_dash: 15,
  reg_hwageuk_hoengso: 25,
  reg_musang_pokryeol: 35,
  wpn_baekma_silver_thrust: 14,
  wpn_biryeon_crimson_bloom: 14,
  sig_seolcheonga_frost_arrow: 16,
  awk_seolcheonga_aurora_volley: 20,
  awk_hwaryeonhui_vermilion_rebirth: 18,
  hrs_cheonma_ganggung: 16,
  hrs_cheonma_bunsa: 15,
  awk_xuchu_paladin_crusade_judgment: 15,
  wpn_paladin_oath_smite: 14,
};

export const EXTRA_EFFECTS_BY_SKILL_ID: Record<string, SkillExtraEffect[]> = {
  // === HEAL ===
  ...Object.fromEntries(
    FULL_CLEANSE_IDS_LIST.map((id) => {
      const base: SkillExtraEffect[] = [{ kind: 'CLEANSE_ALLY', mode: 'FULL' }];
      if (id === 'bk_mythic_hetu_oracle') {
        base.push({ kind: 'ALLY_SP', amount: 12, targetScope: 'AFFECTED' });
      }
      if (id === 'tg_cleanse_rain') {
        base.push({ kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 1, targetScope: 'AFFECTED' });
      }
      return [id, base];
    })
  ),
  ...Object.fromEntries(
    SINGLE_CLEANSE_IDS_LIST.map((id) => [
      id,
      [{ kind: 'CLEANSE_ALLY', mode: 'ONE' } as SkillExtraEffect],
    ])
  ),
  awk_peach_sanctuary: [
    { kind: 'ALLY_STATUS', status: 'ATK_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_SP', amount: 20, targetScope: 'AFFECTED', popupLabel: '도원 SP+20' },
  ],
  awk_grand_coalition_array: [
    { kind: 'ALLY_SP', amount: 16, targetScope: 'AFFECTED', popupLabel: '합종 SP+16' },
  ],
  awk_twin_qiao_lotus: [
    { kind: 'ALLY_SP', amount: 14, targetScope: 'AFFECTED', popupLabel: '연화 SP+14' },
  ],
  tg_field_surgery: [
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
  ],

  // === SUPPORT ===
  awk_imperial_expedition: [
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'SUPPORT_LEVEL_SP_BONUS', perLevel: 0, fixedAmount: 25, target: 'ALLY' },
  ],
  awk_imperial_purge: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.15, minAmt: 1, targetScope: 'AFFECTED' },
    { kind: 'SUPPORT_LEVEL_SP_BONUS', perLevel: 0, fixedAmount: 20, target: 'ALLY' },
  ],
  sig_hegemon_command: [
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'SUPPORT_LEVEL_SP_BONUS', perLevel: 6, target: 'ALLY' },
  ],
  sig_minister_scheme: [
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'SUPPORT_LEVEL_SP_BONUS', perLevel: 6, target: 'ALLY' },
  ],
  tac_spear_wall: [
    { kind: 'SUPPORT_LEVEL_SP_BONUS', perLevel: 5, target: 'CASTER' },
  ],
  sk_byeolmo: [{ kind: 'ALLY_SP', amount: 6, targetScope: 'AFFECTED' }],
  tg_sp_supply: [{ kind: 'ALLY_SP', amount: 10, targetScope: 'AFFECTED' }],
  rlt_sk_shadow_cloak: [{ kind: 'ALLY_SP', amount: 10, targetScope: 'AFFECTED' }],
  sig_king_maker_edict: [{ kind: 'ALLY_SP', amount: 10, targetScope: 'AFFECTED' }],
  sig_wu_sovereign_banner: [{ kind: 'ALLY_SP', amount: 10, targetScope: 'AFFECTED' }],
  rlt_sk_crown_order: [{ kind: 'ALLY_SP', amount: 8, targetScope: 'AFFECTED' }],
  sig_wu_alliance_pact: [
    { kind: 'ALLY_STATUS', status: 'ATK_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_SP', amount: 8, targetScope: 'AFFECTED' },
  ],
  hlm_clear_mind: [{ kind: 'CLEANSE_ALLY', mode: 'ONE' }],
  rng_dragon_sovereign: [
    { kind: 'CLEANSE_ALLY', mode: 'ONE' },
    { kind: 'ALLY_STATUS', status: 'ATK_UP', turns: 2, targetScope: 'AFFECTED' },
  ],
  rng_mythic_taiji_harmony: [
    { kind: 'CLEANSE_ALLY', mode: 'FULL' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.12, minAmt: 12, targetScope: 'AFFECTED' },
    { kind: 'ALLY_SP', amount: 12, targetScope: 'AFFECTED' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_STATUS', status: 'ATK_UP', turns: 2, targetScope: 'AFFECTED' },
  ],
  tac_iron_aegis: [{ kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' }],
  tg_iron_fortress: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'SELF_GUARD' },
  ],
  tg_battle_cry: [{ kind: 'NEARBY_ENEMY_STATUS', status: 'MORALE_DOWN', turns: 1, radius: 1 }],
  rlt_sk_golden_wall: [{ kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' }],
  bk_sunzi_stratagem: [{ kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' }],
  shp_swift_oar: [{ kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' }],
  sig_xusheng_false_wall: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'SELF_GUARD' },
  ],
  arm_myeonggwang_bulwark: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'SELF_HEAL_PCT', pct: 0.1, minAmt: 10, popupLabel: '명광' },
  ],
  arm_mythic_xuanwu_aegis: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'SELF_CLEANSE_FULL' },
    { kind: 'SELF_HEAL_PCT', pct: 0.18, minAmt: 15, popupLabel: '현무' },
  ],
  arm_iron_thorns: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'NEARBY_ENEMY_STATUS', status: 'SLOW', turns: 1, radius: 1 },
  ],
  hlm_mythic_sovereign_gaze: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'NEARBY_ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2, radius: 2 },
  ],
  hlm_fengchi_roar: [{ kind: 'NEARBY_ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2, radius: 1 }],
  flg_mythic_sky_command: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_SP', amount: 12, targetScope: 'AFFECTED' },
  ],
  hlm_tiger_guard: [{ kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' }],
  hrs_dilu_leap_skill: [
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'SELF_HEAL_PCT', pct: 0.1, minAmt: 10, popupLabel: '적로' },
  ],
  flg_imperial_mandate: [
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.12, minAmt: 10, targetScope: 'AFFECTED' },
  ],
  flg_commander_charge: [{ kind: 'SELF_SP', amount: 10 }],
  arm_gale_evasion: [
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 1, targetScope: 'AFFECTED' },
    { kind: 'ALLY_SP', amount: 8, targetScope: 'AFFECTED' },
  ],
  gnt_steady_aim: [{ kind: 'ALLY_SP', amount: 8, targetScope: 'AFFECTED' }],
  rng_jade_focus: [{ kind: 'ALLY_SP', amount: 10, targetScope: 'AFFECTED' }],
  arm_bagua_sanctum: [
    { kind: 'CLEANSE_ALLY', mode: 'ONE' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_SP', amount: 10, targetScope: 'AFFECTED' },
  ],
  arm_steady_guard: [
    { kind: 'ALLY_HEAL_PCT', pct: 0.12, minAmt: 10, targetScope: 'AFFECTED', popupLabel: '철갑' },
  ],
  awk_xusheng_river_bastion: [
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_STATUS', status: 'ATK_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.2, minAmt: 12, targetScope: 'AFFECTED', popupLabel: '불침 방루' },
  ],
  arm_xuanhuang_bastion: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.12, minAmt: 12, targetScope: 'AFFECTED', popupLabel: '현황 치유' },
    { kind: 'SELF_GUARD' },
  ],
  arm_qingluan_gale_veil: [
    { kind: 'CLEANSE_ALLY', mode: 'FULL' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'ALLY_SP', amount: 8, targetScope: 'AFFECTED', popupLabel: '풍운 SP+8' },
  ],
  bk_cheongi_hoechun: [
    { kind: 'CLEANSE_ALLY', mode: 'FULL' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.16, minAmt: 16, targetScope: 'AFFECTED', popupLabel: '회춘 치유' },
    { kind: 'SELF_SP', amount: 12, popupLabel: '천기 SP+12' },
  ],

  // === OFFENSIVE (PHYSICAL & STRATAGEM) ===
  arm_xuanhuang_countershock: [
    { kind: 'SELF_STATUS', status: 'DEF_UP', turns: 2, popupLabel: '반탄 방어↑' },
    { kind: 'SELF_STATUS', status: 'SHIELD', turns: 2, popupLabel: '금강 보호막' },
  ],
  arm_qingluan_tempest_seal: [
    { kind: 'DISPEL_ENEMY_BUFFS' },
    { kind: 'SELF_SP', amount: 10, popupLabel: '청란 SP+10' },
  ],
  wpn_zhuge_burst: [
    { kind: 'MULTI_HIT', fixedHits: 3, shotLabel: '연발노', postStatus: 'SLOW', postStatusTurns: 1 },
  ],
  wpn_yeonju: [{ kind: 'MULTI_HIT', useYeonjuFormula: true, shotLabel: '연주' }],
  wpn_seondeung_mythic_volley: [
    { kind: 'MULTI_HIT', useYeonjuFormula: true, shotLabel: '만연주', postStatus: 'BURN', postStatusTurns: 2 },
  ],
  hrs_cheonma_ganggung: [
    { kind: 'SELF_STATUS', status: 'ATK_UP', turns: 2, popupLabel: '천마 강궁↑' },
    { kind: 'SELF_SP', amount: 8, popupLabel: '천마 SP+8' },
  ],
  hrs_cheonma_bunsa: [
    { kind: 'MULTI_HIT', useYeonjuFormula: true, shotLabel: '천마분사', postStatus: 'ROUT', postStatusTurns: 2 },
  ],
  awk_dongfeng_cataclysm: [{ kind: 'SCORCH_TILE', preserveProtected: true }],
  awk_xuexu_dragon_formation: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
    { kind: 'ALLY_STATUS', status: 'ATK_UP', turns: 2, radius: 1, targetScope: 'AROUND_CASTER' },
  ],
  awk_haozhao_iron_bastion: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
    { kind: 'SELF_STATUS', status: 'SHIELD', turns: 2 },
    { kind: 'SELF_HEAL_PCT', pct: 0.18, minAmt: 10, popupLabel: '철옹 회복' },
  ],
  sig_haozhao_chencang_wall: [{ kind: 'SELF_STATUS', status: 'DEF_UP', turns: 2 }],
  sig_xuexu_southern_pike: [{ kind: 'SELF_STATUS', status: 'DEF_UP', turns: 2, popupLabel: '방어↑' }],
  wpn_taigong_decree: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2, replacesPrimaryStatus: true },
    { kind: 'ENEMY_STATUS', status: 'CONFUSION', turns: 1, chance: 0.45, replacesPrimaryStatus: true, logLabel: '사기 저하 & 1턴 혼란' },
    { kind: 'SELF_SP', amount: 12, popupLabel: '삼략 SP+12' },
  ],
  bk_taiping_storm: [
    { kind: 'ENEMY_STATUS', status: 'CONFUSION', turns: 1, chance: 0.45, replacesPrimaryStatus: true, logLabel: '1턴 혼란' },
    { kind: 'SELF_SP', amount: 10, popupLabel: '태평 SP+10' },
  ],
  gnt_bawang_smash: [
    { kind: 'ENEMY_STATUS', status: 'STUN', turns: 1, chance: 0.38, replacesPrimaryStatus: true, logLabel: '1턴 기절' },
  ],
  gnt_mythic_qilin_breaker: [
    { kind: 'ENEMY_STATUS', status: 'STUN', turns: 1, chance: 0.5, replacesPrimaryStatus: true, logLabel: '1턴 기절' },
  ],
  wpn_mythic_kunlun_tempest: [{ kind: 'ENEMY_STATUS', status: 'BURN', turns: 2 }],
  shp_mythic_tidal_cataclysm: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
    { kind: 'SELF_STATUS', status: 'SHIELD', turns: 2 },
  ],
  shp_jinhae_cataclysm: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
    { kind: 'ENEMY_STATUS', status: 'SLOW', turns: 2 },
    { kind: 'SELF_STATUS', status: 'SHIELD', turns: 2 },
  ],
  shp_fire_barge_ram: [
    { kind: 'ENEMY_STATUS', status: 'BURN', turns: 2 },
  ],
  shp_flying_dragon_strike: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
  ],
  shp_dragon_ram: [{ kind: 'SELF_STATUS', status: 'SHIELD', turns: 2 }],
  awk_xuezong_mandate_scroll: [
    { kind: 'ALLY_STATUS', status: 'ATK_UP', turns: 2, radius: 2, targetScope: 'AROUND_CASTER', popupLabel: '공방↑' },
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, radius: 2, targetScope: 'AROUND_CASTER' },
  ],
  awk_sage_sovereign_array: [
    { kind: 'ENEMY_STATUS', status: 'CONFUSION', turns: 1, chance: 0.55, logLabel: '수화 교란(1턴 혼란)' },
    { kind: 'ALLY_SP', amount: 8, radius: 2, targetScope: 'AROUND_CASTER', popupLabel: '수화 +8SP' },
  ],
  awk_wancheng_phantom: [
    { kind: 'DISPEL_ENEMY_BUFFS' },
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
  ],
  awk_moon_goddess_requiem: [
    { kind: 'ENEMY_STATUS', status: 'SLOW', turns: 2 },
  ],
  tac_cavalry_charge: [{ kind: 'SELF_SP', amount: 6, popupLabel: '돌격 SP+6' }],
  tg_ice_prison: [{ kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2, logLabel: '빙결 사기 저하(2턴)' }],
  tg_wind_disrupt: [{ kind: 'DISPEL_ENEMY_BUFFS' }],
  sig_xuezong_wu_chronicle: [
    { kind: 'ALLY_SP', amount: 6, radius: 2, targetScope: 'AROUND_CASTER', popupLabel: 'SP+6' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.06, minAmt: 6, radius: 2, targetScope: 'AROUND_CASTER' },
  ],
  awk_tianyu_hearts_unified: [
    { kind: 'ALLY_SP', amount: 8, radius: 2, targetScope: 'AROUND_CASTER', popupLabel: '만민 SP+8' },
  ],
  awk_white_dragon_tempest: [{ kind: 'SELF_STATUS', status: 'SHIELD', turns: 2, popupLabel: '신창 보호막!' }],
  sig_tianyu_frontier_pacify: [{ kind: 'SELF_SP', amount: 10, popupLabel: '안민 SP+10' }],
  sig_xuesolan_plum_blade: [{ kind: 'SELF_SP', amount: 8, popupLabel: '홍매 SP+8' }],
  awk_xuesolan_lunar_tempest: [{ kind: 'SELF_HEAL_PCT', pct: 0.18, minAmt: 12, popupLabel: '화접' }],
  wpn_yitian_verdict: [
    {
      kind: 'SELF_STATUS',
      status: 'ATK_UP',
      turns: 1,
      condition: 'ON_CRIT_OR_KILL',
      popupLabel: '의천 공격↑',
      logLabel: '[의천검 · 의천단죄] 치명/격파 발동으로 1턴 [공격 상승] 획득!',
    },
  ],
  gnt_bracer_strike: [{ kind: 'SELF_STATUS', status: 'ATK_UP', turns: 1 }],
  hrs_chitu_charge_skill: [{ kind: 'SELF_STATUS', status: 'ATK_UP', turns: 1 }],
  hrs_mythic_celestial_rush: [{ kind: 'SELF_STATUS', status: 'ATK_UP', turns: 1 }],
  wpn_mythic_xuanyuan_slash: [{ kind: 'SELF_STATUS', status: 'ATK_UP', turns: 2 }],
  wpn_feather_gale: [
    {
      kind: 'ALLY_HEAL_MAG',
      ratio: 0.25,
      minAmt: 14,
      radius: 1,
      woundedOnly: true,
      aroundTargetOrCaster: true,
      popupLabel: '호통 치료',
    },
  ],
  wpn_twin_oath_slash: [
    { kind: 'SELF_STATUS', status: 'DEF_UP', turns: 1, popupLabel: '인의 방어↑' },
    { kind: 'ADJACENT_ALLY_HEAL_PCT', pct: 0.08, minAmt: 12 },
  ],
  // === 소연화 청련비창군 & 공손찬/소연화 전용무기 & 신규 장수 11인 고유·각성·육성 보너스 ===
  reg_cheongyeon_yeongyeok: [
    { kind: 'ENEMY_STATUS', status: 'BURN', turns: 2, logLabel: '청련 화염 2턴 [화상]' },
    { kind: 'SELF_SP', amount: 10, popupLabel: '청련 SP+10' },
  ],
  wpn_baekma_silver_thrust: [
    { kind: 'DISPEL_ENEMY_BUFFS' },
    { kind: 'SELF_SP', amount: 12, popupLabel: '은룡 SP+12' },
  ],
  wpn_biryeon_crimson_bloom: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2, logLabel: '홍련 강타 [사기 저하]' },
    { kind: 'SELF_STATUS', status: 'ATK_UP', turns: 2, popupLabel: '비화 공격↑' },
  ],
  sig_caoren_fancheng_bastion: [
    { kind: 'SELF_GUARD' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.12, minAmt: 14, targetScope: 'AFFECTED', popupLabel: '번성 수호' },
  ],
  awk_caoren_iron_bulwark_counter: [
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, radius: 1, targetScope: 'AROUND_CASTER', popupLabel: '팔문 보호막' },
    { kind: 'SELF_STATUS', status: 'DEF_UP', turns: 2 },
  ],
  sig_dianwei_twin_halberd: [
    { kind: 'SELF_SP', amount: 6, popupLabel: '쌍철극 SP+6' },
  ],
  awk_dianwei_wancheng_last_stand: [
    { kind: 'SELF_STATUS', status: 'ATK_UP', turns: 2, popupLabel: '악래 각성↑' },
    { kind: 'SELF_SP', amount: 14, popupLabel: '악래 SP+14' },
  ],
  sig_taishici_piercing_draw: [
    { kind: 'SELF_SP', amount: 6, popupLabel: '강궁 SP+6' },
  ],
  awk_taishici_storm_arrow_rain: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
    { kind: 'SELF_SP', amount: 10, popupLabel: '신정 SP+10' },
  ],
  sig_ganning_midnight_raid: [
    { kind: 'SELF_SP', amount: 12, popupLabel: '백기 SP+12' },
  ],
  awk_ganning_golden_bell_storm: [
    { kind: 'DISPEL_ENEMY_BUFFS' },
    { kind: 'SELF_STATUS', status: 'ATK_UP', turns: 2, popupLabel: '금범 격노' },
  ],
  sig_pangde_coffin_charge: [
    { kind: 'SELF_STATUS', status: 'SHIELD', turns: 2, popupLabel: '여관 결사' },
  ],
  awk_pangde_white_horse_break: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
    { kind: 'SELF_STATUS', status: 'ATK_UP', turns: 2 },
  ],
  sig_jiangwei_qishan_maneuver: [
    { kind: 'ALLY_STATUS', status: 'ATK_UP', turns: 2, radius: 1, targetScope: 'AROUND_CASTER' },
  ],
  awk_jiangwei_qilin_grand_plan: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
    { kind: 'ALLY_SP', amount: 12, radius: 2, targetScope: 'AROUND_CASTER', popupLabel: '기린 SP+12' },
  ],
  sig_pangtong_chain_ploy: [
    { kind: 'ENEMY_STATUS', status: 'SLOW', turns: 2, logLabel: '연환 결박 2턴 [둔화]' },
  ],
  awk_pangtong_phoenix_eclipse: [
    { kind: 'SCORCH_TILE', preserveProtected: true },
    { kind: 'ENEMY_STATUS', status: 'BURN', turns: 2 },
  ],
  sig_baekli_astral_decree: [
    { kind: 'DISPEL_ENEMY_BUFFS' },
    { kind: 'ALLY_SP', amount: 10, radius: 2, targetScope: 'AROUND_CASTER', popupLabel: '성수 SP+10' },
  ],
  awk_baekli_celestial_reversal: [
    { kind: 'CLEANSE_ALLY', mode: 'FULL' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, radius: 2, targetScope: 'AROUND_CASTER' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.14, minAmt: 16, radius: 2, targetScope: 'AROUND_CASTER', popupLabel: '천명 회춘' },
  ],
  sig_seolcheonga_frost_arrow: [
    { kind: 'DISPEL_ENEMY_BUFFS' },
    { kind: 'SELF_SP', amount: 10, popupLabel: '설화 SP+10' },
  ],
  awk_seolcheonga_aurora_volley: [
    { kind: 'DISPEL_ENEMY_BUFFS' },
    { kind: 'ENEMY_STATUS', status: 'SLOW', turns: 2 },
  ],
  sig_wimugeuk_dragon_lance: [
    { kind: 'SELF_STATUS', status: 'DEF_UP', turns: 2, popupLabel: '패체 방어↑' },
    { kind: 'SELF_SP', amount: 10, popupLabel: '현천 SP+10' },
  ],
  awk_wimugeuk_sovereign_breaker: [
    { kind: 'DISPEL_ENEMY_BUFFS' },
    { kind: 'SELF_STATUS', status: 'SHIELD', turns: 2, popupLabel: '천명 수호' },
    { kind: 'SELF_STATUS', status: 'ATK_UP', turns: 2, popupLabel: '천명 무위' },
  ],
  sig_hwaryeonhui_crimson_dance: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
    { kind: 'SELF_SP', amount: 10, popupLabel: '주작 SP+10' },
  ],
  awk_hwaryeonhui_vermilion_rebirth: [
    { kind: 'SCORCH_TILE', preserveProtected: true },
    { kind: 'SELF_HEAL_PCT', pct: 0.16, minAmt: 16, popupLabel: '주작 재생' },
    { kind: 'SELF_STATUS', status: 'ATK_UP', turns: 2, popupLabel: '화신 각성' },
  ],
  sig_xuchu_paladin_oath_hammer: [
    { kind: 'DISPEL_ENEMY_BUFFS' },
    { kind: 'SELF_STATUS', status: 'SHIELD', turns: 2, popupLabel: '강철 서약' },
    { kind: 'ALLY_HEAL_PCT', pct: 0.1, minAmt: 12, radius: 1, targetScope: 'AROUND_CASTER', popupLabel: '전열 결속' },
  ],
  awk_xuchu_paladin_crusade_judgment: [
    { kind: 'ENEMY_STATUS', status: 'MORALE_DOWN', turns: 2 },
    { kind: 'SELF_STATUS', status: 'DEF_UP', turns: 2, popupLabel: '판금 철벽' },
    { kind: 'ALLY_STATUS', status: 'SHIELD', turns: 2, radius: 1, targetScope: 'AROUND_CASTER', popupLabel: '서약 방패' },
    { kind: 'SELF_HEAL_PCT', pct: 0.18, minAmt: 18, popupLabel: '성약 투지' },
  ],
  wpn_paladin_oath_smite: [
    { kind: 'SELF_HEAL_PCT', pct: 0.08, minAmt: 10, popupLabel: '전추 쇄격' },
  ],
  arm_paladin_crusade_aegis: [
    { kind: 'ALLY_STATUS', status: 'DEF_UP', turns: 2, targetScope: 'AFFECTED' },
    { kind: 'SELF_STATUS', status: 'SHIELD', turns: 2, popupLabel: '판금 방벽' },
    { kind: 'CLEANSE_ALLY', mode: 'ONE' },
  ],
};

const EQUIPMENT_PREFIXES = [
  'wpn_',
  'arm_',
  'bk_',
  'hlm_',
  'gnt_',
  'shp_',
  'hrs_',
  'rng_',
  'flg_',
  'rlt_sk_',
];

export function resolveSkillAcquisitionSource(sk: SkillDef): SkillAcquisitionSource {
  if (sk.acquisitionSource) return sk.acquisitionSource;
  if (sk.id.startsWith('reg_') || sk.skillCategory === 'REGIMENT') return 'REGIMENT';
  if (sk.id.startsWith('tg_') || sk.skillCategory === 'TRAINING') return 'TRAINING';
  if (sk.id.startsWith('nur_') || sk.skillCategory === 'NURTURE') return 'NURTURE';
  if (sk.id.startsWith('awk_') || sk.isAwakenedUltimate) return 'AWAKENED';
  if (sk.id.startsWith('sig_')) return 'SIGNATURE';
  if (
    sk.id === 'tac_sakpung_yeoljin' ||
    sk.id === 'tac_hwanggeon_taepyeong' ||
    sk.id === 'tac_cheongi_yedan' ||
    sk.id === 'tac_cheongyeon_pajin' ||
    sk.id.startsWith('stg_')
  ) {
    return 'MASTER';
  }
  if (EQUIPMENT_PREFIXES.some((p) => sk.id.startsWith(p))) return 'EQUIPMENT';
  if (sk.id.startsWith('tac_') || sk.skillCategory === 'GACHA') return 'GACHA';
  return 'BASIC';
}

export function resolveSkillEffectFamily(sk: SkillDef): SkillEffectFamily {
  if (sk.effectFamily) return sk.effectFamily;
  const text = `${sk.name} ${sk.description} ${sk.scalingDetail}`;
  const extras = sk.extraEffects ?? EXTRA_EFFECTS_BY_SKILL_ID[sk.id] ?? [];

  if (sk.isPassive) {
    const b = sk.passiveStatBonuses;
    if (b?.evadeBonus && !b.str && !b.int && !b.atkPct && !b.magPct) return 'EVADE';
    if (b?.spRegenPerTurn && !b.str && !b.int && !b.atkPct && !b.magPct && !b.hpPct) return 'SP_RESTORE';
    if (text.includes('반격') || text.includes('반탄')) return 'COUNTER';
    if (text.includes('회피')) return 'EVADE';
    if (text.includes('기력') || text.includes('SP')) return 'SP_RESTORE';
    if (text.includes('연격') || text.includes('추가 피해') || text.includes('방어 관통')) return 'BONUS_DAMAGE';
    return 'PASSIVE_STAT';
  }

  if (sk.type === 'HEAL') {
    if (
      extras.some((e) => e.kind === 'CLEANSE_ALLY') ||
      text.includes('정화') ||
      text.includes('상태이상')
    ) {
      return 'CLEANSE';
    }
    return 'HEAL';
  }

  if (sk.type === 'SUPPORT') {
    if (extras.some((e) => e.kind === 'CLEANSE_ALLY')) return 'CLEANSE';
    if (sk.statusEffect === 'MORALE_DOWN') return 'MORALE_DOWN';
    if (sk.statusEffect === 'SHIELD') return 'SHIELD';
    if (sk.statusEffect === 'ATK_UP') return 'ATK_UP';
    if (sk.statusEffect === 'DEF_UP') return 'DEF_UP';
    if (sk.statusEffect === 'SLOW') return 'FREEZE_SLOW';
    if (sk.statusEffect === 'ROUT') return 'ROUT';
    if (sk.statusEffect === 'STUN') return 'LIGHTNING_STUN';
    if (sk.statusEffect === 'CONFUSION') return sk.aoeRadius > 0 ? 'AOE_CONFUSION' : 'SINGLE_CONFUSION';
    if (extras.some((e) => e.kind === 'ALLY_SP' || e.kind === 'SELF_SP')) return 'SP_RESTORE';
    if (text.includes('반격')) return 'COUNTER';
    if (text.includes('회피')) return 'EVADE';
    if (text.includes('보호막')) return 'SHIELD';
    if (text.includes('방어')) return 'DEF_UP';
    if (text.includes('공격')) return 'ATK_UP';
    return 'SP_RESTORE';
  }

  // Offensive (PHYSICAL or STRATAGEM)
  if (extras.some((e) => e.kind === 'MULTI_HIT') || RANGED_ATTACK_SKILL_IDS.has(sk.id)) {
    return 'RANGED_ATTACK';
  }
  if (sk.statusEffect === 'BURN' || (sk.element === 'FIRE' && text.includes('화상'))) {
    return 'FIRE_BURN';
  }
  if (sk.statusEffect === 'SLOW' || (sk.element === 'WATER' && (text.includes('빙결') || text.includes('둔화')))) {
    return 'FREEZE_SLOW';
  }
  if (sk.statusEffect === 'STUN' || text.includes('기절') || text.includes('낙뢰') || text.includes('천뢰')) {
    return 'LIGHTNING_STUN';
  }
  if (sk.statusEffect === 'CONFUSION') {
    return sk.aoeRadius > 0 ? 'AOE_CONFUSION' : 'SINGLE_CONFUSION';
  }
  if (sk.statusEffect === 'MORALE_DOWN') {
    return 'MORALE_DOWN';
  }
  if (sk.statusEffect === 'ROUT') {
    return 'ROUT';
  }
  if (sk.type === 'PHYSICAL') {
    if (sk.range >= 3) return 'RANGED_ATTACK';
    if (text.includes('연격') || text.includes('추가 피해')) return 'BONUS_DAMAGE';
    return sk.aoeRadius > 0 ? 'AOE_PHYSICAL' : 'SINGLE_PHYSICAL';
  }

  // Remaining STRATAGEM without explicit negative status
  if (sk.element === 'FIRE') return 'FIRE_BURN';
  if (sk.element === 'WATER') return 'FREEZE_SLOW';
  if (sk.element === 'METAL') return 'LIGHTNING_STUN';
  return text.includes('지속') ? 'DOT' : 'BONUS_DAMAGE';
}

export function resolveSharedEffectTemplateId(
  sk: SkillDef,
  family: SkillEffectFamily = resolveSkillEffectFamily(sk)
): string {
  if (sk.sharedEffectTemplateId) return sk.sharedEffectTemplateId;
  const extras = sk.extraEffects ?? EXTRA_EFFECTS_BY_SKILL_ID[sk.id] ?? [];
  const passiveSig = sk.passiveStatBonuses
    ? Object.entries(sk.passiveStatBonuses)
        .filter(([, v]) => v && v !== 0)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join(',')
    : '';
  const extraSig = extras.map((e) => e.kind).join('+');
  return [
    'tpl',
    family.toLowerCase(),
    sk.type.toLowerCase(),
    sk.isPassive ? 'p' : `pow${Math.round(sk.powerRatio * 100)}`,
    `r${sk.range}a${sk.aoeRadius}`,
    `st_${sk.statusEffect ?? 'none'}_${sk.statusDuration ?? 0}`,
    passiveSig || 'np',
    extraSig || 'ne',
  ].join('_');
}

export function enrichSkillsRecord(
  rawSkills: Record<string, SkillDef>
): Record<string, SkillDef> {
  const out: Record<string, SkillDef> = {};
  for (const [id, sk] of Object.entries(rawSkills)) {
    const extraEffects = sk.extraEffects ?? EXTRA_EFFECTS_BY_SKILL_ID[id];
    const effectFamily = resolveSkillEffectFamily({ ...sk, extraEffects });
    const acquisitionSource = resolveSkillAcquisitionSource(sk);
    const sharedEffectTemplateId = resolveSharedEffectTemplateId(
      { ...sk, extraEffects },
      effectFamily
    );
    const critRateBonus = sk.critRateBonus ?? SKILL_CRIT_BONUS_MAP[id];
    const isRangedAttackSkill =
      sk.isRangedAttackSkill ?? RANGED_ATTACK_SKILL_IDS.has(id);

    out[id] = {
      ...sk,
      effectFamily,
      acquisitionSource,
      sharedEffectTemplateId,
      ...(extraEffects ? { extraEffects } : {}),
      ...(critRateBonus ? { critRateBonus } : {}),
      ...(isRangedAttackSkill ? { isRangedAttackSkill } : {}),
    };
  }
  return out;
}

export function buildSharedEffectGroups(
  skills: Record<string, SkillDef>
): Map<string, SkillDef[]> {
  const groups = new Map<string, SkillDef[]>();
  for (const sk of Object.values(skills)) {
    const key = sk.sharedEffectTemplateId ?? sk.id;
    const list = groups.get(key);
    if (list) list.push(sk);
    else groups.set(key, [sk]);
  }
  return groups;
}

/**
 * 구버전 중복 일반 전술서(tac_*) 통합 시 사용된 대표 스킬 매핑 테이블.
 * 기존 세이브의 습득·장착·창고·도감 데이터를 손실 없이 대표 스킬로 연결한다.
 */
export const LEGACY_SKILL_ID_MIGRATION: Record<string, string> = {
  tac_diamond: 'tac_iron_aegis',
  tac_barrier: 'tac_spear_wall',
  tac_insight: 'tac_calm',
  tac_assist: 'tac_war_drum',
  tac_fame: 'tac_wind_ploy',
  tac_weaken_ploy: 'tac_wind_ploy',
  tac_aid_heal: 'tac_calm',
  tac_healing: 'tac_battle_medic',
  tac_purify_array: 'tac_calm',
  tac_armor_pierce: 'tac_iron_breaker',
  tac_flame_brand: 'tac_fire_ploy',
  tac_frost_snare: 'tac_water_flood',
  tac_sp_siphon: 'tac_confusion_ploy',
  tac_ambush_trap: 'tac_ambush',
  tac_blood_reap: 'tac_rout_charge',
  tac_boss_breaker: 'tac_crit_focus',
  tac_tactical_tempo: 'tac_war_drum',
  tac_barrage: 'tac_rain_arrows',
  tac_coop_strike: 'tac_rout_charge',
  tac_mind_absorb: 'tac_wind_ploy',
  tac_snipe: 'tac_rain_arrows',
  tac_charge: 'tac_cavalry_charge',
  tac_eight_trigrams: 'tac_wind_ploy',
};

export function resolveCanonicalSkillId(
  skillId: string,
  validSkills?: Record<string, unknown>
): string | null {
  if (skillId.startsWith('nur_')) return null;
  let curr = skillId;
  const seen = new Set<string>();
  while (LEGACY_SKILL_ID_MIGRATION[curr] && !seen.has(curr)) {
    seen.add(curr);
    curr = LEGACY_SKILL_ID_MIGRATION[curr];
  }
  if (validSkills && !validSkills[curr]) return null;
  return curr;
}

export function migrateSkillIdArray(
  rawIds: unknown,
  validSkills: Record<string, unknown>,
  fallbackIds: string[] = []
): string[] {
  const source = Array.isArray(rawIds) ? rawIds : fallbackIds;
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of source) {
    if (typeof raw !== 'string') continue;
    const mapped = resolveCanonicalSkillId(raw, validSkills);
    if (!mapped || seen.has(mapped)) continue;
    seen.add(mapped);
    out.push(mapped);
  }
  return out;
}

export function migrateSkillLevelRecord(
  rawLevels: unknown,
  validSkills: Record<string, unknown>
): Record<string, number> {
  const out: Record<string, number> = {};
  if (!rawLevels || typeof rawLevels !== 'object') return out;
  for (const [rawId, lv] of Object.entries(rawLevels as Record<string, unknown>)) {
    if (typeof lv !== 'number' || !Number.isFinite(lv)) continue;
    const mapped = resolveCanonicalSkillId(rawId, validSkills);
    if (!mapped) continue;
    out[mapped] = Math.max(out[mapped] ?? 1, lv);
  }
  return out;
}

export function migrateStoredSkillBooksRecord(
  rawBooks: unknown,
  validSkills: Record<string, unknown>
): Record<string, number> {
  const out: Record<string, number> = {};
  if (!rawBooks || typeof rawBooks !== 'object') return out;
  for (const [key, qty] of Object.entries(rawBooks as Record<string, unknown>)) {
    if (typeof qty !== 'number' || qty <= 0) continue;
    const sep = key.lastIndexOf('__');
    if (sep === -1) continue;
    const rawSkillId = key.slice(0, sep);
    const grade = key.slice(sep + 2);
    const mappedSkillId = resolveCanonicalSkillId(rawSkillId, validSkills);
    if (!mappedSkillId) continue;
    const nextKey = `${mappedSkillId}__${grade}`;
    out[nextKey] = (out[nextKey] ?? 0) + qty;
  }
  return out;
}

export interface SkillDuplicationAuditSummary {
  totalSkillsRecordCount: number;
  totalComboSkillsCount: number;
  totalCombinedCount: number;
  templateSharingTotalCount: number;
  sharedTemplateOnlyCount: number;
  exactIdenticalTotalCount: number;
  exactIdenticalGroups: SkillDef[][];
  generalExactDuplicateGroups: SkillDef[][];
  equipmentExactDuplicateGroups: SkillDef[][];
  signatureExactDuplicateGroups: SkillDef[][];
  awakenedExactDuplicateGroups: SkillDef[][];
  nurtureExactDuplicateGroups: SkillDef[][];
  regimentExactDuplicateGroups: SkillDef[][];
  comboExactDuplicateGroups: ComboSkillDef[][];
  heroUniquePreservedCount: number;
  regimentPreservedCount: number;
}

function buildStrictSkillFingerprint(sk: SkillDef): string {
  const extras = sk.extraEffects ?? EXTRA_EFFECTS_BY_SKILL_ID[sk.id] ?? null;
  const critRateBonus = sk.critRateBonus ?? SKILL_CRIT_BONUS_MAP[sk.id] ?? 0;
  const isRanged = Boolean(sk.isRangedAttackSkill ?? RANGED_ATTACK_SKILL_IDS.has(sk.id));
  const learnableFamilies =
    sk.learnableFamilies === 'ALL'
      ? 'ALL'
      : Array.isArray(sk.learnableFamilies)
      ? [...sk.learnableFamilies].sort()
      : null;
  return JSON.stringify({
    type: sk.type,
    isPassive: Boolean(sk.isPassive),
    passiveStatBonuses: sk.passiveStatBonuses ?? null,
    powerRatio: sk.powerRatio ?? 0,
    range: sk.range ?? 0,
    aoeRadius: sk.aoeRadius ?? 0,
    spCost: sk.spCost ?? 0,
    consumesAllSp: Boolean(sk.consumesAllSp),
    cooldown: sk.cooldown ?? 0,
    statusEffect: sk.statusEffect ?? null,
    statusDuration: sk.statusDuration ?? 0,
    extraEffects: extras,
    critRateBonus,
    isRangedAttackSkill: isRanged,
    fullCleanse: FULL_CLEANSE_IDS_LIST.includes(sk.id),
    singleCleanse: SINGLE_CLEANSE_IDS_LIST.includes(sk.id),
    element: sk.element ?? null,
    baseGrade: sk.baseGrade ?? null,
    acquisitionSource: resolveSkillAcquisitionSource(sk),
    learnableFamilies,
    isAwakenedUltimate: Boolean(sk.isAwakenedUltimate),
  });
}

export function auditSkillDuplicationSummary(
  skills: Record<string, SkillDef>,
  comboSkills: ComboSkillDef[] | Record<string, ComboSkillDef>
): SkillDuplicationAuditSummary {
  const skillList = Object.values(skills);
  const comboList = Array.isArray(comboSkills) ? comboSkills : Object.values(comboSkills);

  const templateGroups = buildSharedEffectGroups(skills);
  let templateSharingTotalCount = 0;
  for (const group of templateGroups.values()) {
    if (group.length > 1) templateSharingTotalCount += group.length;
  }

  const byStrictSig = new Map<string, SkillDef[]>();
  for (const sk of skillList) {
    const key = buildStrictSkillFingerprint(sk);
    const list = byStrictSig.get(key);
    if (list) list.push(sk);
    else byStrictSig.set(key, [sk]);
  }

  const exactIdenticalGroups = Array.from(byStrictSig.values()).filter((g) => g.length > 1);
  const exactIdenticalTotalCount = exactIdenticalGroups.reduce((sum, g) => sum + g.length, 0);

  const generalSources = new Set<SkillAcquisitionSource>(['BASIC', 'GACHA', 'TRAINING', 'MASTER']);
  const generalExactDuplicateGroups = exactIdenticalGroups.filter((g) =>
    generalSources.has(resolveSkillAcquisitionSource(g[0]))
  );
  const equipmentExactDuplicateGroups = exactIdenticalGroups.filter(
    (g) => resolveSkillAcquisitionSource(g[0]) === 'EQUIPMENT'
  );
  const signatureExactDuplicateGroups = exactIdenticalGroups.filter(
    (g) => resolveSkillAcquisitionSource(g[0]) === 'SIGNATURE'
  );
  const awakenedExactDuplicateGroups = exactIdenticalGroups.filter(
    (g) => resolveSkillAcquisitionSource(g[0]) === 'AWAKENED'
  );
  const nurtureExactDuplicateGroups = exactIdenticalGroups.filter(
    (g) => resolveSkillAcquisitionSource(g[0]) === 'NURTURE'
  );
  const regimentExactDuplicateGroups = exactIdenticalGroups.filter(
    (g) => resolveSkillAcquisitionSource(g[0]) === 'REGIMENT'
  );

  const comboBySig = new Map<string, ComboSkillDef[]>();
  for (const c of comboList) {
    const key = JSON.stringify({
      type: c.type ?? 'PHYSICAL',
      element: c.element,
      spCost: c.spCost,
      cooldown: c.cooldown ?? 3,
      range: c.range,
      aoeRadius: c.aoeRadius,
      powerRatio: c.powerRatio,
      statusEffect: c.statusEffect ?? null,
      statusDuration: c.statusDuration ?? 0,
      statusChance: c.statusChance ?? 1,
    });
    const list = comboBySig.get(key);
    if (list) list.push(c);
    else comboBySig.set(key, [c]);
  }
  const comboExactDuplicateGroups = Array.from(comboBySig.values()).filter((g) => g.length > 1);

  const heroUniqueCount =
    skillList.filter((sk) => {
      const acq = resolveSkillAcquisitionSource(sk);
      return acq === 'SIGNATURE' || acq === 'AWAKENED' || acq === 'NURTURE';
    }).length + comboList.length;

  const regimentPreservedCount = skillList.filter(
    (sk) => resolveSkillAcquisitionSource(sk) === 'REGIMENT'
  ).length;

  return {
    totalSkillsRecordCount: skillList.length,
    totalComboSkillsCount: comboList.length,
    totalCombinedCount: skillList.length + comboList.length,
    templateSharingTotalCount,
    sharedTemplateOnlyCount: Math.max(0, templateSharingTotalCount - exactIdenticalTotalCount),
    exactIdenticalTotalCount,
    exactIdenticalGroups,
    generalExactDuplicateGroups,
    equipmentExactDuplicateGroups,
    signatureExactDuplicateGroups,
    awakenedExactDuplicateGroups,
    nurtureExactDuplicateGroups,
    regimentExactDuplicateGroups,
    comboExactDuplicateGroups,
    heroUniquePreservedCount: heroUniqueCount,
    regimentPreservedCount,
  };
}

