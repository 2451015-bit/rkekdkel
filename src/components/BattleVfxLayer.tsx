import React from 'react';
import {
  TROOP_CLASSES,
  VFX_SKILL_AZURE_TEMPEST,
  VFX_SKILL_DRAGON_FLAME,
  VFX_SKILL_JADE_BLOOM,
} from '../data/gameData';
import { BattleUnit, ElementType } from '../types/game';
import { SmartImg } from './SmartImg';

export type CellVfxKind =
  | 'BURST'
  | 'ARROW'
  | 'HEAL'
  | 'CRIT_SLASH'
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
  | 'ARMOR_DEFLECT'
  | 'CELESTIAL_FLAME'
  | 'AZURE_TEMPEST'
  | 'JADE_BLOOM'
  | 'CAST_HALO'
  // 2026 signature tactical RPG VFX
  | 'INK_SLASH'
  | 'DRAGON_ROAR'
  | 'SEAL_STAMP'
  | 'THUNDER_STRIKE';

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
  attacker: Pick<BattleUnit, 'troopClass' | 'element'>,
  isCrit: boolean
): TroopAttackVfxProfile {
  const cls = attacker.troopClass;
  const family = TROOP_CLASSES[cls]?.family ?? 'GUARDIAN';

  if (family === 'SPEAR') {
    if (cls === 'halberdier') {
      return {
        primaryCellVfx: 'SHIELD_CLASH',
        secondaryCellVfx: isCrit ? 'SPARK_SHATTER' : 'SPEAR_THRUST',
        trajectoryKind: 'SPEAR_LUNGE',
        accentColor: '#F59E0B',
        heavyShake: true,
        calloutText: '대극 파갑격!',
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
    if (cls === 'crossbowman') {
      return {
        primaryCellVfx: 'CROSSBOW_SNIPE',
        secondaryCellVfx: 'SPARK_SHATTER',
        trajectoryKind: 'SNIPE_BOLT',
        accentColor: '#38BDF8',
        heavyShake: isCrit,
        calloutText: '강노 관통사격!',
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
    if (cls === 'heavy_cavalry') {
      return {
        primaryCellVfx: 'CAVALRY_TRAMPLE',
        secondaryCellVfx: 'GOLDEN_RING_SLASH',
        trajectoryKind: 'CAVALRY_WAKE',
        accentColor: '#F59E0B',
        heavyShake: true,
        calloutText: '중갑 철기 유린!',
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
      primaryCellVfx: cls === 'siege' ? 'EXPLOSION' : 'BAGUA_SEAL',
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
      accentColor: cls === 'siege' ? '#F97316' : elemHex,
      heavyShake: isCrit || cls === 'siege',
      calloutText: cls === 'siege' ? '공성 포격!' : undefined,
    };
  }

  // GUARDIAN: shield_infantry | blade_infantry
  if (cls === 'blade_infantry') {
    return {
      primaryCellVfx: 'HALBERD_CLEAVE',
      secondaryCellVfx: 'SPARK_SHATTER',
      trajectoryKind: 'BLADE_WAVE',
      accentColor: '#F59E0B',
      heavyShake: isCrit,
      calloutText: isCrit ? '연환 쾌검!' : undefined,
    };
  }
  return {
    primaryCellVfx: 'SHIELD_CLASH',
    secondaryCellVfx: 'ARMOR_DEFLECT',
    trajectoryKind: 'BLADE_WAVE',
    accentColor: '#60A5FA',
    heavyShake: isCrit,
  };
}

export const CellVfxRenderer: React.FC<{ v: CellVfx }> = React.memo(({ v }) => {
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
        <svg viewBox="0 0 64 64" className="anim-vfx-shield-clash relative w-14 h-14">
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
        <svg viewBox="0 0 64 64" className="anim-vfx-spear-thrust w-full h-full">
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
        <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible">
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
        <svg viewBox="0 0 64 64" className="anim-battle-pierce-beam w-full h-full">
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
        <svg viewBox="0 0 64 64" className="anim-vfx-cav-trample w-full h-full">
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
        <svg viewBox="0 0 64 64" className="anim-vfx-halberd-cleave w-full h-full">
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
        <svg viewBox="0 0 64 64" className="anim-vfx-bagua-seal w-full h-full">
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
        <svg viewBox="0 0 64 64" className="anim-vfx-spark-shatter w-full h-full">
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
        <svg viewBox="0 0 64 64" className="anim-vfx-armor-deflect w-full h-full">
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
      <div className="anim-battle-arrow flex items-center">
        <div className="w-8 h-0.5 rounded-full" style={{ backgroundColor: v.color }} />
        <div
          className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px]"
          style={{ borderLeftColor: v.color }}
        />
      </div>
    );
  }

  if (v.kind === 'CRIT_SLASH') {
    return (
      <div className="relative flex items-center justify-center w-20 h-20">
        <div
          className="anim-battle-crit-ring absolute inset-1 rounded-full border-2"
          style={{
            borderColor: '#FFE08A',
            background:
              'radial-gradient(circle, rgba(255,246,214,0.65) 0%, rgba(245,176,65,0.28) 45%, rgba(224,90,71,0.14) 68%, transparent 78%)',
          }}
        />
        <div
          className="anim-battle-crit-slash absolute w-16 h-1.5 rounded-full"
          style={{
            background: 'linear-gradient(90deg, transparent, #FFFBEB, #F5B041, transparent)',
          }}
        />
        <div
          className="anim-battle-crit-slash absolute w-16 h-1.5 rounded-full rotate-90"
          style={{
            background: 'linear-gradient(90deg, transparent, #FFFBEB, #EF4444, transparent)',
          }}
        />
        <div
          className="anim-battle-crit-slash absolute w-14 h-1 rounded-full rotate-45"
          style={{
            background: 'linear-gradient(90deg, transparent, #FFFFFF, #FDE047, transparent)',
          }}
        />
        <div className="anim-vfx-hit-core absolute w-5 h-5 rounded-full bg-[#FFFBEB]" />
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

  if (v.kind === 'CAST_HALO') {
    return (
      <div className="relative w-20 h-20 flex items-center justify-center">
        <div
          className="anim-battle-unit-cast-halo absolute inset-0 rounded-full border-2"
          style={{
            borderColor: v.color,
            boxShadow: `0 0 22px ${v.color}, inset 0 0 14px ${v.color}88`,
            background: `radial-gradient(circle, ${v.color}44 0%, ${v.color}15 55%, transparent 75%)`,
          }}
        />
        <div
          className="anim-battle-shockwave-double absolute inset-2 rounded-full border"
          style={{ borderColor: '#FFFBEB' }}
        />
      </div>
    );
  }

  if (v.kind === 'CELESTIAL_FLAME') {
    return (
      <div className="relative w-24 h-24 flex items-center justify-center">
        <div
          className="anim-battle-shockwave-double absolute w-16 h-16 rounded-full border-2 border-[#FDE047]"
          style={{ boxShadow: '0 0 20px #F97316' }}
        />
        <SmartImg
          src={VFX_SKILL_DRAGON_FLAME}
          alt=""
          loading="eager"
          decoding="async"
          aria-hidden="true"
          className="anim-vfx-texture-burst w-24 h-24 object-contain mix-blend-screen pointer-events-none select-none"
        />
      </div>
    );
  }

  if (v.kind === 'AZURE_TEMPEST') {
    return (
      <div className="relative w-24 h-24 flex items-center justify-center">
        <div
          className="anim-battle-shockwave-double absolute w-16 h-16 rounded-full border-2 border-[#38BDF8]"
          style={{ boxShadow: '0 0 22px #38BDF8' }}
        />
        <SmartImg
          src={VFX_SKILL_AZURE_TEMPEST}
          alt=""
          loading="eager"
          decoding="async"
          aria-hidden="true"
          className="anim-vfx-tempest-spin w-24 h-24 object-contain mix-blend-screen pointer-events-none select-none"
        />
      </div>
    );
  }

  if (v.kind === 'JADE_BLOOM') {
    return (
      <div className="relative w-22 h-22 flex items-center justify-center">
        <div
          className="anim-battle-shockwave absolute w-16 h-16 rounded-full border-2 border-[#6EE7B7]"
          style={{ boxShadow: '0 0 20px #34D399' }}
        />
        <SmartImg
          src={VFX_SKILL_JADE_BLOOM}
          alt=""
          loading="eager"
          decoding="async"
          aria-hidden="true"
          className="anim-vfx-lotus-bloom w-22 h-22 object-contain mix-blend-screen pointer-events-none select-none"
        />
      </div>
    );
  }

  if (v.kind === 'INK_SLASH') {
    return (
      <div className="relative w-20 h-20 flex items-center justify-center">
        <svg
          viewBox="0 0 80 80"
          className="anim-vfx-ink-slash w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M8 62 C24 38, 42 22, 74 12 C56 26, 38 44, 18 68 Z"
            fill="#0F172A"
            stroke={v.color}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M14 58 Q40 32 70 16 Q44 38 20 62 Z"
            fill="#FFFBEB"
            opacity="0.95"
          />
          <circle cx="62" cy="18" r="3" fill="#FFFFFF" />
          <line x1="28" y1="22" x2="14" y2="12" stroke={v.color} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="52" y1="54" x2="66" y2="66" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'DRAGON_ROAR') {
    return (
      <div className="relative w-24 h-24 flex items-center justify-center">
        <div
          className="anim-vfx-dragon-roar absolute inset-1 rounded-full border-[3px]"
          style={{
            borderColor: v.color || '#FDE047',
            boxShadow: `0 0 26px ${v.color || '#F59E0B'}, inset 0 0 16px ${v.color || '#F59E0B'}66`,
          }}
        />
        <svg
          viewBox="0 0 80 80"
          className="anim-vfx-dragon-roar relative w-20 h-20"
          aria-hidden="true"
        >
          <circle cx="40" cy="40" r="24" fill="none" stroke="#FFFBEB" strokeWidth="2" strokeDasharray="10 6" />
          <polygon
            points="40,8 48,30 72,40 48,50 40,72 32,50 8,40 32,30"
            fill={`${v.color || '#F59E0B'}33`}
            stroke="#FEF08A"
            strokeWidth="2.2"
          />
          <circle cx="40" cy="40" r="8" fill="#FFFBEB" opacity="0.92" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'SEAL_STAMP') {
    return (
      <div className="relative w-20 h-20 flex items-center justify-center">
        <div
          className="anim-vfx-seal-stamp relative w-14 h-14 rounded-md border-[3px] flex items-center justify-center"
          style={{
            borderColor: '#DC2626',
            backgroundColor: 'rgba(127, 29, 29, 0.88)',
            boxShadow: '0 0 20px rgba(245, 196, 105, 0.7), inset 0 0 0 2px rgba(254, 240, 138, 0.72)',
          }}
          aria-hidden="true"
        >
          <span className="font-display text-2xl font-black text-[#FEF08A] leading-none select-none">
            令
          </span>
        </div>
      </div>
    );
  }

  if (v.kind === 'THUNDER_STRIKE') {
    return (
      <div className="relative w-20 h-24 flex items-center justify-center">
        <div
          className="anim-vfx-hit-core absolute bottom-2 w-12 h-12 rounded-full"
          style={{
            background: 'radial-gradient(circle, #FFFFFF 0%, #38BDF8 45%, transparent 75%)',
          }}
        />
        <svg
          viewBox="0 0 64 80"
          className="anim-vfx-thunder-strike relative w-full h-full"
          aria-hidden="true"
        >
          <polyline
            points="36,2 22,30 34,30 20,58 32,58 24,78"
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="36,2 22,30 34,30 20,58 32,58 24,78"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="70" r="8" fill="none" stroke="#FEF08A" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (
    v.kind === 'FIRE' ||
    v.kind === 'WATER' ||
    v.kind === 'WOOD' ||
    v.kind === 'METAL' ||
    v.kind === 'EARTH'
  ) {
    const texSrc =
      v.kind === 'FIRE' || v.kind === 'EARTH'
        ? VFX_SKILL_DRAGON_FLAME
        : v.kind === 'WATER' || v.kind === 'METAL'
        ? VFX_SKILL_AZURE_TEMPEST
        : VFX_SKILL_JADE_BLOOM;
    const animCls =
      v.kind === 'WATER' || v.kind === 'METAL'
        ? 'anim-vfx-tempest-spin'
        : v.kind === 'WOOD'
        ? 'anim-vfx-lotus-bloom'
        : 'anim-vfx-texture-burst';
    const hueFilter =
      v.kind === 'EARTH'
        ? 'sepia(0.55) saturate(1.4) brightness(1.1)'
        : v.kind === 'METAL'
        ? 'hue-rotate(170deg) saturate(1.35) brightness(1.25)'
        : undefined;
    return (
      <div className="relative w-20 h-20 flex items-center justify-center">
        <div
          className="anim-battle-shockwave-double absolute w-12 h-12 rounded-full border-2"
          style={{
            borderColor: v.color,
            boxShadow: `0 0 20px ${v.color}`,
          }}
        />
        <SmartImg
          src={texSrc}
          alt=""
          loading="eager"
          decoding="async"
          aria-hidden="true"
          className={`${animCls} w-20 h-20 object-contain mix-blend-screen pointer-events-none select-none`}
          style={hueFilter ? { filter: hueFilter } : undefined}
        />
      </div>
    );
  }

  if (v.kind === 'SHOCKWAVE') {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div
          className="anim-battle-shockwave absolute inset-0 rounded-full border-2"
          style={{
            borderColor: v.color,
            boxShadow: `0 0 20px ${v.color}`,
          }}
        />
        <div
          className="anim-battle-shockwave-double absolute inset-2 rounded-full border"
          style={{
            borderColor: '#FFFBEB',
            animationDelay: '75ms',
          }}
        />
      </div>
    );
  }

  if (v.kind === 'EXPLOSION') {
    return (
      <div className="relative flex items-center justify-center w-24 h-24">
        <div
          className="anim-battle-shockwave-double absolute w-16 h-16 rounded-full border-2"
          style={{ borderColor: '#FEF08A', boxShadow: `0 0 26px ${v.color}` }}
        />
        <SmartImg
          src={VFX_SKILL_DRAGON_FLAME}
          alt=""
          loading="eager"
          decoding="async"
          aria-hidden="true"
          className="anim-vfx-texture-burst w-24 h-24 object-contain mix-blend-screen pointer-events-none select-none"
        />
        <div className="anim-battle-explosion absolute w-14 h-1 rounded-full rotate-45" style={{ backgroundColor: '#FFF7DE' }} />
        <div className="anim-battle-explosion absolute w-14 h-1 rounded-full -rotate-45" style={{ backgroundColor: '#FFF7DE' }} />
      </div>
    );
  }

  if (v.kind === 'BLUE_SLASH') {
    return (
      <div className="anim-battle-blue-slash relative w-16 h-16 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="w-full h-full">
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
        <svg viewBox="0 0 64 64" className="w-full h-full">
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
        <svg viewBox="0 0 64 64" className="w-full h-full">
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
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <line x1="8" y1="54" x2="54" y2="10" stroke="#FEF08A" strokeWidth="5" strokeLinecap="round" />
          <line x1="12" y1="50" x2="52" y2="12" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="58,6 44,11 53,20" fill="#E0F2FE" />
        </svg>
      </div>
    );
  }

  if (v.kind === 'HEAL_AURA') {
    return (
      <div className="relative w-20 h-20 flex items-center justify-center">
        <SmartImg
          src={VFX_SKILL_JADE_BLOOM}
          alt=""
          loading="eager"
          decoding="async"
          aria-hidden="true"
          className="anim-vfx-lotus-bloom absolute w-20 h-20 object-contain mix-blend-screen pointer-events-none select-none"
        />
        <span className="anim-battle-heal-aura relative text-xl font-black text-[#86EFAC]">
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
});

export const BoardTrajectoryOverlay: React.FC<{
  trajectories: BoardTrajectory[];
  cols?: number;
  rows?: number;
}> = React.memo(({ trajectories, cols = 8, rows = 5 }) => {
  if (trajectories.length === 0) return null;

  return (
    <svg
      viewBox={`0 0 ${cols * 100} ${rows * 100}`}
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
            <g key={t.id} className="anim-traj-fade">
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
              <circle cx={x2} cy={y2} r={t.isCrit ? 22 : 13} fill={t.color} opacity="0.52" />
              <circle cx={x2} cy={y2} r="10" fill="none" stroke={t.isCrit ? "#FEF08A" : "#FFFFFF"} strokeWidth="3.5" className="anim-traj-impact" />
            </g>
          );
        }

        if (t.kind === 'CAVALRY_WAKE') {
          const offsets = [-12, 0, 12];
          return (
            <g key={t.id} className="anim-traj-fade">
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
              <circle cx={mx} cy={my} r="16" fill="#D6D3D1" opacity="0.32" />
              <circle cx={x2} cy={y2} r="12" fill="none" stroke={t.isCrit ? "#FEF08A" : t.color} strokeWidth="4" className="anim-traj-impact" />
            </g>
          );
        }

        if (t.kind === 'SPEAR_LUNGE') {
          return (
            <g key={t.id} className="anim-traj-fade">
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
              <circle cx={x2} cy={y2} r="11" fill="none" stroke={t.isCrit ? "#FEF08A" : "#FFFFFF"} strokeWidth="3.5" className="anim-traj-impact" />
              <circle cx={x2} cy={y2} r={t.isCrit ? 15 : 9} fill={t.color} opacity="0.65" />
            </g>
          );
        }

        if (t.kind === 'BLADE_WAVE') {
          const arcCtrlX = mx + nx * 28;
          const arcCtrlY = my + ny * 28;
          return (
            <g key={t.id} className="anim-traj-fade">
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
              <circle cx={x2} cy={y2} r={t.isCrit ? 22 : 14} fill={t.color} opacity="0.42" />
              <circle cx={x2} cy={y2} r="12" fill="none" stroke={t.isCrit ? "#FACC15" : "#FFFBEB"} strokeWidth="4" className="anim-traj-impact" />
            </g>
          );
        }

        // STRATAGEM_BEAM or HEAL_STREAM
        const wave1X = x1 + dx * 0.35 + nx * 18;
        const wave1Y = y1 + dy * 0.35 + ny * 18;
        const wave2X = x1 + dx * 0.7 - nx * 18;
        const wave2Y = y1 + dy * 0.7 - ny * 18;
        return (
          <g key={t.id} className="anim-traj-fade">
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
              strokeDasharray={t.kind === 'HEAL_STREAM' ? '8 6' : undefined}
              strokeLinecap="round"
              opacity="0.9"
              className="anim-traj-streak"
            />
            <circle cx={x2} cy={y2} r={t.isCrit ? 28 : 20} fill={t.color} opacity="0.34" />
            <circle cx={x2} cy={y2} r="14" fill="none" stroke={t.color} strokeWidth="4" className="anim-traj-impact" />
            <circle cx={x2} cy={y2} r="10" fill="#FFFFFF" opacity="0.65" />
          </g>
        );
      })}
    </svg>
  );
});

export interface CritParticleBurst {
  id: string;
  x: number;
  y: number;
  color: string;
  isKill?: boolean;
}

const CRIT_SHARD_VECTORS: readonly { ang: number; dist: number; w: number; h: number; delay: number; white?: boolean }[] = [
  { ang: 0, dist: 76, w: 20, h: 3, delay: 0, white: true },
  { ang: 28, dist: 62, w: 16, h: 2.5, delay: 18 },
  { ang: 55, dist: 84, w: 22, h: 3.2, delay: 10, white: true },
  { ang: 86, dist: 58, w: 14, h: 2.5, delay: 24 },
  { ang: 118, dist: 78, w: 20, h: 3, delay: 8 },
  { ang: 146, dist: 66, w: 17, h: 2.5, delay: 20, white: true },
  { ang: 176, dist: 82, w: 22, h: 3.2, delay: 12 },
  { ang: 208, dist: 60, w: 15, h: 2.5, delay: 28 },
  { ang: 236, dist: 74, w: 19, h: 3, delay: 6, white: true },
  { ang: 268, dist: 68, w: 18, h: 2.8, delay: 16 },
  { ang: 298, dist: 80, w: 21, h: 3, delay: 14, white: true },
  { ang: 328, dist: 64, w: 16, h: 2.5, delay: 22 },
];

const CRIT_EMBER_VECTORS: readonly { dx: number; dy: number; size: number; delay: number }[] = [
  { dx: -28, dy: -66, size: 5, delay: 20 },
  { dx: -10, dy: -82, size: 4, delay: 50 },
  { dx: 12, dy: -74, size: 6, delay: 10 },
  { dx: 34, dy: -58, size: 4.5, delay: 35 },
  { dx: -40, dy: -46, size: 4, delay: 65 },
  { dx: 24, dy: -88, size: 3.5, delay: 80 },
];

export const CritSkillParticleOverlay: React.FC<{
  bursts: CritParticleBurst[];
  cols?: number;
  rows?: number;
}> = React.memo(({ bursts, cols = 8, rows = 5 }) => {
  if (bursts.length === 0) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[27] overflow-hidden"
      aria-hidden="true"
    >
      {bursts.map((b) => {
        const leftPct = ((b.x + 0.5) / cols) * 100;
        const topPct = ((b.y + 0.5) / rows) * 100;
        const primary = b.isKill ? '#FACC15' : b.color;
        const secondary = b.isKill ? '#EF4444' : '#FEF08A';
        return (
          <div
            key={b.id}
            className="absolute"
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          >
            {/* Expanding dual shockwave rings (GPU transform + opacity only) */}
            <div
              className="anim-crit-ring absolute w-14 h-14 rounded-full border-[3px]"
              style={{ borderColor: primary }}
            />
            <div
              className="anim-crit-ring absolute w-10 h-10 rounded-full border-2"
              style={{ borderColor: '#FFFBEB', animationDelay: '55ms' }}
            />

            {/* Hot starburst core */}
            <div
              className="anim-crit-core absolute w-16 h-16 rounded-full"
              style={{
                background: `radial-gradient(circle, #FFFFFF 0%, ${secondary}CC 32%, ${primary}66 60%, transparent 78%)`,
              }}
            />

            {/* Diagonal critical cross-slash beams */}
            <div
              className="anim-crit-cross absolute w-36 h-[4px] rounded-full"
              style={{
                background: `linear-gradient(90deg, transparent, ${primary}, #FFFFFF, ${primary}, transparent)`,
                ['--slash-rot' as string]: '-28deg',
              }}
            />
            <div
              className="anim-crit-cross absolute w-32 h-[3px] rounded-full"
              style={{
                background: `linear-gradient(90deg, transparent, ${secondary}, #FFFFFF, ${secondary}, transparent)`,
                ['--slash-rot' as string]: '34deg',
                animationDelay: '35ms',
              }}
            />

            {/* High-velocity directional spark shards */}
            {CRIT_SHARD_VECTORS.map((s, idx) => {
              const rad = (s.ang * Math.PI) / 180;
              const distScale = b.isKill ? 1.2 : 1;
              const dx = Math.round(Math.cos(rad) * s.dist * distScale);
              const dy = Math.round(Math.sin(rad) * s.dist * distScale);
              return (
                <span
                  key={idx}
                  className="anim-crit-shard absolute rounded-full"
                  style={{
                    width: `${s.w}px`,
                    height: `${s.h}px`,
                    left: `${-s.w / 2}px`,
                    top: `${-s.h / 2}px`,
                    backgroundColor: s.white ? '#FFFBEB' : idx % 2 === 0 ? primary : secondary,
                    animationDelay: `${s.delay}ms`,
                    ['--crit-ang' as string]: `${s.ang}deg`,
                    ['--crit-dx' as string]: `${dx}px`,
                    ['--crit-dy' as string]: `${dy}px`,
                  }}
                />
              );
            })}

            {/* Rising glowing ember sparks */}
            {CRIT_EMBER_VECTORS.map((e, idx) => (
              <span
                key={`e_${idx}`}
                className="anim-crit-ember absolute rounded-full"
                style={{
                  width: `${e.size}px`,
                  height: `${e.size}px`,
                  left: `${-e.size / 2}px`,
                  top: `${-e.size / 2}px`,
                  backgroundColor: idx % 2 === 0 ? '#FEF08A' : primary,
                  animationDelay: `${e.delay}ms`,
                  ['--ember-dx' as string]: `${e.dx}px`,
                  ['--ember-dy' as string]: `${e.dy}px`,
                }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
});
