/* Tiny WebAudio engine — no audio files needed.
   • sfx.*       → short sound effects for interactions
   • startMusic  → generative music-box style loops (background + playlist fallback)
   Audio only starts after a user gesture, and music NEVER autoplays. */

let ctx = null;
let master = null;
let sfxEnabled = true;
let bus = null;
let timer = null;
let current = null;
let step = 0;
let nextTime = 0;
let endCb = null;

const midi = (n) => 440 * 2 ** ((n - 69) / 12);

function ensure() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export const unlockAudio = () => ensure();
export const setSfxEnabled = (v) => {
  sfxEnabled = v;
};

function tone(freq, t, dur, { type = 'sine', vol = 0.1, attack = 0.012, out, detune = 0 } = {}) {
  const c = ctx;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(out || master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur, vol, freq) {
  const c = ctx;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start();
}

function seq(notes, gap, opts = {}) {
  if (!sfxEnabled) return;
  const c = ensure();
  if (!c) return;
  const t = c.currentTime;
  notes.forEach((n, i) => tone(midi(n), t + i * gap, opts.dur || 0.35, opts));
}

export const sfx = {
  click: () => seq([86], 0, { dur: 0.12, vol: 0.05, type: 'triangle' }),
  nav: () => seq([79, 84], 0.06, { dur: 0.18, vol: 0.05, type: 'triangle' }),
  sparkle: () => seq([88, 93, 97, 100], 0.07, { dur: 0.35, vol: 0.05 }),
  reveal: () => seq([72, 76, 79, 84], 0.09, { dur: 0.5, vol: 0.07, type: 'triangle' }),
  pop: () => {
    if (!sfxEnabled || !ensure()) return;
    noise(0.12, 0.35, 1200);
    seq([60], 0, { dur: 0.1, vol: 0.08 });
  },
  catch: () => seq([88, 95], 0.05, { dur: 0.15, vol: 0.06, type: 'triangle' }),
  gold: () => seq([84, 88, 91, 96], 0.05, { dur: 0.3, vol: 0.07 }),
  oops: () => seq([58, 53], 0.1, { dur: 0.25, vol: 0.07, type: 'sawtooth' }),
  win: () => seq([72, 76, 79, 84, 88, 91, 96], 0.1, { dur: 0.6, vol: 0.07, type: 'triangle' }),
  whoosh: () => {
    if (!sfxEnabled) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(260, t);
    o.frequency.exponentialRampToValueAtTime(980, t + 0.35);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.45);
  },
  blow: () => {
    if (!sfxEnabled || !ensure()) return;
    noise(0.9, 0.5, 700);
  },
  boom: () => {
    if (!sfxEnabled || !ensure()) return;
    noise(0.5, 0.35, 220);
  },
  crack: () => {
    if (!sfxEnabled || !ensure()) return;
    noise(0.08, 0.5, 2400);
  },
};

/* ───────────── generative music ───────────── */
export const patterns = {
  bg: {
    bpm: 66, loops: 999, wave: 'sine',
    chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]],
    arp: [0, 1, 2, 3, 2, 1, 2, 1], mel: [3, -1, -1, 2, -1, 3, -1, -1],
  },
  lullaby: {
    bpm: 58, loops: 3, wave: 'sine',
    chords: [[57, 60, 64, 67], [53, 57, 60, 64], [60, 64, 67, 71], [55, 59, 62, 65]],
    arp: [0, 2, 1, 3, 1, 2, 1, 0], mel: [-1, 3, -1, 2, -1, 1, 2, -1],
  },
  dreamy: {
    bpm: 72, loops: 3, wave: 'triangle',
    chords: [[62, 65, 69, 72], [58, 62, 65, 69], [55, 58, 62, 65], [57, 61, 64, 67]],
    arp: [0, 1, 2, 3, 3, 2, 1, 2], mel: [3, -1, 2, -1, 3, 3, -1, 1],
  },
  sparkle: {
    bpm: 104, loops: 5, wave: 'triangle',
    chords: [[60, 64, 67, 72], [65, 69, 72, 76], [67, 71, 74, 79], [60, 64, 67, 72]],
    arp: [0, 2, 1, 3, 0, 2, 1, 3], mel: [3, 2, -1, 3, 1, -1, 2, 3],
  },
  sunrise: {
    bpm: 84, loops: 4, wave: 'sine',
    chords: [[64, 67, 71, 74], [60, 64, 67, 71], [62, 66, 69, 73], [59, 63, 66, 71]],
    arp: [0, 1, 2, 3, 2, 3, 2, 1], mel: [2, -1, 3, 2, -1, 3, 1, -1],
  },
};

const stepDur = () => 60 / current.bpm / 2;
export const totalSteps = (p) => p.chords.length * 8 * p.loops;
export const trackSeconds = (p) => (totalSteps(p) * 60) / p.bpm / 2;
export const getStep = () => step;

function playStep(s, t) {
  const p = current;
  const chord = p.chords[Math.floor(s / 8) % p.chords.length];
  const i = s % 8;
  const dur = stepDur();
  if (i === 0) {
    tone(midi(chord[0] - 12), t, dur * 7.5, { type: 'sine', vol: 0.09, attack: 0.08, out: bus });
    chord.slice(1).forEach((n) => tone(midi(n), t, dur * 7, { type: 'sine', vol: 0.025, attack: 0.5, out: bus }));
  }
  tone(midi(chord[p.arp[i]] + 12), t, dur * 3.2, { type: p.wave, vol: 0.05, out: bus });
  const m = p.mel[i];
  if (m >= 0) tone(midi(chord[m] + 24), t, dur * 3, { type: 'triangle', vol: 0.035, out: bus, detune: 4 });
}

function schedule() {
  if (!ctx || !current) return;
  while (nextTime < ctx.currentTime + 0.35) {
    if (step >= totalSteps(current)) {
      const cb = endCb;
      stopMusic();
      cb?.();
      return;
    }
    playStep(step, nextTime);
    nextTime += stepDur();
    step++;
  }
}

export function startMusic(name = 'bg', { fromStep = 0, onEnd, volume = 1 } = {}) {
  stopMusic(true);
  const c = ensure();
  if (!c) return;
  current = patterns[name] || patterns.bg;
  endCb = onEnd || null;
  step = fromStep;
  bus = c.createGain();
  bus.gain.value = volume;
  bus.connect(master);
  nextTime = c.currentTime + 0.1;
  timer = setInterval(schedule, 120);
  schedule();
}

export function stopMusic(instant = false) {
  if (timer) clearInterval(timer);
  timer = null;
  current = null;
  endCb = null;
  if (bus && ctx) {
    const b = bus;
    try {
      b.gain.cancelScheduledValues(ctx.currentTime);
      b.gain.setValueAtTime(b.gain.value, ctx.currentTime);
      b.gain.linearRampToValueAtTime(0, ctx.currentTime + (instant ? 0.05 : 0.5));
    } catch {
      /* ignore */
    }
    setTimeout(() => {
      try {
        b.disconnect();
      } catch {
        /* ignore */
      }
    }, 1500);
  }
  bus = null;
}
