import React from 'react';
import { BattleUnit, FormationId } from '../types/game';
import { FORMATIONS } from '../data/gameData';

export const MOUNTED_PURSUIT_TOKEN_URL = '/assets/aistudio/IMG_8937_c785a7ea.jpeg';

interface FormationTokenVisual {
  short: string;
  allyAccent: string;
  enemyAccent: string;
  /** SVG rounded/clipped frame shape class or borderRadius */
  clipPath?: string;
  borderRadius: string;
  /** SVG path for miniature waving pennant above the token */
  pennantPath: string;
  /** Tactical formation soldier pips rendered around/below the mounted rider (viewBox 0 0 60 60) */
  dots: [number, number][];
  /** Optional connecting SVG path linking the soldier pips to emphasize silhouette */
  lines?: string;
  /** Subtle geometric outer aura shape behind the medallion */
  auraShape: 'WEDGE' | 'SQUARE' | 'DIAMOND' | 'WING' | 'ARC' | 'OCTAGON' | 'HEX' | 'DRAGON' | 'TRIAD' | 'TAEGEUK' | 'SNAKE' | 'WALL';
}

export const FORMATION_TOKEN_STYLE: Record<FormationId, FormationTokenVisual> = {
  // 추행진: 날카로운 쐐기 돌격 진형
  PURSUIT: {
    short: '추행',
    allyAccent: '#F5C451',
    enemyAccent: '#FF6B4A',
    borderRadius: '50%',
    pennantPath: 'M6.5 4.5 Q15 1.8 20.5 5.2 Q26 8.2 33 4.8 Q26 11.4 18.5 9.8 Q12 8.4 6.5 11 Z',
    dots: [[30, 5], [20, 14], [40, 14], [12, 27], [48, 27], [18, 49], [42, 49]],
    lines: 'M12,27 L30,5 L48,27 M20,14 L30,5 L40,14',
    auraShape: 'WEDGE',
  },
  // 방원진: 견고한 사각 방진
  SQUARE: {
    short: '방원',
    allyAccent: '#5BC8E8',
    enemyAccent: '#F87171',
    borderRadius: '20%',
    pennantPath: 'M6.5 3.5 L26 3.5 L26 12.5 L6.5 12.5 Z',
    dots: [[11, 11], [30, 9], [49, 11], [9, 30], [51, 30], [11, 49], [30, 51], [49, 49]],
    lines: 'M11,11 L49,11 L49,49 L11,49 Z',
    auraShape: 'SQUARE',
  },
  // 어린진: 마름모 비늘 진형
  FISH: {
    short: '어린',
    allyAccent: '#6CE5C6',
    enemyAccent: '#FB7185',
    borderRadius: '50%',
    clipPath: 'polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)',
    pennantPath: 'M6.5 4 L29 8 L6.5 12 Z',
    dots: [[30, 4], [15, 19], [45, 19], [6, 30], [54, 30], [17, 45], [43, 45], [30, 55]],
    lines: 'M30,4 L54,30 L30,55 L6,30 Z',
    auraShape: 'DIAMOND',
  },
  // 안행진: 대각선 기러기 비행 진형
  ANHANG: {
    short: '안행',
    allyAccent: '#93C5FD',
    enemyAccent: '#FCA5A5',
    borderRadius: '38%',
    pennantPath: 'M6.5 3.5 L30 5.5 L22 8.5 L30 11.5 L6.5 12.5 Z',
    dots: [[10, 12], [19, 19], [28, 10], [41, 41], [50, 48], [32, 48]],
    lines: 'M10,12 L50,48 M19,10 L46,35',
    auraShape: 'WING',
  },
  // 학익진: 활짝 펼친 날개 포위 진형
  CRANE: {
    short: '학익',
    allyAccent: '#38BDF8',
    enemyAccent: '#F97316',
    borderRadius: '50%',
    pennantPath: 'M6.5 4 Q16 1 28 6 Q18 9 32 12 Q18 11 6.5 11.5 Z',
    dots: [[5, 18], [13, 12], [22, 8], [38, 8], [47, 12], [55, 18], [30, 54]],
    lines: 'M5,18 Q30,-2 55,18',
    auraShape: 'WING',
  },
  // 봉시진: 길게 뻗은 화살촉 돌파 진형
  ARROW: {
    short: '봉시',
    allyAccent: '#FBBF24',
    enemyAccent: '#EF4444',
    borderRadius: '50%',
    clipPath: 'polygon(50% 0%, 94% 38%, 74% 96%, 26% 96%, 6% 38%)',
    pennantPath: 'M6.5 3 L34 8 L6.5 13 L11 8 Z',
    dots: [[30, 3], [16, 15], [44, 15], [30, 55], [19, 49], [41, 49]],
    lines: 'M16,15 L30,3 L44,15 M30,3 L30,55',
    auraShape: 'WEDGE',
  },
  // 장사진: 굽이치는 뱀 형상 진형
  SNAKE: {
    short: '장사',
    allyAccent: '#A3E635',
    enemyAccent: '#E879F9',
    borderRadius: '44%',
    pennantPath: 'M6.5 4 C14 1, 18 10, 25 6 C30 3, 33 9, 36 7 L34 11 C28 13, 24 8, 17 11 C12 13, 9 9, 6.5 11 Z',
    dots: [[9, 18], [18, 8], [34, 9], [49, 18], [11, 43], [27, 52], [43, 50], [52, 41]],
    lines: 'M9,18 Q18,3 34,9 T52,41',
    auraShape: 'SNAKE',
  },
  // 언월진: 초승달 만곡 협공 진형
  CRESCENT: {
    short: '언월',
    allyAccent: '#E2E8F0',
    enemyAccent: '#F43F5E',
    borderRadius: '50%',
    pennantPath: 'M6.5 3 C18 2, 27 5, 31 11 C24 9, 16 9, 6.5 12.5 Z',
    dots: [[11, 11], [21, 6], [30, 5], [39, 6], [49, 11], [54, 22], [6, 22]],
    lines: 'M6,22 Q30,-4 54,22',
    auraShape: 'ARC',
  },
  // 팔괘진: 팔각 여덟 문 진법
  BAGUA: {
    short: '팔괘',
    allyAccent: '#2DD4BF',
    enemyAccent: '#FB923C',
    borderRadius: '26%',
    clipPath: 'polygon(30% 2%, 70% 2%, 98% 30%, 98% 70%, 70% 98%, 30% 98%, 2% 70%, 2% 30%)',
    pennantPath: 'M6.5 3.5 L24 3.5 L29 8 L24 12.5 L6.5 12.5 Z',
    dots: [[30, 4], [49, 11], [56, 30], [49, 49], [30, 56], [11, 49], [4, 30], [11, 11]],
    lines: 'M30,4 L49,11 L56,30 L49,49 L30,56 L11,49 L4,30 L11,11 Z',
    auraShape: 'OCTAGON',
  },
  // 배수진: 배수의 일자 결사 이중벽
  BAISHUI: {
    short: '배수',
    allyAccent: '#F97316',
    enemyAccent: '#DC2626',
    borderRadius: '18%',
    pennantPath: 'M6.5 3 L30 3 L27 8 L30 13 L6.5 13 Z',
    dots: [[12, 6], [24, 6], [36, 6], [48, 6], [18, 54], [30, 54], [42, 54]],
    lines: 'M10,6 L50,6 M16,54 L44,54',
    auraShape: 'WALL',
  },
  // 육화진: 육각형 균형 꽃잎 진형
  HEXAGRAM: {
    short: '육화',
    allyAccent: '#C084FC',
    enemyAccent: '#F472B6',
    borderRadius: '50%',
    clipPath: 'polygon(50% 2%, 95% 26%, 95% 74%, 50% 98%, 5% 74%, 5% 26%)',
    pennantPath: 'M6.5 4 L25 3 L31 8 L25 13 L6.5 12 Z',
    dots: [[30, 4], [52, 16], [52, 44], [30, 56], [8, 44], [8, 16]],
    lines: 'M30,4 L52,16 L52,44 L30,56 L8,44 L8,16 Z',
    auraShape: 'HEX',
  },
  // 철통진: 이중 철벽 원형 수성진
  IRON_BUCKET: {
    short: '철통',
    allyAccent: '#94A3B8',
    enemyAccent: '#B91C1C',
    borderRadius: '50%',
    pennantPath: 'M6.5 3 L23 3 L23 13 L6.5 13 Z',
    dots: [[30, 4], [48, 12], [56, 30], [48, 48], [30, 56], [12, 48], [4, 30], [12, 12]],
    auraShape: 'SQUARE',
  },
  // 화룡진: 비상하는 화룡 나선 창두 진형
  HWARYONG: {
    short: '화룡',
    allyAccent: '#FB923C',
    enemyAccent: '#FDE047',
    borderRadius: '50%',
    pennantPath: 'M6.5 4 Q16 0 24 5 L34 2 Q28 8 35 12 Q24 10 15 13 Q10 10 6.5 12 Z',
    dots: [[30, 3], [14, 13], [46, 13], [7, 30], [53, 30], [18, 52], [42, 52]],
    lines: 'M14,13 L30,3 L46,13 M7,30 Q30,58 53,30',
    auraShape: 'DRAGON',
  },
  // 삼재진: 천·지·인 삼단 삼각 진형
  SAMJAE: {
    short: '삼재',
    allyAccent: '#FDE047',
    enemyAccent: '#FB7185',
    borderRadius: '40%',
    clipPath: 'polygon(50% 2%, 98% 88%, 2% 88%)',
    pennantPath: 'M6.5 3.5 L31 3.5 L24 8 L31 12.5 L6.5 12.5 Z',
    dots: [[30, 4], [14, 34], [46, 34], [8, 52], [30, 52], [52, 52]],
    lines: 'M30,4 L52,52 L8,52 Z',
    auraShape: 'TRIAD',
  },
  // 태극진: 음양 이중 선회 태극 진형
  TAEGEUK: {
    short: '태극',
    allyAccent: '#38BDF8',
    enemyAccent: '#F43F5E',
    borderRadius: '50%',
    pennantPath: 'M6.5 4 C15 1, 24 6, 33 4 C27 11, 18 13, 6.5 11.5 Z',
    dots: [[30, 4], [52, 20], [50, 44], [30, 56], [8, 40], [10, 16]],
    lines: 'M30,4 A26,26 0 0,1 52,40 M30,56 A26,26 0 0,1 8,20',
    auraShape: 'TAEGEUK',
  },
};

export interface TokenTerrainSummary {
  atkModPct: number;
  moveCost: number;
  terrainName: string;
}

interface BattleMountedUnitTokenProps {
  unit: BattleUnit;
  formationId: FormationId;
  isSelected: boolean;
  isCriticalLow: boolean;
  isAttackable: boolean;
  hasActed: boolean;
  isDenseBoard: boolean;
  isVeryDenseBoard: boolean;
  militiaHp: number;
  isMilitiaLineage: boolean;
  unitAnimClass?: string;
  terrainSummary?: TokenTerrainSummary | null;
}

/**
 * Unified battlefield mounted warrior token for BOTH allies AND enemies.
 * - Uses the user-provided mounted rider image (/assets/aistudio/IMG_8937_c785a7ea.jpeg)
 *   for both factions (enemies are horizontally flipped with a crimson-iron tint and boss halo).
 * - Renders a visibly distinct silhouette, frame shape, pennant banner, and soldier-pip formation ring
 *   for every one of the 15 FormationId values.
 * - Displays hero/enemy name, live troop count, formation badge, and live terrain atk/move modifier.
 */
export const BattleMountedUnitToken: React.FC<BattleMountedUnitTokenProps> = React.memo(({
  unit,
  formationId,
  isSelected,
  isCriticalLow,
  isAttackable,
  hasActed,
  isDenseBoard,
  isVeryDenseBoard,
  militiaHp,
  isMilitiaLineage,
  unitAnimClass = '',
  terrainSummary = null,
}) => {
  const isAlly = unit.team === 'ALLY';
  const hpRatio = Math.max(0, Math.min(1, unit.hp / Math.max(1, unit.stats.maxHp)));
  const spRatio = Math.max(0, Math.min(1, unit.sp / Math.max(1, unit.stats.maxSp || 100)));
  const [imgFailed, setImgFailed] = React.useState(false);

  const formDef = FORMATIONS[formationId];
  const formVisual = FORMATION_TOKEN_STYLE[formationId] ?? FORMATION_TOKEN_STYLE.PURSUIT;
  const formName = formDef?.name ?? formVisual.short;
  const accentColor = isAlly ? formVisual.allyAccent : unit.isBoss ? '#FACC15' : formVisual.enemyAccent;

  // Token sizes adapt smoothly to board zoom / tile density
  const outerPx = isVeryDenseBoard ? 36 : isDenseBoard ? 48 : 62;
  const medallionPx = isVeryDenseBoard ? 26 : isDenseBoard ? 35 : 46;

  const rimColor = isSelected
    ? '#5EEAD4'
    : isAttackable
    ? '#F87171'
    : isAlly
    ? accentColor
    : unit.isBoss
    ? '#FACC15'
    : accentColor;

  const hpBarGradient = isAlly
    ? hpRatio > 0.35
      ? 'linear-gradient(90deg, #1E8A82 0%, #3CD1C4 100%)'
      : 'linear-gradient(90deg, #B45309 0%, #FBBF24 100%)'
    : hpRatio > 0.35
    ? 'linear-gradient(90deg, #991B1B 0%, #F87171 100%)'
    : 'linear-gradient(90deg, #B45309 0%, #F59E0B 100%)';

  // Terrain micro-badge text (shows atk% if non-zero, otherwise moveCost>=2 if slowed)
  let terrainMicroText = '';
  let terrainMicroTone = '';
  if (terrainSummary) {
    if (terrainSummary.atkModPct > 0) {
      terrainMicroText = `공+${terrainSummary.atkModPct}%`;
      terrainMicroTone = 'bg-[#0F2F28]/92 border-[#34D399]/75 text-[#A7F3D0]';
    } else if (terrainSummary.atkModPct < 0) {
      terrainMicroText = `공${terrainSummary.atkModPct}%`;
      terrainMicroTone = 'bg-[#361414]/92 border-[#F87171]/75 text-[#FECACA]';
    } else if (terrainSummary.moveCost >= 2) {
      terrainMicroText = `이동${terrainSummary.moveCost}`;
      terrainMicroTone = 'bg-[#2C2012]/92 border-[#FBBF24]/75 text-[#FDE68A]';
    }
  }

  return (
    <div
      data-testid={isSelected ? 'clicked-unit-name-badge' : 'mounted-unit-token'}
      data-battle-style="PUYANG_MOUNTED"
      data-formation={formationId}
      data-team={unit.team}
      className={`relative z-[4] w-full h-full flex flex-col items-center justify-center px-[1px] py-[1px] select-none transition-opacity duration-150 ${
        hasActed ? 'opacity-65 grayscale-[0.28]' : ''
      } ${unitAnimClass}`}
    >
      {/* Formation Silhouette + Mounted Rider Medallion */}
      <div
        className="relative shrink-0 flex items-center justify-center"
        style={{ width: `${outerPx}px`, height: `${outerPx}px` }}
      >
        {/* Grounded contact shadow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[74%] h-[20%] rounded-full bg-black/55"
        />

        {/* Per-formation tactical silhouette ring & soldier pips (distinct for all 15 formations) */}
        <svg
          viewBox="0 0 60 60"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full z-[2]"
          style={{
            transform: isAlly ? undefined : 'scaleY(-1)',
          }}
        >
          {/* Optional connecting geometry lines */}
          {formVisual.lines && (
            <path
              d={formVisual.lines}
              fill="none"
              stroke={accentColor}
              strokeWidth={isVeryDenseBoard ? 1.8 : 2.1}
              strokeOpacity={isSelected ? 0.95 : 0.72}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {/* Subtle Taegeuk dual-arc aura */}
          {formVisual.auraShape === 'TAEGEUK' && (
            <circle
              cx="30"
              cy="30"
              r="25"
              fill="none"
              stroke={isAlly ? '#FACC15' : '#A855F7'}
              strokeWidth="1.6"
              strokeDasharray="6 4"
              opacity="0.7"
            />
          )}
          {/* Soldier cluster dots forming the unique shape of each formation */}
          {formVisual.dots.map(([dx, dy], idx) => (
            <circle
              key={idx}
              cx={dx}
              cy={dy}
              r={isVeryDenseBoard ? 2.5 : idx === 0 && (formationId === 'PURSUIT' || formationId === 'ARROW') ? 3.2 : 2.7}
              fill={isAlly ? accentColor : unit.isBoss ? '#FDE047' : '#FF7B6B'}
              stroke="#140D08"
              strokeWidth="1.1"
            />
          ))}
        </svg>

        {/* Waving Formation Pennant Banner (ally left, enemy right mirrored) */}
        {!isVeryDenseBoard && (
          <svg
            viewBox="0 0 38 22"
            aria-hidden="true"
            className={`pointer-events-none absolute -top-[7px] ${
              isAlly ? '-left-[1px]' : '-right-[1px]'
            } w-[26px] h-[15px] z-[9] drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.88)]`}
            style={{
              transform: isAlly ? undefined : 'scaleX(-1)',
            }}
          >
            <line x1="6" y1="22" x2="6" y2="2" stroke="#261A10" strokeWidth="1.7" strokeLinecap="round" />
            <polygon points="6,0 3.6,4.2 8.4,4.2" fill="#F2E2BA" stroke="#261A10" strokeWidth="0.6" />
            <path
              d={formVisual.pennantPath}
              fill={isAlly ? '#B93227' : '#3B1118'}
              stroke={accentColor}
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* Outer shaped halo matching the formation silhouette */}
        <div
          className="relative z-[4] flex items-center justify-center p-[2px]"
          style={{
            width: `${medallionPx + 4}px`,
            height: `${medallionPx + 4}px`,
            borderRadius: formVisual.clipPath ? undefined : formVisual.borderRadius,
            clipPath: formVisual.clipPath,
            backgroundColor: rimColor,
            boxShadow: isSelected
              ? '0 0 12px rgba(94,234,212,0.9), 0 3px 8px rgba(0,0,0,0.75)'
              : isAttackable
              ? '0 0 12px rgba(248,113,113,0.92), 0 3px 8px rgba(0,0,0,0.75)'
              : unit.isBoss
              ? '0 0 12px rgba(250,204,21,0.78), 0 3px 9px rgba(0,0,0,0.82)'
              : '0 3px 8px rgba(0,0,0,0.78)',
          }}
        >
          {/* Mounted Warrior Medallion Core (SAME rider system for allies & enemies!) */}
          <div
            className="relative w-full h-full overflow-hidden"
            style={{
              borderRadius: formVisual.clipPath ? undefined : formVisual.borderRadius,
              clipPath: formVisual.clipPath,
              backgroundColor: isAlly ? '#EFE6D1' : '#2D1114',
            }}
          >
            {!imgFailed ? (
              <img
                src={MOUNTED_PURSUIT_TOKEN_URL}
                alt={`${unit.name} ${formName} 기마 부대`}
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover select-none pointer-events-none"
                style={{
                  objectPosition: '50% 62%',
                  transform: isAlly ? 'scale(1.38)' : 'scale(1.38) scaleX(-1)',
                  filter: isAlly
                    ? 'contrast(1.06) saturate(1.08)'
                    : 'contrast(1.14) saturate(1.18) hue-rotate(-14deg) brightness(0.84)',
                }}
              />
            ) : (
              <div
                className={`w-full h-full flex items-center justify-center font-display font-black text-white ${
                  isDenseBoard ? 'text-[11px]' : 'text-[15px]'
                }`}
              >
                {unit.name.slice(0, 1)}
              </div>
            )}

            {/* Subtle crimson faction wash for enemy mounted tokens so allies vs enemies separate instantly */}
            {!isAlly && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#5F1218]/48 via-[#991B1B]/18 to-transparent"
              />
            )}

            {/* Inner crisp rim highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/25"
              style={{ borderRadius: formVisual.clipPath ? undefined : formVisual.borderRadius }}
            />
          </div>
        </div>

        {/* Distinct Formation Short Badge (shown for BOTH allies & enemies!) */}
        {!isVeryDenseBoard && (
          <span
            title={`진형: ${formName}${terrainSummary ? ` · ${terrainSummary.terrainName} 공${terrainSummary.atkModPct >= 0 ? `+${terrainSummary.atkModPct}` : terrainSummary.atkModPct}%/이동${terrainSummary.moveCost}` : ''}`}
            className="pointer-events-none absolute -top-[1px] z-[10] px-[3px] py-[1px] rounded-[3px] border text-[6.5px] font-black leading-none whitespace-nowrap shadow"
            style={{
              right: isAlly ? '-6px' : undefined,
              left: isAlly ? undefined : '-6px',
              backgroundColor: isAlly ? 'rgba(20, 26, 36, 0.94)' : 'rgba(58, 16, 18, 0.94)',
              borderColor: accentColor,
              color: isAlly ? '#FFF7DF' : '#FFE4E6',
            }}
          >
            {formVisual.short}
          </span>
        )}

        {/* Attackable lock-on tag */}
        {isAttackable && (
          <span className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] px-1.5 py-[1px] rounded-[2px] bg-[#991B1B]/95 border border-[#FCA5A5] text-[8px] font-black text-white leading-none shadow">
            공격
          </span>
        )}
      </div>

      {/* High-Contrast Nameplate: 장수이름 + 병력수 + HP/SP */}
      <div
        className={`relative z-[7] -mt-[3px] w-full max-w-[106px] rounded-[3px] border px-[3px] pt-[1px] pb-[1.5px] leading-none shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${
          isAlly
            ? 'bg-[#12161C]/92 border-[#C8A158]/85'
            : 'bg-[#261110]/92 border-[#C44D42]/85'
        }`}
      >
        <div className="flex items-center justify-between gap-[2px] min-w-0">
          <span
            className={`truncate font-black text-[#FFF7E6] ${
              isVeryDenseBoard ? 'text-[6.8px]' : isDenseBoard ? 'text-[7.8px]' : 'text-[9.5px]'
            }`}
            style={{ textShadow: '0 1px 1px #000' }}
          >
            {unit.isBoss ? `♛${unit.name}` : unit.name}
          </span>
          <span
            data-testid="tile-hp-number"
            className={`font-mono-num tabular-nums font-black shrink-0 ${
              isCriticalLow ? 'text-[#FF9E91]' : hpRatio <= 0.6 ? 'text-[#FDE68A]' : 'text-[#7FFFD4]'
            } ${isVeryDenseBoard ? 'text-[6.6px]' : isDenseBoard ? 'text-[7.6px]' : 'text-[9px]'}`}
            style={{ textShadow: '0 1px 1px #000' }}
          >
            {unit.hp.toLocaleString()}
          </span>
        </div>

        {/* Sleek HP gauge */}
        <div className="mt-[1.5px] relative h-[3.5px] w-full rounded-[1px] bg-[#070504] overflow-hidden border border-black/60">
          <span
            className="block w-full h-full origin-left"
            style={{
              transform: `scaleX(${Math.max(0.03, hpRatio)})`,
              background: hpBarGradient,
            }}
          />
          {militiaHp > 0 && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 right-0"
              style={{
                width: `${Math.min(35, Math.round((militiaHp / Math.max(1, unit.stats.maxHp)) * 100))}%`,
                backgroundColor: isMilitiaLineage ? 'rgba(74,222,128,0.45)' : 'rgba(250,204,21,0.4)',
              }}
            />
          )}
        </div>

        {/* Thin SP bar */}
        {!isVeryDenseBoard && (
          <div className="mt-[1px] relative h-[2px] w-full rounded-[1px] bg-[#070B10] overflow-hidden">
            <span
              className="block w-full h-full origin-left"
              style={{
                transform: `scaleX(${Math.max(0, spRatio)})`,
                background: 'linear-gradient(90deg, #0284C7 0%, #38BDF8 100%)',
              }}
            />
          </div>
        )}
      </div>

      {/* Live Terrain Modifier Micro-Badge (공+10%, 공-20%, 이동3, etc.) */}
      {!isVeryDenseBoard && terrainMicroText && (
        <span
          className={`pointer-events-none mt-[1px] relative z-[8] px-[3px] py-[0.5px] rounded-[2px] border text-[6.5px] font-bold leading-none whitespace-nowrap shadow ${terrainMicroTone}`}
        >
          {terrainSummary?.terrainName} {terrainMicroText}
        </span>
      )}
    </div>
  );
});
