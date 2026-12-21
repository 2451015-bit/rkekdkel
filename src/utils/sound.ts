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
  kind:
    | 'select'
    | 'move'
    | 'hit'
    | 'crit'
    | 'skill'
    | 'combo'
    | 'heal'
    | 'levelup'
    | 'victory'
    | 'defeat'
    | 'war_drum'
    | 'horn'
    | 'clash'
    | 'explosion'
    | 'ultimate'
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

  const noiseBurst = (duration: number, gainVal = 0.06, filterFreq = 900, delay = 0) => {
    const sampleRate = ctx.sampleRate;
    const frameCount = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (frameCount * 0.35));
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now + delay);
    filter.Q.setValueAtTime(1.1, now + delay);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainVal, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now + delay);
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
      noiseBurst(0.08, 0.05, 1100, 0);
      break;
    case 'clash':
      tone(780, 320, 0.14, 'triangle', 0.08, 0);
      tone(1180, 480, 0.12, 'sawtooth', 0.05, 0.015);
      noiseBurst(0.11, 0.08, 2200, 0);
      break;
    case 'crit':
      tone(150, 42, 0.28, 'sine', 0.16, 0);
      tone(380, 95, 0.24, 'sawtooth', 0.12, 0);
      tone(920, 260, 0.2, 'triangle', 0.1, 0.02);
      noiseBurst(0.18, 0.12, 1850, 0);
      noiseBurst(0.12, 0.08, 620, 0.02);
      break;
    case 'explosion':
      tone(135, 28, 0.44, 'sawtooth', 0.15, 0);
      tone(92, 24, 0.48, 'sine', 0.18, 0.015);
      noiseBurst(0.38, 0.14, 380, 0);
      noiseBurst(0.24, 0.09, 1200, 0.02);
      break;
    case 'ultimate':
      tone(96, 30, 0.56, 'sine', 0.2, 0);
      tone(192, 54, 0.42, 'sawtooth', 0.12, 0.02);
      tone(587.33, 1174.66, 0.34, 'triangle', 0.11, 0.04);
      tone(880, 440, 0.38, 'sine', 0.08, 0.12);
      noiseBurst(0.32, 0.14, 520, 0.02);
      noiseBurst(0.22, 0.11, 2400, 0.05);
      break;
    case 'war_drum':
      tone(108, 46, 0.24, 'sine', 0.13, 0);
      tone(82, 40, 0.2, 'triangle', 0.08, 0);
      tone(112, 44, 0.28, 'sine', 0.14, 0.14);
      noiseBurst(0.07, 0.05, 320, 0);
      noiseBurst(0.09, 0.06, 320, 0.14);
      break;
    case 'horn':
      tone(196, 202, 0.48, 'sawtooth', 0.07, 0);
      tone(293.66, 296, 0.56, 'sawtooth', 0.06, 0.08);
      tone(98, 98, 0.52, 'triangle', 0.07, 0);
      break;
    case 'skill':
      tone(140, 48, 0.24, 'sine', 0.12, 0);
      tone(340, 680, 0.22, 'triangle', 0.1, 0);
      tone(520, 880, 0.26, 'sine', 0.08, 0.045);
      noiseBurst(0.16, 0.08, 1600, 0.02);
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
