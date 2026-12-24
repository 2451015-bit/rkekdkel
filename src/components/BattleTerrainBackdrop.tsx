import React from 'react';
import { TerrainType } from '../types/game';

interface BattleTerrainBackdropProps {
  tiles: TerrainType[][];
  cols: number;
  rows: number;
}

/**
 * Antique sun-baked parchment scroll battlefield backdrop modeled after the
 * reference artwork: warm cream sandstone ground, chamfered carved tile inlays,
 * soft ink-wash sepia top edge weathering, and gentle watercolor terrain washes.
 * Zero SVG filters/feTurbulence and zero infinite CSS animations for smooth 60fps.
 */
export const BattleTerrainBackdrop: React.FC<BattleTerrainBackdropProps> = React.memo(({
  tiles,
  cols,
  rows,
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const topWashId = `bt_top_${uid}`;
  const vignetteGradId = `bt_vig_${uid}`;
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

  // Subtle chamfered carved parchment tile inlay outlines matching the reference image
  const { chamferPaths, gridLinePaths } = React.useMemo(() => {
    if (cols <= 0 || rows <= 0) return { chamferPaths: '', gridLinePaths: '' };
    const chamfers: string[] = [];
    const lines: string[] = [];
    const cw = 100 / cols;
    const ch = 100 / rows;
    const insetX = cw * 0.055;
    const insetY = ch * 0.065;
    const chamX = cw * 0.085;
    const chamY = ch * 0.1;

    for (let x = 1; x < cols; x++) {
      const px = (x * cw).toFixed(3);
      lines.push(`M${px},0 L${px},100`);
    }
    for (let y = 1; y < rows; y++) {
      const py = (y * ch).toFixed(3);
      lines.push(`M0,${py} L100,${py}`);
    }

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const l = x * cw + insetX;
        const r = (x + 1) * cw - insetX;
        const t = y * ch + insetY;
        const b = (y + 1) * ch - insetY;
        chamfers.push(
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
    return { chamferPaths: chamfers.join(' '), gridLinePaths: lines.join(' ') };
  }, [cols, rows]);

  // Delicate watercolor terrain washes over antique parchment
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
          const mod = (x * 3 + y * 5) % 3;
          blobs.push({
            key: `b_${x}_${y}`,
            cx: cx + jitter * 0.2,
            cy: cy + jitter * 0.18,
            rx: cw * 0.92,
            ry: ch * 0.95,
            fill: mod === 0 ? '#EAE1D0' : mod === 1 ? '#DDD1BA' : '#E3D8C3',
            opacity: isNavalMap ? 0.25 : 0.42,
          });
        } else if (t === 'FOREST') {
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.88,
            ry: ch * 0.9,
            fill: '#AFC09B',
            opacity: 0.48,
          });
        } else if (t === 'MOUNTAIN') {
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.9,
            ry: ch * 0.92,
            fill: '#C2B49F',
            opacity: 0.54,
          });
        } else if (t === 'RIVER') {
          blobs.push({
            key: `bs_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.86,
            ry: ch * 0.86,
            fill: '#D8C7A4',
            opacity: 0.42,
          });
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.72,
            ry: ch * 0.74,
            fill: '#86AFC0',
            opacity: 0.62,
          });
        } else if (t === 'FORTRESS') {
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.9,
            ry: ch * 0.9,
            fill: '#CFC0A3',
            opacity: 0.56,
          });
        } else if (t === 'SCORCHED') {
          blobs.push({
            key: `b_${x}_${y}`,
            cx,
            cy,
            rx: cw * 0.84,
            ry: ch * 0.84,
            fill: '#8C7461',
            opacity: 0.52,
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
          ? 'linear-gradient(180deg, #9BB6C2 0%, #86A5B5 52%, #7594A6 100%)'
          : 'linear-gradient(160deg, #EFE8DA 0%, #E4DAC6 38%, #D8CBB3 72%, #CEC0A5 100%)',
      }}
    >
      {/* Static GPU-cached antique parchment scroll SVG */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <defs>
          {/* Fine cotton parchment paper grain */}
          <pattern
            id={grainPatternId}
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1.6" cy="2.1" r="0.38" fill="rgba(116,96,68,0.08)" />
            <circle cx="5.2" cy="3.6" r="0.45" fill="rgba(255,250,238,0.22)" />
            <circle cx="3.1" cy="6.4" r="0.34" fill="rgba(128,108,78,0.07)" />
            <ellipse cx="6.8" cy="1.4" rx="0.7" ry="0.24" fill="rgba(148,126,92,0.06)" />
          </pattern>
          {/* Classical aged sepia ink-wash weathering along top scroll edge */}
          <linearGradient id={topWashId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(132,102,68,0.34)" />
            <stop offset="10%" stopColor="rgba(164,132,88,0.14)" />
            <stop offset="28%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <radialGradient id={vignetteGradId} cx="50%" cy="50%" r="72%">
            <stop offset="0%" stopColor="rgba(255,250,238,0.16)" />
            <stop offset="76%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(104,84,56,0.24)" />
          </radialGradient>
        </defs>

        {/* Soft watercolor terrain patches */}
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

        {/* Delicate sepia ink-wash horizontal brush streaks across parchment */}
        {!isNavalMap && (
          <g opacity="0.16">
            <path d="M-4 8 Q28 4 64 11 T104 6" fill="none" stroke="#9B7C52" strokeWidth="4.8" strokeLinecap="round" />
            <path d="M46 -2 Q68 6 98 14" fill="none" stroke="#5A4E3C" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M-5 86 Q34 80 74 89 T106 83" fill="none" stroke="#B6A07C" strokeWidth="5.2" strokeLinecap="round" />
          </g>
        )}

        {/* Cotton parchment paper grain */}
        <rect x="0" y="0" width="100" height="100" fill={`url(#${grainPatternId})`} opacity="0.95" />

        {/* Subtle celadon wave ripples on river-heavy/naval maps */}
        {(isNavalMap || riverRatio > 0.25) && (
          <g opacity={isNavalMap ? '0.52' : '0.24'}>
            <path d="M0 18 Q25 15 50 19 T100 17" fill="none" stroke="rgba(244,250,252,0.58)" strokeWidth="0.4" />
            <path d="M0 42 Q28 39 52 44 T100 41" fill="none" stroke="rgba(244,250,252,0.48)" strokeWidth="0.36" />
            <path d="M0 68 Q22 65 48 70 T100 67" fill="none" stroke="rgba(244,250,252,0.52)" strokeWidth="0.4" />
          </g>
        )}

        {/* Chamfered carved stone/parchment inner tile bevels matching the reference screenshot */}
        {chamferPaths && (
          <>
            <path
              d={chamferPaths}
              fill="none"
              stroke="rgba(166, 150, 124, 0.36)"
              strokeWidth="0.28"
            />
            <path
              d={chamferPaths}
              fill="none"
              stroke="rgba(255, 250, 240, 0.56)"
              strokeWidth="0.16"
            />
          </>
        )}

        {/* Crisp ultra-fine outer tile divider lines */}
        {gridLinePaths && (
          <path
            d={gridLinePaths}
            fill="none"
            stroke="rgba(128, 112, 86, 0.28)"
            strokeWidth="0.16"
          />
        )}

        {/* Top sepia scroll weathering wash & soft warm vignette */}
        <rect x="0" y="0" width="100" height="100" fill={`url(#${topWashId})`} />
        <rect x="0" y="0" width="100" height="100" fill={`url(#${vignetteGradId})`} />
      </svg>
    </div>
  );
});
