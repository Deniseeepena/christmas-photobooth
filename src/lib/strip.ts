import type { FrameId, Layout, Rect, ShotCount, StripText } from "./types";
import type { CanvasFonts } from "./fonts";
import { FRAME_MAP } from "./frames";
import { mulberry32 } from "./canvas";
import { rr } from "./draw";

/** Strip geometry in base units (~2"×6.3" print proportions). Exported at EXPORT_SCALE. */
export const STRIP = {
  W: 400,
  H: 1266,
  padX: 28,
  top: 36,
  photoW: 344,
  photoH: 258,
  gap: 16,
  footer: 150,
} as const;

export const EXPORT_SCALE = 3;

export interface Geometry {
  W: number;
  H: number;
  rects: Rect[];
  footer: Rect;
}

function stripGeometry(n: ShotCount = 4): Geometry {
  // a solo print gets one tall portrait photo; otherwise 4:3 photos stacked
  const ph = n === 1 ? 516 : STRIP.photoH;
  const rects = Array.from({ length: n }, (_, i) => ({
    x: STRIP.padX,
    y: STRIP.top + i * (ph + STRIP.gap),
    w: STRIP.photoW,
    h: ph,
  }));
  const fy = STRIP.top + n * ph + (n - 1) * STRIP.gap;
  return { W: STRIP.W, H: fy + STRIP.footer, rects, footer: { x: 0, y: fy, w: STRIP.W, h: STRIP.footer } };
}

/**
 * A square-ish card. 4 photos: 2×2. 3 photos: two on top, one centred below. 2 photos: side by side.
 * 1 photo: one big shot.
 * Every slot is 4:3 so nothing gets cropped hard.
 */
function gridGeometry(n: ShotCount = 4): Geometry {
  const W = 640;
  const pad = 30;
  const gap = 18;
  const top = 40;
  if (n === 1) {
    const w = W - pad * 2;
    const h = Math.round((w * 3) / 4);
    const fy = top + h;
    return { W, H: fy + STRIP.footer, rects: [{ x: pad, y: top, w, h }], footer: { x: 0, y: fy, w: W, h: STRIP.footer } };
  }
  const pw = (W - pad * 2 - gap) / 2;
  const ph = Math.round((pw * 3) / 4);
  const rects = Array.from({ length: n }, (_, i) => ({
    x: n === 3 && i === 2 ? (W - pw) / 2 : pad + (i % 2) * (pw + gap),
    y: top + Math.floor(i / 2) * (ph + gap),
    w: pw,
    h: ph,
  }));
  const rows = Math.ceil(n / 2);
  const fy = top + ph * rows + gap * (rows - 1);
  return { W, H: fy + STRIP.footer, rects, footer: { x: 0, y: fy, w: W, h: STRIP.footer } };
}

export const GEOMETRY: Record<Layout, Geometry> = { strip: stripGeometry(), grid: gridGeometry() };

/** Same layout without the caption footer: the bottom margin matches the top, like a real booth print. */
function withoutFooter(g: Geometry): Geometry {
  const top = g.rects[0].y;
  const fy = g.footer.y;
  return { ...g, H: fy + top, footer: { x: 0, y: fy, w: g.W, h: top } };
}
const CACHE = new Map<string, Geometry>();

/** The geometry a frame uses for a layout and photo count (1–4). */
export function geometryFor(layout: Layout, frame: FrameId, count: number = 4): Geometry {
  const n = (count >= 1 && count <= 3 ? count : 4) as ShotCount;
  const bare = !!FRAME_MAP[frame].noFooter;
  const key = `${layout}-${n}-${bare}`;
  let g = CACHE.get(key);
  if (!g) {
    g = layout === "grid" ? gridGeometry(n) : stripGeometry(n);
    if (bare) g = withoutFooter(g);
    CACHE.set(key, g);
  }
  return g;
}

/** Kept for code that only knows the classic strip. */
export const PHOTO_RECTS: Rect[] = GEOMETRY.strip.rects;
export const FOOTER: Rect = GEOMETRY.strip.footer;

export interface FrameEnv {
  W: number;
  H: number;
  rects: Rect[];
  footer: Rect;
  fonts: CanvasFonts;
  /** device pixels per base unit (for shadowBlur, which ignores transforms) */
  scale: number;
  rng: () => number;
  /** Background colour picked for the "Plain Color" frame. */
  color: string;
}

export interface RenderOptions {
  photos: (HTMLCanvasElement | null)[];
  frame: FrameId;
  layout?: Layout;
  text: StripText;
  fonts: CanvasFonts;
  scale: number;
  /** Background colour for the "Plain Color" frame. */
  color?: string;
}

function drawPlaceholder(ctx: CanvasRenderingContext2D, r: Rect, i: number) {
  const g = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  g.addColorStop(0, "#2d4a3a");
  g.addColorStop(1, "#1a2c22");
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = "rgba(255,255,255,.35)";
  ctx.font = `600 ${r.h * 0.3}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(i + 1), r.x + r.w / 2, r.y + r.h / 2);
}

/** Draws a photo to fill `r`, cropping the centre instead of stretching (like CSS object-fit: cover). */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLCanvasElement, r: Rect) {
  const target = r.w / r.h;
  let sw = img.width;
  let sh = img.height;
  if (sw / sh > target) sw = sh * target;
  else sh = sw / target;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, r.x, r.y, r.w, r.h);
}

/** Composes the full printed strip — frame artwork, filtered photos and text — onto `canvas`. */
export function renderStrip(canvas: HTMLCanvasElement, o: RenderOptions) {
  const theme = FRAME_MAP[o.frame];
  const geo = geometryFor(o.layout ?? "strip", o.frame, o.photos.length);
  canvas.width = Math.round(geo.W * o.scale);
  canvas.height = Math.round(geo.H * o.scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(o.scale, 0, 0, o.scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const env: FrameEnv = {
    W: geo.W,
    H: geo.H,
    rects: geo.rects,
    footer: geo.footer,
    fonts: o.fonts,
    scale: o.scale,
    rng: mulberry32(2026),
    color: o.color ?? "#f6c1cc",
  };

  ctx.save();
  theme.background(ctx, env);
  ctx.restore();

  geo.rects.forEach((r, i) => {
    ctx.save();
    theme.mat(ctx, r, i, env);
    ctx.restore();
    ctx.save();
    if (theme.photoRadius) {
      rr(ctx, r.x, r.y, r.w, r.h, theme.photoRadius);
      ctx.clip();
    }
    const p = o.photos[i];
    if (p) drawCover(ctx, p, r);
    else drawPlaceholder(ctx, r, i);
    ctx.restore();
    if (theme.afterPhoto) {
      ctx.save();
      theme.afterPhoto(ctx, r, i, env);
      ctx.restore();
    }
  });

  ctx.save();
  theme.decorate(ctx, env);
  ctx.restore();
  ctx.save();
  ctx.textAlign = "center";
  theme.text(ctx, env, o.text);
  ctx.restore();
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export function fmtDate(d: Date, style: "long" | "dots" | "short" | "words"): string {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  switch (style) {
    case "long":
      return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
    case "dots":
      return `${mm}.${dd}.${d.getFullYear()}`;
    case "short":
      return `${mm}-${dd}-${String(d.getFullYear()).slice(2)}`;
    case "words":
      return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  }
}
