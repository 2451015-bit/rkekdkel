// 2026 Upgraded Web Audio API tactical SFX & Pentatonic Ambient BGM synthesizer
// (No external audio assets required; compressor-protected, persistent preferences)

const STORAGE_MUTE_KEY = 'gunwoong_sfx_muted_v1';
const STORAGE_SFX_VOL_KEY = 'gunwoong_sfx_vol_v1';
const STORAGE_BGM_ON_KEY = 'gunwoong_bgm_on_v1';
const STORAGE_BGM_VOL_KEY = 'gunwoong_bgm_vol_v1';

function readBoolPref(key: string, fallback: boolean): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === '1' || raw === 'true') return true;
    if (raw === '0' || raw === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function writeBoolPref(key: string, value: boolean) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value ? '1' : '0');
    }
  } catch {
    // ignore storage errors
  }
}

function readNumPref(key: string, fallback: number): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw !== null) {
      const n = Number(raw);
      if (Number.isFinite(n)) return Math.max(0, Math.min(1, n));
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function writeNumPref(key: string, value: number) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, String(Math.max(0, Math.min(1, value))));
    }
  } catch {
    // ignore storage errors
  }
}

let audioCtx: AudioContext | null = null;
let sfxMasterGain: GainNode | null = null;
let sfxCompressor: DynamicsCompressorNode | null = null;
let bgmMasterGain: GainNode | null = null;
let bgmTimer: ReturnType<typeof setInterval> | null = null;
let bgmStep = 0;
let cachedNoiseBuffer: AudioBuffer | null = null;
let cachedNoiseSampleRate = 0;
let activeSfxVoices = 0;
const MAX_CONCURRENT_SFX_VOICES = 8;

let isMuted = readBoolPref(STORAGE_MUTE_KEY, false);
let sfxVolume = readNumPref(STORAGE_SFX_VOL_KEY, 0.8);
let isBgmEnabled = readBoolPref(STORAGE_BGM_ON_KEY, false);
let bgmVolume = readNumPref(STORAGE_BGM_VOL_KEY, 0.25);

export function setSoundMuted(muted: boolean) {
  const next = Boolean(muted);
  if (next === isMuted) {
    if (next) stopAmbientBgmLoop();
    return;
  }
  isMuted = next;
  writeBoolPref(STORAGE_MUTE_KEY, isMuted);
  if (sfxMasterGain && audioCtx) {
    sfxMasterGain.gain.setTargetAtTime(isMuted ? 0 : sfxVolume, audioCtx.currentTime, 0.02);
  }
  if (isMuted) {
    stopAmbientBgmLoop();
  } else if (isBgmEnabled) {
    startAmbientBgm();
  }
}

export function getSoundMuted(): boolean {
  return isMuted;
}

export function setSfxVolume(vol: number) {
  const next = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.8));
  if (Math.abs(next - sfxVolume) < 0.0001) return;
  sfxVolume = next;
  writeNumPref(STORAGE_SFX_VOL_KEY, sfxVolume);
  if (sfxMasterGain && audioCtx && !isMuted) {
    sfxMasterGain.gain.setTargetAtTime(sfxVolume, audioCtx.currentTime, 0.02);
  }
}

export function getSfxVolume(): number {
  return sfxVolume;
}

export function setBgmEnabled(enabled: boolean) {
  const next = Boolean(enabled);
  if (next === isBgmEnabled) {
    if (next && !isMuted && !bgmTimer) startAmbientBgm();
    else if (!next) stopAmbientBgmLoop();
    return;
  }
  isBgmEnabled = next;
  writeBoolPref(STORAGE_BGM_ON_KEY, isBgmEnabled);
  if (isBgmEnabled && !isMuted) {
    startAmbientBgm();
  } else {
    stopAmbientBgmLoop();
  }
}

export function getBgmEnabled(): boolean {
  return isBgmEnabled;
}

export function setBgmVolume(vol: number) {
  const next = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.25));
  if (Math.abs(next - bgmVolume) < 0.0001) return;
  bgmVolume = next;
  writeNumPref(STORAGE_BGM_VOL_KEY, bgmVolume);
  if (bgmMasterGain && audioCtx) {
    bgmMasterGain.gain.setTargetAtTime(isMuted || !isBgmEnabled ? 0 : bgmVolume * 0.35, audioCtx.currentTime, 0.08);
  }
}

export function getBgmVolume(): number {
  return bgmVolume;
}

function ensureAudioGraph(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();

    sfxCompressor = audioCtx.createDynamicsCompressor();
    sfxCompressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
    sfxCompressor.knee.setValueAtTime(18, audioCtx.currentTime);
    sfxCompressor.ratio.setValueAtTime(6, audioCtx.currentTime);
    sfxCompressor.attack.setValueAtTime(0.005, audioCtx.currentTime);
    sfxCompressor.release.setValueAtTime(0.14, audioCtx.currentTime);
    sfxCompressor.connect(audioCtx.destination);

    sfxMasterGain = audioCtx.createGain();
    sfxMasterGain.gain.setValueAtTime(isMuted ? 0 : sfxVolume, audioCtx.currentTime);
    sfxMasterGain.connect(sfxCompressor);

    bgmMasterGain = audioCtx.createGain();
    bgmMasterGain.gain.setValueAtTime(isMuted || !isBgmEnabled ? 0 : bgmVolume * 0.35, audioCtx.currentTime);
    bgmMasterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getContext(): AudioContext | null {
  if (isMuted) return null;
  return ensureAudioGraph();
}

export function unlockAudioOnGesture() {
  const ctx = ensureAudioGraph();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (isBgmEnabled && !isMuted && !bgmTimer) {
    startAmbientBgm();
  }
}

// D-minor East Asian pentatonic frequencies (guzheng / bamboo flute atmosphere)
const PENTATONIC_NOTES = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66, 349.23, 392.0, 440.0, 523.25];
const BGM_PHRASE = [5, 3, 2, 4, 5, 7, 6, 4, 3, 2, 0, 2, 3, 5, 4, 3];

function getReusableNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseSampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * 0.6));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  cachedNoiseSampleRate = sampleRate;
  return buffer;
}

function playKotoPluck(ctx: AudioContext, dest: AudioNode, freq: number, delay = 0, gainVal = 0.08, dur = 1.6) {
  const now = ctx.currentTime + delay;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = 'triangle';
  osc2.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * 2, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 4.5, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.4), now + dur * 0.8);

  gain.gain.setValueAtTime(0.0008, now);
  gain.gain.linearRampToValueAtTime(gainVal, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    try {
      osc1.disconnect();
      osc2.disconnect();
      filter.disconnect();
      gain.disconnect();
    } catch {
      // ignore disconnect errors
    }
  };
  osc1.onended = cleanup;

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + dur + 0.04);
  osc2.stop(now + dur + 0.04);
}

let bgmVisibilityBound = false;
let bgmPausedByVisibility = false;
let bgmTickFn: (() => void) | null = null;

function handleBgmVisibilityChange() {
  if (typeof document === 'undefined') return;
  if (document.hidden) {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
      bgmPausedByVisibility = true;
    }
  } else if (bgmPausedByVisibility && !isMuted && isBgmEnabled && bgmTickFn && !bgmTimer) {
    bgmPausedByVisibility = false;
    bgmTickFn();
    bgmTimer = setInterval(bgmTickFn, 950);
  }
}

export function startAmbientBgm() {
  if (typeof window === 'undefined' || isMuted || !isBgmEnabled) return;
  if (bgmTimer) return;
  const ctx = ensureAudioGraph();
  if (!ctx || !bgmMasterGain) return;

  bgmMasterGain.gain.setTargetAtTime(bgmVolume * 0.35, ctx.currentTime, 0.2);

  const tick = () => {
    if (isMuted || !isBgmEnabled || !audioCtx || !bgmMasterGain) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (audioCtx.state !== 'running') return;

    const noteIdx = BGM_PHRASE[bgmStep % BGM_PHRASE.length];
    const freq = PENTATONIC_NOTES[noteIdx] ?? 293.66;
    playKotoPluck(audioCtx, bgmMasterGain, freq, 0, 0.14, 1.9);

    // Soft drone root on every 4th beat
    if (bgmStep % 4 === 0) {
      playKotoPluck(audioCtx, bgmMasterGain, 73.42, 0.05, 0.11, 2.8);
    }
    // Delicate harmonic ornament on every 8th beat
    if (bgmStep % 8 === 3) {
      const ornament = PENTATONIC_NOTES[Math.min(PENTATONIC_NOTES.length - 1, noteIdx + 2)];
      playKotoPluck(audioCtx, bgmMasterGain, ornament, 0.38, 0.07, 1.3);
    }
    bgmStep += 1;
  };

  bgmTickFn = tick;
  if (!bgmVisibilityBound && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleBgmVisibilityChange);
    bgmVisibilityBound = true;
  }

  if (typeof document !== 'undefined' && document.hidden) {
    bgmPausedByVisibility = true;
    return;
  }

  bgmPausedByVisibility = false;
  tick();
  bgmTimer = setInterval(tick, 950);
}

function stopAmbientBgmLoop() {
  bgmPausedByVisibility = false;
  bgmTickFn = null;
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
  if (bgmMasterGain && audioCtx) {
    bgmMasterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
  }
}

export function stopAmbientBgm() {
  stopAmbientBgmLoop();
}

export type SfxKind =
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
  // 2026 expanded tactical RPG SFX palette
  | 'seal_stamp'
  | 'scroll_open'
  | 'coin_clink'
  | 'forge_hammer'
  | 'bow_twang'
  | 'shield_bash'
  | 'cavalry_charge'
  | 'turn_chime'
  | 'gacha_gold'
  | 'gacha_epic'
  | 'tab_switch'
  | 'equip'
  | 'error_thud'
  | 'buff_cast'
  | 'debuff_hex';

export function playSfx(kind: SfxKind) {
  const ctx = getContext();
  if (!ctx || !sfxMasterGain || ctx.state !== 'running') return;
  if (typeof document !== 'undefined' && document.hidden) return;

  const now = ctx.currentTime;
  const dest = sfxMasterGain;
  // Subtle organic micro-variation on rapid combat/UI taps
  const jitter = () => 1 + (Math.random() - 0.5) * 0.045;

  const tone = (
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.08,
    delay = 0
  ) => {
    if (activeSfxVoices >= MAX_CONCURRENT_SFX_VOICES) return;
    activeSfxVoices += 1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), now + delay);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + delay + duration);

    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(gainVal, now + delay + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

    osc.connect(gain);
    gain.connect(dest);
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      activeSfxVoices = Math.max(0, activeSfxVoices - 1);
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // ignore disconnect errors
      }
    };
    osc.onended = cleanup;
    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.025);
  };

  const noiseBurst = (duration: number, gainVal = 0.06, filterFreq = 900, delay = 0) => {
    if (activeSfxVoices >= MAX_CONCURRENT_SFX_VOICES) return;
    activeSfxVoices += 1;
    const buffer = getReusableNoiseBuffer(ctx);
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
    gain.connect(dest);
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      activeSfxVoices = Math.max(0, activeSfxVoices - 1);
      try {
        src.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // ignore disconnect errors
      }
    };
    src.onended = cleanup;
    src.start(now + delay, 0, Math.min(duration + 0.02, buffer.duration));
  };

  switch (kind) {
    case 'select': {
      const j = jitter();
      tone(520 * j, 640 * j, 0.065, 'sine', 0.055);
      break;
    }
    case 'tab_switch': {
      const j = jitter();
      tone(420 * j, 560 * j, 0.055, 'sine', 0.042);
      tone(630 * j, 680 * j, 0.06, 'triangle', 0.022, 0.025);
      break;
    }
    case 'move': {
      const j = jitter();
      tone(190 * j, 118 * j, 0.09, 'triangle', 0.085);
      break;
    }
    case 'hit': {
      const j = jitter();
      tone(210 * j, 75, 0.14, 'sawtooth', 0.08);
      tone(140 * j, 60, 0.12, 'square', 0.05, 0.02);
      noiseBurst(0.08, 0.05, 1100 * j, 0);
      break;
    }
    case 'clash': {
      const j = jitter();
      tone(780 * j, 320, 0.14, 'triangle', 0.08, 0);
      tone(1180 * j, 480, 0.12, 'sawtooth', 0.05, 0.015);
      noiseBurst(0.11, 0.08, 2200 * j, 0);
      break;
    }
    case 'bow_twang': {
      const j = jitter();
      tone(460 * j, 180, 0.16, 'triangle', 0.075, 0);
      noiseBurst(0.06, 0.045, 2900, 0.01);
      break;
    }
    case 'shield_bash': {
      tone(165, 52, 0.2, 'sine', 0.15, 0);
      tone(420, 140, 0.14, 'triangle', 0.07, 0.01);
      noiseBurst(0.1, 0.09, 680, 0);
      break;
    }
    case 'cavalry_charge': {
      tone(125, 48, 0.14, 'sine', 0.12, 0);
      tone(118, 44, 0.14, 'sine', 0.11, 0.09);
      tone(132, 50, 0.18, 'sine', 0.14, 0.18);
      noiseBurst(0.24, 0.08, 420, 0);
      break;
    }
    case 'crit':
      tone(150, 42, 0.28, 'sine', 0.16, 0);
      tone(380, 95, 0.24, 'sawtooth', 0.12, 0);
      tone(920, 260, 0.2, 'triangle', 0.1, 0.02);
      // Resonant bronze gong tail
      tone(246.94, 238, 0.42, 'sine', 0.09, 0.03);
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
      tone(146.83, 144, 0.65, 'sine', 0.12, 0.05);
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
    case 'buff_cast':
      playKotoPluck(ctx, dest, 293.66, 0, 0.07, 0.65);
      playKotoPluck(ctx, dest, 440.0, 0.06, 0.07, 0.72);
      playKotoPluck(ctx, dest, 587.33, 0.12, 0.08, 0.85);
      break;
    case 'debuff_hex':
      tone(310, 145, 0.28, 'sawtooth', 0.07, 0);
      tone(233, 110, 0.34, 'triangle', 0.065, 0.04);
      noiseBurst(0.18, 0.06, 520, 0);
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
      playKotoPluck(ctx, dest, 392.0, 0, 0.09, 0.55);
      playKotoPluck(ctx, dest, 493.88, 0.09, 0.09, 0.55);
      playKotoPluck(ctx, dest, 587.33, 0.18, 0.1, 0.75);
      playKotoPluck(ctx, dest, 783.99, 0.27, 0.11, 0.95);
      break;
    case 'victory':
      playKotoPluck(ctx, dest, 293.66, 0, 0.11, 0.9);
      playKotoPluck(ctx, dest, 369.99, 0.12, 0.11, 0.9);
      playKotoPluck(ctx, dest, 440.0, 0.24, 0.11, 0.95);
      playKotoPluck(ctx, dest, 587.33, 0.36, 0.13, 1.45);
      tone(146.83, 144, 0.7, 'sine', 0.1, 0.02);
      break;
    case 'defeat':
      tone(240, 190, 0.25, 'sawtooth', 0.06, 0);
      tone(190, 130, 0.35, 'triangle', 0.07, 0.18);
      break;
    case 'seal_stamp':
      tone(138, 42, 0.18, 'sine', 0.14, 0);
      tone(620, 480, 0.12, 'triangle', 0.055, 0.01);
      noiseBurst(0.06, 0.06, 520, 0);
      break;
    case 'scroll_open':
      noiseBurst(0.14, 0.055, 1900, 0);
      tone(340, 480, 0.1, 'sine', 0.038, 0.02);
      break;
    case 'coin_clink':
      tone(1320, 1420, 0.09, 'sine', 0.055, 0);
      tone(1760, 1840, 0.11, 'sine', 0.048, 0.045);
      break;
    case 'forge_hammer':
      tone(185, 58, 0.16, 'sine', 0.12, 0);
      tone(1280, 860, 0.19, 'triangle', 0.075, 0.008);
      noiseBurst(0.09, 0.08, 2600, 0);
      break;
    case 'turn_chime':
      playKotoPluck(ctx, dest, 523.25, 0, 0.065, 0.55);
      playKotoPluck(ctx, dest, 659.25, 0.07, 0.055, 0.6);
      break;
    case 'gacha_gold':
      playKotoPluck(ctx, dest, 440.0, 0, 0.09, 0.6);
      playKotoPluck(ctx, dest, 554.37, 0.08, 0.09, 0.65);
      playKotoPluck(ctx, dest, 659.25, 0.16, 0.1, 0.8);
      playKotoPluck(ctx, dest, 880.0, 0.24, 0.12, 1.15);
      break;
    case 'gacha_epic':
      tone(110, 40, 0.42, 'sine', 0.14, 0);
      playKotoPluck(ctx, dest, 293.66, 0.04, 0.1, 0.8);
      playKotoPluck(ctx, dest, 440.0, 0.12, 0.1, 0.9);
      playKotoPluck(ctx, dest, 587.33, 0.2, 0.11, 1.0);
      playKotoPluck(ctx, dest, 880.0, 0.28, 0.13, 1.35);
      break;
    case 'equip':
      tone(320, 480, 0.08, 'triangle', 0.07, 0);
      tone(640, 720, 0.09, 'sine', 0.055, 0.035);
      break;
    case 'error_thud':
      tone(160, 88, 0.16, 'sawtooth', 0.065, 0);
      tone(120, 68, 0.18, 'triangle', 0.06, 0.04);
      break;
  }
}
