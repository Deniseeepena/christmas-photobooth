/* Hand-drawn Christmas decorations for the canvas. All coordinates are in strip "base" units. */

import type { Rect } from "./types";

type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

export function rr(ctx: C, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

export function grow(r: Rect, d: number): Rect {
  return { x: r.x - d, y: r.y - d, w: r.w + d * 2, h: r.h + d * 2 };
}

export function circle(ctx: C, x: number, y: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

export function starPath(ctx: C, cx: number, cy: number, outer: number, inner: number, points = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function star(ctx: C, cx: number, cy: number, r: number, fill: string, stroke?: string) {
  starPath(ctx, cx, cy, r, r * 0.45);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = r * 0.12;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

/** Four-point twinkle. */
export function sparkle(ctx: C, cx: number, cy: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.fill();
}

export function snowflake(ctx: C, cx: number, cy: number, r: number, color: string, lw = r * 0.14, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(TAU / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.25, -r * 0.78);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.25, -r * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

export interface OrnamentOpts {
  stringLen?: number;
  stringColor?: string;
  band?: string;
  capColor?: string;
}

export function ornament(ctx: C, cx: number, cy: number, r: number, color: string, o: OrnamentOpts = {}) {
  const capH = r * 0.32;
  const top = cy - r - capH;
  if (o.stringLen) {
    ctx.strokeStyle = o.stringColor ?? "rgba(255,255,255,.7)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx, top - o.stringLen);
    ctx.lineTo(cx, top + 1);
    ctx.stroke();
  }
  // cap
  ctx.fillStyle = o.capColor ?? "#d9b45a";
  rr(ctx, cx - r * 0.3, top, r * 0.6, capH + 1, r * 0.08);
  ctx.fill();
  // ball
  const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
  g.addColorStop(0, "rgba(255,255,255,.85)");
  g.addColorStop(0.18, color);
  g.addColorStop(1, shade(color, -0.35));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fill();
  if (o.band) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.clip();
    ctx.fillStyle = o.band;
    ctx.fillRect(cx - r, cy - r * 0.14, r * 2, r * 0.28);
    ctx.globalAlpha = 0.6;
    for (let i = -2; i <= 2; i++) circle(ctx, cx + i * r * 0.42, cy + r * 0.42, r * 0.07, o.band);
    ctx.restore();
  }
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.38, cy - r * 0.38, r * 0.18, r * 0.1, -0.7, 0, TAU);
  ctx.fill();
}

/** Lighten (amt>0) or darken (amt<0) a hex colour. */
export function shade(hex: string, amt: number): string {
  const m = hex.replace("#", "");
  if (m.length !== 6) return hex;
  const n = parseInt(m, 16);
  const f = (c: number) => {
    const v = amt < 0 ? c * (1 + amt) : c + (255 - c) * amt;
    return Math.max(0, Math.min(255, Math.round(v)));
  };
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `rgb(${r},${g},${b})`;
}

function hollyLeaf(ctx: C, len: number, w: number, fill: string) {
  // leaf pointing along +x from the origin, with scalloped spiky edges
  const spikes = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let i = 1; i <= spikes; i++) {
    const x = (len * i) / spikes;
    const px = (len * (i - 0.5)) / spikes;
    const ww = w * Math.sin((Math.PI * i) / (spikes + 0.6));
    ctx.quadraticCurveTo(px, -w * 0.35, x, i === spikes ? 0 : -ww);
  }
  for (let i = spikes - 1; i >= 0; i--) {
    const x = (len * i) / spikes;
    const px = (len * (i + 0.5)) / spikes;
    const ww = w * Math.sin((Math.PI * i) / (spikes + 0.6));
    ctx.quadraticCurveTo(px, w * 0.35, x, i === 0 ? 0 : ww);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = shade(fill.startsWith("#") ? fill : "#2f7a3e", -0.35);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(len * 0.85, 0);
  ctx.strokeStyle = "rgba(255,255,255,.35)";
  ctx.lineWidth = 0.7;
  ctx.stroke();
}

export function holly(ctx: C, cx: number, cy: number, s: number, rot = 0, leaf = "#2f7a3e", berry = "#d62839") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const angles = [-2.5, -0.65, 0.55];
  angles.forEach((a, i) => {
    ctx.save();
    ctx.rotate(a);
    hollyLeaf(ctx, s, s * 0.36, i === 1 ? shade(leaf, 0.12) : leaf);
    ctx.restore();
  });
  const berries: [number, number][] = [
    [-s * 0.08, -s * 0.12],
    [s * 0.13, -s * 0.05],
    [0, s * 0.12],
  ];
  for (const [x, y] of berries) {
    circle(ctx, x, y, s * 0.13, berry);
    circle(ctx, x - s * 0.04, y - s * 0.04, s * 0.04, "rgba(255,255,255,.75)");
  }
  ctx.restore();
}

export function candyCane(ctx: C, x: number, y: number, h: number, w: number, rot = 0, mirror = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (mirror) ctx.scale(-1, 1);
  const hr = h * 0.17;
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(0, -h / 2 + hr);
    ctx.arc(hr, -h / 2 + hr, hr, Math.PI, 0);
    ctx.lineTo(hr * 2, -h / 2 + hr * 1.6);
  };
  ctx.lineCap = "round";
  path();
  ctx.strokeStyle = "rgba(120,10,20,.45)";
  ctx.lineWidth = w + 1.6;
  ctx.stroke();
  path();
  ctx.strokeStyle = "#fffaf3";
  ctx.lineWidth = w;
  ctx.stroke();
  path();
  ctx.lineCap = "butt";
  ctx.setLineDash([w * 0.75, w * 0.75]);
  ctx.strokeStyle = "#d62839";
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function peppermint(ctx: C, cx: number, cy: number, r: number, red = "#d62839") {
  circle(ctx, cx, cy, r, "#fffaf3");
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = red;
  for (let i = 0; i < 8; i += 2) {
    const a0 = (i * TAU) / 8;
    const a1 = ((i + 1) * TAU) / 8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a0 + 0.5) * r * 0.6, Math.sin(a0 + 0.5) * r * 0.6, Math.cos(a1) * r * 0.95, Math.sin(a1) * r * 0.95);
    ctx.arc(0, 0, r * 0.95, a1, a0, true);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(120,10,20,.35)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.6)";
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.3, r * 0.14, -0.6, 0, TAU);
  ctx.fill();
}

export function gingerbreadMan(ctx: C, cx: number, cy: number, s: number, rot = 0) {
  const body = "#b5682f";
  const edge = "#7a3f16";
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.lineCap = "round";
  const limbs = (color: string, extra: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = s * 0.22 + extra;
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, -s * 0.16);
    ctx.lineTo(s * 0.36, -s * 0.16);
    ctx.moveTo(-s * 0.08, s * 0.08);
    ctx.lineTo(-s * 0.22, s * 0.44);
    ctx.moveTo(s * 0.08, s * 0.08);
    ctx.lineTo(s * 0.22, s * 0.44);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.02, s * 0.2 + extra / 2, s * 0.24 + extra / 2, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -s * 0.38, s * 0.18 + extra / 2, 0, TAU);
    ctx.fill();
  };
  limbs(edge, 2.4);
  limbs(body, 0);
  // icing
  ctx.strokeStyle = "#fffaf0";
  ctx.lineWidth = s * 0.03;
  const zig = (x: number, y: number, vertical: boolean) => {
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const t = (i / 4 - 0.5) * s * 0.18;
      const o = (i % 2 ? 1 : -1) * s * 0.03;
      if (vertical) ctx.lineTo(x + o, y + t);
      else ctx.lineTo(x + t, y + o);
    }
    ctx.stroke();
  };
  zig(-s * 0.3, -s * 0.16, true);
  zig(s * 0.3, -s * 0.16, true);
  zig(-s * 0.19, s * 0.38, false);
  zig(s * 0.19, s * 0.38, false);
  circle(ctx, -s * 0.06, -s * 0.41, s * 0.028, "#3b1d0a");
  circle(ctx, s * 0.06, -s * 0.41, s * 0.028, "#3b1d0a");
  ctx.beginPath();
  ctx.arc(0, -s * 0.36, s * 0.08, 0.2, Math.PI - 0.2);
  ctx.stroke();
  circle(ctx, 0, -s * 0.1, s * 0.035, "#d62839");
  circle(ctx, 0, s * 0.0, s * 0.035, "#2a9d5c");
  circle(ctx, 0, s * 0.1, s * 0.035, "#d62839");
  ctx.restore();
}

export function gumdrop(ctx: C, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r * 0.5);
  ctx.bezierCurveTo(cx - r, cy - r * 1.1, cx + r, cy - r * 1.1, cx + r, cy + r * 0.5);
  ctx.quadraticCurveTo(cx, cy + r * 0.75, cx - r, cy + r * 0.5);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.7)";
  for (let i = 0; i < 6; i++) {
    const a = 3.6 + i * 0.4;
    ctx.fillRect(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.5 + r * 0.1, r * 0.09, r * 0.09);
  }
  ctx.fillStyle = "rgba(255,255,255,.45)";
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.35, cy - r * 0.2, r * 0.18, r * 0.3, 0.4, 0, TAU);
  ctx.fill();
}

export function bow(ctx: C, cx: number, cy: number, s: number, color: string) {
  const dark = shade(color, -0.3);
  ctx.save();
  ctx.translate(cx, cy);
  // tails
  ctx.fillStyle = dark;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dir * s * 0.18, s * 0.75);
    ctx.lineTo(dir * s * 0.32, s * 0.62);
    ctx.lineTo(dir * s * 0.42, s * 0.78);
    ctx.lineTo(dir * s * 0.18, 0);
    ctx.closePath();
    ctx.fill();
  }
  // loops
  for (const dir of [-1, 1]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(dir * s * 0.35, -s * 0.6, dir * s * 0.95, -s * 0.35, dir * s * 0.75, s * 0.05);
    ctx.bezierCurveTo(dir * s * 0.6, s * 0.32, dir * s * 0.25, s * 0.15, 0, 0);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dir * s * 0.12, -s * 0.03);
    ctx.quadraticCurveTo(dir * s * 0.4, -s * 0.2, dir * s * 0.6, -s * 0.05);
    ctx.stroke();
  }
  ctx.fillStyle = color;
  rr(ctx, -s * 0.14, -s * 0.13, s * 0.28, s * 0.26, s * 0.08);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.stroke();
  ctx.restore();
}

export function heart(ctx: C, cx: number, cy: number, s: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.35);
  ctx.bezierCurveTo(cx - s * 0.6, cy - s * 0.05, cx - s * 0.3, cy - s * 0.55, cx, cy - s * 0.2);
  ctx.bezierCurveTo(cx + s * 0.3, cy - s * 0.55, cx + s * 0.6, cy - s * 0.05, cx, cy + s * 0.35);
  ctx.fill();
}

export function pineTree(ctx: C, cx: number, base: number, h: number, color: string, snow?: string) {
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const w = h * (0.42 - i * 0.09);
    const y = base - h * 0.12 - i * h * 0.24;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - w, y);
    ctx.lineTo(cx, y - h * 0.42);
    ctx.lineTo(cx + w, y);
    ctx.closePath();
    ctx.fill();
    if (snow) {
      ctx.fillStyle = snow;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.35, y - h * 0.42 * 0.65);
      ctx.lineTo(cx, y - h * 0.42);
      ctx.lineTo(cx + w * 0.35, y - h * 0.42 * 0.65);
      ctx.quadraticCurveTo(cx, y - h * 0.42 * 0.5, cx - w * 0.35, y - h * 0.42 * 0.65);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#6b4226";
  ctx.fillRect(cx - h * 0.05, base - h * 0.12, h * 0.1, h * 0.12);
}

export function sprig(ctx: C, x: number, y: number, len: number, rot: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len, 0);
  ctx.stroke();
  ctx.lineWidth = 0.9;
  for (let t = 0.12; t < 0.95; t += 0.09) {
    const n = len * (1 - t) * 0.22 + 2;
    ctx.beginPath();
    ctx.moveTo(len * t, 0);
    ctx.lineTo(len * t + n * 0.6, -n);
    ctx.moveTo(len * t, 0);
    ctx.lineTo(len * t + n * 0.6, n);
    ctx.stroke();
  }
  ctx.restore();
}

export function snowman(ctx: C, cx: number, base: number, s: number) {
  const r1 = s * 0.22;
  const r2 = s * 0.16;
  const r3 = s * 0.11;
  const y1 = base - r1;
  const y2 = y1 - r1 - r2 * 0.75;
  const y3 = y2 - r2 - r3 * 0.75;
  ctx.save();
  ctx.shadowColor = "rgba(40,90,140,.25)";
  ctx.shadowBlur = 4;
  for (const [y, r] of [[y1, r1], [y2, r2], [y3, r3]] as const) circle(ctx, cx, y, r, "#ffffff");
  ctx.restore();
  // scarf
  ctx.fillStyle = "#d62839";
  rr(ctx, cx - r3 * 1.05, y3 + r3 * 0.6, r3 * 2.1, r3 * 0.45, r3 * 0.2);
  ctx.fill();
  ctx.fillRect(cx + r3 * 0.35, y3 + r3 * 0.8, r3 * 0.4, r3 * 1.3);
  // hat
  ctx.fillStyle = "#1d2b3a";
  ctx.fillRect(cx - r3 * 0.95, y3 - r3 * 0.85, r3 * 1.9, r3 * 0.22);
  ctx.fillRect(cx - r3 * 0.6, y3 - r3 * 1.8, r3 * 1.2, r3 * 1.0);
  // face
  circle(ctx, cx - r3 * 0.35, y3 - r3 * 0.15, r3 * 0.1, "#1d2b3a");
  circle(ctx, cx + r3 * 0.35, y3 - r3 * 0.15, r3 * 0.1, "#1d2b3a");
  ctx.fillStyle = "#f08a24";
  ctx.beginPath();
  ctx.moveTo(cx, y3 + r3 * 0.05);
  ctx.lineTo(cx + r3 * 0.9, y3 + r3 * 0.2);
  ctx.lineTo(cx, y3 + r3 * 0.3);
  ctx.fill();
  for (const y of [y2 - r2 * 0.3, y2 + r2 * 0.2]) circle(ctx, cx, y, r3 * 0.1, "#1d2b3a");
}

/** Fills the band between the outer rect and an inset with diagonal stripes. */
export function stripedBand(ctx: C, W: number, H: number, inset: number, base: string, stripe: string, sw: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.rect(inset, inset, W - inset * 2, H - inset * 2);
  ctx.clip("evenodd");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = stripe;
  for (let k = -H; k < W + H; k += sw * 2) {
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(k + sw, 0);
    ctx.lineTo(k + sw - H, H);
    ctx.lineTo(k - H, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Sinusoidal rectangle outline (icing / ric-rac trim). */
export function wavyRect(ctx: C, x: number, y: number, w: number, h: number, amp: number, wl: number) {
  ctx.beginPath();
  const seg = (x1: number, y1: number, x2: number, y2: number, first: boolean) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(2, Math.round(len / 2));
    const nx = -(y2 - y1) / len;
    const ny = (x2 - x1) / len;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const o = Math.sin((t * len * TAU) / wl) * amp;
      const px = x1 + (x2 - x1) * t + nx * o;
      const py = y1 + (y2 - y1) * t + ny * o;
      if (i === 0 && first) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  };
  seg(x, y, x + w, y, true);
  seg(x + w, y, x + w, y + h, false);
  seg(x + w, y + h, x, y + h, false);
  seg(x, y + h, x, y, false);
  ctx.closePath();
}

export function speckle(ctx: C, W: number, H: number, rng: () => number, n: number, colors: string[], maxSize: number) {
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.15 + rng() * 0.45;
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    const s = 0.3 + rng() * maxSize;
    ctx.fillRect(rng() * W, rng() * H, s, s);
  }
  ctx.globalAlpha = 1;
}

export function photoCorners(ctx: C, r: Rect, size: number, color: string) {
  ctx.fillStyle = color;
  const pts: [number, number, number, number][] = [
    [r.x, r.y, 1, 1],
    [r.x + r.w, r.y, -1, 1],
    [r.x, r.y + r.h, 1, -1],
    [r.x + r.w, r.y + r.h, -1, -1],
  ];
  for (const [x, y, dx, dy] of pts) {
    ctx.beginPath();
    ctx.moveTo(x - dx * 3, y - dy * 3);
    ctx.lineTo(x + dx * size, y - dy * 3);
    ctx.lineTo(x - dx * 3, y + dy * size);
    ctx.closePath();
    ctx.fill();
  }
}

export function squiggle(ctx: C, x: number, y: number, len: number, rot: number, color: string, lw = 2.2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const px = t * len - len / 2;
    const py = Math.sin(t * TAU * 1.5) * len * 0.12;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

export function triangle(ctx: C, x: number, y: number, s: number, rot: number, color: string, outline = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.6);
  ctx.lineTo(s * 0.55, s * 0.4);
  ctx.lineTo(-s * 0.55, s * 0.4);
  ctx.closePath();
  if (outline) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.lineJoin = "round";
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

export function starburst(ctx: C, cx: number, cy: number, r: number, fill: string, stroke = "#111") {
  starPath(ctx, cx, cy, r, r * 0.78, 14, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = "round";
  ctx.stroke();
}

/** Sets the largest font (≤ size) that fits `maxW`, returns it. */
export function fitFont(ctx: C, text: string, maxW: number, size: number, make: (s: number) => string, min = 10): number {
  let s = size;
  ctx.font = make(s);
  while (s > min && ctx.measureText(text).width > maxW) {
    s -= 1;
    ctx.font = make(s);
  }
  return s;
}

export function setSpacing(ctx: C, px: number) {
  const c = ctx as C & { letterSpacing?: string };
  if ("letterSpacing" in c) c.letterSpacing = `${px}px`;
}

/** A string of fairy lights along a vertical wavy wire. */
export function lightString(ctx: C, x: number, y1: number, y2: number, colors: string[], scale: number, step = 34) {
  ctx.strokeStyle = "rgba(20,40,25,.75)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let y = y1; y <= y2; y += 2) {
    const px = x + Math.sin((y - y1) / 17) * 3;
    if (y === y1) ctx.moveTo(px, y);
    else ctx.lineTo(px, y);
  }
  ctx.stroke();
  let i = 0;
  for (let y = y1 + step / 2; y < y2; y += step, i++) {
    const px = x + Math.sin((y - y1) / 17) * 3;
    const col = colors[i % colors.length];
    ctx.save();
    ctx.shadowColor = col;
    ctx.shadowBlur = 8 * scale;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(px, y + 4, 2.6, 4, i % 2 ? 0.3 : -0.3, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#2b3a2e";
    ctx.fillRect(px - 1.6, y - 1, 3.2, 2.6);
  }
}

/** A round little reindeer face with antlers and a shiny red nose. `s` ≈ head height. */
export function reindeerHead(ctx: C, cx: number, cy: number, s: number, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const k = s / 60;
  ctx.scale(k, k);
  ctx.strokeStyle = "#7a4a24";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(d * 9, -18);
    ctx.quadraticCurveTo(d * 17, -33, d * 12, -46);
    ctx.moveTo(d * 15, -31);
    ctx.lineTo(d * 26, -37);
    ctx.moveTo(d * 14, -40);
    ctx.lineTo(d * 5, -47);
    ctx.stroke();
  }
  for (const d of [-1, 1]) {
    ctx.save();
    ctx.translate(d * 22, -12);
    ctx.rotate(d * 0.55);
    ctx.fillStyle = "#a8683a";
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 5.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#f4b3a4";
    ctx.beginPath();
    ctx.ellipse(d * 1.5, 0, 6, 2.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#b9773f";
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 22, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#ecc8a0";
  ctx.beginPath();
  ctx.ellipse(0, 11, 13, 10, 0, 0, TAU);
  ctx.fill();
  for (const d of [-1, 1]) {
    circle(ctx, d * 8, -4, 3, "#2b1d16");
    circle(ctx, d * 8 - 1, -5, 1, "#ffffff");
    circle(ctx, d * 14, 5, 3.8, "rgba(255,110,130,.5)");
  }
  circle(ctx, 0, 5, 6.5, "#e63946");
  circle(ctx, -2, 3, 2, "rgba(255,255,255,.75)");
  ctx.strokeStyle = "#6b3b1c";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 12, 4.5, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/** A floppy Santa hat; (x, y) is the middle of the white brim. */
export function santaHat(ctx: C, x: number, y: number, s: number, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const k = s / 40;
  ctx.scale(k, k);
  ctx.fillStyle = "#d62839";
  ctx.beginPath();
  ctx.moveTo(-17, 0);
  ctx.bezierCurveTo(-14, -26, 8, -36, 24, -22);
  ctx.lineTo(21, -17);
  ctx.bezierCurveTo(10, -24, 4, -14, 17, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.12)";
  ctx.beginPath();
  ctx.moveTo(6, -4);
  ctx.bezierCurveTo(8, -16, 14, -22, 22, -20);
  ctx.lineTo(17, 0);
  ctx.closePath();
  ctx.fill();
  rr(ctx, -20, -5, 40, 11, 5.5);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  circle(ctx, 24, -22, 5.5, "#ffffff");
  ctx.restore();
}

/** A jolly Santa face: rosy cheeks, fluffy beard, hat. `s` ≈ face height. */
export function santaHead(ctx: C, cx: number, cy: number, s: number, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const k = s / 60;
  ctx.scale(k, k);
  const beard: [number, number, number][] = [
    [-17, 4, 9], [-12, 12, 10], [-4, 18, 11], [5, 18, 11], [13, 12, 10], [18, 4, 9], [0, 9, 14],
  ];
  for (const [x, y, r] of beard) circle(ctx, x, y, r, "#ffffff");
  circle(ctx, 0, -5, 14, "#f6c9a6");
  for (const d of [-1, 1]) {
    circle(ctx, d * 9, -1, 3.6, "rgba(240,90,110,.5)");
    ctx.strokeStyle = "#2b1d16";
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(d * 5.5, -6, 2.6, Math.PI + 0.25, TAU - 0.25);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffffff";
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(d * 5.5, 4, 6.5, 3.6, d * -0.25, 0, TAU);
    ctx.fill();
  }
  circle(ctx, 0, 0.5, 3.4, "#ec9a86");
  santaHat(ctx, -1, -18, 40, -0.08);
  ctx.restore();
}
