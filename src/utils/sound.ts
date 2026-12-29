const MUTE_KEY = 'one_in_360man_muted';

let audioCtx: AudioContext | null = null;
let mutedCache: boolean | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted(): boolean {
  if (mutedCache !== null) return mutedCache;
  try {
    mutedCache = localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    mutedCache = false;
  }
  return mutedCache;
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  mutedCache = next;
  try {
    localStorage.setItem(MUTE_KEY, next ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  if (!next) {
    playTick();
  }
  return next;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delaySec = 0,
  endFreq?: number
) {
  if (isSoundMuted()) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delaySec;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Subtle crisp tap for quarter advance, tab switch, or choice select */
export function playTick() {
  tone(640, 0.055, 'triangle', 0.045, 0, 420);
}

/** Crisp double-chime for financial action / choice resolution */
export function playCash() {
  tone(587.33, 0.09, 'sine', 0.06, 0);
  tone(880, 0.14, 'sine', 0.06, 0.06);
}

/** Satisfying heavy thud + crisp slap for Japanese Hanko stamp */
export function playStamp() {
  tone(150, 0.12, 'sine', 0.14, 0, 52);
  tone(320, 0.045, 'triangle', 0.06, 0.01, 110);
}

/** Warm ascending fanfare for Stage Up, Milestones, or Good Ending */
export function playStageUp() {
  tone(523.25, 0.12, 'triangle', 0.065, 0);
  tone(659.25, 0.12, 'triangle', 0.065, 0.08);
  tone(783.99, 0.14, 'triangle', 0.07, 0.16);
  tone(1046.5, 0.28, 'sine', 0.075, 0.24);
}

/** Restrained alert pulse for macro shock or danger */
export function playAlert() {
  tone(280, 0.12, 'sawtooth', 0.04, 0, 220);
  tone(240, 0.16, 'sawtooth', 0.04, 0.13, 180);
}

/** Solemn muted chord for bankruptcy / closure ending */
export function playEndBad() {
  tone(311.13, 0.25, 'triangle', 0.06, 0, 293.66);
  tone(233.08, 0.42, 'sine', 0.065, 0.18, 196.0);
}
