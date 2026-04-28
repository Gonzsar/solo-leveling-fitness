import { useSettingsStore } from '../store/settingsStore';

// Synthesized sounds via Web Audio API. No external .mp3 files required.
// Each sound builds a short envelope of oscillators + gain ramps for the
// "Solo Leveling System" feel: cyan tap, crystal chime, epic fanfare.

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctx();
    } catch {
      return null;
    }
  }
  return ctx;
}

// Resume audio context on first user interaction (browsers gate audio behind gesture)
let resumed = false;
function ensureResumed() {
  const c = getCtx();
  if (c && !resumed && c.state === 'suspended') {
    c.resume().catch(() => {});
    resumed = true;
  }
}

if (typeof window !== 'undefined') {
  const onFirst = () => {
    ensureResumed();
    window.removeEventListener('pointerdown', onFirst);
    window.removeEventListener('keydown', onFirst);
  };
  window.addEventListener('pointerdown', onFirst);
  window.addEventListener('keydown', onFirst);
}

// Build a single tone with envelope. Frequency in Hz, duration in seconds.
function tone(
  freq: number,
  durationSec: number,
  type: OscillatorType,
  vol: number,
  startOffset = 0,
) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + startOffset;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + durationSec + 0.05);
}

// Frequency sweep (rising/falling) — for swooshes
function sweep(
  fromHz: number,
  toHz: number,
  durationSec: number,
  type: OscillatorType,
  vol: number,
  startOffset = 0,
) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + startOffset;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(fromHz, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(toHz, 1), t0 + durationSec);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + durationSec + 0.05);
}

// Filtered noise burst — for impacts / boss appears
function noise(durationSec: number, vol: number, startOffset = 0) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + startOffset;
  const buffer = c.createBuffer(1, c.sampleRate * durationSec, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource();
  const gain = c.createGain();
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 800;
  src.buffer = buffer;
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(t0);
}

function masterVol(): number {
  const enabled = useSettingsStore.getState().settings?.soundsEnabled ?? true;
  return enabled ? 0.4 : 0;
}

export function preloadSounds() {
  // Force AudioContext creation early so first-real-sound has zero startup lag.
  // No file fetching needed since sounds are synthesized.
  getCtx();
}

type SoundName =
  | 'tap'
  | 'mission'
  | 'achievement-bronze'
  | 'achievement-silver'
  | 'achievement-gold'
  | 'achievement-platinum'
  | 'level-up'
  | 'rank-up'
  | 'boss-appear'
  | 'boss-slain';

export function playSound(name: SoundName) {
  ensureResumed();
  const v = masterVol();
  if (v === 0) return;
  switch (name) {
    case 'tap': {
      tone(880, 0.08, 'sine', v * 0.5);
      break;
    }
    case 'mission': {
      tone(660, 0.15, 'sine', v * 0.6);
      tone(990, 0.18, 'sine', v * 0.5, 0.06);
      break;
    }
    case 'achievement-bronze': {
      tone(523, 0.18, 'sine', v * 0.6);
      tone(659, 0.22, 'sine', v * 0.5, 0.08);
      break;
    }
    case 'achievement-silver': {
      tone(523, 0.18, 'sine', v * 0.6);
      tone(659, 0.18, 'sine', v * 0.55, 0.08);
      tone(784, 0.25, 'sine', v * 0.5, 0.16);
      break;
    }
    case 'achievement-gold': {
      // Crystal arpeggio C-E-G-C
      tone(523, 0.2, 'sine', v * 0.65);
      tone(659, 0.2, 'sine', v * 0.6, 0.08);
      tone(784, 0.22, 'sine', v * 0.55, 0.16);
      tone(1046, 0.4, 'sine', v * 0.5, 0.24);
      sweep(2000, 4000, 0.25, 'sine', v * 0.2, 0.1);
      break;
    }
    case 'achievement-platinum': {
      tone(523, 0.2, 'sine', v * 0.65);
      tone(659, 0.2, 'sine', v * 0.6, 0.08);
      tone(784, 0.2, 'sine', v * 0.55, 0.16);
      tone(1046, 0.2, 'sine', v * 0.55, 0.24);
      tone(1318, 0.5, 'sine', v * 0.55, 0.32);
      sweep(2000, 6000, 0.4, 'sine', v * 0.25, 0.1);
      break;
    }
    case 'level-up': {
      // Rising 5-note flourish
      tone(523, 0.12, 'triangle', v * 0.6);
      tone(659, 0.12, 'triangle', v * 0.6, 0.1);
      tone(784, 0.12, 'triangle', v * 0.6, 0.2);
      tone(1046, 0.18, 'triangle', v * 0.65, 0.3);
      tone(1318, 0.5, 'sine', v * 0.6, 0.4);
      sweep(800, 3000, 0.3, 'sine', v * 0.2, 0.4);
      break;
    }
    case 'rank-up': {
      // Epic chord + bell + sweep
      tone(261, 0.6, 'sawtooth', v * 0.35);
      tone(329, 0.6, 'sawtooth', v * 0.3, 0.0);
      tone(392, 0.6, 'sawtooth', v * 0.3, 0.0);
      tone(523, 0.7, 'sine', v * 0.55, 0.05);
      tone(1046, 0.5, 'sine', v * 0.5, 0.4);
      sweep(400, 2500, 0.6, 'sine', v * 0.3, 0.0);
      noise(0.15, v * 0.15, 0);
      break;
    }
    case 'boss-appear': {
      sweep(220, 80, 0.8, 'sawtooth', v * 0.45);
      tone(110, 0.9, 'sawtooth', v * 0.3, 0.1);
      noise(0.3, v * 0.2, 0.4);
      break;
    }
    case 'boss-slain': {
      noise(0.1, v * 0.4);
      tone(523, 0.2, 'square', v * 0.5, 0.08);
      tone(659, 0.2, 'square', v * 0.5, 0.18);
      tone(784, 0.3, 'square', v * 0.55, 0.28);
      tone(1046, 0.6, 'sine', v * 0.6, 0.4);
      sweep(200, 2000, 0.6, 'sine', v * 0.25, 0.08);
      break;
    }
  }
}

export function vibrate(pattern: number | number[]) {
  const enabled = useSettingsStore.getState().settings?.vibrationEnabled ?? true;
  if (!enabled) return;
  if ('vibrate' in navigator) navigator.vibrate(pattern);
}
