import React from 'react';
import { TerrainType } from '../types/game';

interface BattleTerrainBackdropProps {
  tiles: TerrainType[][];
  cols: number;
  rows: number;
}

/**
 * Seamless painted classical Three Kingdoms battlefield ground layer.
 * Performance-tuned (zero SVG feTurbulence filters): renders static layered
 * soil/moss/slate-ocean washes, chamfered carved stone grid seams, and organic
 * ripples inside a GPU-cached SVG, while lightweight drifting mist and god-rays
 * live in a separate composited overlay layer so the map never repaints per frame.
 */
export const BattleTerrainBackdrop: React.FC<BattleTerrainBackdropProps> = React.memo(({
  tiles,
  cols,
  rows,
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const fogGradId = `bt_fog_${uid}`;
  const riverGradId = `bt_riv_${uid}`;
  const cornerMistId = `bt_mist_${uid}`;
  const grainPatternId = `bt_grain_${uid}`;

  const { isNavalMap, riverRatio } = React.useMemo(() => {
    let riverCount = 0;
    let total = 0;
    for (let y = 0; y < tiles.length; y++) {
      const r = tiles[y];
      if (!r) continue;
      for (let x = 0; x < r.length; x++) {
        total++;
        if (r[x] === 'RIVER') riverCount++;
      }
    }
    const ratio = total > 0 ? riverCount / total : 0;
    return { isNavalMap: ratio >= 0.45, riverRatio: ratio };
  }, [tiles]);

  // Subtle chamfered corner seam paths
  const seamPaths = React.useMemo(() => {
    if (cols <= 0 || rows <= 0) return '';
    const parts: string[] = [];
    const cw = 100 / cols;
    const ch = 100 / rows;
    const insetX = cw * 0.045;
    const insetY = ch * 0.055;
    const chamX = cw * 0.075;
    const chamY = ch * 0.095;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const l = x * cw + insetX;
        const r = (x + 1) * cw - insetX;
        const t = y * ch + insetY;
        const b = (y + 1) * ch - insetY;
        parts.push(
          `M${(l + chamX).toFixed(2)},${t.toFixed(2)} ` +
          `L${(r - chamX).toFixed(2)},${t.toFixed(2)} ` +
          `L${r.toFixed(2)},${(t + chamY).toFixed(2)} ` +
          `L${r.toFixed(2)},${(b - chamY).toFixed(2)} ` +
          `L${(r - chamX).toFixed(2)},${b.toFixed(2)} ` +
          `L${(l + chamX).toFixed(2)},${b.toFixed(2)} ` +
          `L${l.toFixed(2)},${(b - chamY).toFixed(2)} ` +
          `L${l.toFixed(2)},${(t + chamY).toFixed(2)} Z`
        );
      }
    }
    return parts.join(' ');
  }, [cols, rows]);

  // Base terrain paint wash gradient by tile coordinate (organic blended ellipses)
  const terrainBlobs = React.useMemo(() => {
    const blobs: { key: string; cx: number; cy: number; rx: number; ry: number; fill: string; opacity: number }[] = [];
    if (cols <= 0 || rows <= 0) return blobs;
    const cw = 100 / cols;
    const ch = 100 / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const t = tiles[y]?.[x] ?? 'PLAIN';
        const cx = (x + 0.5) * cw;
        const cy = (y + 0.5) * ch;
        const jitter = ((x * 37 + y * 17) % 10) - 5;
        if (t === 'PLAIN') {
          const isMoss = (x * 3 + y * 5) % 3 === 0;
          blobs.push({
            key: `b_${x}_${y}`,
            cx: cx + jitter * 0.25,
            cy: cy + jitter * 0.2,
            rx: cw * 0.88,
            ry: ch * 0.92,
            fill: isMoss ? '#4B5B38' : (x + y) % 2 === 0 ? '#787058' : '#5F6347',
            opacity: isNavalMap ? 0.22 : 0.48,
          });
        } else if (t === 'FOREST') {
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.92,
            ry: ch * 0.95,
            fill: '#263B25',
            opacity: 0.72,
          });
        } else if (t === 'MOUNTAIN') {
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.96,
            ry: ch * 0.96,
            fill: '#3F3B33',
            opacity: 0.78,
          });
        } else if (t === 'RIVER') {
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 1.05,
            ry: ch * 1.05,
            fill: '#3A595B',
            opacity: 0.76,
          });
        } else if (t === 'FORTRESS') {
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.95,
            ry: ch * 0.95,
            fill: '#6E5E42',
            opacity: 0.72,
          });
        } else if (t === 'SCORCHED') {
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.92,
            ry: ch * 0.92,
            fill: '#4A2116',
            opacity: 0.78,
          });
        }
      }
    }
    return blobs;
  }, [tiles, cols, rows, isNavalMap]);

  return (
    <div
      aria-hidden="true"
      data-testid="battle-painted-terrain-backdrop"
      data-map-mode={isNavalMap ? 'NAVAL' : 'LAND'}
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      style={{
        contain: 'strict',
        background: isNavalMap
          ? 'linear-gradient(180deg, #56645F 0%, #4A5B57 42%, #3D4E4B 100%)'
          : 'linear-gradient(160deg, #4B533B 0%, #5F5A45 36%, #565B43 72%, #3F4231 100%)',
      }}
    >
      {/* Static GPU-cached painted terrain SVG (zero feTurbulence filters, zero animated nodes) */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <defs>
          {/* Lightweight static oil-grain pattern replacing heavy multi-octave feTurbulence */}
          <pattern
            id={grainPatternId}
            width={isNavalMap ? '8' : '6'}
            height={isNavalMap ? '5' : '6'}
            patternUnits="userSpaceOnUse"
          >
            {isNavalMap ? (
              <>
                <ellipse cx="2" cy="1.5" rx="1.6" ry="0.35" fill="rgba(220,242,240,0.08)" />
                <ellipse cx="6" cy="3.8" rx="1.4" ry="0.3" fill="rgba(20,40,42,0.12)" />
                <circle cx="4.5" cy="1" r="0.22" fill="rgba(235,248,248,0.11)" />
              </>
            ) : (
              <>
                <circle cx="1.2" cy="1.6" r="0.45" fill="rgba(34,30,18,0.12)" />
                <circle cx="4.1" cy="2.8" r="0.55" fill="rgba(182,168,126,0.09)" />
                <circle cx="2.7" cy="4.9" r="0.38" fill="rgba(42,50,28,0.13)" />
                <ellipse cx="5.2" cy="1.1" rx="0.65" ry="0.28" fill="rgba(210,196,154,0.07)" />
              </>
            )}
          </pattern>
          <radialGradient id={fogGradId} cx="50%" cy="46%" r="62%">
            <stop offset="0%" stopColor="rgba(255,244,210,0.14)" />
            <stop offset="68%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(10,12,8,0.58)" />
          </radialGradient>
          <radialGradient id={cornerMistId} cx="10%" cy="8%" r="48%">
            <stop offset="0%" stopColor={isNavalMap ? 'rgba(186,214,208,0.2)' : 'rgba(20,26,18,0.48)'} />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <linearGradient id={riverGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(148,184,180,0.16)" />
            <stop offset="50%" stopColor="rgba(28,54,58,0.12)" />
            <stop offset="100%" stopColor="rgba(186,214,204,0.18)" />
          </linearGradient>
        </defs>

        {/* Organic blended terrain color washes */}
        {terrainBlobs.map((b) => (
          <ellipse
            key={b.key}
            cx={b.cx}
            cy={b.cy}
            rx={b.rx}
            ry={b.ry}
            fill={b.fill}
            opacity={b.opacity}
          />
        ))}

        {/* Painterly diagonal soil/grass brush texture bands */}
        {!isNavalMap && (
          <g opacity="0.16">
            <path d="M-5 24 Q28 16 62 28 T106 20" fill="none" stroke="#9B8E66" strokeWidth="7" strokeLinecap="round" />
            <path d="M-5 74 Q36 62 72 78 T106 68" fill="none" stroke="#3B492C" strokeWidth="8.5" strokeLinecap="round" />
            <path d="M12 -4 Q32 42 18 104" fill="none" stroke="#6E6549" strokeWidth="6" strokeLinecap="round" />
            <path d="M84 -4 Q74 48 90 104" fill="none" stroke="#3A422B" strokeWidth="5.5" strokeLinecap="round" />
          </g>
        )}

        {/* Sweeping dirt marching road trails on land maps */}
        {!isNavalMap && (
          <g opacity="0.28">
            <path
              d="M-4 64 Q24 52 50 56 T104 42"
              fill="none"
              stroke="#9C8E68"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M18 -4 Q28 32 48 54 T76 104"
              fill="none"
              stroke="#8C7E5A"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M-4 64 Q24 52 50 56 T104 42"
              fill="none"
              stroke="#C9BA8C"
              strokeWidth="1.2"
              strokeDasharray="3 5"
              opacity="0.55"
            />
          </g>
        )}

        {/* Static crisp soil/pebble/ripple grain overlay */}
        <rect x="0" y="0" width="100" height="100" fill={`url(#${grainPatternId})`} opacity="0.95" />

        {/* Naval rippling water sheen */}
        {(isNavalMap || riverRatio > 0.25) && (
          <g opacity={isNavalMap ? '0.6' : '0.32'}>
            <rect x="0" y="0" width="100" height="100" fill={`url(#${riverGradId})`} />
            <path d="M0 16 Q25 13 50 17 T100 15" fill="none" stroke="rgba(220,238,236,0.22)" strokeWidth="0.45" />
            <path d="M0 36 Q28 33 52 38 T100 35" fill="none" stroke="rgba(220,238,236,0.18)" strokeWidth="0.4" />
            <path d="M0 58 Q22 55 48 60 T100 57" fill="none" stroke="rgba(220,238,236,0.20)" strokeWidth="0.45" />
            <path d="M0 79 Q26 76 54 80 T100 78" fill="none" stroke="rgba(220,238,236,0.18)" strokeWidth="0.4" />
          </g>
        )}

        {/* Subtle carved stone/dirt chamfered tactical grid lines */}
        {!isNavalMap && seamPaths && (
          <>
            <path
              d={seamPaths}
              fill="none"
              stroke="rgba(18, 16, 10, 0.34)"
              strokeWidth="0.34"
            />
            <path
              d={seamPaths}
              fill="none"
              stroke="rgba(186, 174, 134, 0.22)"
              strokeWidth="0.16"
            />
          </>
        )}

        {/* Paved stepping stones & sunlit field pools along land battlefields */}
        {!isNavalMap && (
          <g opacity="0.44">
            <ellipse cx="32" cy="54" rx="1.6" ry="0.9" fill="#9E9375" />
            <ellipse cx="48" cy="56" rx="1.8" ry="1.0" fill="#A99D7E" />
            <ellipse cx="64" cy="51" rx="1.4" ry="0.8" fill="#8C8368" />
            <ellipse cx="26" cy="30" rx="1.3" ry="0.7" fill="#9C9274" />
            <ellipse cx="70" cy="72" rx="1.7" ry="0.9" fill="#8D8266" />
            <ellipse cx="46" cy="48" rx="22" ry="16" fill="rgba(255, 240, 185, 0.08)" />
            <ellipse cx="22" cy="68" rx="14" ry="10" fill="rgba(235, 220, 160, 0.05)" />
            <ellipse cx="76" cy="34" rx="15" ry="11" fill="rgba(255, 236, 178, 0.06)" />
          </g>
        )}

        {/* Layered bathymetry & foam crests on naval maps */}
        {isNavalMap && (
          <g opacity="0.42">
            <ellipse cx="24" cy="28" rx="18" ry="8" fill="rgba(26, 46, 48, 0.28)" />
            <ellipse cx="74" cy="66" rx="22" ry="10" fill="rgba(26, 46, 48, 0.26)" />
            <path d="M12 24 Q18 22 24 24 M58 46 Q65 44 72 46 M30 72 Q38 70 46 72" fill="none" stroke="rgba(235,248,248,0.42)" strokeWidth="0.32" strokeLinecap="round" />
            <path d="M70 22 Q77 20 84 22 M8 56 Q16 54 22 56 M46 86 Q55 84 62 86" fill="none" stroke="rgba(235,248,248,0.34)" strokeWidth="0.28" strokeLinecap="round" />
          </g>
        )}

        {/* Very subtle ocean tactical lattice on pure naval maps */}
        {isNavalMap && seamPaths && (
          <path
            d={seamPaths}
            fill="none"
            stroke="rgba(204, 224, 220, 0.08)"
            strokeWidth="0.14"
          />
        )}

        {/* Edge corner mist & warm vignette */}
        <rect x="0" y="0" width="100" height="100" fill={`url(#${cornerMistId})`} />
        <rect x="0" y="0" width="100" height="100" fill={`url(#${fogGradId})`} />

        {/* Distant mountain ridge silhouettes & decorative flora framing land corners */}
        {!isNavalMap && (
          <>
            <g opacity="0.46">
              <path d="M0 0 L20 0 L11 10 L6 15 L0 24 Z" fill="#161E16" />
              <path d="M100 0 L78 0 L89 10 L95 17 L100 26 Z" fill="#1B2118" />
              <path d="M0 100 L0 78 L8 87 L16 95 L24 100 Z" fill="#191D15" />
            </g>
            <g opacity="0.68">
              <circle cx="95.5" cy="93.5" r="3.8" fill="#B87A88" />
              <circle cx="91.8" cy="96.2" r="2.9" fill="#C98D9A" />
              <circle cx="97.8" cy="88.5" r="2.6" fill="#A86978" />
              <circle cx="93.6" cy="91.2" r="2.1" fill="#E3B3BD" />
              <circle cx="96.4" cy="94.1" r="1.4" fill="#F6D5DC" />
              <path d="M101 99 Q96 94 90 92" fill="none" stroke="#2D1E19" strokeWidth="0.75" />
            </g>
          </>
        )}

        {/* Subtle carved imperial compass rose watermark (동·서·남·북) in bottom-left */}
        <g transform="translate(8, 86)" opacity={isNavalMap ? '0.28' : '0.24'}>
          <circle cx="0" cy="0" r="5.2" fill="none" stroke="#E5CFA0" strokeWidth="0.22" strokeDasharray="0.9 0.6" />
          <circle cx="0" cy="0" r="3.2" fill="none" stroke="#E5CFA0" strokeWidth="0.16" />
          <path d="M0 -4.9 L0.65 -0.8 L0 0 L-0.65 -0.8 Z" fill="#F5DFAB" />
          <path d="M0 4.9 L0.55 0.8 L0 0 L-0.55 0.8 Z" fill="#BFA87A" />
          <path d="M4.9 0 L0.8 0.55 L0 0 L0.8 -0.55 Z" fill="#BFA87A" />
          <path d="M-4.9 0 L-0.8 0.55 L0 0 L-0.8 -0.55 Z" fill="#BFA87A" />
          <text x="0" y="-5.8" textAnchor="middle" fill="#F5E4BE" fontSize="2.1" fontWeight="700">北</text>
          <text x="0" y="7.5" textAnchor="middle" fill="#DCC89C" fontSize="1.9" fontWeight="600">南</text>
          <text x="6.5" y="0.7" textAnchor="middle" fill="#DCC89C" fontSize="1.9" fontWeight="600">東</text>
          <text x="-6.5" y="0.7" textAnchor="middle" fill="#DCC89C" fontSize="1.9" fontWeight="600">西</text>
        </g>
      </svg>

      {/* Isolated GPU-composited atmosphere layer (keeps terrain SVG 100% static/cached) */}
      {!isNavalMap ? (
        <>
          <div
            className="anim-sunbeam-breathe pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(118deg, transparent 10%, rgba(255,242,196,0.085) 22%, transparent 34%, transparent 56%, rgba(255,235,175,0.065) 64%, transparent 76%)',
            }}
          />
          <div
            className="anim-cloud-drift pointer-events-none absolute inset-x-0 top-0 h-[28%]"
            style={{
              background:
                'radial-gradient(ellipse 32% 45% at 18% 36%, rgba(232,230,214,0.16) 0%, transparent 72%), radial-gradient(ellipse 28% 40% at 84% 48%, rgba(230,228,210,0.14) 0%, transparent 72%)',
            }}
          />
        </>
      ) : (
        <div
          className="anim-cloud-drift pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 30% 18% at 22% 14%, rgba(220,242,240,0.15) 0%, transparent 72%), radial-gradient(ellipse 32% 20% at 78% 82%, rgba(210,236,236,0.14) 0%, transparent 72%)',
          }}
        />
      )}
    </div>
  );
});
