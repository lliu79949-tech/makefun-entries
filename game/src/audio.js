// All sound for The Night Ferry is synthesised with WebAudio: river ambience, footsteps,
// the ferry bell, a gull, stove crackle and small UI chimes. No audio files, no network.

let ctx = null;
let master = null;
let ambienceNodes = null;
let muted = false;

/** Create the audio context on the first user gesture (browser autoplay rules). */
export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startAmbience();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
}

function noiseBuffer(seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Looping river wash and night wind, slowly breathing. */
function startAmbience() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(4);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.022;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  lfo.start();
  ambienceNodes = { src, gain };
}

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.15, slideTo = null, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env);
  env.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.2, gain = 0.12, freq = 900, q = 1, delay = 0, type = 'bandpass' } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(Math.max(0.1, dur));
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(env);
  env.connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, { type: 'triangle', dur: 0.07, gain: 0.06 }); },
  hover() { tone(880, { type: 'sine', dur: 0.05, gain: 0.02 }); },
  step(wood) {
    noiseBurst({ dur: 0.09, gain: 0.05, freq: wood ? 300 : 180, q: 2, type: 'lowpass' });
  },
  pickup() {
    tone(523, { type: 'triangle', dur: 0.14, gain: 0.1 });
    tone(784, { type: 'triangle', dur: 0.2, gain: 0.1, delay: 0.09 });
  },
  unlock() {
    noiseBurst({ dur: 0.06, gain: 0.14, freq: 2400, q: 6 });
    tone(196, { type: 'square', dur: 0.12, gain: 0.05, delay: 0.07 });
    noiseBurst({ dur: 0.1, gain: 0.1, freq: 500, delay: 0.12 });
  },
  doorCreak() {
    tone(140, { type: 'sawtooth', dur: 0.5, gain: 0.03, slideTo: 210 });
    noiseBurst({ dur: 0.4, gain: 0.03, freq: 700, q: 8 });
  },
  thump() {
    tone(72, { type: 'sine', dur: 0.3, gain: 0.3, slideTo: 48 });
    noiseBurst({ dur: 0.12, gain: 0.12, freq: 240, type: 'lowpass' });
  },
  crank() {
    for (let i = 0; i < 6; i++) {
      noiseBurst({ dur: 0.05, gain: 0.07, freq: 1200 + i * 90, q: 5, delay: i * 0.16 });
      tone(180 + i * 22, { type: 'triangle', dur: 0.1, gain: 0.04, delay: i * 0.16 });
    }
  },
  matchStrike() {
    noiseBurst({ dur: 0.22, gain: 0.14, freq: 3200, q: 0.8, type: 'highpass' });
    noiseBurst({ dur: 0.7, gain: 0.05, freq: 900, delay: 0.12 });
  },
  fizzle() {
    noiseBurst({ dur: 0.8, gain: 0.1, freq: 4200, q: 0.7, type: 'highpass' });
    tone(320, { type: 'sine', dur: 0.6, gain: 0.04, slideTo: 140 });
  },
  pour() {
    noiseBurst({ dur: 1.1, gain: 0.08, freq: 640, q: 2 });
    noiseBurst({ dur: 0.9, gain: 0.05, freq: 1100, q: 3, delay: 0.15 });
  },
  bell(times = 3) {
    for (let i = 0; i < times; i++) {
      const delay = i * 0.85;
      tone(659, { dur: 1.6, gain: 0.16, delay });
      tone(988, { dur: 1.1, gain: 0.07, delay });
      tone(1319, { dur: 0.7, gain: 0.045, delay });
      tone(1976, { dur: 0.4, gain: 0.02, delay });
    }
  },
  gullCry() {
    tone(1450, { type: 'sawtooth', dur: 0.34, gain: 0.028, slideTo: 980 });
    tone(1520, { type: 'sawtooth', dur: 0.3, gain: 0.024, slideTo: 1040, delay: 0.4 });
  },
  catPurr() {
    for (let i = 0; i < 8; i++) tone(58, { type: 'sine', dur: 0.09, gain: 0.1, delay: i * 0.11 });
  },
  crackle() {
    noiseBurst({ dur: 0.05, gain: 0.05, freq: 1800 + Math.random() * 1600, q: 4 });
  },
  splash() {
    noiseBurst({ dur: 0.5, gain: 0.1, freq: 800, q: 0.8 });
    noiseBurst({ dur: 0.35, gain: 0.06, freq: 1500, delay: 0.08 });
  },
  success() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.5, gain: 0.1, delay: i * 0.13 }));
  },
  dialogueBlip() { tone(440 + Math.random() * 60, { type: 'sine', dur: 0.04, gain: 0.015 }); },
};
