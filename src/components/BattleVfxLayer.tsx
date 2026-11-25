import React from 'react';
import { TROOP_CLASSES } from '../data/gameData';
import { BattleUnit, ElementType } from '../types/game';

export type CellVfxKind =
  | 'BURST'
  | 'ARROW'
  | 'HEAL'
  | 'CRIT_SLASH'
  | 'COOP_SLASH'
  | 'SHOCKWAVE'
  | 'EXPLOSION'
  | 'FIRE'
  | 'WATER'
  | 'WOOD'
  | 'METAL'
  | 'EARTH'
  | 'DRAIN'
  | 'BLUE_SLASH'
  | 'GOLDEN_RING_SLASH'
  | 'GOLDEN_CROSS_SLASH'
  | 'PIERCE_BEAM'
  | 'HEAL_AURA'
  // Per-troop-class visceral combat FX
  | 'SHIELD_CLASH'
  | 'SPEAR_THRUST'
  | 'ARROW_RAIN'
  | 'CROSSBOW_SNIPE'
  | 'CAVALRY_TRAMPLE'
  | 'HALBERD_CLEAVE'
  | 'BAGUA_SEAL'
  | 'SPARK_SHATTER'
  | 'ARMOR_DEFLECT';

export interface CellVfx {
  id: string;
  x: number;
  y: number;
  kind: CellVfxKind;
  color: string;
}

export type BoardTrajectoryKind =
  | 'ARROW_VOLLEY'
  | 'SNIPE_BOLT'
  | 'CAVALRY_WAKE'
  | 'SPEAR_LUNGE'
  | 'BLADE_WAVE'
  | 'STRATAGEM_BEAM'
  | 'HEAL_STREAM';

export interface BoardTrajectory {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  kind: BoardTrajectoryKind;
  color: string;
  isCrit?: boolean;
}

export interface TroopAttackVfxProfile {
  primaryCellVfx: CellVfxKind;
  secondaryCellVfx: CellVfxKind;
  trajectoryKind: BoardTrajectoryKind;
  accentColor: string;
  heavyShake: boolean;
  calloutText?: string;
}

const ELEMENT_HEX: Record<ElementType, string> = {
  FIRE: '#F97316',
  WATER: '#38BDF8',
  WOOD: '#34D399',
  METAL: '#FACC15',
  EARTH: '#D97706',
};

export function getTroopAttackVfxProfile(
  attacker: Pick<BattleUnit, 'troopClass' | 'element' | 'specialTroopId'>,
  isCrit: boolean
): TroopAttackVfxProfile {
  const cls = attacker.troopClass;
  const family = TROOP_CLASSES[cls]?.family ?? 'GUARDIAN';

  if (family === 'SPEAR') {
    if (cls === 'hamjin' || cls === 'seondeung_sa') {
      return {
        primaryCellVfx: 'SHIELD_CLASH',
        secondaryCellVfx: isCrit ? 'SPARK_SHATTER' : 'SPEAR_THRUST',
        trajectoryKind: 'SPEAR_LUNGE',
        accentColor: cls === 'hamjin' ? '#F59E0B' : '#FB7185',
        heavyShake: true,
        calloutText: cls === 'hamjin' ? '함진 방패격돌!' : '결사 방패돌파!',
      };
    }
    if (cls === 'baekui_changbyeong') {
      return {
        primaryCellVfx: 'SPEAR_THRUST',
        secondaryCellVfx: 'SHIELD_CLASH',
        trajectoryKind: 'SPEAR_LUNGE',
        accentColor: '#7DD3FC',
        heavyShake: isCrit,
        calloutText: '백이 연환창!',
      };
    }
    return {
      primaryCellVfx: 'SHIELD_CLASH',
      secondaryCellVfx: 'SPEAR_THRUST',
      trajectoryKind: 'SPEAR_LUNGE',
      accentColor: '#93C5FD',
      heavyShake: isCrit,
    };
  }

  if (family === 'ARCHER') {
    if (cls === 'shin_guno') {
      return {
        primaryCellVfx: 'CROSSBOW_SNIPE',
        secondaryCellVfx: 'SPARK_SHATTER',
        trajectoryKind: 'SNIPE_BOLT',
        accentColor: '#38BDF8',
        heavyShake: isCrit,
        calloutText: '신노 파갑저격!',
      };
    }
    if (cls === 'white_horse') {
      return {
        primaryCellVfx: 'ARROW_RAIN',
        secondaryCellVfx: isCrit ? 'PIERCE_BEAM' : 'SPARK_SHATTER',
        trajectoryKind: 'ARROW_VOLLEY',
        accentColor: '#FEF08A',
        heavyShake: isCrit,
        calloutText: '백마 유성시!',
      };
    }
    if (cls === 'hyohui_archers') {
      return {
        primaryCellVfx: 'ARROW_RAIN',
        secondaryCellVfx: 'PIERCE_BEAM',
        trajectoryKind: 'ARROW_VOLLEY',
        accentColor: '#FDA4AF',
        heavyShake: isCrit,
        calloutText: '효희 연주 화살비!',
      };
    }
    return {
      primaryCellVfx: 'ARROW_RAIN',
      secondaryCellVfx: 'SPARK_SHATTER',
      trajectoryKind: 'ARROW_VOLLEY',
      accentColor: '#FBBF24',
      heavyShake: isCrit,
    };
  }

  if (family === 'CAVALRY') {
    if (cls === 'cheongnyong_gisa') {
      return {
        primaryCellVfx: 'CAVALRY_TRAMPLE',
        secondaryCellVfx: 'SPARK_SHATTER',
        trajectoryKind: 'CAVALRY_WAKE',
        accentColor: '#38BDF8',
        heavyShake: true,
        calloutText: '청룡 철기 유린!',
      };
    }
    if (cls === 'tiger_cavalry') {
      return {
        primaryCellVfx: 'CAVALRY_TRAMPLE',
        secondaryCellVfx: 'GOLDEN_RING_SLASH',
        trajectoryKind: 'CAVALRY_WAKE',
        accentColor: '#F59E0B',
        heavyShake: true,
        calloutText: '호표기 강습!',
      };
    }
    return {
      primaryCellVfx: 'CAVALRY_TRAMPLE',
      secondaryCellVfx: 'SPARK_SHATTER',
      trajectoryKind: 'CAVALRY_WAKE',
      accentColor: '#FBBF24',
      heavyShake: true,
    };
  }

  if (family === 'STRATEGIST') {
    const elemHex = ELEMENT_HEX[attacker.element] ?? '#60A5FA';
    return {
      primaryCellVfx: 'BAGUA_SEAL',
      secondaryCellVfx:
        attacker.element === 'FIRE'
          ? 'FIRE'
          : attacker.element === 'WATER'
          ? 'WATER'
          : attacker.element === 'WOOD'
          ? 'WOOD'
          : attacker.element === 'METAL'
          ? 'METAL'
          : 'EARTH',
      trajectoryKind: 'STRATAGEM_BEAM',
      accentColor: elemHex,
      heavyShake: isCrit || cls !== 'strategist',
      calloutText:
        cls === 'crouching_sage'
          ? '와룡 천기진!'
          : cls === 'cheonsa_bokryong'
          ? '음양 귀모진!'
          : undefined,
    };
  }

  // GUARDIAN
  if (cls === 'geuksalgeuk' || cls === 'peerless_blade') {
    return {
      primaryCellVfx: 'HALBERD_CLEAVE',
      secondaryCellVfx: 'SPARK_SHATTER',
      trajectoryKind: 'BLADE_WAVE',
      accentColor: cls === 'geuksalgeuk' ? '#FB7185' : '#F59E0B',
      heavyShake: true,
      calloutText: cls === 'geuksalgeuk' ? '극살 방천참!' : '무쌍 패왕참!',
    };
  }
  return {
    primaryCellVfx: 'HALBERD_CLEAVE',
    secondaryCellVfx: 'SPARK_SHATTER',
    trajectoryKind: 'BLADE_WAVE',
    accentColor: '#F59E0B',
    heavyShake: isCrit,
  };
}

export const CellVfxRenderer: React.FC<{ v: CellVfx }> = ({ v }) => {
  const uid = v.id.replace(/[^a-zA-Z0-9_-]/g, '');

  if (v.kind === 'SHIELD_CLASH') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        {/* Expanding kinetic shock rings */}
        <div
          className="anim-vfx-shield-wave absolute w-14 h-14 rounded-full border-2"
          style={{
            borderColor: v.color,
            boxShadow: `0 0 18px ${v.color}, inset 0 0 10px ${v.color}66`,
          }}
        />
        {/* Heavy iron-bronze war shield slamming with impact shock cones & sparks */}
        <svg viewBox="0 0 64 64" className="anim-vfx-shield-clash relative w-14 h-14" style={{ filter: `drop-shadow(0 0 8px ${v.color})` }}>
          <defs>
            <linearGradient id={`shd_${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="45%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
            <linearGradient id={`rim_${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          {/* Impact dust/force cone */}
          <path d="M38 14 C52 22, 56 32, 56 32 C56 32, 52 42, 38 50" fill="none" stroke="#FFFBEB" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
          <path d="M44 10 C58 20, 60 32, 60 32 C60 32, 58 44, 44 54" fill="none" stroke={v.color} strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          {/* Forged war shield body */}
          <path
            d="M14 14 L34 10 L42 20 L40 42 L26 54 L12 42 Z"
            fill={`url(#shd_${uid})`}
            stroke={`url(#rim_${uid})`}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Central iron boss */}
          <circle cx="27" cy="31" r="6.5" fill="#F59E0B" stroke="#FFFBEB" strokeWidth="1.4" />
          {/* Flying metallic sparks */}
          <line x1="42" y1="22" x2="57" y2="14" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="45" y1="32" x2="61" y2="31" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="42" y1="42" x2="57" y2="50" stroke="#F97316" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'SPEAR_THRUST') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="anim-vfx-spear-thrust w-full h-full" style={{ filter: `drop-shadow(0 0 8px ${v.color})` }}>
          <defs>
            <linearGradient id={`spr_${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="55%" stopColor={v.color} />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
          </defs>
          {/* Sonic shock rings around spear path */}
          <ellipse cx="38" cy="30" rx="5" ry="13" fill="none" stroke="#E0F2FE" strokeWidth="1.8" opacity="0.85" />
          <ellipse cx="26" cy="34" rx="4" ry="10" fill="none" stroke={v.color} strokeWidth="1.5" opacity="0.7" />
          {/* Triple high-speed piercing spear lances */}
          <line x1="4" y1="44" x2="52" y2="18" stroke={`url(#spr_${uid})`} strokeWidth="4" strokeLinecap="round" />
          <polygon points="59,14 45,17 50,25" fill="#FFFFFF" />
          <line x1="8" y1="30" x2="50" y2="26" stroke={`url(#spr_${uid})`} strokeWidth="3" strokeLinecap="round" />
          <polygon points="57,25 45,23 47,30" fill="#E0F7FF" />
          <line x1="12" y1="52" x2="50" y2="38" stroke={`url(#spr_${uid})`} strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="56,36 45,35 48,42" fill="#FEF08A" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'ARROW_RAIN') {
    const arrows = [
      { x1: 8, y1: 6, x2: 26, y2: 34, delay: '0ms' },
      { x1: 22, y1: 2, x2: 39, y2: 30, delay: '45ms' },
      { x1: 36, y1: 4, x2: 52, y2: 32, delay: '90ms' },
      { x1: 12, y1: 18, x2: 30, y2: 46, delay: '60ms' },
      { x1: 28, y1: 16, x2: 45, y2: 44, delay: '110ms' },
      { x1: 42, y1: 18, x2: 57, y2: 45, delay: '30ms' },
      { x1: 18, y1: 28, x2: 36, y2: 56, delay: '130ms' },
    ];
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        {/* Impact dust puff at bottom */}
        <div
          className="anim-vfx-hit-core absolute bottom-1 w-11 h-5 rounded-full"
          style={{
            background: `radial-gradient(ellipse, #FEF3C7AA 0%, ${v.color}66 45%, transparent 75%)`,
          }}
        />
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible" style={{ filter: `drop-shadow(0 0 6px ${v.color})` }}>
          {arrows.map((a, idx) => (
            <g
              key={idx}
              className="anim-vfx-arrow-plunge"
              style={{ animationDelay: a.delay }}
            >
              {/* Shaft motion trail */}
              <line x1={a.x1 - 6} y1={a.y1 - 9} x2={a.x2} y2={a.y2} stroke={v.color} strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
              <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke="#FFFBEB" strokeWidth="1.3" strokeLinecap="round" />
              {/* Steel broadhead */}
              <polygon
                points={`${a.x2 + 2},${a.y2 + 3} ${a.x2 - 4},${a.y2} ${a.x2 + 1},${a.y2 - 4}`}
                fill="#FFFFFF"
              />
              {/* Fletching */}
              <line x1={a.x1 - 3} y1={a.y1 - 2} x2={a.x1 - 6} y2={a.y1 - 7} stroke="#F87171" strokeWidth="1.5" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (v.kind === 'CROSSBOW_SNIPE') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="anim-battle-pierce-beam w-full h-full" style={{ filter: `drop-shadow(0 0 9px ${v.color})` }}>
          {/* Dual Mach shock rings */}
          <ellipse cx="32" cy="32" rx="6" ry="15" transform="rotate(-45 32 32)" fill="none" stroke="#E0F2FE" strokeWidth="2" />
          <ellipse cx="42" cy="22" rx="4" ry="10" transform="rotate(-45 42 22)" fill="none" stroke={v.color} strokeWidth="1.8" />
          {/* Piercing heavy bolt core */}
          <line x1="6" y1="58" x2="54" y2="10" stroke={v.color} strokeWidth="6" strokeLinecap="round" opacity="0.7" />
          <line x1="8" y1="56" x2="54" y2="10" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="60,4 45,10 54,19" fill="#FFFFFF" />
          {/* Secondary bolts */}
          <line x1="4" y1="42" x2="42" y2="8" stroke="#A5F3FC" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
          <line x1="20" y1="58" x2="56" y2="20" stroke="#A5F3FC" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'CAVALRY_TRAMPLE') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="anim-vfx-cav-trample w-full h-full" style={{ filter: `drop-shadow(0 0 8px ${v.color})` }}>
          {/* Ground hoof-crush fissure cracks */}
          <path d="M8 48 L22 42 L32 50 L48 40 L58 46" fill="none" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 54 L30 46 L42 56" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
          {/* Billowing dust plumes */}
          <circle cx="18" cy="44" r="8" fill="#A8A29E" opacity="0.55" />
          <circle cx="33" cy="46" r="10" fill="#D6D3D1" opacity="0.5" />
          <circle cx="48" cy="43" r="7" fill="#A8A29E" opacity="0.55" />
          {/* Twin kinetic cavalry lance/blade speed gouges */}
          <path d="M6 34 Q30 14 58 20 Q34 24 6 34 Z" fill="#FFFBEB" stroke={v.color} strokeWidth="1.4" />
          <path d="M10 42 Q34 22 56 30 Q34 32 10 42 Z" fill={v.color} opacity="0.92" />
          {/* Flying dirt & spark clods */}
          <polygon points="16,24 20,20 22,25" fill="#FDE047" />
          <polygon points="44,14 49,12 48,18" fill="#FFFFFF" />
          <polygon points="52,34 57,31 55,37" fill="#FB923C" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'HALBERD_CLEAVE') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div
          className="anim-vfx-hit-core absolute w-12 h-12 rounded-full"
          style={{
            background: `radial-gradient(circle, #FFFFFF 0%, ${v.color}99 45%, transparent 72%)`,
          }}
        />
        <svg viewBox="0 0 64 64" className="anim-vfx-halberd-cleave w-full h-full" style={{ filter: `drop-shadow(0 0 10px ${v.color})` }}>
          <defs>
            <linearGradient id={`hlb_${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor={v.color} />
            </linearGradient>
          </defs>
          {/* Massive sweeping halberd crescent */}
          <path
            d="M8 16 C28 4, 54 14, 56 42 C46 24, 28 18, 12 28 Z"
            fill={`url(#hlb_${uid})`}
            stroke="#FFFBEB"
            strokeWidth="1.5"
          />
          {/* Crimson blood-flame counter slash */}
          <path d="M10 50 Q34 28 54 12 Q36 34 10 50 Z" fill="#EF4444" stroke="#FECACA" strokeWidth="1.2" />
          {/* Impact spark lines */}
          <line x1="20" y1="12" x2="10" y2="4" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="50" y1="22" x2="60" y2="14" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="46" y1="48" x2="58" y2="56" stroke="#FB923C" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'BAGUA_SEAL') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="anim-vfx-bagua-seal w-full h-full" style={{ filter: `drop-shadow(0 0 9px ${v.color})` }}>
          {/* Octagonal Bagua outer ring */}
          <polygon
            points="32,4 52,12 60,32 52,52 32,60 12,52 4,32 12,12"
            fill={`${v.color}22`}
            stroke={v.color}
            strokeWidth="2.2"
          />
          <circle cx="32" cy="32" r="19" fill="none" stroke="#FFFBEB" strokeWidth="1.6" strokeDasharray="6 4" />
          {/* Trigram bars around rim */}
          <line x1="27" y1="8" x2="37" y2="8" stroke="#FFFBEB" strokeWidth="2" />
          <line x1="27" y1="56" x2="37" y2="56" stroke="#FFFBEB" strokeWidth="2" />
          <line x1="8" y1="27" x2="8" y2="37" stroke="#FFFBEB" strokeWidth="2" />
          <line x1="56" y1="27" x2="56" y2="37" stroke="#FFFBEB" strokeWidth="2" />
          {/* Inner arcane burst star */}
          <polygon points="32,15 36,28 49,32 36,36 32,49 28,36 15,32 28,28" fill="#FFFFFF" opacity="0.88" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'SPARK_SHATTER') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div
          className="anim-vfx-hit-core absolute w-9 h-9 rounded-full"
          style={{
            background: `radial-gradient(circle, #FFFFFF 0%, ${v.color} 55%, transparent 80%)`,
          }}
        />
        <svg viewBox="0 0 64 64" className="anim-vfx-spark-shatter w-full h-full" style={{ filter: `drop-shadow(0 0 6px ${v.color})` }}>
          <line x1="32" y1="32" x2="10" y2="10" stroke="#FFFBEB" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="32" y1="32" x2="54" y2="12" stroke={v.color} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="32" y1="32" x2="58" y2="36" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="32" y1="32" x2="48" y2="56" stroke={v.color} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="32" y1="32" x2="14" y2="52" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="32" y1="32" x2="6" y2="30" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          {/* Flying armor/ember shards */}
          <polygon points="16,18 20,14 21,20" fill="#FEF08A" />
          <polygon points="48,22 53,20 51,26" fill="#FFFFFF" />
          <polygon points="22,46 18,52 25,50" fill={v.color} />
        </svg>
      </div>
    );
  }

  if (v.kind === 'ARMOR_DEFLECT') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="anim-vfx-armor-deflect w-full h-full" style={{ filter: `drop-shadow(0 0 8px ${v.color})` }}>
          {/* Hexagonal barrier crest */}
          <polygon
            points="32,8 52,19 52,45 32,56 12,45 12,19"
            fill={`${v.color}2A`}
            stroke={v.color}
            strokeWidth="2.8"
          />
          <polygon
            points="32,15 46,23 46,41 32,49 18,41 18,23"
            fill="none"
            stroke="#FFFBEB"
            strokeWidth="1.4"
          />
          {/* Deflected spark lines */}
          <path d="M12 22 L4 14 M52 22 L60 14 M52 42 L60 50" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'ARROW') {
    return (
      <div
        className="anim-battle-arrow flex items-center"
        style={{ filter: `drop-shadow(0 0 6px ${v.color})` }}
      >
        <div className="w-8 h-0.5 rounded-full" style={{ backgroundColor: v.color }} />
        <div
          className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px]"
          style={{ borderLeftColor: v.color }}
        />
      </div>
    );
  }

  if (v.kind === 'CRIT_SLASH' || v.kind === 'COOP_SLASH') {
    return (
      <div className="relative flex items-center justify-center w-14 h-14">
        <div
          className="anim-battle-crit-ring absolute inset-0 rounded-full border-2"
          style={{
            borderColor: v.kind === 'COOP_SLASH' ? '#F5B041' : '#FFE08A',
            boxShadow: '0 0 18px rgba(245,176,65,0.85)',
            background:
              'radial-gradient(circle, rgba(255,224,138,0.45) 0%, rgba(224,90,71,0.22) 55%, transparent 72%)',
          }}
        />
        <div
          className="anim-battle-coop-slash absolute w-12 h-1 rounded-full"
          style={{
            background: 'linear-gradient(90deg, transparent, #FFF6D6, #F5B041, transparent)',
            boxShadow: '0 0 10px #F5B041',
          }}
        />
        <div
          className="anim-battle-coop-slash absolute w-12 h-1 rounded-full rotate-90"
          style={{
            background: 'linear-gradient(90deg, transparent, #FFF6D6, #E05A47, transparent)',
            boxShadow: '0 0 10px #E05A47',
          }}
        />
      </div>
    );
  }

  if (v.kind === 'DRAIN') {
    return (
      <div
        className="anim-battle-fx-drain w-12 h-12 rounded-full border-2 border-[#60A5FA]"
        style={{
          background:
            'radial-gradient(circle, rgba(96,165,250,0.6) 0%, rgba(59,130,246,0.2) 60%, transparent 75%)',
          boxShadow: '0 0 16px rgba(96,165,250,0.8)',
        }}
      />
    );
  }

  if (
    v.kind === 'FIRE' ||
    v.kind === 'WATER' ||
    v.kind === 'WOOD' ||
    v.kind === 'METAL' ||
    v.kind === 'EARTH'
  ) {
    return (
      <div
        className="anim-battle-fx-elem w-12 h-12 rounded-full border-2"
        style={{
          borderColor: v.color,
          background: `radial-gradient(circle, ${v.color}77 0%, ${v.color}25 55%, transparent 75%)`,
          boxShadow: `0 0 16px ${v.color}`,
        }}
      />
    );
  }

  if (v.kind === 'SHOCKWAVE') {
    return (
      <div
        className="anim-battle-shockwave w-12 h-12 rounded-full border-2"
        style={{
          borderColor: v.color,
          boxShadow: `0 0 18px ${v.color}`,
        }}
      />
    );
  }

  if (v.kind === 'EXPLOSION') {
    return (
      <div className="anim-battle-explosion relative flex items-center justify-center w-14 h-14">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle, #FFF4C8 0%, ${v.color}CC 45%, rgba(201,59,59,0.2) 75%, transparent 90%)`,
            boxShadow: `0 0 24px ${v.color}`,
          }}
        />
        <div className="absolute w-12 h-1 rounded-full rotate-45" style={{ backgroundColor: '#FFE8A3' }} />
        <div className="absolute w-12 h-1 rounded-full -rotate-45" style={{ backgroundColor: '#FFE8A3' }} />
      </div>
    );
  }

  if (v.kind === 'BLUE_SLASH') {
    return (
      <div className="anim-battle-blue-slash relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="w-full h-full" style={{ filter: 'drop-shadow(0 0 8px #38BDF8)' }}>
          <path
            d="M18 10 C8 28, 14 48, 36 54 C24 44, 22 26, 30 12 Z"
            fill="#E0F7FF"
            stroke="#38BDF8"
            strokeWidth="1.5"
          />
          <path d="M14 38 L52 22 L40 34 Z" fill="#FFFFFF" opacity="0.92" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'GOLDEN_RING_SLASH') {
    return (
      <div className="anim-battle-golden-ring relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="w-full h-full" style={{ filter: 'drop-shadow(0 0 10px #F59E0B)' }}>
          <circle cx="32" cy="32" r="24" fill="none" stroke="#FDE047" strokeWidth="3.5" strokeDasharray="72 28" />
          <circle cx="32" cy="32" r="18" fill="none" stroke="#FB923C" strokeWidth="2" strokeDasharray="48 24" />
          <path d="M12 20 L52 44 M20 52 L44 12" stroke="#FFFBEB" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'GOLDEN_CROSS_SLASH') {
    return (
      <div className="anim-battle-golden-cross relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="w-full h-full" style={{ filter: 'drop-shadow(0 0 10px #FACC15)' }}>
          <path d="M10 14 Q32 28 54 50 Q30 34 10 14 Z" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.5" />
          <path d="M54 14 Q32 28 10 50 Q34 34 54 14 Z" fill="#FFFBEB" stroke="#FB923C" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="6" fill="#FFFFFF" opacity="0.9" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'PIERCE_BEAM') {
    return (
      <div className="anim-battle-pierce-beam relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="w-full h-full" style={{ filter: 'drop-shadow(0 0 8px #FDE047)' }}>
          <line x1="8" y1="54" x2="54" y2="10" stroke="#FEF08A" strokeWidth="5" strokeLinecap="round" />
          <line x1="12" y1="50" x2="52" y2="12" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="58,6 44,11 53,20" fill="#E0F2FE" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'HEAL_AURA') {
    return (
      <div className="anim-battle-heal-aura relative w-14 h-14 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-[#60A5FA] bg-[#3B82F6]/20 shadow-[0_0_16px_rgba(96,165,250,0.75)]" />
        <span className="relative text-lg font-black text-[#4ADE80] drop-shadow-[0_0_6px_rgba(74,222,128,0.9)]">
          +
        </span>
      </div>
    );
  }

  return (
    <div
      className="anim-battle-burst w-11 h-11 rounded-full border-2"
      style={{
        borderColor: v.color,
        background: `radial-gradient(circle, ${v.color}55 0%, transparent 70%)`,
      }}
    />
  );
};

export const BoardTrajectoryOverlay: React.FC<{ trajectories: BoardTrajectory[] }> = ({
  trajectories,
}) => {
  if (trajectories.length === 0) return null;

  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-[26] w-full h-full overflow-visible"
      aria-hidden="true"
    >
      {trajectories.map((t) => {
        const x1 = t.fromX * 100 + 50;
        const y1 = t.fromY * 100 + 50;
        const x2 = t.toX * 100 + 50;
        const y2 = t.toY * 100 + 50;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len;
        const ny = dx / len;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const uid = t.id.replace(/[^a-zA-Z0-9_-]/g, '');

        if (t.kind === 'ARROW_VOLLEY' || t.kind === 'SNIPE_BOLT') {
          const isSnipe = t.kind === 'SNIPE_BOLT';
          const count = isSnipe ? 3 : 5;
          const arcLift = isSnipe ? 10 : Math.min(48, Math.max(16, len * 0.16));
          return (
            <g key={t.id} className="anim-traj-fade" style={{ filter: `drop-shadow(0 0 6px ${t.color})` }}>
              {Array.from({ length: count }, (_, idx) => {
                const offset = (idx - (count - 1) / 2) * (isSnipe ? 11 : 9);
                const cx = mx + nx * offset;
                const cy = my - arcLift + ny * offset;
                const pathD = `M ${x1} ${y1} Q ${cx} ${cy} ${x2 + nx * offset * 0.5} ${y2 + ny * offset * 0.5}`;
                return (
                  <path
                    key={idx}
                    d={pathD}
                    fill="none"
                    stroke={idx === Math.floor(count / 2) ? '#FFFFFF' : t.color}
                    strokeWidth={isSnipe ? 3.5 : 2.2}
                    strokeLinecap="round"
                    className="anim-traj-streak"
                    style={{ animationDelay: `${idx * 32}ms` }}
                  />
                );
              })}
              <circle cx={x2} cy={y2} r={t.isCrit ? 18 : 11} fill={t.color} opacity="0.45" />
            </g>
          );
        }

        if (t.kind === 'CAVALRY_WAKE') {
          const offsets = [-12, 0, 12];
          return (
            <g key={t.id} className="anim-traj-fade" style={{ filter: `drop-shadow(0 0 8px ${t.color})` }}>
              {offsets.map((off, idx) => (
                <line
                  key={idx}
                  x1={x1 + nx * off}
                  y1={y1 + ny * off}
                  x2={x2 + nx * off}
                  y2={y2 + ny * off}
                  stroke={idx === 1 ? '#FFFBEB' : t.color}
                  strokeWidth={idx === 1 ? 6 : 3.2}
                  strokeLinecap="round"
                  className="anim-traj-streak"
                  style={{ animationDelay: `${idx * 25}ms` }}
                />
              ))}
              <circle cx={mx} cy={my} r="14" fill="#D6D3D1" opacity="0.28" />
            </g>
          );
        }

        if (t.kind === 'SPEAR_LUNGE') {
          return (
            <g key={t.id} className="anim-traj-fade" style={{ filter: `drop-shadow(0 0 7px ${t.color})` }}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={t.color}
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.7"
                className="anim-traj-streak"
              />
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinecap="round"
                className="anim-traj-streak"
              />
            </g>
          );
        }

        if (t.kind === 'BLADE_WAVE') {
          const arcCtrlX = mx + nx * 28;
          const arcCtrlY = my + ny * 28;
          return (
            <g key={t.id} className="anim-traj-fade" style={{ filter: `drop-shadow(0 0 10px ${t.color})` }}>
              <path
                d={`M ${x1} ${y1} Q ${arcCtrlX} ${arcCtrlY} ${x2} ${y2}`}
                fill="none"
                stroke={t.color}
                strokeWidth={t.isCrit ? 9 : 6}
                strokeLinecap="round"
                className="anim-traj-streak"
              />
              <path
                d={`M ${x1} ${y1} Q ${arcCtrlX} ${arcCtrlY} ${x2} ${y2}`}
                fill="none"
                stroke="#FFFBEB"
                strokeWidth="3"
                strokeLinecap="round"
                className="anim-traj-streak"
              />
            </g>
          );
        }

        // STRATAGEM_BEAM or HEAL_STREAM
        const wave1X = x1 + dx * 0.35 + nx * 18;
        const wave1Y = y1 + dy * 0.35 + ny * 18;
        const wave2X = x1 + dx * 0.7 - nx * 18;
        const wave2Y = y1 + dy * 0.7 - ny * 18;
        return (
          <g key={t.id} className="anim-traj-fade" style={{ filter: `drop-shadow(0 0 9px ${t.color})` }}>
            <defs>
              <linearGradient id={`trj_${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={t.color} />
                <stop offset="100%" stopColor="#FFFFFF" />
              </linearGradient>
            </defs>
            <path
              d={`M ${x1} ${y1} C ${wave1X} ${wave1Y}, ${wave2X} ${wave2Y}, ${x2} ${y2}`}
              fill="none"
              stroke={`url(#trj_${uid})`}
              strokeWidth="6"
              strokeLinecap="round"
              className="anim-traj-streak"
            />
            <path
              d={`M ${x1} ${y1} C ${wave2X} ${wave2Y}, ${wave1X} ${wave1Y}, ${x2} ${y2}`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.9"
              className="anim-traj-streak"
            />
          </g>
        );
      })}
    </svg>
  );
};
