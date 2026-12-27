import React, { useEffect, useRef } from 'react';

export type VictoryRankGrade = 'S' | 'A' | 'B' | 'C';

export interface VictoryRankMeta {
  grade: VictoryRankGrade;
  title: string;
  subtitle: string;
  accentHex: string;
  glowHex: string;
  ringGradient: string;
  orbBg: string;
}

export function computeVictoryRankMeta(
  completedObjectives: number,
  totalObjectives: number,
  turnsTaken: number
): VictoryRankMeta {
  const safeTotal = Math.max(1, totalObjectives);
  const ratio = completedObjectives / safeTotal;

  if (completedObjectives >= safeTotal || (ratio >= 0.67 && turnsTaken <= 10)) {
    return {
      grade: 'S',
      title: '천하무쌍',
      subtitle: '대승 훈장',
      accentHex: '#FEF08A',
      glowHex: 'rgba(250, 204, 21, 0.85)',
      ringGradient: 'conic-gradient(from 0deg, #FEF08A, #F59E0B, #FFFFFF, #38BDF8, #F59E0B, #FEF08A)',
      orbBg: 'radial-gradient(circle at 32% 28%, #8A6A1E 0%, #3E2A0B 52%, #170F04 100%)',
    };
  }
  if (ratio >= 0.66 || turnsTaken <= 12) {
    return {
      grade: 'A',
      title: '전승 수훈',
      subtitle: '우수 전과',
      accentHex: '#6EE7B7',
      glowHex: 'rgba(52, 211, 153, 0.78)',
      ringGradient: 'conic-gradient(from 0deg, #A7F3D0, #10B981, #FEF08A, #34D399, #A7F3D0)',
      orbBg: 'radial-gradient(circle at 32% 28%, #216E50 0%, #103A2A 54%, #071913 100%)',
    };
  }
  if (ratio >= 0.33 || turnsTaken <= 16) {
    return {
      grade: 'B',
      title: '안정 승전',
      subtitle: '전공 달성',
      accentHex: '#7DD3FC',
      glowHex: 'rgba(56, 189, 248, 0.75)',
      ringGradient: 'conic-gradient(from 0deg, #BAE6FD, #0284C7, #FDE68A, #38BDF8, #BAE6FD)',
      orbBg: 'radial-gradient(circle at 32% 28%, #1F5B7A 0%, #0E3145 55%, #071620 100%)',
    };
  }
  return {
    grade: 'C',
    title: '고전 승리',
    subtitle: '승전 완료',
    accentHex: '#E5D3B3',
    glowHex: 'rgba(212, 168, 83, 0.6)',
    ringGradient: 'conic-gradient(from 0deg, #F5E6C8, #B88B3E, #E5D3B3, #8C6526, #F5E6C8)',
    orbBg: 'radial-gradient(circle at 32% 28%, #5D4B34 0%, #2A2015 56%, #120D08 100%)',
  };
}

export interface VictoryFireworkBurstRequest {
  id: number;
  xRatio: number; // 0..1 viewport width
  yRatio: number; // 0..1 viewport height
  intensity?: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
  willow: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
  drag: number;
  twinkle: boolean;
  trail: { x: number; y: number }[];
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

const PALETTES = [
  ['#FEF08A', '#FACC15', '#F59E0B', '#FFFBEB'], // Imperial Gold
  ['#6EE7B7', '#34D399', '#A7F3D0', '#FEF9C3'], // Jade Victory
  ['#FCA5A5', '#F87171', '#FDE68A', '#FFF1F2'], // Crimson Lantern
  ['#7DD3FC', '#38BDF8', '#E0F2FE', '#FEF08A'], // Azure Lightning
  ['#F5D0FE', '#E879F9', '#FDE047', '#FFFFFF'], // Royal Silk
];

const CONFETTI_COLORS = [
  '#FACC15',
  '#FEF08A',
  '#F59E0B',
  '#5ED098',
  '#38BDF8',
  '#FF7B6B',
  '#FFF7E6',
];

interface BattleVictoryFireworksProps {
  rankGrade: VictoryRankGrade;
  burstRequest?: VictoryFireworkBurstRequest | null;
}

/**
 * Full-screen HTML5 canvas fireworks, spark bursts, and golden ribbon confetti
 * celebrating battle victory and reward claiming. Pointer-events-none so modals
 * remain fully interactive.
 */
export const BattleVictoryFireworks: React.FC<BattleVictoryFireworksProps> = ({
  rankGrade,
  burstRequest,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spawnBurstRef = useRef<((x: number, y: number, intensity?: number) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: FireworkRocket[] = [];
    const sparks: SparkParticle[] = [];
    const confetti: ConfettiPiece[] = [];
    const MAX_SPARKS = 520;
    const MAX_CONFETTI = 110;

    const pickPalette = () => PALETTES[Math.floor(Math.random() * PALETTES.length)];

    const spawnBurst = (cx: number, cy: number, intensity = 1) => {
      const palette = pickPalette();
      const count = Math.round((rankGrade === 'S' ? 46 : rankGrade === 'A' ? 38 : 30) * intensity);
      const isWillow = Math.random() < 0.35;

      // Bright core flash ring via large fast-fading center sparks
      sparks.push({
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        alpha: 0.95,
        decay: 0.085,
        color: '#FFFBEB',
        size: 16 * intensity,
        gravity: 0,
        drag: 1,
        twinkle: false,
        trail: [],
      });

      for (let i = 0; i < count; i++) {
        if (sparks.length >= MAX_SPARKS) break;
        const baseAngle = (Math.PI * 2 * i) / count;
        const angle = baseAngle + (Math.random() - 0.5) * 0.14;
        const speed = (1.9 + Math.random() * 4.4) * intensity * (isWillow ? 0.85 : 1);
        const color = palette[Math.floor(Math.random() * palette.length)];
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: isWillow ? 0.0085 + Math.random() * 0.007 : 0.012 + Math.random() * 0.01,
          color,
          size: (isWillow ? 1.8 : 2.1) + Math.random() * 2.1,
          gravity: isWillow ? 0.055 : 0.042,
          drag: isWillow ? 0.962 : 0.972,
          twinkle: Math.random() < 0.45,
          trail: [{ x: cx, y: cy }],
        });
      }

      // Add a smaller inner golden ring for chrysanthemum depth
      if (intensity >= 0.9) {
        const innerCount = Math.round(14 * intensity);
        for (let i = 0; i < innerCount; i++) {
          if (sparks.length >= MAX_SPARKS) break;
          const angle = (Math.PI * 2 * i) / innerCount + 0.15;
          const speed = (1.1 + Math.random() * 1.6) * intensity;
          sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.018 + Math.random() * 0.01,
            color: '#FEF08A',
            size: 2 + Math.random() * 1.4,
            gravity: 0.03,
            drag: 0.965,
            twinkle: true,
            trail: [],
          });
        }
      }

      // Sprinkle golden confetti from high bursts
      const confCount = Math.round(12 * intensity);
      for (let i = 0; i < confCount; i++) {
        if (confetti.length >= MAX_CONFETTI) break;
        const angle = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * 3.2;
        confetti.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 1.5,
          w: 4 + Math.random() * 5,
          h: 2.5 + Math.random() * 3.5,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.22,
          flip: Math.random() * Math.PI,
          flipSpeed: 0.06 + Math.random() * 0.1,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          alpha: 0.95,
          life: 0,
          maxLife: 130 + Math.random() * 90,
        });
      }
    };

    const launchRocket = (xRatio?: number, yRatio?: number) => {
      const startX = width * (xRatio ?? 0.08 + Math.random() * 0.84);
      const targetY = height * (yRatio ?? 0.12 + Math.random() * 0.34);
      const color = pickPalette()[0];
      rockets.push({
        x: startX,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -(8.5 + Math.random() * 3.8),
        targetY,
        color,
        trail: [{ x: startX, y: height + 10 }],
        willow: Math.random() < 0.32,
      });
    };

    spawnBurstRef.current = spawnBurst;

    // Immediate opening grand salvo framing the victory modal
    const openingBursts: [number, number, number][] = [
      [0.18, 0.22, 1.15],
      [0.82, 0.20, 1.15],
      [0.50, 0.14, rankGrade === 'S' ? 1.35 : 1.1],
    ];
    const timeouts: number[] = [];
    openingBursts.forEach(([xr, yr, inten], idx) => {
      timeouts.push(
        window.setTimeout(() => {
          spawnBurst(width * xr, height * yr, inten);
        }, idx * 180)
      );
    });

    // Secondary flank salvo
    timeouts.push(
      window.setTimeout(() => {
        spawnBurst(width * 0.11, height * 0.52, 0.95);
        spawnBurst(width * 0.89, height * 0.48, 0.95);
      }, 620)
    );

    // Seed gentle top falling golden confetti
    for (let i = 0; i < (rankGrade === 'S' ? 42 : 28); i++) {
      confetti.push({
        x: Math.random() * width,
        y: -20 - Math.random() * (height * 0.4),
        vx: (Math.random() - 0.5) * 1.2,
        vy: 1.0 + Math.random() * 1.6,
        w: 4.5 + Math.random() * 5,
        h: 2.5 + Math.random() * 3.2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.14,
        flip: Math.random() * Math.PI,
        flipSpeed: 0.05 + Math.random() * 0.09,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        alpha: 0.9,
        life: 0,
        maxLife: 240 + Math.random() * 120,
      });
    }

    let rafId = 0;
    let frame = 0;
    const launchInterval = rankGrade === 'S' ? 44 : rankGrade === 'A' ? 58 : 74;

    const tick = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      if (frame % launchInterval === 0 && rockets.length < 4) {
        // Favor side flanks so fireworks frame the reward panel dramatically
        const leftSide = Math.random() < 0.5;
        const xRatio = leftSide
          ? 0.06 + Math.random() * 0.24
          : 0.70 + Math.random() * 0.24;
        const yRatio = 0.12 + Math.random() * 0.36;
        launchRocket(xRatio, yRatio);
        if (rankGrade === 'S' && Math.random() < 0.4) {
          launchRocket(0.32 + Math.random() * 0.36, 0.08 + Math.random() * 0.18);
        }
      }

      // Gentle ambient confetti replenishment
      if (frame % 18 === 0 && confetti.length < (rankGrade === 'S' ? 75 : 50)) {
        confetti.push({
          x: Math.random() * width,
          y: -12,
          vx: (Math.random() - 0.5) * 1.1,
          vy: 0.95 + Math.random() * 1.45,
          w: 4 + Math.random() * 4.5,
          h: 2.5 + Math.random() * 3,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.15,
          flip: Math.random() * Math.PI,
          flipSpeed: 0.04 + Math.random() * 0.08,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          alpha: 0.85,
          life: 0,
          maxLife: 240 + Math.random() * 110,
        });
      }

      // Update & draw rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08;

        if (r.trail.length >= 2) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let t = 1; t < r.trail.length; t++) {
            ctx.lineTo(r.trail[t].x, r.trail[t].y);
          }
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.8) {
          spawnBurst(r.x, r.y, r.willow ? 1.05 : 0.95);
          rockets.splice(i, 1);
        }
      }

      // Draw sparks with additive glow
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        if (p.size < 10) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 6) p.trail.shift();
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? 0.55 + Math.random() * 0.65 : 1;
        const drawAlpha = Math.max(0, Math.min(1, p.alpha * flicker));

        if (p.size >= 10) {
          // Core starburst flash
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
          grad.addColorStop(0, `rgba(255, 251, 235, ${drawAlpha * 0.85})`);
          grad.addColorStop(0.5, `rgba(250, 204, 21, ${drawAlpha * 0.35})`);
          grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        if (p.trail.length >= 2) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = drawAlpha * 0.45;
          ctx.lineWidth = Math.max(1, p.size * 0.65);
          ctx.stroke();
        }

        ctx.globalAlpha = drawAlpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Draw fluttering golden silk confetti
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.life += 1;
        c.x += c.vx + Math.sin(c.life * 0.04 + c.flip) * 0.45;
        c.y += c.vy;
        c.vx *= 0.99;
        c.vy = Math.min(2.6, c.vy + 0.015);
        c.angle += c.spin;
        c.flip += c.flipSpeed;

        const fade = c.life > c.maxLife - 45 ? Math.max(0, (c.maxLife - c.life) / 45) : 1;
        if (c.life >= c.maxLife || c.y > height + 24) {
          confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);
        ctx.scale(Math.cos(c.flip), 1);
        ctx.globalAlpha = c.alpha * fade;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      spawnBurstRef.current = null;
      window.cancelAnimationFrame(rafId);
      timeouts.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', resize);
    };
  }, [rankGrade]);

  // External burst trigger (e.g., clicking .battle-rank-orb or backdrop)
  useEffect(() => {
    if (!burstRequest || !spawnBurstRef.current) return;
    const x = window.innerWidth * burstRequest.xRatio;
    const y = window.innerHeight * burstRequest.yRatio;
    spawnBurstRef.current(x, y, burstRequest.intensity ?? 1.25);
  }, [burstRequest]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[51]"
    />
  );
};
