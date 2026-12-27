// All audio is synthesized with WebAudio — no audio asset files exist yet.
// Music is a small generative loop (pad + bass + pluck) per mood; SFX are
// short oscillator/noise envelopes. The context is created lazily on the
// first user gesture, as browsers require.
import { loadSettings, onSettingsChange, updateSettings } from '../game/settings';
import type { Settings } from '../game/settings';

export type Mood = 'menu' | 'village' | 'zone' | 'boss';
export type SfxName =
  | 'click' | 'swing' | 'hit' | 'crit' | 'hurt' | 'jump' | 'dodge' | 'coin'
  | 'levelup' | 'potion' | 'craft' | 'quest' | 'door' | 'warn' | 'slam'
  | 'bossHit' | 'death' | 'win' | 'lose' | 'shoot' | 'fire' | 'gather';

export const midiToFreq = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12);

interface MoodDef {
  readonly bpm: number;
  readonly roots: readonly number[]; // one chord root (midi) per bar
  readonly minor: boolean;
  readonly pluckDensity: number; // 0..1 chance per eighth note
  readonly drum: boolean;
  readonly padGain: number;
}

export const MOODS: Readonly<Record<Mood, MoodDef>> = {
  menu: { bpm: 66, roots: [45, 41, 48, 43], minor: true, pluckDensity: 0.34, drum: false, padGain: 0.16 },
  village: { bpm: 78, roots: [50, 45, 46, 48], minor: false, pluckDensity: 0.42, drum: false, padGain: 0.13 },
  zone: { bpm: 84, roots: [43, 43, 41, 46], minor: true, pluckDensity: 0.3, drum: false, padGain: 0.15 },
  boss: { bpm: 112, roots: [40, 40, 43, 38], minor: true, pluckDensity: 0.55, drum: true, padGain: 0.12 },
};

const SCALE_MINOR = [0, 3, 5, 7, 10, 12, 15] as const;
const SCALE_DORIAN = [0, 2, 3, 7, 9, 12, 14] as const;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let mood: Mood | null = null;
let schedulerTimer = 0;
let nextStepAt = 0;
let step = 0;
let started = false;

const applyVolumes = (settings: Settings): void => {
  if (!ctx || !master || !musicGain || !sfxGain) return;
  const now = ctx.currentTime;
  master.gain.setTargetAtTime(settings.muted ? 0 : 1, now, 0.03);
  musicGain.gain.setTargetAtTime(settings.musicVolume * 0.9, now, 0.05);
  sfxGain.gain.setTargetAtTime(settings.sfxVolume, now, 0.03);
};

const ensureContext = (): AudioContext | null => {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }
  const Ctor = window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  master = ctx.createGain();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -18;
  master.connect(compressor).connect(ctx.destination);
  musicGain = ctx.createGain();
  sfxGain = ctx.createGain();
  musicGain.connect(master);
  sfxGain.connect(master);
  applyVolumes(loadSettings());
  if (mood) startScheduler();
  return ctx;
};

/** Install gesture unlock + settings/visibility wiring. Call once. */
export const initSound = (): void => {
  if (started) return;
  started = true;
  const unlock = (): void => { ensureContext(); };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  onSettingsChange(applyVolumes);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  });
};

export const toggleMute = (): boolean => {
  const next = updateSettings({ muted: !loadSettings().muted });
  ensureContext();
  return next.muted;
};

// --- music ---------------------------------------------------------------

const padChord = (root: number, minor: boolean, at: number, seconds: number, gainValue: number): void => {
  if (!ctx || !musicGain) return;
  const third = minor ? 3 : 4;
  for (const interval of [0, third, 7]) {
    for (const detune of [-6, 6]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = midiToFreq(root + 12 + interval);
      osc.detune.value = detune;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(gainValue / 3, at + seconds * 0.3);
      gain.gain.setValueAtTime(gainValue / 3, at + seconds * 0.7);
      gain.gain.linearRampToValueAtTime(0, at + seconds);
      osc.connect(filter).connect(gain).connect(musicGain);
      osc.start(at);
      osc.stop(at + seconds + 0.05);
    }
  }
};

const pluck = (midi: number, at: number, gainValue: number): void => {
  if (!ctx || !musicGain) return;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = midiToFreq(midi);
  const harmonic = ctx.createOscillator();
  harmonic.type = 'triangle';
  harmonic.frequency.value = midiToFreq(midi) * 2;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
  const harmonicGain = ctx.createGain();
  harmonicGain.gain.value = 0.25;
  osc.connect(gain).connect(musicGain);
  harmonic.connect(harmonicGain).connect(gain);
  osc.start(at); harmonic.start(at);
  osc.stop(at + 1); harmonic.stop(at + 1);
};

const bassNote = (midi: number, at: number, seconds: number): void => {
  if (!ctx || !musicGain) return;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = midiToFreq(midi);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.22, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain).connect(musicGain);
  osc.start(at);
  osc.stop(at + seconds + 0.05);
};

const drumHit = (at: number, strong: boolean): void => {
  if (!ctx || !musicGain) return;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(strong ? 120 : 90, at);
  osc.frequency.exponentialRampToValueAtTime(42, at + 0.16);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(strong ? 0.5 : 0.28, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
  osc.connect(gain).connect(musicGain);
  osc.start(at);
  osc.stop(at + 0.3);
};

// Deterministic pseudo-random so the melody feels composed, not random.
const patternValue = (index: number): number => {
  const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const scheduleStep = (index: number, at: number): void => {
  if (!mood) return;
  const def = MOODS[mood];
  const eighth = 60 / def.bpm / 2;
  const bar = Math.floor(index / 8) % def.roots.length;
  const root = def.roots[bar] ?? 45;
  const inBar = index % 8;
  if (inBar === 0) padChord(root, def.minor, at, eighth * 8, def.padGain);
  if (inBar === 0 || inBar === 4) bassNote(root, at, eighth * 3.5);
  if (def.drum && inBar % 2 === 0) drumHit(at, inBar === 0);
  const roll = patternValue(index * 3 + bar * 17);
  if (roll < def.pluckDensity) {
    const scale = def.minor ? SCALE_MINOR : SCALE_DORIAN;
    const degree = scale[Math.floor(patternValue(index * 7 + 1) * scale.length)] ?? 0;
    pluck(root + 24 + degree, at, 0.11);
  }
};

const startScheduler = (): void => {
  if (!ctx || schedulerTimer) return;
  nextStepAt = ctx.currentTime + 0.08;
  schedulerTimer = window.setInterval(() => {
    if (!ctx || !mood) return;
    const eighth = 60 / MOODS[mood].bpm / 2;
    while (nextStepAt < ctx.currentTime + 0.7) {
      scheduleStep(step, nextStepAt);
      step += 1;
      nextStepAt += eighth;
    }
  }, 200);
};

export const setMood = (next: Mood | null): void => {
  if (mood === next) return;
  mood = next;
  step = 0;
  if (ctx && mood) {
    nextStepAt = Math.max(nextStepAt, ctx.currentTime + 0.05);
    startScheduler();
  }
};

// --- SFX -----------------------------------------------------------------

interface ToneSpec {
  readonly from: number;
  readonly to?: number;
  readonly type?: OscillatorType;
  readonly seconds: number;
  readonly gain: number;
  readonly delay?: number;
}

const tone = (spec: ToneSpec): void => {
  if (!ctx || !sfxGain) return;
  const at = ctx.currentTime + (spec.delay ?? 0);
  const osc = ctx.createOscillator();
  osc.type = spec.type ?? 'sine';
  osc.frequency.setValueAtTime(spec.from, at);
  if (spec.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, spec.to), at + spec.seconds);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(spec.gain, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + spec.seconds);
  osc.connect(gain).connect(sfxGain);
  osc.start(at);
  osc.stop(at + spec.seconds + 0.05);
};

const noise = (seconds: number, filterFreq: number, gainValue: number, type: BiquadFilterType = 'bandpass', delay = 0): void => {
  if (!ctx || !sfxGain) return;
  const at = ctx.currentTime + delay;
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  source.connect(filter).connect(gain).connect(sfxGain);
  source.start(at);
};

let lastSfxAt = 0;
let lastSfxName: SfxName | null = null;

export const sfx = (name: SfxName): void => {
  if (!ctx || loadSettings().muted) return;
  // Throttle identical rapid-fire sounds (auto-combat hits) to avoid mush.
  const now = performance.now();
  if (name === lastSfxName && now - lastSfxAt < 70) return;
  lastSfxName = name;
  lastSfxAt = now;
  switch (name) {
    case 'click': tone({ from: 660, to: 520, type: 'triangle', seconds: 0.07, gain: 0.12 }); break;
    case 'swing': noise(0.14, 1800, 0.1); break;
    case 'hit': noise(0.09, 700, 0.16, 'lowpass'); tone({ from: 180, to: 90, seconds: 0.09, gain: 0.14 }); break;
    case 'crit': noise(0.12, 2400, 0.14); tone({ from: 880, to: 1320, type: 'square', seconds: 0.12, gain: 0.06 }); break;
    case 'hurt': tone({ from: 220, to: 110, type: 'sawtooth', seconds: 0.18, gain: 0.12 }); break;
    case 'jump': tone({ from: 300, to: 560, type: 'triangle', seconds: 0.16, gain: 0.08 }); break;
    case 'dodge': noise(0.18, 1200, 0.08); break;
    case 'coin': tone({ from: 1320, seconds: 0.08, gain: 0.09 }); tone({ from: 1760, seconds: 0.14, gain: 0.09, delay: 0.06 }); break;
    case 'levelup': [523, 659, 784, 1047].forEach((freq, i) => tone({ from: freq, type: 'triangle', seconds: 0.22, gain: 0.12, delay: i * 0.09 })); break;
    case 'potion': tone({ from: 420, to: 760, type: 'sine', seconds: 0.25, gain: 0.12 }); break;
    case 'craft': noise(0.08, 3200, 0.12, 'highpass'); tone({ from: 1560, seconds: 0.2, gain: 0.06, delay: 0.02 }); break;
    case 'quest': [659, 784, 988].forEach((freq, i) => tone({ from: freq, type: 'triangle', seconds: 0.2, gain: 0.11, delay: i * 0.1 })); break;
    case 'door': tone({ from: 90, to: 55, type: 'sawtooth', seconds: 0.7, gain: 0.1 }); noise(0.6, 300, 0.06, 'lowpass'); break;
    case 'warn': tone({ from: 196, type: 'square', seconds: 0.16, gain: 0.07 }); tone({ from: 196, type: 'square', seconds: 0.16, gain: 0.07, delay: 0.2 }); break;
    case 'slam': tone({ from: 110, to: 38, seconds: 0.4, gain: 0.4 }); noise(0.35, 220, 0.3, 'lowpass'); break;
    case 'bossHit': noise(0.1, 500, 0.18, 'lowpass'); tone({ from: 140, to: 70, seconds: 0.12, gain: 0.18 }); break;
    case 'death': tone({ from: 320, to: 60, type: 'triangle', seconds: 0.9, gain: 0.16 }); break;
    case 'win': [523, 659, 784, 1047, 1319].forEach((freq, i) => tone({ from: freq, type: 'triangle', seconds: 0.3, gain: 0.13, delay: i * 0.12 })); break;
    case 'lose': [392, 330, 262, 196].forEach((freq, i) => tone({ from: freq, type: 'triangle', seconds: 0.32, gain: 0.12, delay: i * 0.16 })); break;
    case 'shoot': noise(0.1, 2600, 0.08, 'highpass'); tone({ from: 900, to: 500, seconds: 0.1, gain: 0.05 }); break;
    case 'fire': noise(0.3, 600, 0.14, 'lowpass'); tone({ from: 200, to: 80, type: 'sawtooth', seconds: 0.28, gain: 0.07 }); break;
    case 'gather': noise(0.07, 900, 0.12, 'lowpass'); tone({ from: 240, to: 160, seconds: 0.07, gain: 0.08 }); break;
  }
};
