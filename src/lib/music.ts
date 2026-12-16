/**
 * Background music: "Jingle Bells" (James Lord Pierpont, 1857, public domain),
 * synthesized live as a soft music box with a gentle bass and sleigh bells.
 * No audio files, nothing downloaded.
 */

const KEY = "tinsel-booth-music";
const BPM = 128;
const BEAT = 60 / BPM;
const VOLUME = 0.16;

const N: Record<string, number> = {
  C3: 130.81, F3: 174.61, G3: 196.0, D3: 146.83,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
};

/** [note, beats] — the chorus, twice (second ending resolves home). */
const VERSE_A: [string, number][] = [
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5],
  ["E5", 4],
  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
];
const MELODY: [string, number][] = [
  ...VERSE_A,
  ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1],
  ["D5", 2], ["G5", 2],
  ...VERSE_A,
  ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1],
  ["C5", 4],
];
/** One bass root per bar (16 bars). */
const BASS = ["C3", "C3", "C3", "C3", "F3", "C3", "D3", "G3", "C3", "C3", "C3", "C3", "F3", "C3", "G3", "C3"];
const LOOP_BEATS = BASS.length * 4;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: number | null = null;
let nextLoop = 0;
let playing = false;
const listeners = new Set<(on: boolean) => void>();

function prefersOn(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    document.addEventListener("visibilitychange", () => {
      if (!ctx || !playing) return;
      if (document.hidden) void ctx.suspend();
      else void ctx.resume();
    });
  }
  return ctx;
}

function musicBox(a: AudioContext, freq: number, t: number, dur: number) {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, dur * 1.6));
  g.connect(master!);
  for (const [mult, type, vol] of [
    [1, "triangle", 0.8],
    [2, "sine", 0.25],
    [4.02, "sine", 0.06],
  ] as const) {
    const o = a.createOscillator();
    const og = a.createGain();
    o.type = type;
    o.frequency.value = freq * mult;
    og.gain.value = vol;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + Math.max(0.55, dur * 1.7));
  }
}

function bass(a: AudioContext, freq: number, t: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + BEAT * 1.8);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + BEAT * 2);
}

let bellBuffer: AudioBuffer | null = null;
function bell(a: AudioContext, t: number, vol: number) {
  if (!bellBuffer) {
    const len = Math.floor(a.sampleRate * 0.12);
    bellBuffer = a.createBuffer(1, len, a.sampleRate);
    const d = bellBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  const s = a.createBufferSource();
  s.buffer = bellBuffer;
  const f = a.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = 7000;
  const g = a.createGain();
  g.gain.value = vol;
  s.connect(f).connect(g).connect(master!);
  s.start(t);
}

function scheduleLoop(a: AudioContext, start: number) {
  let beat = 0;
  for (const [note, len] of MELODY) {
    musicBox(a, N[note], start + beat * BEAT, len * BEAT);
    beat += len;
  }
  BASS.forEach((n, bar) => {
    bass(a, N[n], start + bar * 4 * BEAT);
    bass(a, N[n] * 1.5, start + (bar * 4 + 2) * BEAT);
  });
  for (let b = 0; b < LOOP_BEATS; b++) {
    bell(a, start + b * BEAT, 0.22);
    bell(a, start + (b + 0.5) * BEAT, 0.1);
  }
}

function tick() {
  const a = ctx;
  if (!a || !playing) return;
  // keep one loop queued ahead of the playhead
  while (nextLoop < a.currentTime + 2) {
    scheduleLoop(a, nextLoop);
    nextLoop += LOOP_BEATS * BEAT;
  }
}

function emit() {
  listeners.forEach((fn) => fn(playing));
}

export const music = {
  isPlaying: () => playing,
  prefersOn,
  subscribe(fn: (on: boolean) => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  /** Must be called from a click/tap so the browser allows audio. `delay` (s) lets a sound effect play first. */
  start(delay = 0) {
    const a = audio();
    if (!a || playing) return;
    playing = true;
    void a.resume();
    // fresh context time each start so stopped loops never replay
    const t0 = a.currentTime + 0.15 + delay;
    nextLoop = t0;
    master!.gain.cancelScheduledValues(a.currentTime);
    master!.gain.setValueAtTime(0.0001, t0);
    master!.gain.exponentialRampToValueAtTime(VOLUME, t0 + 1.5);
    tick();
    timer = window.setInterval(tick, 500);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    emit();
  },
  stop() {
    if (!ctx || !playing) return;
    playing = false;
    if (timer !== null) window.clearInterval(timer);
    timer = null;
    const a = ctx;
    master!.gain.cancelScheduledValues(a.currentTime);
    master!.gain.setValueAtTime(master!.gain.value, a.currentTime);
    master!.gain.linearRampToValueAtTime(0, a.currentTime + 0.4);
    // drop everything already queued by swapping in a fresh output
    const old = master!;
    window.setTimeout(() => old.disconnect(), 450);
    master = a.createGain();
    master.gain.value = 0;
    master.connect(a.destination);
    try {
      localStorage.setItem(KEY, "0");
    } catch {
      /* ignore */
    }
    emit();
  },
  toggle() {
    if (playing) music.stop();
    else music.start();
  },
};
