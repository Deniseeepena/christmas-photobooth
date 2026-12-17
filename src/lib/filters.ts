import type { FilterId } from "./types";
import { ctx2d, makeCanvas } from "./canvas";

type OpType = "grayscale" | "sepia" | "saturate" | "brightness" | "contrast" | "hue-rotate";

export interface FilterOp {
  type: OpType;
  value: number;
}

export type TintBlend = "soft-light" | "overlay" | "screen" | "multiply" | "color";

export interface FilterTint {
  color: string;
  alpha: number;
  blend: TintBlend;
}

export interface FilterDef {
  id: FilterId;
  name: string;
  icon: string;
  ops: FilterOp[];
  tints?: FilterTint[];
  /** 0–1 darkness of the edges */
  vignette?: number;
  /** 0–1 film grain strength */
  grain?: number;
  /** 0–1 bloom strength */
  glow?: number;
}

const IDENTITY: Record<OpType, number> = {
  grayscale: 0,
  sepia: 0,
  saturate: 1,
  brightness: 1,
  contrast: 1,
  "hue-rotate": 0,
};

export const FILTERS: FilterDef[] = [
  { id: "original", name: "Original", icon: "✦", ops: [] },
  {
    id: "vintage",
    name: "Vintage Film",
    icon: "🎞️",
    ops: [
      { type: "sepia", value: 0.28 },
      { type: "contrast", value: 0.9 },
      { type: "brightness", value: 1.06 },
      { type: "saturate", value: 0.85 },
    ],
    tints: [{ color: "#f2c27a", alpha: 0.28, blend: "soft-light" }],
    vignette: 0.45,
    grain: 0.35,
  },
  {
    id: "boothbw",
    name: "Booth B&W",
    icon: "📷",
    ops: [
      { type: "grayscale", value: 1 },
      { type: "contrast", value: 1.35 },
      { type: "brightness", value: 1.05 },
    ],
    vignette: 0.5,
    grain: 0.45,
  },
  {
    id: "faded70s",
    name: "Faded 70s",
    icon: "🌼",
    ops: [
      { type: "sepia", value: 0.35 },
      { type: "saturate", value: 0.75 },
      { type: "contrast", value: 0.78 },
      { type: "brightness", value: 1.08 },
      { type: "hue-rotate", value: -6 },
    ],
    tints: [
      { color: "#ffb36b", alpha: 0.22, blend: "soft-light" },
      { color: "#3a2a1a", alpha: 0.28, blend: "screen" },
    ],
    vignette: 0.3,
    grain: 0.3,
  },
  {
    id: "instant",
    name: "Instant Film",
    icon: "🖼️",
    ops: [
      { type: "contrast", value: 0.88 },
      { type: "saturate", value: 0.9 },
      { type: "brightness", value: 1.06 },
    ],
    tints: [
      { color: "#3fd2c7", alpha: 0.16, blend: "soft-light" },
      { color: "#ffe0a8", alpha: 0.22, blend: "soft-light" },
      { color: "#2a3f4a", alpha: 0.22, blend: "screen" },
    ],
    vignette: 0.25,
    grain: 0.2,
  },
  {
    id: "tintype",
    name: "Tintype",
    icon: "🎩",
    ops: [
      { type: "grayscale", value: 1 },
      { type: "sepia", value: 0.55 },
      { type: "contrast", value: 1.25 },
      { type: "brightness", value: 0.94 },
    ],
    tints: [{ color: "#6b4a2a", alpha: 0.4, blend: "soft-light" }],
    vignette: 0.75,
    grain: 0.5,
  },
  {
    id: "toycamera",
    name: "Toy Camera",
    icon: "🧸",
    ops: [
      { type: "saturate", value: 1.5 },
      { type: "contrast", value: 1.3 },
      { type: "brightness", value: 1.02 },
    ],
    tints: [{ color: "#ffe066", alpha: 0.15, blend: "soft-light" }],
    vignette: 0.8,
    grain: 0.25,
  },
  {
    id: "bw",
    name: "Black & White",
    icon: "◐",
    ops: [
      { type: "grayscale", value: 1 },
      { type: "contrast", value: 1.18 },
      { type: "brightness", value: 1.03 },
    ],
    grain: 0.18,
  },
  {
    id: "warm",
    name: "Warm Christmas",
    icon: "🔥",
    ops: [
      { type: "sepia", value: 0.15 },
      { type: "saturate", value: 1.25 },
      { type: "hue-rotate", value: -8 },
      { type: "brightness", value: 1.04 },
    ],
    tints: [{ color: "#ff9a3c", alpha: 0.28, blend: "soft-light" }],
    vignette: 0.2,
  },
  {
    id: "cool",
    name: "Cool Winter",
    icon: "❄️",
    ops: [
      { type: "saturate", value: 0.88 },
      { type: "hue-rotate", value: 10 },
      { type: "brightness", value: 1.07 },
      { type: "contrast", value: 1.04 },
    ],
    tints: [{ color: "#79b4ff", alpha: 0.35, blend: "soft-light" }],
  },
  {
    id: "retro90s",
    name: "Retro 90s",
    icon: "📼",
    ops: [
      { type: "contrast", value: 1.2 },
      { type: "saturate", value: 1.45 },
      { type: "hue-rotate", value: -12 },
    ],
    tints: [
      { color: "#ff3d8b", alpha: 0.22, blend: "soft-light" },
      { color: "#2de0d0", alpha: 0.1, blend: "screen" },
    ],
    vignette: 0.25,
    grain: 0.3,
  },
  {
    id: "glow",
    name: "Soft Glow",
    icon: "🕯️",
    ops: [
      { type: "brightness", value: 1.08 },
      { type: "contrast", value: 0.92 },
      { type: "saturate", value: 1.1 },
    ],
    tints: [{ color: "#ffd9c2", alpha: 0.22, blend: "soft-light" }],
    glow: 0.55,
  },
  {
    id: "sepia",
    name: "Sepia",
    icon: "📜",
    ops: [
      { type: "sepia", value: 1 },
      { type: "contrast", value: 1.05 },
      { type: "brightness", value: 1.02 },
    ],
    vignette: 0.3,
    grain: 0.2,
  },
  {
    id: "dreamy",
    name: "Dreamy",
    icon: "☁️",
    ops: [
      { type: "brightness", value: 1.12 },
      { type: "saturate", value: 1.2 },
      { type: "contrast", value: 0.85 },
      { type: "hue-rotate", value: 8 },
    ],
    tints: [{ color: "#e6b8ff", alpha: 0.16, blend: "screen" }],
    glow: 0.4,
  },
  {
    id: "contrast",
    name: "High Contrast",
    icon: "⚡",
    ops: [
      { type: "contrast", value: 1.6 },
      { type: "saturate", value: 1.2 },
      { type: "brightness", value: 0.98 },
    ],
    vignette: 0.2,
  },
];

export const FILTER_MAP = Object.fromEntries(FILTERS.map((f) => [f.id, f])) as Record<
  FilterId,
  FilterDef
>;

function scaled(op: FilterOp, k: number): number {
  const id = IDENTITY[op.type];
  return id + (op.value - id) * k;
}

/** CSS filter string for the live preview — same functions the export pipeline implements. */
export function cssFilter(def: FilterDef, k: number): string {
  if (!def.ops.length || k <= 0) return "none";
  return def.ops
    .map((op) => {
      const v = scaled(op, k);
      return op.type === "hue-rotate" ? `hue-rotate(${v}deg)` : `${op.type}(${v})`;
    })
    .join(" ");
}

/* ---------- Colour matrices, per the W3C Filter Effects spec ---------- */

interface Affine {
  m: number[]; // 3x3 row-major
  o: number[]; // offsets (0–1)
}

function opMatrix(type: OpType, v: number): Affine {
  const zero = [0, 0, 0];
  switch (type) {
    case "grayscale": {
      const s = 1 - Math.min(1, Math.max(0, v));
      return {
        m: [
          0.2126 + 0.7874 * s, 0.7152 - 0.7152 * s, 0.0722 - 0.0722 * s,
          0.2126 - 0.2126 * s, 0.7152 + 0.2848 * s, 0.0722 - 0.0722 * s,
          0.2126 - 0.2126 * s, 0.7152 - 0.7152 * s, 0.0722 + 0.9278 * s,
        ],
        o: zero,
      };
    }
    case "sepia": {
      const s = 1 - Math.min(1, Math.max(0, v));
      return {
        m: [
          0.393 + 0.607 * s, 0.769 - 0.769 * s, 0.189 - 0.189 * s,
          0.349 - 0.349 * s, 0.686 + 0.314 * s, 0.168 - 0.168 * s,
          0.272 - 0.272 * s, 0.534 - 0.534 * s, 0.131 + 0.869 * s,
        ],
        o: zero,
      };
    }
    case "saturate": {
      const s = v;
      return {
        m: [
          0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
          0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
          0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
        ],
        o: zero,
      };
    }
    case "hue-rotate": {
      const a = (v * Math.PI) / 180;
      const c = Math.cos(a);
      const s = Math.sin(a);
      return {
        m: [
          0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
          0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
          0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
        ],
        o: zero,
      };
    }
    case "brightness":
      return { m: [v, 0, 0, 0, v, 0, 0, 0, v], o: zero };
    case "contrast": {
      const off = 0.5 - 0.5 * v;
      return { m: [v, 0, 0, 0, v, 0, 0, 0, v], o: [off, off, off] };
    }
  }
}

/* ---------- Grain + blur helpers ---------- */

let noiseTile: HTMLCanvasElement | null = null;
export function getNoiseTile(): HTMLCanvasElement {
  if (noiseTile) return noiseTile;
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = ctx2d(c);
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 128 + (Math.random() - 0.5) * 200;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  noiseTile = c;
  return c;
}

let noiseURL: string | null = null;
export function getNoiseDataURL(): string {
  if (!noiseURL) noiseURL = getNoiseTile().toDataURL("image/png");
  return noiseURL;
}

function blurredCopy(src: HTMLCanvasElement): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const a = makeCanvas(w / 6, h / 6);
  const b = makeCanvas(w / 14, h / 14);
  const actx = ctx2d(a);
  const bctx = ctx2d(b);
  actx.imageSmoothingQuality = "high";
  bctx.imageSmoothingQuality = "high";
  actx.drawImage(src, 0, 0, a.width, a.height);
  bctx.drawImage(a, 0, 0, b.width, b.height);
  actx.clearRect(0, 0, a.width, a.height);
  actx.drawImage(b, 0, 0, a.width, a.height);
  return a;
}

/** Draws the vignette exactly like the CSS `radial-gradient(ellipse at center, transparent 45%, …)` overlay. */
function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number, strength: number) {
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(1, h / w);
  const r = w / Math.SQRT2;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0.45, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -w / 2, w, w);
  ctx.restore();
}

/** Applies a filter to a raw photo and returns a new canvas. Runs entirely in the browser. */
export function applyFilter(src: HTMLCanvasElement, def: FilterDef, k: number): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const out = makeCanvas(w, h);
  const ctx = ctx2d(out);
  ctx.drawImage(src, 0, 0);
  if (def.id === "original" || k <= 0) return out;

  const mats = def.ops.map((op) => opMatrix(op.type, scaled(op, k)));
  if (mats.length) {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let p = 0; p < d.length; p += 4) {
      let r = d[p] / 255;
      let g = d[p + 1] / 255;
      let b = d[p + 2] / 255;
      for (let i = 0; i < mats.length; i++) {
        const { m, o } = mats[i];
        const nr = m[0] * r + m[1] * g + m[2] * b + o[0];
        const ng = m[3] * r + m[4] * g + m[5] * b + o[1];
        const nb = m[6] * r + m[7] * g + m[8] * b + o[2];
        r = nr < 0 ? 0 : nr > 1 ? 1 : nr;
        g = ng < 0 ? 0 : ng > 1 ? 1 : ng;
        b = nb < 0 ? 0 : nb > 1 ? 1 : nb;
      }
      d[p] = r * 255;
      d[p + 1] = g * 255;
      d[p + 2] = b * 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  if (def.glow) {
    const blur = blurredCopy(out);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = def.glow * k;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(blur, 0, 0, w, h);
    ctx.restore();
  }

  for (const t of def.tints ?? []) {
    ctx.save();
    ctx.globalCompositeOperation = t.blend;
    ctx.globalAlpha = t.alpha * k;
    ctx.fillStyle = t.color;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  if (def.vignette) drawVignette(ctx, w, h, def.vignette * k);

  if (def.grain) {
    const tile = getNoiseTile();
    const ts = Math.max(64, Math.round(128 * (w / 640)));
    ctx.save();
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = def.grain * k;
    for (let y = 0; y < h; y += ts) for (let x = 0; x < w; x += ts) ctx.drawImage(tile, x, y, ts, ts);
    ctx.restore();
  }

  return out;
}

/** A tiny festive scene used for filter swatches before any photos exist. */
export function makeSampleScene(): HTMLCanvasElement {
  const c = makeCanvas(160, 120);
  const ctx = ctx2d(c);
  const sky = ctx.createLinearGradient(0, 0, 0, 120);
  sky.addColorStop(0, "#27446e");
  sky.addColorStop(0.6, "#e7a37a");
  sky.addColorStop(1, "#f6d6a8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 160, 120);
  ctx.fillStyle = "#eef5fb";
  ctx.beginPath();
  ctx.moveTo(0, 95);
  ctx.quadraticCurveTo(60, 80, 160, 98);
  ctx.lineTo(160, 120);
  ctx.lineTo(0, 120);
  ctx.fill();
  const tree = (x: number, base: number, s: number) => {
    ctx.fillStyle = "#1f6b3a";
    for (let i = 0; i < 3; i++) {
      const y = base - i * s * 0.55;
      ctx.beginPath();
      ctx.moveTo(x - s * (0.9 - i * 0.2), y);
      ctx.lineTo(x, y - s * 0.9);
      ctx.lineTo(x + s * (0.9 - i * 0.2), y);
      ctx.fill();
    }
    ctx.fillStyle = "#ffd25a";
    ctx.beginPath();
    ctx.arc(x, base - s * 2.05, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
  };
  tree(56, 96, 26);
  tree(120, 98, 16);
  const dots: [number, number, string][] = [
    [48, 78, "#e63946"], [64, 70, "#ffd25a"], [52, 58, "#4fc3f7"], [62, 88, "#ff7eb6"], [44, 90, "#ffd25a"],
  ];
  for (const [x, y, col] of dots) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#c1272d";
  ctx.fillRect(86, 90, 18, 14);
  ctx.fillStyle = "#ffd25a";
  ctx.fillRect(93, 90, 4, 14);
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.5 + ((i * 37) % 10) / 20;
    ctx.beginPath();
    ctx.arc((i * 53) % 160, (i * 29) % 80, 1 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return c;
}

/** Downscales a canvas so it fits within maxW×maxH. */
export function shrink(src: HTMLCanvasElement, maxW: number, maxH: number): HTMLCanvasElement {
  const s = Math.min(1, maxW / src.width, maxH / src.height);
  const c = makeCanvas(src.width * s, src.height * s);
  const ctx = ctx2d(c);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
