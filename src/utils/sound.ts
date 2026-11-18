// Lightweight Web Audio API tactical SFX synthesizer (no external assets required)

let audioCtx: AudioContext | null = null;
let isMuted = false;

export function setSoundMuted(muted: boolean) {
  isMuted = muted;
}

export function getSoundMuted(): boolean {
  return isMuted;
}

function getContext(): AudioContext | null {
  if (isMuted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSfx(
  kind: 'select' | 'move' | 'hit' | 'crit' | 'skill' | 'combo' | 'heal' | 'levelup' | 'victory' | 'defeat'
) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const tone = (
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.08,
    delay = 0
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + delay);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + delay + duration);

    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(gainVal, now + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.02);
  };

  switch (kind) {
    case 'select':
      tone(520, 640, 0.07, 'sine', 0.05);
      break;
    case 'move':
      tone(190, 120, 0.09, 'triangle', 0.08);
      break;
    case 'hit':
      tone(210, 75, 0.14, 'sawtooth', 0.08);
      tone(140, 60, 0.12, 'square', 0.05, 0.02);
      break;
    case 'crit':
      tone(340, 90, 0.2, 'sawtooth', 0.11);
      tone(660, 220, 0.16, 'triangle', 0.08, 0.03);
      break;
    case 'skill':
      tone(320, 580, 0.2, 'sine', 0.08);
      tone(480, 720, 0.22, 'triangle', 0.06, 0.05);
      break;
    case 'combo':
      tone(293.66, 440, 0.18, 'triangle', 0.09, 0);
      tone(440, 587.33, 0.22, 'triangle', 0.09, 0.08);
      tone(587.33, 880, 0.32, 'sine', 0.1, 0.16);
      break;
    case 'heal':
      tone(440, 554.37, 0.18, 'sine', 0.06, 0);
      tone(554.37, 659.25, 0.24, 'sine', 0.06, 0.08);
      break;
    case 'levelup':
      tone(392, 392, 0.12, 'triangle', 0.08, 0);
      tone(493.88, 493.88, 0.12, 'triangle', 0.08, 0.1);
      tone(587.33, 783.99, 0.3, 'sine', 0.1, 0.2);
      break;
    case 'victory':
      tone(261.63, 261.63, 0.16, 'triangle', 0.09, 0);
      tone(329.63, 329.63, 0.16, 'triangle', 0.09, 0.12);
      tone(392.0, 392.0, 0.16, 'triangle', 0.09, 0.24);
      tone(523.25, 523.25, 0.45, 'sine', 0.11, 0.36);
      break;
    case 'defeat':
      tone(240, 190, 0.25, 'sawtooth', 0.06, 0);
      tone(190, 130, 0.35, 'triangle', 0.07, 0.18);
      break;
  }
}
