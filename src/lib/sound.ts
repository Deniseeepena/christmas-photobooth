/** Tiny synthesized sound effects — no audio files needed. */

let ctx: AudioContext | null = null;
let muted = false;
const KEY = "tinsel-booth-muted";

if (typeof window !== "undefined") {
  try {
    muted = localStorage.getItem(KEY) === "1";
  } catch {
    /* storage unavailable */
  }
}

function ac(): AudioContext | null {
  if (typeof window === "undefined" || muted) return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + start;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(start: number, dur: number, freq: number, vol: number) {
  const a = ac();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(a.currentTime + start);
}

export const sound = {
  isMuted: () => muted,
  setMuted(m: boolean) {
    muted = m;
    try {
      localStorage.setItem(KEY, m ? "1" : "0");
    } catch {
      /* ignore */
    }
  },
  /** Call from a user gesture so mobile browsers allow audio. */
  unlock() {
    ac();
  },
  beep(n: number) {
    tone(n === 1 ? 1175 : 880, 0, 0.14, "sine", 0.12);
  },
  shutter() {
    noiseBurst(0, 0.05, 3200, 0.9);
    noiseBurst(0.07, 0.07, 1800, 0.7);
    tone(140, 0, 0.05, "square", 0.05);
  },
  chime() {
    [784, 988, 1175, 1568, 1976, 2349].forEach((f, i) => {
      tone(f, i * 0.09, 1.1, "triangle", 0.12);
      tone(f * 2, i * 0.09, 0.5, "sine", 0.035);
    });
  },
  pop() {
    tone(660, 0, 0.06, "sine", 0.05);
    tone(990, 0.03, 0.06, "sine", 0.04);
  },
  tada() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.6, "triangle", 0.08));
  },
};
