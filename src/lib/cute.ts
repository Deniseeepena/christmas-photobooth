/** Cute little drawings for the themed strips: pets, hedgehogs, Halloween, birthdays and friends. */
import { circle, heart, rr } from "./draw";

type C = CanvasRenderingContext2D;

function ellipse(ctx: C, cx: number, cy: number, rx: number, ry: number, fill: string, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function blush(ctx: C, cx: number, cy: number, s: number) {
  ellipse(ctx, cx, cy, s, s * 0.6, "rgba(255,120,150,.55)");
}

function eyes(ctx: C, cx: number, cy: number, gap: number, r: number) {
  circle(ctx, cx - gap, cy, r, "#2a1a14");
  circle(ctx, cx + gap, cy, r, "#2a1a14");
  circle(ctx, cx - gap + r * 0.35, cy - r * 0.35, r * 0.35, "#ffffff");
  circle(ctx, cx + gap + r * 0.35, cy - r * 0.35, r * 0.35, "#ffffff");
}

export function catFace(ctx: C, cx: number, cy: number, s: number, fur = "#f4a259", inner = "#ffc1cc") {
  const r = s / 2;
  for (const d of [-1, 1]) {
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(cx + d * r * 0.95, cy - r * 0.2);
    ctx.lineTo(cx + d * r * 0.75, cy - r * 1.15);
    ctx.lineTo(cx + d * r * 0.2, cy - r * 0.8);
    ctx.fill();
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.moveTo(cx + d * r * 0.78, cy - r * 0.5);
    ctx.lineTo(cx + d * r * 0.7, cy - r * 0.95);
    ctx.lineTo(cx + d * r * 0.4, cy - r * 0.75);
    ctx.fill();
  }
  ellipse(ctx, cx, cy, r, r * 0.85, fur);
  eyes(ctx, cx, cy - r * 0.1, r * 0.38, r * 0.13);
  ctx.fillStyle = "#ff7f9a";
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.1, cy + r * 0.12);
  ctx.lineTo(cx + r * 0.1, cy + r * 0.12);
  ctx.lineTo(cx, cy + r * 0.24);
  ctx.fill();
  ctx.strokeStyle = "rgba(42,26,20,.7)";
  ctx.lineWidth = Math.max(0.6, s * 0.025);
  ctx.lineCap = "round";
  ctx.beginPath();
  for (const d of [-1, 1]) {
    ctx.moveTo(cx + d * r * 0.3, cy + r * 0.25);
    ctx.lineTo(cx + d * r * 0.95, cy + r * 0.15);
    ctx.moveTo(cx + d * r * 0.3, cy + r * 0.32);
    ctx.lineTo(cx + d * r * 0.92, cy + r * 0.38);
  }
  ctx.stroke();
  blush(ctx, cx - r * 0.55, cy + r * 0.25, r * 0.14);
  blush(ctx, cx + r * 0.55, cy + r * 0.25, r * 0.14);
}

export function dogFace(ctx: C, cx: number, cy: number, s: number, fur = "#d9a066", ear = "#8a5a33") {
  const r = s / 2;
  ellipse(ctx, cx - r * 0.85, cy + r * 0.05, r * 0.32, r * 0.65, ear, 0.35);
  ellipse(ctx, cx + r * 0.85, cy + r * 0.05, r * 0.32, r * 0.65, ear, -0.35);
  ellipse(ctx, cx, cy, r * 0.88, r * 0.85, fur);
  ellipse(ctx, cx, cy + r * 0.35, r * 0.45, r * 0.32, "#fff3e2");
  eyes(ctx, cx, cy - r * 0.12, r * 0.36, r * 0.12);
  ellipse(ctx, cx, cy + r * 0.2, r * 0.16, r * 0.11, "#2a1a14");
  ctx.fillStyle = "#ff7f9a";
  rr(ctx, cx - r * 0.1, cy + r * 0.42, r * 0.2, r * 0.26, r * 0.1);
  ctx.fill();
  blush(ctx, cx - r * 0.55, cy + r * 0.28, r * 0.13);
  blush(ctx, cx + r * 0.55, cy + r * 0.28, r * 0.13);
}

export function pawPrint(ctx: C, cx: number, cy: number, s: number, color: string, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ellipse(ctx, 0, s * 0.18, s * 0.3, s * 0.24, color);
  for (const [x, y] of [[-0.32, -0.12], [-0.12, -0.32], [0.12, -0.32], [0.32, -0.12]])
    ellipse(ctx, x * s, y * s, s * 0.11, s * 0.14, color);
  ctx.restore();
}

export function bone(ctx: C, cx: number, cy: number, s: number, rot: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.fillRect(-s * 0.35, -s * 0.09, s * 0.7, s * 0.18);
  for (const x of [-0.38, 0.38]) for (const y of [-0.1, 0.1]) circle(ctx, x * s, y * s, s * 0.12, color);
  ctx.restore();
}

export function yarn(ctx: C, cx: number, cy: number, r: number, color: string) {
  circle(ctx, cx, cy, r, color);
  ctx.strokeStyle = "rgba(255,255,255,.55)";
  ctx.lineWidth = r * 0.12;
  ctx.beginPath();
  ctx.arc(cx - r * 0.3, cy, r * 0.8, -1, 1);
  ctx.moveTo(cx + r * 0.6, cy - r * 0.6);
  ctx.arc(cx + r * 0.3, cy, r * 0.7, -2.2, 2.2, true);
  ctx.stroke();
}

/** A round hedgehog facing right. */
export function hedgehog(ctx: C, cx: number, cy: number, s: number, flip = false) {
  ctx.save();
  ctx.translate(cx, cy);
  if (flip) ctx.scale(-1, 1);
  const r = s / 2;
  ctx.fillStyle = "#7a5236";
  ctx.beginPath();
  const spikes = 11;
  for (let i = 0; i <= spikes; i++) {
    const a = Math.PI + (i / spikes) * Math.PI * 1.05 - 0.1;
    const rr2 = i % 2 ? r * 1.0 : r * 0.78;
    ctx.lineTo(Math.cos(a) * rr2 - r * 0.15, Math.sin(a) * rr2 * 0.85);
  }
  ctx.lineTo(r * 0.3, r * 0.45);
  ctx.lineTo(-r * 0.9, r * 0.45);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, r * 0.35, r * 0.12, r * 0.5, r * 0.38, "#f1d2a9");
  circle(ctx, r * 0.84, r * 0.06, r * 0.08, "#2a1a14");
  circle(ctx, r * 0.42, -r * 0.03, r * 0.07, "#2a1a14");
  circle(ctx, r * 0.1, -r * 0.3, r * 0.1, "#f1d2a9");
  blush(ctx, r * 0.42, r * 0.2, r * 0.09);
  ellipse(ctx, -r * 0.4, r * 0.48, r * 0.12, r * 0.07, "#5c3c27");
  ellipse(ctx, r * 0.2, r * 0.5, r * 0.12, r * 0.07, "#5c3c27");
  ctx.restore();
}

export function mushroom(ctx: C, cx: number, base: number, s: number, cap = "#e0574f") {
  ctx.fillStyle = "#fff3e2";
  rr(ctx, cx - s * 0.14, base - s * 0.45, s * 0.28, s * 0.45, s * 0.08);
  ctx.fill();
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.ellipse(cx, base - s * 0.45, s * 0.42, s * 0.32, 0, Math.PI, 0);
  ctx.fill();
  for (const [x, y] of [[-0.2, -0.58], [0.12, -0.65], [0.25, -0.5]]) circle(ctx, cx + x * s, base + y * s, s * 0.055, "#ffffff");
}

export function pumpkin(ctx: C, cx: number, cy: number, s: number, face = true) {
  const r = s / 2;
  for (const [dx, w] of [[-0.45, 0.5], [0.45, 0.5], [-0.2, 0.55], [0.2, 0.55], [0, 0.5]] as const)
    ellipse(ctx, cx + dx * r, cy, w * r, r * 0.8, dx === 0 ? "#ff9a2e" : "#f07f1c");
  ctx.fillStyle = "#4f7a2f";
  rr(ctx, cx - r * 0.08, cy - r * 1.05, r * 0.16, r * 0.32, r * 0.06);
  ctx.fill();
  if (!face) return;
  ctx.fillStyle = "#3a1f0b";
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + d * r * 0.42, cy - r * 0.08);
    ctx.lineTo(cx + d * r * 0.22, cy - r * 0.08);
    ctx.lineTo(cx + d * r * 0.32, cy - r * 0.3);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.45, cy + r * 0.15);
  ctx.quadraticCurveTo(cx, cy + r * 0.6, cx + r * 0.45, cy + r * 0.15);
  ctx.quadraticCurveTo(cx, cy + r * 0.35, cx - r * 0.45, cy + r * 0.15);
  ctx.fill();
}

export function ghost(ctx: C, cx: number, cy: number, s: number) {
  const r = s / 2;
  ctx.fillStyle = "#fbf8ff";
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.2, r * 0.7, Math.PI, 0);
  ctx.lineTo(cx + r * 0.7, cy + r * 0.7);
  for (let i = 0; i < 4; i++) {
    const x0 = cx + r * 0.7 - (i * r * 1.4) / 4;
    ctx.quadraticCurveTo(x0 - r * 0.175, cy + r * (i % 2 ? 0.95 : 0.5), x0 - r * 0.35, cy + r * 0.7);
  }
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, cx - r * 0.25, cy - r * 0.2, r * 0.1, r * 0.15, "#2a1a3a");
  ellipse(ctx, cx + r * 0.25, cy - r * 0.2, r * 0.1, r * 0.15, "#2a1a3a");
  blush(ctx, cx - r * 0.42, cy + r * 0.02, r * 0.1);
  blush(ctx, cx + r * 0.42, cy + r * 0.02, r * 0.1);
}

export function bat(ctx: C, cx: number, cy: number, s: number, color = "#2a1a3a") {
  const r = s / 2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.15);
  for (const d of [1, -1]) {
    ctx.moveTo(cx, cy - r * 0.1);
    ctx.quadraticCurveTo(cx + d * r * 0.5, cy - r * 0.6, cx + d * r, cy - r * 0.2);
    ctx.quadraticCurveTo(cx + d * r * 0.8, cy, cx + d * r * 0.65, cy + r * 0.15);
    ctx.quadraticCurveTo(cx + d * r * 0.5, cy - r * 0.02, cx + d * r * 0.35, cy + r * 0.15);
    ctx.quadraticCurveTo(cx + d * r * 0.2, cy, cx, cy + r * 0.2);
  }
  ctx.fill();
  circle(ctx, cx, cy, r * 0.22, color);
  circle(ctx, cx - r * 0.08, cy - r * 0.03, r * 0.04, "#ffd24a");
  circle(ctx, cx + r * 0.08, cy - r * 0.03, r * 0.04, "#ffd24a");
}

export function balloon(ctx: C, cx: number, cy: number, s: number, color: string) {
  const r = s / 2;
  ctx.strokeStyle = "rgba(60,40,40,.5)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.95);
  ctx.bezierCurveTo(cx - r * 0.3, cy + r * 1.4, cx + r * 0.3, cy + r * 1.7, cx, cy + r * 2.1);
  ctx.stroke();
  ellipse(ctx, cx, cy, r * 0.75, r * 0.95, color);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.12, cy + r * 1.05);
  ctx.lineTo(cx + r * 0.12, cy + r * 1.05);
  ctx.lineTo(cx, cy + r * 0.9);
  ctx.fill();
  ellipse(ctx, cx - r * 0.3, cy - r * 0.4, r * 0.14, r * 0.24, "rgba(255,255,255,.55)", 0.4);
}

/** Party bunting: little triangle flags hanging along a string. */
export function bunting(ctx: C, x1: number, x2: number, y: number, colors: string[], size = 16) {
  ctx.strokeStyle = "rgba(60,40,40,.5)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.quadraticCurveTo((x1 + x2) / 2, y + size * 0.7, x2, y);
  ctx.stroke();
  const n = Math.floor((x2 - x1) / (size * 1.3));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = x1 + (x2 - x1) * t;
    const yy = y + size * 0.7 * 2 * t * (1 - t);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x - size * 0.5, yy);
    ctx.lineTo(x + size * 0.5, yy);
    ctx.lineTo(x, yy + size);
    ctx.fill();
  }
}

export function cake(ctx: C, cx: number, base: number, s: number) {
  const w = s;
  const h = s * 0.55;
  ctx.fillStyle = "#ffe1ea";
  rr(ctx, cx - w / 2, base - h, w, h, 4);
  ctx.fill();
  ctx.fillStyle = "#ff8fb1";
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, base - h + 2);
  for (let x = cx - w / 2; x < cx + w / 2; x += w / 5)
    ctx.quadraticCurveTo(x + w / 10, base - h + h * 0.45, x + w / 5, base - h + 2);
  ctx.lineTo(cx + w / 2, base - h);
  ctx.lineTo(cx - w / 2, base - h);
  ctx.fill();
  for (const dx of [-0.25, 0, 0.25]) {
    ctx.fillStyle = "#9cc7ff";
    ctx.fillRect(cx + dx * w - 1.5, base - h - s * 0.25, 3, s * 0.25);
    ellipse(ctx, cx + dx * w, base - h - s * 0.31, 2.5, 4.5, "#ffc93c");
  }
}

/** A plump little penguin, optionally with a Santa hat drawn by the caller. */
export function penguin(ctx: C, cx: number, base: number, s: number) {
  const r = s / 2;
  ellipse(ctx, cx, base - r, r * 0.7, r, "#23283b");
  ellipse(ctx, cx, base - r * 0.85, r * 0.5, r * 0.78, "#ffffff");
  eyes(ctx, cx, base - r * 1.35, r * 0.2, r * 0.08);
  ctx.fillStyle = "#ffa62b";
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.12, base - r * 1.2);
  ctx.lineTo(cx + r * 0.12, base - r * 1.2);
  ctx.lineTo(cx, base - r * 1.05);
  ctx.fill();
  ellipse(ctx, cx - r * 0.25, base, r * 0.2, r * 0.08, "#ffa62b");
  ellipse(ctx, cx + r * 0.25, base, r * 0.2, r * 0.08, "#ffa62b");
  blush(ctx, cx - r * 0.35, base - r * 1.1, r * 0.08);
  blush(ctx, cx + r * 0.35, base - r * 1.1, r * 0.08);
  // scarf
  ctx.fillStyle = "#d62839";
  rr(ctx, cx - r * 0.55, base - r * 0.98, r * 1.1, r * 0.16, r * 0.08);
  ctx.fill();
  ctx.fillRect(cx + r * 0.2, base - r * 0.9, r * 0.16, r * 0.4);
}

/** An original round pocket critter: big eyes, little ears and a curly tail. */
export function critter(ctx: C, cx: number, cy: number, s: number, body: string, kind: 0 | 1 | 2 | 3 = 0) {
  const r = s / 2;
  // tail / ears / extras by kind
  ctx.fillStyle = body;
  if (kind === 0) {
    // leaf sprout on top
    ellipse(ctx, cx + r * 0.2, cy - r * 0.95, r * 0.18, r * 0.35, "#5fbf6a", 0.6);
    ellipse(ctx, cx - r * 0.15, cy - r * 0.92, r * 0.15, r * 0.3, "#7fd68a", -0.6);
  } else if (kind === 1) {
    // flame tail
    ellipse(ctx, cx + r * 0.95, cy + r * 0.1, r * 0.2, r * 0.35, "#ffb02e", 0.5);
    ellipse(ctx, cx + r * 0.98, cy, r * 0.1, r * 0.2, "#ffe066", 0.5);
  } else if (kind === 2) {
    // fins
    ellipse(ctx, cx - r * 0.85, cy, r * 0.3, r * 0.15, body, -0.5);
    ellipse(ctx, cx + r * 0.85, cy, r * 0.3, r * 0.15, body, 0.5);
  } else {
    // long bunny ears
    ellipse(ctx, cx - r * 0.4, cy - r * 0.95, r * 0.18, r * 0.45, body, -0.2);
    ellipse(ctx, cx + r * 0.4, cy - r * 0.95, r * 0.18, r * 0.45, body, 0.2);
    ellipse(ctx, cx - r * 0.4, cy - r * 0.95, r * 0.08, r * 0.3, "#ffc1cc", -0.2);
    ellipse(ctx, cx + r * 0.4, cy - r * 0.95, r * 0.08, r * 0.3, "#ffc1cc", 0.2);
  }
  ellipse(ctx, cx, cy, r * 0.82, r * 0.75, body);
  ellipse(ctx, cx, cy + r * 0.25, r * 0.45, r * 0.35, "rgba(255,255,255,.55)");
  eyes(ctx, cx, cy - r * 0.12, r * 0.3, r * 0.15);
  ctx.strokeStyle = "#2a1a14";
  ctx.lineWidth = Math.max(0.6, r * 0.06);
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.05, r * 0.12, 0.2, Math.PI - 0.2);
  ctx.stroke();
  blush(ctx, cx - r * 0.5, cy + r * 0.08, r * 0.12);
  blush(ctx, cx + r * 0.5, cy + r * 0.08, r * 0.12);
}

/** A cluster of hearts drifting up, for romantic strips. */
export function heartCluster(ctx: C, cx: number, cy: number, s: number, colors: string[]) {
  heart(ctx, cx, cy, s, colors[0]);
  heart(ctx, cx - s * 0.7, cy - s * 0.6, s * 0.55, colors[1 % colors.length]);
  heart(ctx, cx + s * 0.6, cy - s * 0.8, s * 0.4, colors[2 % colors.length]);
}
