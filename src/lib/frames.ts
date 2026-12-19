import type { FrameId, Rect, StripText } from "./types";
import type { FrameEnv } from "./strip";
import { fmtDate } from "./strip";
import {
  bow, candyCane, circle, fitFont, gingerbreadMan, grow, gumdrop, heart, holly, lightString,
  ornament, peppermint, photoCorners, pineTree, reindeerHead, rr, santaHat, santaHead, setSpacing, snowflake, snowman, sparkle,
  speckle, sprig, squiggle, star, starburst, stripedBand, triangle, wavyRect,
} from "./draw";
import {
  balloon, bat, bone, bunting, cake, catFace, critter, dogFace, ghost, heartCluster, hedgehog, mushroom, pawPrint, penguin, pumpkin, yarn,
} from "./cute";

type C = CanvasRenderingContext2D;

export interface FrameTheme {
  id: FrameId;
  name: string;
  tagline: string;
  swatches: string[];
  photoRadius?: number;
  /** Photos only: no caption/date footer, so the strip ends right after the last photo. */
  noFooter?: boolean;
  background(ctx: C, env: FrameEnv): void;
  mat(ctx: C, r: Rect, i: number, env: FrameEnv): void;
  afterPhoto?(ctx: C, r: Rect, i: number, env: FrameEnv): void;
  decorate(ctx: C, env: FrameEnv): void;
  text(ctx: C, env: FrameEnv, t: StripText): void;
}

function shadow(ctx: C, env: FrameEnv, color: string, blur: number, dy = 0, dx = 0) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur * env.scale;
  ctx.shadowOffsetX = dx * env.scale;
  ctx.shadowOffsetY = dy * env.scale;
}

/** Caption on top, date underneath; centres the block when one of them is missing. */
function textLayout(env: FrameEnv, t: StripText, capOffset = 62, dateOffset = 104) {
  const hasCap = t.caption.trim().length > 0;
  const hasDate = !!t.date;
  const mid = env.footer.y + (capOffset + dateOffset) / 2 - 4;
  return {
    hasCap,
    hasDate,
    capY: hasDate ? env.footer.y + capOffset : mid + 10,
    dateY: hasCap ? env.footer.y + dateOffset : mid,
  };
}

/** The y of the gap under every photo row except the last, for side decorations. */
function rowGaps(rects: Rect[]): number[] {
  const rows = [...new Set(rects.map((r) => r.y))].sort((a, b) => a - b);
  const h = rects[0]?.h ?? 0;
  return rows.slice(0, -1).map((y) => y + h + 8);
}

/* ───────────────────────────── 1. Classic ───────────────────────────── */
const classic: FrameTheme = {
  id: "classic",
  name: "Classic Christmas",
  tagline: "Red velvet, holly & twinkle lights",
  swatches: ["#a3161c", "#1f4d36", "#e0b552"],
  background(ctx, { W, H, scale, footer }) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#b01c23");
    g.addColorStop(1, "#7e1017");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(240,200,110,.16)";
    for (let y = 9, row = 0; y < H; y += 18, row++)
      for (let x = row % 2 ? 9 : 18; x < W; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, y - 2);
        ctx.lineTo(x + 2, y);
        ctx.lineTo(x, y + 2);
        ctx.lineTo(x - 2, y);
        ctx.fill();
      }
    ctx.strokeStyle = "#1f4d36";
    ctx.lineWidth = 4;
    rr(ctx, 7, 7, W - 14, H - 14, 12);
    ctx.stroke();
    ctx.strokeStyle = "#e0b552";
    ctx.lineWidth = 1.2;
    rr(ctx, 11.5, 11.5, W - 23, H - 23, 9);
    ctx.stroke();
    const bulbs = ["#ffd66b", "#7fe39a", "#fff3d6", "#79c7ff", "#ff9fd0"];
    const end = footer.y + footer.h - 16;
    lightString(ctx, 19.5, 40, end, bulbs, scale);
    lightString(ctx, W - 19.5, 40, end, [...bulbs].reverse(), scale);
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(40,0,0,.45)", 8, 3);
    ctx.fillStyle = "#fbf3e4";
    const m = grow(r, 5);
    ctx.fillRect(m.x, m.y, m.w, m.h);
  },
  afterPhoto(ctx, r) {
    ctx.strokeStyle = "rgba(0,0,0,.18)";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
  },
  decorate(ctx, { W }) {
    holly(ctx, 30, 33, 28, 0.35);
    holly(ctx, W - 30, 33, 28, Math.PI - 0.35);
    ornament(ctx, W / 2 - 50, 24, 7, "#e0b552", { stringLen: 10, stringColor: "#e0b552", band: "#fff3d6" });
    ornament(ctx, W / 2, 27, 8.5, "#2f8f4e", { stringLen: 12, stringColor: "#e0b552", band: "#e0b552" });
    ornament(ctx, W / 2 + 50, 24, 7, "#e0b552", { stringLen: 10, stringColor: "#e0b552", band: "#fff3d6" });
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    const L = textLayout(env, t);
    if (L.hasCap) {
      fitFont(ctx, t.caption, 290, 40, (s) => `italic 700 ${s}px ${fonts.display}`);
      shadow(ctx, env, "rgba(60,0,0,.6)", 0, 2);
      ctx.fillStyle = "#f3d27a";
      ctx.fillText(t.caption, W / 2, L.capY);
      shadow(ctx, env, "transparent", 0);
    }
    const dy = L.hasCap && L.hasDate ? footer.y + 80 : L.hasCap ? L.capY + 20 : L.dateY - 22;
    ctx.strokeStyle = "rgba(243,210,122,.7)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 80, dy);
    ctx.lineTo(W / 2 - 12, dy);
    ctx.moveTo(W / 2 + 12, dy);
    ctx.lineTo(W / 2 + 80, dy);
    ctx.stroke();
    sparkle(ctx, W / 2, dy, 6, "#f3d27a");
    if (L.hasDate && t.date) {
      ctx.font = `400 22px ${fonts.pixel}`;
      setSpacing(ctx, 3);
      ctx.fillStyle = "#fbf3e4";
      ctx.fillText(fmtDate(t.date, "long"), W / 2, L.dateY + 8);
      setSpacing(ctx, 0);
    }
    holly(ctx, 36, footer.y + 128, 20, -0.2);
    holly(ctx, W - 36, footer.y + 128, 20, Math.PI + 0.2);
  },
};

/* ───────────────────────────── 2. Vintage ───────────────────────────── */
const vintage: FrameTheme = {
  id: "vintage",
  name: "Vintage Christmas",
  tagline: "Old postcards & paper grain",
  swatches: ["#efe2c6", "#6b4a2e", "#7a2e24"],
  background(ctx, { W, H, rng }) {
    ctx.fillStyle = "#efe2c6";
    ctx.fillRect(0, 0, W, H);
    speckle(ctx, W, H, rng, 2600, ["#8a6a45", "#b0905f", "#fff8e8"], 1.1);
    const v = ctx.createRadialGradient(W / 2, H / 2, W * 0.4, W / 2, H / 2, H * 0.6);
    v.addColorStop(0, "rgba(120,80,40,0)");
    v.addColorStop(1, "rgba(120,80,40,.28)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#6b4a2e";
    ctx.lineWidth = 1.3;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.lineWidth = 0.6;
    ctx.strokeRect(14.5, 14.5, W - 29, H - 29);
    for (const [x, y] of [[10, 10], [W - 10, 10], [10, H - 10], [W - 10, H - 10]]) {
      circle(ctx, x, y, 3.2, "#7a2e24");
      circle(ctx, x, y, 1.2, "#efe2c6");
    }
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(70,40,10,.35)", 5, 2, 1);
    ctx.fillStyle = "#fbf6ea";
    const m = grow(r, 6);
    ctx.fillRect(m.x, m.y, m.w, m.h);
  },
  afterPhoto(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(0,0,0,.3)", 2, 1);
    photoCorners(ctx, grow(r, 2), 18, "#3d2a1b");
  },
  decorate(ctx, { W }) {
    sprig(ctx, 22, 26, 40, -0.1, "#4f6b3a");
    sprig(ctx, W - 22, 26, 40, Math.PI + 0.1, "#4f6b3a");
    circle(ctx, 22, 26, 3, "#7a2e24");
    circle(ctx, W - 22, 26, 3, "#7a2e24");
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    const L = textLayout(env, t, 60, 98);
    ctx.textAlign = "left";
    if (L.hasCap) {
      fitFont(ctx, t.caption, W - 164, 34, (s) => `italic 600 ${s}px ${fonts.display}`);
      ctx.fillStyle = "#4a2f1b";
      ctx.fillText(t.caption, 30, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `500 12px ${fonts.sans}`;
      setSpacing(ctx, 3);
      ctx.fillStyle = "#7a2e24";
      ctx.fillText(fmtDate(t.date, "long"), 31, L.dateY);
      setSpacing(ctx, 0);
    }
    ctx.textAlign = "center";
    // postage stamp
    const sx = W - 88;
    const sy = footer.y + 30;
    ctx.save();
    ctx.translate(sx + 30, sy + 36);
    ctx.rotate(0.07);
    ctx.translate(-30, -36);
    shadow(ctx, env, "rgba(70,40,10,.35)", 3, 1);
    ctx.fillStyle = "#fbf6ea";
    ctx.beginPath();
    ctx.rect(0, 0, 60, 72);
    ctx.fill();
    shadow(ctx, env, "transparent", 0);
    ctx.fillStyle = "#efe2c6";
    for (let x = 0; x <= 60; x += 6) {
      circle(ctx, x, 0, 2, "#efe2c6");
      circle(ctx, x, 72, 2, "#efe2c6");
    }
    for (let y = 0; y <= 72; y += 6) {
      circle(ctx, 0, y, 2, "#efe2c6");
      circle(ctx, 60, y, 2, "#efe2c6");
    }
    ctx.fillStyle = "#2f5a3c";
    ctx.fillRect(6, 6, 48, 60);
    pineTree(ctx, 30, 58, 44, "#a9c99b", "#fbf6ea");
    star(ctx, 30, 13, 4, "#e7c46a");
    ctx.fillStyle = "#fbf6ea";
    ctx.font = `700 7px ${fonts.sans}`;
    ctx.textAlign = "left";
    ctx.fillText("2¢", 9, 15);
    ctx.restore();
    // postmark
    ctx.save();
    ctx.translate(W - 104, footer.y + 92);
    ctx.rotate(-0.25);
    ctx.strokeStyle = "rgba(74,47,27,.55)";
    ctx.fillStyle = "rgba(74,47,27,.6)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `700 6.5px ${fonts.sans}`;
    ctx.textAlign = "center";
    ctx.fillText("NORTH POLE", 0, -3);
    ctx.fillText(t.date ? String(t.date.getFullYear()) : "XMAS", 0, 7);
    ctx.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      for (let x = 26; x < 80; x += 2) {
        const y = -9 + k * 6 + Math.sin(x / 4) * 1.8;
        if (x === 26) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  },
};

/* ───────────────────────────── 3. Candy cane ───────────────────────────── */
const candycane: FrameTheme = {
  id: "candycane",
  name: "Candy Cane",
  tagline: "Peppermint stripes, extra sweet",
  swatches: ["#fffaf5", "#d62839", "#2a9d5c"],
  background(ctx, { W, H }) {
    ctx.fillStyle = "#fffaf5";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(214,40,57,.07)";
    for (let y = 30; y < H; y += 26) for (let x = 30 + ((y / 26) % 2) * 13; x < W; x += 26) circle(ctx, x, y, 2, "rgba(214,40,57,.08)");
    stripedBand(ctx, W, H, 14, "#fffaf5", "#d62839", 7);
    ctx.strokeStyle = "#d62839";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(17, 17, W - 34, H - 34);
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(150,20,30,.25)", 6, 2);
    const m = grow(r, 4);
    rr(ctx, m.x, m.y, m.w, m.h, 4);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    shadow(ctx, env, "transparent", 0);
    ctx.strokeStyle = "#d62839";
    ctx.lineWidth = 2.2;
    ctx.stroke();
  },
  decorate(ctx, { W, rects }) {
    peppermint(ctx, 24, 24, 17);
    peppermint(ctx, W - 24, 24, 17);
    rowGaps(rects).forEach((y) => {
      peppermint(ctx, 16, y, 8);
      peppermint(ctx, W - 16, y, 8);
    });
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    candyCane(ctx, 44, footer.y + 78, 92, 9, -0.22);
    candyCane(ctx, 62, footer.y + 84, 84, 9, 0.18, true);
    candyCane(ctx, W - 44, footer.y + 78, 92, 9, 0.22, true);
    candyCane(ctx, W - 62, footer.y + 84, 84, 9, -0.18);
    holly(ctx, 54, footer.y + 120, 14, -1.4, "#2a9d5c");
    holly(ctx, W - 54, footer.y + 120, 14, -1.7, "#2a9d5c");
    const L = textLayout(env, t);
    if (L.hasCap) {
      fitFont(ctx, t.caption, 220, 34, (s) => `800 ${s}px ${fonts.display}`);
      ctx.fillStyle = "#d62839";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `400 21px ${fonts.pixel}`;
      setSpacing(ctx, 2);
      const s = fmtDate(t.date, "dots");
      const w = ctx.measureText(s).width + 20;
      rr(ctx, W / 2 - w / 2, L.dateY - 16, w, 22, 11);
      ctx.fillStyle = "#2a9d5c";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(s, W / 2, L.dateY);
      setSpacing(ctx, 0);
    }
  },
};

/* ───────────────────────────── 4. Snowy ───────────────────────────── */
const snowy: FrameTheme = {
  id: "snowy",
  name: "Snowy Christmas",
  tagline: "Icy blues & fresh snowfall",
  swatches: ["#bfe0f5", "#ffffff", "#1d4e74"],
  background(ctx, { W, H, rng }) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#d8eefb");
    g.addColorStop(0.5, "#a9d3ef");
    g.addColorStop(1, "#d9effc");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const r = 2.5 + rng() * 6;
      ctx.globalAlpha = 0.35 + rng() * 0.55;
      if (rng() > 0.45) snowflake(ctx, x, y, r, "#ffffff", Math.max(0.7, r * 0.13), rng());
      else circle(ctx, x, y, r * 0.3, "#ffffff");
    }
    ctx.globalAlpha = 1;
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(30,80,130,.35)", 10, 3);
    const m = grow(r, 6);
    rr(ctx, m.x, m.y, m.w, m.h, 6);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  },
  afterPhoto(ctx, r, i, env) {
    // snow cap with drips
    const x0 = r.x - 8;
    const x1 = r.x + r.w + 8;
    const y = r.y - 5;
    shadow(ctx, env, "rgba(30,80,130,.3)", 3, 1.5);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(x0, y + 4);
    const bumps = 9;
    for (let b = 0; b < bumps; b++) {
      const bx = x0 + ((x1 - x0) * (b + 0.5)) / bumps;
      const bw = (x1 - x0) / bumps;
      ctx.quadraticCurveTo(bx, y - 7 - ((b * 7 + i * 3) % 4), bx + bw / 2, y + 1);
    }
    ctx.lineTo(x1, y + 7);
    const drips = [0.86, 0.68, 0.44, 0.22, 0.08];
    for (let d = 0; d < drips.length; d++) {
      const dx = x0 + (x1 - x0) * drips[d];
      const len = 6 + ((d * 5 + i * 7) % 9);
      ctx.lineTo(dx + 5, y + 7);
      ctx.quadraticCurveTo(dx + 5, y + 7 + len, dx, y + 7 + len);
      ctx.quadraticCurveTo(dx - 5, y + 7 + len, dx - 5, y + 7);
    }
    ctx.lineTo(x0, y + 7);
    ctx.closePath();
    ctx.fill();
  },
  decorate() {},
  text(ctx, env, t) {
    const { W, H, fonts } = env;
    // drifts
    ctx.fillStyle = "#e9f5fd";
    ctx.beginPath();
    ctx.moveTo(0, H - 30);
    const k = W / 400;
    ctx.bezierCurveTo(90 * k, H - 58, 180 * k, H - 20, 260 * k, H - 40);
    ctx.bezierCurveTo(320 * k, H - 56, 370 * k, H - 44, W, H - 50);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, H - 18);
    ctx.bezierCurveTo(110 * k, H - 36, 220 * k, H - 8, W, H - 26);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();
    pineTree(ctx, 36, H - 28, 54, "#2f6f5a", "#ffffff");
    pineTree(ctx, 62, H - 22, 36, "#3b8069", "#ffffff");
    snowman(ctx, W - 44, H - 22, 86);
    const L = textLayout(env, t, 52, 84);
    if (L.hasCap) {
      fitFont(ctx, t.caption, 230, 32, (s) => `italic 700 ${s}px ${fonts.display}`);
      ctx.fillStyle = "#1d4e74";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `500 12px ${fonts.sans}`;
      setSpacing(ctx, 4);
      ctx.fillStyle = "#3a6d93";
      ctx.fillText(`❄ ${fmtDate(t.date, "long")} ❄`, W / 2, L.dateY);
      setSpacing(ctx, 0);
    }
  },
};

/* ───────────────────────────── 5. Gold ───────────────────────────── */
function goldGrad(ctx: C, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#f7e3a0");
  g.addColorStop(0.45, "#c9962e");
  g.addColorStop(0.7, "#f3d27a");
  g.addColorStop(1, "#a87921");
  return g;
}

const gold: FrameTheme = {
  id: "gold",
  name: "Gold Christmas",
  tagline: "Emerald & gilded art deco",
  swatches: ["#0f2a1d", "#d4a73c", "#f7e3a0"],
  background(ctx, { W, H, rng, footer }) {
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.45, H * 0.7);
    g.addColorStop(0, "#1b4a33");
    g.addColorStop(1, "#0b2117");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = goldGrad(ctx, 0, 0, W, H);
    ctx.lineWidth = 1.8;
    ctx.strokeRect(9, 9, W - 18, H - 18);
    ctx.lineWidth = 0.7;
    ctx.strokeRect(13.5, 13.5, W - 27, H - 27);
    const corners: [number, number, number][] = [
      [9, 9, 0], [W - 9, 9, Math.PI / 2], [W - 9, H - 9, Math.PI], [9, H - 9, -Math.PI / 2],
    ];
    for (const [x, y, a] of corners) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.strokeStyle = "#d4a73c";
      ctx.lineWidth = 0.8;
      for (let k = 0; k < 5; k++) {
        const ang = (k / 4) * (Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * 16, Math.sin(ang) * 16);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI / 2);
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 40; i++) {
      const side = rng() > 0.5;
      const x = side ? 15 + rng() * 10 : W - 25 + rng() * 10;
      ctx.globalAlpha = 0.4 + rng() * 0.6;
      sparkle(ctx, x, 40 + rng() * (footer.y + footer.h - 196), 1.5 + rng() * 3.5, "#f3d27a");
    }
    ctx.globalAlpha = 1;
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(0,0,0,.5)", 10, 3);
    const m = grow(r, 4);
    ctx.fillStyle = goldGrad(ctx, m.x, m.y, m.x + m.w, m.y + m.h);
    ctx.fillRect(m.x, m.y, m.w, m.h);
  },
  afterPhoto(ctx, r) {
    ctx.strokeStyle = "rgba(11,33,23,.6)";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
  },
  decorate(ctx, { W }) {
    ornament(ctx, 80, 30, 8, "#d4a73c", { stringLen: 14, stringColor: "#d4a73c", band: "#0f2a1d" });
    ornament(ctx, W / 2, 34, 11, "#e9c25e", { stringLen: 14, stringColor: "#d4a73c", band: "#7a1820" });
    ornament(ctx, W - 80, 30, 8, "#d4a73c", { stringLen: 14, stringColor: "#d4a73c", band: "#0f2a1d" });
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    const L = textLayout(env, t, 66, 104);
    const divY = footer.y + 32;
    ctx.strokeStyle = "#d4a73c";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 110, divY);
    ctx.lineTo(W / 2 - 14, divY);
    ctx.moveTo(W / 2 + 14, divY);
    ctx.lineTo(W / 2 + 110, divY);
    ctx.stroke();
    star(ctx, W / 2, divY, 7, "#f3d27a");
    if (L.hasCap) {
      const cap = t.caption.toUpperCase();
      setSpacing(ctx, 4);
      fitFont(ctx, cap, 320, 26, (s) => `600 ${s}px ${fonts.display}`);
      ctx.fillStyle = goldGrad(ctx, 0, L.capY - 24, 0, L.capY + 4);
      ctx.fillText(cap, W / 2, L.capY);
      setSpacing(ctx, 0);
    }
    if (L.hasDate && t.date) {
      ctx.font = `italic 400 16px ${fonts.display}`;
      ctx.fillStyle = "#e8cf8a";
      ctx.fillText(fmtDate(t.date, "words"), W / 2, L.dateY);
    }
    sparkle(ctx, 60, footer.y + 120, 6, "#f3d27a");
    sparkle(ctx, W - 60, footer.y + 120, 6, "#f3d27a");
    sparkle(ctx, 76, footer.y + 108, 3, "#f3d27a");
    sparkle(ctx, W - 76, footer.y + 108, 3, "#f3d27a");
  },
};

/* ───────────────────────────── 6. Gingerbread ───────────────────────────── */
const gingerbread: FrameTheme = {
  id: "gingerbread",
  name: "Gingerbread",
  tagline: "Cookies, icing & gumdrops",
  swatches: ["#b86f3a", "#fff7ee", "#e63946"],
  photoRadius: 4,
  background(ctx, { W, H, rng }) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#c27a43");
    g.addColorStop(1, "#a45f2d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    speckle(ctx, W, H, rng, 900, ["#7d4519", "#d9955c"], 1.6);
    ctx.strokeStyle = "#fff7ee";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    wavyRect(ctx, 11, 11, W - 22, H - 22, 2.4, 14);
    ctx.stroke();
    for (let x = 24; x < W - 16; x += 14) {
      circle(ctx, x, 20, 1.3, "#fff7ee");
      circle(ctx, x, H - 20, 1.3, "#fff7ee");
    }
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(70,30,5,.45)", 6, 3);
    const m = grow(r, 6);
    rr(ctx, m.x, m.y, m.w, m.h, 10);
    ctx.fillStyle = "#fff7ee";
    ctx.fill();
    shadow(ctx, env, "transparent", 0);
    ctx.strokeStyle = "#f2c9a2";
    ctx.lineWidth = 1;
    wavyRect(ctx, m.x + 3, m.y + 3, m.w - 6, m.h - 6, 1, 8);
    ctx.stroke();
  },
  decorate(ctx, { W, rects }) {
    const cols = ["#e63946", "#2a9d5c", "#ffc93c", "#8e5bd6", "#ff7eb6"];
    const n = Math.floor((W - 50) / 50);
    const x0 = (W - (n - 1) * 50) / 2;
    for (let i = 0; i < n; i++) gumdrop(ctx, x0 + i * 50, 22, 7, cols[i % cols.length]);
    rowGaps(rects).forEach((y, i) => {
      gumdrop(ctx, 14, y, 6, cols[(i + 1) % cols.length]);
      gumdrop(ctx, W - 14, y, 6, cols[(i + 3) % cols.length]);
    });
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    gingerbreadMan(ctx, 52, footer.y + 78, 82, -0.14);
    gingerbreadMan(ctx, W - 52, footer.y + 78, 82, 0.14);
    const L = textLayout(env, t, 66, 106);
    if (L.hasCap) {
      fitFont(ctx, t.caption, 220, 46, (s) => `700 ${s}px ${fonts.script}`);
      shadow(ctx, env, "rgba(80,35,5,.7)", 0, 2);
      ctx.fillStyle = "#fff7ee";
      ctx.fillText(t.caption, W / 2, L.capY);
      shadow(ctx, env, "transparent", 0);
    }
    if (L.hasDate && t.date) {
      ctx.font = `700 12px ${fonts.sans}`;
      setSpacing(ctx, 3);
      ctx.fillStyle = "#ffe8cf";
      ctx.fillText(fmtDate(t.date, "long"), W / 2, L.dateY);
      setSpacing(ctx, 0);
    }
  },
};

/* ───────────────────────────── 7. Pink ───────────────────────────── */
const pink: FrameTheme = {
  id: "pink",
  name: "Pink Christmas",
  tagline: "Bows, sparkles & sugarplums",
  swatches: ["#fbc7d6", "#e2457a", "#ffffff"],
  photoRadius: 6,
  background(ctx, { W, H }) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#ffdbe6");
    g.addColorStop(1, "#f8b7ca");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let y = 11, row = 0; y < H; y += 22, row++)
      for (let x = row % 2 ? 11 : 22; x < W; x += 22) circle(ctx, x, y, 2.2, "rgba(255,255,255,.55)");
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    rr(ctx, 10, 10, W - 20, H - 20, 16);
    ctx.stroke();
    ctx.setLineDash([]);
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(214,70,120,.35)", 10, 3);
    const m = grow(r, 6);
    rr(ctx, m.x, m.y, m.w, m.h, 11);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  },
  afterPhoto(ctx, r, i) {
    bow(ctx, r.x + (i % 2 ? r.w - 34 : 34), r.y - 2, 26, "#e2457a");
  },
  decorate(ctx, { W, rects, rng }) {
    rects.forEach((r) => {
      for (let k = 0; k < 3; k++) {
        const left = rng() > 0.5;
        const x = left ? 14 + rng() * 6 : W - 20 + rng() * 6;
        const y = r.y + 20 + rng() * (r.h - 40);
        if (k === 1) heart(ctx, x, y, 9, "#ff7aa5");
        else sparkle(ctx, x, y, 4 + rng() * 3, "#ffffff");
      }
    });
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    ornament(ctx, 42, footer.y + 78, 13, "#ff7aa5", { stringLen: 40, stringColor: "#ffffff", band: "#ffffff" });
    ornament(ctx, 70, footer.y + 58, 9, "#c77dff", { stringLen: 24, stringColor: "#ffffff" });
    ornament(ctx, W - 42, footer.y + 78, 13, "#ff7aa5", { stringLen: 40, stringColor: "#ffffff", band: "#ffffff" });
    ornament(ctx, W - 70, footer.y + 58, 9, "#ffffff", { stringLen: 24, stringColor: "#ffffff", capColor: "#e2457a" });
    const L = textLayout(env, t, 66, 104);
    if (L.hasCap) {
      fitFont(ctx, t.caption, 230, 46, (s) => `700 ${s}px ${fonts.script}`);
      ctx.fillStyle = "#c2185b";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `600 12px ${fonts.sans}`;
      setSpacing(ctx, 3);
      const s = fmtDate(t.date, "dots");
      ctx.fillStyle = "#d0577f";
      ctx.fillText(s, W / 2, L.dateY);
      setSpacing(ctx, 0);
      const w = ctx.measureText(s).width;
      heart(ctx, W / 2 - w / 2 - 18, L.dateY - 4, 10, "#e2457a");
      heart(ctx, W / 2 + w / 2 + 18, L.dateY - 4, 10, "#e2457a");
    }
    sparkle(ctx, W / 2 - 120, footer.y + 30, 5, "#ffffff");
    sparkle(ctx, W / 2 + 124, footer.y + 36, 4, "#ffffff");
  },
};

/* ───────────────────────────── 8. Retro 90s ───────────────────────────── */
const retro90s: FrameTheme = {
  id: "retro90s",
  name: "Retro 90s",
  tagline: "Stickers, confetti & VHS vibes",
  swatches: ["#fdf0d5", "#ff4f9a", "#12b5a6"],
  background(ctx, { W, H, rng }) {
    ctx.fillStyle = "#fdf0d5";
    ctx.fillRect(0, 0, W, H);
    const cols = ["#ff4f9a", "#12b5a6", "#ffc935", "#7b4fd6", "#e63946", "#2a9d5c"];
    for (let i = 0; i < 120; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const col = cols[Math.floor(rng() * cols.length)];
      const kind = rng();
      if (kind < 0.35) squiggle(ctx, x, y, 14 + rng() * 10, rng() * 6, col);
      else if (kind < 0.6) triangle(ctx, x, y, 7 + rng() * 5, rng() * 6, col, rng() > 0.5);
      else if (kind < 0.8) circle(ctx, x, y, 2 + rng() * 2.5, col);
      else {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(x, y, 4 + rng() * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const sq = 8;
    for (const y0 of [0, H - sq * 2])
      for (let row = 0; row < 2; row++)
        for (let x = 0; x < W; x += sq) {
          ctx.fillStyle = (x / sq + row) % 2 ? "#e63946" : "#fdf0d5";
          ctx.fillRect(x, y0 + row * sq, sq, sq);
        }
  },
  mat(ctx, r) {
    const m = grow(r, 4);
    ctx.fillStyle = "#ff4f9a";
    ctx.fillRect(m.x + 6, m.y + 6, m.w, m.h);
    ctx.fillStyle = "#111111";
    ctx.fillRect(m.x, m.y, m.w, m.h);
  },
  decorate(ctx, { rects, fonts }) {
    const [a, b, c, d] = rects;
    const grid = !!b && a.y === b.y; // square layouts: keep the stickers out of the centre
    // starburst "XMAS!"
    starburst(ctx, a.x + a.w - 10, a.y + 12, 30, "#ffc935");
    ctx.save();
    ctx.translate(a.x + a.w - 10, a.y + 14);
    ctx.rotate(0.2);
    ctx.fillStyle = "#111";
    ctx.font = `400 22px ${fonts.pixel}`;
    ctx.textAlign = "center";
    ctx.fillText("XMAS!", 0, 4);
    ctx.restore();
    // pill sticker
    ctx.save();
    const pill = b ?? a; // solo prints put the pill on the only photo
    ctx.translate(pill.x + 46, pill.y + pill.h - 6);
    ctx.rotate(-0.12);
    rr(ctx, -50, -13, 100, 26, 13);
    ctx.fillStyle = "#12b5a6";
    ctx.fill();
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = `400 19px ${fonts.pixel}`;
    ctx.textAlign = "center";
    ctx.fillText("HO HO HO", 0, 5);
    ctx.restore();
    // smiley ornament (needs a 3rd photo)
    if (c) {
      const sx = grid ? c.x + 2 : c.x + c.w - 4;
      const sy = grid ? c.y + c.h - 26 : c.y + 30;
      circle(ctx, sx, sy, 19, "#111");
      circle(ctx, sx, sy, 17, "#ffc935");
      ctx.fillStyle = "#111";
      ctx.fillRect(sx - 7, sy - 7, 3, 6);
      ctx.fillRect(sx + 4, sy - 7, 3, 6);
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy + 1, 9, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
    // heart sticker (only when there is a 4th photo)
    if (d) {
      ctx.save();
      if (grid) ctx.translate(d.x + d.w - 10, d.y + d.h - 18);
      else ctx.translate(d.x + 8, d.y + 16);
      ctx.rotate(-0.25);
      heart(ctx, 0, 2, 44, "#111");
      heart(ctx, 0, 1, 38, "#e63946");
      ctx.fillStyle = "#fff";
      ctx.font = `400 13px ${fonts.pixel}`;
      ctx.textAlign = "center";
      ctx.fillText("#1 ELF", 0, 2);
      ctx.restore();
    }
  },
  text(ctx, env, t) {
    const { W, fonts } = env;
    const L = textLayout(env, t, 60, 102);
    if (L.hasCap) {
      const cap = t.caption.toUpperCase();
      const s = fitFont(ctx, cap, 300, 42, (n) => `400 ${n}px ${fonts.pixel}`);
      const w = ctx.measureText(cap).width + 24;
      ctx.save();
      ctx.translate(W / 2, L.capY - s * 0.3);
      ctx.rotate(-0.025);
      ctx.fillStyle = "#111";
      ctx.fillRect(-w / 2 + 4, -s * 0.55 + 4, w, s * 1.05);
      ctx.fillStyle = "#ffc935";
      ctx.fillRect(-w / 2, -s * 0.55, w, s * 1.05);
      ctx.fillStyle = "#111";
      ctx.fillText(cap, 0, s * 0.3);
      ctx.restore();
    }
    if (L.hasDate && t.date) {
      ctx.font = `400 22px ${fonts.pixel}`;
      setSpacing(ctx, 2);
      ctx.fillStyle = "#7b4fd6";
      ctx.fillText(fmtDate(t.date, "short"), W / 2, L.dateY + 6);
      setSpacing(ctx, 0);
      star(ctx, W / 2 - 64, L.dateY, 6, "#ff4f9a");
      star(ctx, W / 2 + 64, L.dateY, 6, "#12b5a6");
    }
    triangle(ctx, 40, env.footer.y + 70, 18, 0.3, "#12b5a6");
    squiggle(ctx, W - 42, env.footer.y + 70, 34, -0.5, "#ff4f9a", 3);
  },
};

/* ───────────────────────────── 11. Santa ───────────────────────────── */
const santa: FrameTheme = {
  id: "santa",
  name: "Ho Ho Santa",
  tagline: "Santa hats for everyone",
  swatches: ["#c8102e", "#ffffff", "#1b1b1b"],
  photoRadius: 4,
  background(ctx, { W, H, rng }) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#d4162f");
    g.addColorStop(1, "#a50f24");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < Math.round((W * H) / 2200); i++) {
      ctx.globalAlpha = 0.25 + rng() * 0.4;
      circle(ctx, rng() * W, rng() * H, 1 + rng() * 2, "#ffffff");
    }
    ctx.globalAlpha = 1;
    // fluffy fur trim all the way round
    const fur = (x: number, y: number) => circle(ctx, x, y, 6.5 + rng() * 1.5, "#ffffff");
    for (let x = 6; x <= W - 6; x += 8) {
      fur(x, 7);
      fur(x, H - 7);
    }
    for (let y = 6; y <= H - 6; y += 8) {
      fur(7, y);
      fur(W - 7, y);
    }
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(80,0,10,.45)", 8, 3);
    const m = grow(r, 5);
    rr(ctx, m.x, m.y, m.w, m.h, 8);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  },
  afterPhoto(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(60,0,0,.35)", 3, 1.5);
    santaHat(ctx, r.x + 16, r.y + 2, 40, -0.45);
  },
  decorate() {},
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    const L = textLayout(env, t, 58, 104);
    shadow(ctx, env, "rgba(60,0,0,.35)", 4, 2);
    santaHead(ctx, 54, footer.y + 78, 70, -0.1);
    // a little present on the right
    const gx = W - 54;
    const gy = footer.y + 84;
    ctx.fillStyle = "#1f6b3a";
    ctx.fillRect(gx - 20, gy - 14, 40, 32);
    shadow(ctx, env, "transparent", 0);
    ctx.fillStyle = "#ffd25a";
    ctx.fillRect(gx - 3, gy - 14, 6, 32);
    ctx.fillRect(gx - 20, gy - 2, 40, 6);
    bow(ctx, gx, gy - 16, 22, "#ffd25a");
    if (L.hasDate && t.date) {
      // Santa's belt, with the date stitched on
      ctx.fillStyle = "#1b1b1b";
      ctx.fillRect(96, L.dateY - 17, W - 192, 24);
      ctx.strokeStyle = "#ffd25a";
      ctx.lineWidth = 2.5;
      rr(ctx, W / 2 - 64, L.dateY - 20, 128, 30, 4);
      ctx.stroke();
      ctx.font = `400 20px ${fonts.pixel}`;
      setSpacing(ctx, 2);
      ctx.fillStyle = "#ffd25a";
      ctx.fillText(fmtDate(t.date, "dots"), W / 2, L.dateY + 1);
      setSpacing(ctx, 0);
    }
    if (L.hasCap) {
      fitFont(ctx, t.caption, W - 200, 44, (s) => `700 ${s}px ${fonts.script}`);
      shadow(ctx, env, "rgba(60,0,0,.6)", 0, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(t.caption, W / 2, L.capY);
      shadow(ctx, env, "transparent", 0);
    }
  },
};

/* ───────────────────────────── 12. Reindeer ───────────────────────────── */
const reindeer: FrameTheme = {
  id: "reindeer",
  name: "Little Reindeer",
  tagline: "Red noses & tiny antlers",
  swatches: ["#f7ecdc", "#9a5b2e", "#e63946"],
  photoRadius: 6,
  background(ctx, { W, H }) {
    ctx.fillStyle = "#f7ecdc";
    ctx.fillRect(0, 0, W, H);
    for (let y = 26, row = 0; y < H; y += 30, row++)
      for (let x = row % 2 ? 26 : 41; x < W; x += 30) {
        if ((row + Math.round(x / 30)) % 3 === 0) heart(ctx, x, y, 7, "rgba(230,57,70,.22)");
        else star(ctx, x, y, 3, "rgba(154,91,46,.2)");
      }
    ctx.strokeStyle = "#9a5b2e";
    ctx.lineWidth = 3;
    rr(ctx, 8, 8, W - 16, H - 16, 14);
    ctx.stroke();
    ctx.strokeStyle = "#e63946";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    rr(ctx, 14, 14, W - 28, H - 28, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(110,60,20,.3)", 6, 2);
    const m = grow(r, 6);
    rr(ctx, m.x, m.y, m.w, m.h, 10);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    shadow(ctx, env, "transparent", 0);
    ctx.strokeStyle = "#c99a6e";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    const s = grow(r, 3);
    rr(ctx, s.x, s.y, s.w, s.h, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  },
  afterPhoto(ctx, r, i, env) {
    if (i % 2 === 0) return;
    shadow(ctx, env, "rgba(80,40,10,.35)", 3, 1.5);
    reindeerHead(ctx, r.x + r.w - 20, r.y + r.h - 10, 40, 0.18);
  },
  decorate(ctx, { W }) {
    const cols = ["#e63946", "#2f8f4e", "#ffcf4d"];
    const n = Math.floor((W - 80) / 26);
    const x0 = (W - (n - 1) * 26) / 2;
    ctx.strokeStyle = "#9a5b2e";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0 - 10, 18);
    for (let i = 0; i < n; i++) ctx.quadraticCurveTo(x0 + i * 26 - 13, 28, x0 + i * 26, 20);
    ctx.stroke();
    for (let i = 0; i < n; i++) circle(ctx, x0 + i * 26, 23, 4, cols[i % cols.length]);
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    reindeerHead(ctx, 52, footer.y + 88, 66, -0.14);
    reindeerHead(ctx, W - 52, footer.y + 88, 66, 0.14);
    const L = textLayout(env, t, 64, 104);
    if (L.hasCap) {
      fitFont(ctx, t.caption, W - 190, 44, (s) => `700 ${s}px ${fonts.script}`);
      ctx.fillStyle = "#7a4321";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `700 12px ${fonts.sans}`;
      setSpacing(ctx, 3);
      ctx.fillStyle = "#c0392b";
      ctx.fillText(fmtDate(t.date, "long"), W / 2, L.dateY);
      setSpacing(ctx, 0);
    }
  },
};

/* ───────────────────────────── 13. Photos only ───────────────────────────── */
const bare: FrameTheme = {
  id: "bare",
  name: "Photos Only White",
  tagline: "Just your photos on white, no caption",
  swatches: ["#ffffff", "#ffffff", "#dddddd"],
  noFooter: true,
  background(ctx, { W, H }) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
  },
  mat() {},
  decorate() {},
  text() {},
};

const bareblack: FrameTheme = {
  id: "bareblack",
  name: "Photos Only Black",
  tagline: "Just your photos on black, no caption",
  swatches: ["#111111", "#111111", "#444444"],
  noFooter: true,
  background(ctx, { W, H }) {
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, W, H);
  },
  mat() {},
  decorate() {},
  text() {},
};

/* ───────────────────────────── Plain color (pick your own) ───────────────────────────── */
/** True when a background colour is light enough to need dark text. */
function isLight(hex: string): boolean {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
}

const custom: FrameTheme = {
  id: "custom",
  name: "Plain",
  tagline: "A plain strip in any color you like",
  swatches: ["#f6c1cc", "#bfe3d0", "#c7d7f5"],
  background(ctx, { W, H, color }) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
  },
  mat() {},
  decorate() {},
  text(ctx, env, t) {
    const { W, fonts, color } = env;
    const light = isLight(color);
    const L = textLayout(env, t);
    if (L.hasCap) {
      fitFont(ctx, t.caption, W - 80, 30, (s) => `500 ${s}px ${fonts.display}`);
      ctx.fillStyle = light ? "#2b1d16" : "#ffffff";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `500 12px ${fonts.sans}`;
      setSpacing(ctx, 4);
      ctx.fillStyle = light ? "rgba(43,29,22,.6)" : "rgba(255,255,255,.7)";
      ctx.fillText(fmtDate(t.date, "dots"), W / 2, L.dateY);
      setSpacing(ctx, 0);
    }
  },
};

/* ───────────────────────────── Real photo booth ───────────────────────────── */
const booth: FrameTheme = {
  id: "booth",
  name: "Real Booth",
  tagline: "Just like a strip from a real photo booth",
  swatches: ["#f7f5ef", "#1a1a1a", "#d9d4c7"],
  noFooter: true,
  photoRadius: 1.5,
  background(ctx, { W, H, rng }) {
    ctx.fillStyle = "#f7f5ef";
    ctx.fillRect(0, 0, W, H);
    // glossy photo paper: a soft sheen and a few paper fibres
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(255,255,255,.55)");
    g.addColorStop(0.45, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(200,192,175,.18)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    speckle(ctx, W, H, rng, Math.round((W * H) / 900), ["rgba(150,140,120,.10)"], 1);
  },
  mat() {},
  afterPhoto(ctx, r) {
    // a hint of the print's edge, like ink sitting on the paper
    ctx.strokeStyle = "rgba(0,0,0,.22)";
    ctx.lineWidth = 0.7;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    const g = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    g.addColorStop(0, "rgba(255,255,255,.10)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
  },
  decorate() {},
  text() {},
};

/* ───────────────────────────── Cozy plaid ───────────────────────────── */
const plaid: FrameTheme = {
  id: "plaid",
  name: "Cozy Plaid",
  tagline: "Flannel-pajama tartan with a big red bow",
  swatches: ["#b3202a", "#1f4d36", "#f4e6c8"],
  background(ctx, { W, H }) {
    ctx.fillStyle = "#b3202a";
    ctx.fillRect(0, 0, W, H);
    const band = (horizontal: boolean, at: number, w: number, color: string) => {
      ctx.fillStyle = color;
      if (horizontal) ctx.fillRect(0, at, W, w);
      else ctx.fillRect(at, 0, w, H);
    };
    for (const horiz of [true, false]) {
      const len = horiz ? H : W;
      for (let a = 0; a < len; a += 64) {
        band(horiz, a, 22, "rgba(20,60,40,.55)");
        band(horiz, a + 30, 3, "rgba(244,230,200,.35)");
        band(horiz, a + 44, 8, "rgba(0,0,0,.18)");
      }
    }
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(0,0,0,.4)", 8, 3);
    ctx.fillStyle = "#f4e6c8";
    const m = grow(r, 6);
    rr(ctx, m.x, m.y, m.w, m.h, 4);
    ctx.fill();
  },
  decorate(ctx, { W }) {
    bow(ctx, W / 2, 20, 34, "#d62839");
    holly(ctx, 28, 24, 22, 0.3);
    holly(ctx, W - 28, 24, 22, Math.PI - 0.3);
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    ctx.fillStyle = "#f4e6c8";
    rr(ctx, 30, footer.y + 18, W - 60, footer.h - 34, 10);
    ctx.fill();
    const L = textLayout(env, t);
    if (L.hasCap) {
      fitFont(ctx, t.caption, W - 100, 34, (s) => `700 ${s}px ${fonts.script}`);
      ctx.fillStyle = "#8e1820";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `400 20px ${fonts.pixel}`;
      setSpacing(ctx, 3);
      ctx.fillStyle = "#1f4d36";
      ctx.fillText(fmtDate(t.date, "long"), W / 2, L.dateY + 4);
      setSpacing(ctx, 0);
    }
  },
};

/* ───────────────────────────── Hot cocoa ───────────────────────────── */
const cocoa: FrameTheme = {
  id: "cocoa",
  name: "Hot Cocoa",
  tagline: "Marshmallows, whipped cream & cozy vibes",
  swatches: ["#6b3e26", "#fff6ea", "#e8a5b5"],
  photoRadius: 8,
  background(ctx, { W, H, rng }) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#7a472c");
    g.addColorStop(1, "#5a321e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // marshmallows
    for (let i = 0; i < (W * H) / 4200; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const s = 5 + rng() * 5;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng() * Math.PI);
      ctx.fillStyle = rng() < 0.25 ? "rgba(248,196,210,.8)" : "rgba(255,246,234,.85)";
      rr(ctx, -s / 2, -s / 2, s, s, s * 0.3);
      ctx.fill();
      ctx.restore();
    }
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(30,10,0,.45)", 8, 3);
    ctx.fillStyle = "#fff6ea";
    const m = grow(r, 6);
    rr(ctx, m.x, m.y, m.w, m.h, 12);
    ctx.fill();
  },
  decorate(ctx, { W }) {
    // whipped-cream drip along the top
    ctx.fillStyle = "#fff6ea";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 14);
    for (let x = W; x > 0; x -= 40) {
      ctx.quadraticCurveTo(x - 10, 30, x - 20, 16);
      ctx.quadraticCurveTo(x - 30, 6, x - 40, 14);
    }
    ctx.closePath();
    ctx.fill();
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    const L = textLayout(env, t);
    if (L.hasCap) {
      fitFont(ctx, t.caption, W - 90, 38, (s) => `700 ${s}px ${fonts.script}`);
      ctx.fillStyle = "#fff6ea";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `600 12px ${fonts.sans}`;
      setSpacing(ctx, 4);
      ctx.fillStyle = "#f3c9a5";
      ctx.fillText(fmtDate(t.date, "dots"), W / 2, L.dateY);
      setSpacing(ctx, 0);
    }
    heart(ctx, 38, footer.y + footer.h - 30, 18, "#e8a5b5");
    heart(ctx, W - 38, footer.y + footer.h - 30, 18, "#e8a5b5");
  },
};

/* ───────────────────────────── Frosty friends ───────────────────────────── */
const frosty: FrameTheme = {
  id: "frosty",
  name: "Frosty Friends",
  tagline: "Snowmen buddies on a frosty blue day",
  swatches: ["#cfe6f7", "#ffffff", "#d62839"],
  photoRadius: 6,
  background(ctx, { W, H, rng }) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#dff0fb");
    g.addColorStop(1, "#b7d8f0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < (W * H) / 6000; i++)
      snowflake(ctx, rng() * W, rng() * H, 3 + rng() * 6, "rgba(255,255,255,.85)", undefined, rng() * Math.PI);
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(40,90,140,.3)", 8, 2);
    ctx.fillStyle = "#ffffff";
    const m = grow(r, 5);
    rr(ctx, m.x, m.y, m.w, m.h, 10);
    ctx.fill();
  },
  decorate() {},
  text(ctx, env, t) {
    const { W, H, footer, fonts } = env;
    // a snowbank along the bottom
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - 26);
    for (let x = 0; x <= W; x += 50) ctx.quadraticCurveTo(x + 25, H - 40, x + 50, H - 26);
    ctx.lineTo(W, H);
    ctx.fill();
    snowman(ctx, 40, H - 14, 70);
    snowman(ctx, W - 40, H - 14, 70);
    const L = textLayout(env, t, 52, 90);
    if (L.hasCap) {
      fitFont(ctx, t.caption, W - 150, 32, (s) => `italic 700 ${s}px ${fonts.display}`);
      ctx.fillStyle = "#2a5d8a";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `400 19px ${fonts.pixel}`;
      setSpacing(ctx, 3);
      ctx.fillStyle = "#d62839";
      ctx.fillText(fmtDate(t.date, "long"), W / 2, L.dateY);
      setSpacing(ctx, 0);
    }
    void footer;
  },
};

/* ───────────────────────────── Sugar cookie (cute pastel) ───────────────────────────── */
const sugar: FrameTheme = {
  id: "sugar",
  name: "Sugar Cookie",
  tagline: "Pastel sprinkles, hearts & gumdrops",
  swatches: ["#fde4ec", "#bfe8d8", "#ffd27a"],
  photoRadius: 10,
  background(ctx, { W, H, rng }) {
    ctx.fillStyle = "#fde4ec";
    ctx.fillRect(0, 0, W, H);
    const colors = ["#ff8fb1", "#7fd6b8", "#ffd27a", "#9cc7ff", "#c8a8ff"];
    for (let i = 0; i < (W * H) / 1600; i++) {
      ctx.save();
      ctx.translate(rng() * W, rng() * H);
      ctx.rotate(rng() * Math.PI);
      ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
      rr(ctx, -4, -1.3, 8, 2.6, 1.3);
      ctx.fill();
      ctx.restore();
    }
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(200,90,130,.25)", 6, 2);
    ctx.fillStyle = "#ffffff";
    const m = grow(r, 6);
    rr(ctx, m.x, m.y, m.w, m.h, 14);
    ctx.fill();
  },
  decorate(ctx, env) {
    const { W, rects } = env;
    heart(ctx, 20, 22, 20, "#ff8fb1");
    star(ctx, W - 20, 20, 10, "#ffd27a");
    for (const y of rowGaps(rects)) {
      gumdrop(ctx, 14, y, 7, "#7fd6b8");
      heart(ctx, W - 14, y + 2, 14, "#ff8fb1");
    }
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    const L = textLayout(env, t);
    if (L.hasCap) {
      fitFont(ctx, t.caption, W - 100, 38, (s) => `700 ${s}px ${fonts.script}`);
      ctx.fillStyle = "#d94f7f";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `600 12px ${fonts.sans}`;
      setSpacing(ctx, 4);
      ctx.fillStyle = "#3aa184";
      ctx.fillText(fmtDate(t.date, "dots"), W / 2, L.dateY);
      setSpacing(ctx, 0);
    }
    gumdrop(ctx, 40, footer.y + footer.h - 34, 12, "#ffd27a");
    gumdrop(ctx, W - 40, footer.y + footer.h - 34, 12, "#9cc7ff");
    heart(ctx, 64, footer.y + footer.h - 26, 14, "#ff8fb1");
    heart(ctx, W - 64, footer.y + footer.h - 26, 14, "#c8a8ff");
  },
};

/* ───────────────────────────── Silent night ───────────────────────────── */
const starry: FrameTheme = {
  id: "starry",
  name: "Silent Night",
  tagline: "Midnight blue, gold stars & a crescent moon",
  swatches: ["#13204a", "#e8c56a", "#f5f0e1"],
  background(ctx, { W, H, rng }) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0e1838");
    g.addColorStop(1, "#1d2f66");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < (W * H) / 1800; i++) circle(ctx, rng() * W, rng() * H, 0.5 + rng() * 0.9, `rgba(255,244,214,${0.3 + rng() * 0.6})`);
    for (let i = 0; i < (W * H) / 26000; i++) sparkle(ctx, rng() * W, rng() * H, 3 + rng() * 4, "#e8c56a");
  },
  mat(ctx, r, _i, env) {
    shadow(ctx, env, "rgba(0,0,0,.5)", 10, 3);
    ctx.fillStyle = "#f5f0e1";
    const m = grow(r, 4);
    ctx.fillRect(m.x, m.y, m.w, m.h);
    shadow(ctx, env, "transparent", 0);
    ctx.strokeStyle = "#e8c56a";
    ctx.lineWidth = 1;
    const o = grow(r, 7);
    ctx.strokeRect(o.x, o.y, o.w, o.h);
  },
  decorate(ctx, { W }) {
    // crescent moon
    circle(ctx, W - 30, 22, 11, "#f5e3a8");
    circle(ctx, W - 25, 18, 10, "#0f1a3c");
    star(ctx, 26, 20, 8, "#e8c56a");
  },
  text(ctx, env, t) {
    const { W, footer, fonts } = env;
    const L = textLayout(env, t);
    if (L.hasCap) {
      fitFont(ctx, t.caption, W - 90, 36, (s) => `italic 600 ${s}px ${fonts.display}`);
      ctx.fillStyle = "#e8c56a";
      ctx.fillText(t.caption, W / 2, L.capY);
    }
    if (L.hasDate && t.date) {
      ctx.font = `400 20px ${fonts.pixel}`;
      setSpacing(ctx, 4);
      ctx.fillStyle = "#f5f0e1";
      ctx.fillText(fmtDate(t.date, "long"), W / 2, L.dateY + 6);
      setSpacing(ctx, 0);
    }
    star(ctx, 36, footer.y + footer.h - 30, 9, "#e8c56a");
    star(ctx, W - 36, footer.y + footer.h - 30, 9, "#e8c56a");
  },
};

/* ───────────────────────────── Themed strips (shared recipe) ───────────────────────────── */
interface Recipe {
  id: FrameId;
  name: string;
  tagline: string;
  swatches: string[];
  bg(ctx: C, env: FrameEnv): void;
  matColor: string;
  matRadius?: number;
  photoRadius?: number;
  cap: string;
  date: string;
  font: "script" | "display" | "pixel" | "sans";
  /** Little drawings in the gaps between photos (left and right). */
  gap?(ctx: C, x: number, y: number, side: -1 | 1, i: number): void;
  /** Drawings around the top edge. */
  top?(ctx: C, env: FrameEnv): void;
  /** Drawings in the bottom corners of the footer. */
  corners?(ctx: C, x: number, y: number, side: -1 | 1): void;
}

function themed(o: Recipe): FrameTheme {
  return {
    id: o.id,
    name: o.name,
    tagline: o.tagline,
    swatches: o.swatches,
    photoRadius: o.photoRadius,
    background: (ctx, env) => o.bg(ctx, env),
    mat(ctx, r, _i, env) {
      shadow(ctx, env, "rgba(0,0,0,.25)", 7, 2);
      ctx.fillStyle = o.matColor;
      const m = grow(r, 6);
      rr(ctx, m.x, m.y, m.w, m.h, o.matRadius ?? 6);
      ctx.fill();
    },
    decorate(ctx, env) {
      if (o.top) {
        ctx.save();
        o.top(ctx, env);
        ctx.restore();
      }
      if (o.gap)
        rowGaps(env.rects).forEach((y, i) => {
          o.gap!(ctx, 14, y, -1, i);
          o.gap!(ctx, env.W - 14, y, 1, i);
        });
    },
    text(ctx, env, t) {
      const { W, footer, fonts } = env;
      const L = textLayout(env, t);
      if (L.hasCap) {
        const make =
          o.font === "script" ? (s: number) => `700 ${s}px ${fonts.script}`
          : o.font === "pixel" ? (s: number) => `400 ${s}px ${fonts.pixel}`
          : o.font === "sans" ? (s: number) => `700 ${s}px ${fonts.sans}`
          : (s: number) => `italic 700 ${s}px ${fonts.display}`;
        fitFont(ctx, t.caption, W - 130, o.font === "script" ? 38 : 32, make);
        ctx.fillStyle = o.cap;
        ctx.fillText(t.caption, W / 2, L.capY);
      }
      if (L.hasDate && t.date) {
        ctx.font = `600 12px ${fonts.sans}`;
        setSpacing(ctx, 4);
        ctx.fillStyle = o.date;
        ctx.fillText(fmtDate(t.date, "dots"), W / 2, L.dateY);
        setSpacing(ctx, 0);
      }
      if (o.corners) {
        const y = footer.y + footer.h - 40;
        ctx.save();
        o.corners(ctx, 38, y, -1);
        ctx.restore();
        ctx.save();
        o.corners(ctx, W - 38, y, 1);
        ctx.restore();
      }
    },
  };
}

function fillBg(ctx: C, W: number, H: number, top: string, bottom = top) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function scatter(env: FrameEnv, per: number, draw: (x: number, y: number, k: number) => void) {
  const { W, H, rng } = env;
  for (let i = 0; i < Math.round((W * H) / per); i++) draw(rng() * W, rng() * H, rng());
}

const penguins = themed({
  id: "penguins",
  name: "Penguin Party",
  tagline: "Tiny penguins in scarves & Santa hats",
  swatches: ["#d9ecf7", "#23283b", "#d62839"],
  bg(ctx, env) {
    fillBg(ctx, env.W, env.H, "#e6f3fb", "#c4e0f2");
    scatter(env, 3500, (x, y, k) => snowflake(ctx, x, y, 2 + k * 4, "rgba(255,255,255,.9)"));
  },
  matColor: "#ffffff",
  matRadius: 10,
  photoRadius: 6,
  cap: "#23283b",
  date: "#d62839",
  font: "display",
  top(ctx, { W }) {
    penguin(ctx, 26, 34, 30);
    santaHat(ctx, 26, 14, 14);
    penguin(ctx, W - 26, 34, 30);
    santaHat(ctx, W - 26, 14, 14);
  },
  gap(ctx, x, y, side) {
    snowflake(ctx, x, y + 2, 6, side < 0 ? "#7fb3d9" : "#d62839");
  },
  corners(ctx, x, y, side) {
    penguin(ctx, x, y + 28, 44);
    if (side > 0) santaHat(ctx, x, y - 10, 18);
  },
});

const birthday = themed({
  id: "birthday",
  name: "Birthday Bash",
  tagline: "Balloons, bunting, confetti & cake",
  swatches: ["#fff4d6", "#ff8fb1", "#9cc7ff"],
  bg(ctx, env) {
    fillBg(ctx, env.W, env.H, "#fff7e3", "#ffe9f0");
    const colors = ["#ff8fb1", "#9cc7ff", "#ffd27a", "#7fd6b8", "#c8a8ff"];
    scatter(env, 1500, (x, y, k) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(k * 6);
      ctx.fillStyle = colors[Math.floor(k * 997) % colors.length];
      if (k < 0.5) ctx.fillRect(-3, -1.5, 6, 3);
      else circle(ctx, 0, 0, 2, ctx.fillStyle as string);
      ctx.restore();
    });
  },
  matColor: "#ffffff",
  matRadius: 10,
  photoRadius: 6,
  cap: "#e0507e",
  date: "#5b8fd6",
  font: "script",
  top(ctx, { W }) {
    bunting(ctx, 8, W - 8, 6, ["#ff8fb1", "#ffd27a", "#9cc7ff", "#7fd6b8", "#c8a8ff"], 14);
  },
  gap(ctx, x, y, side, i) {
    balloon(ctx, x, y - 6, 14, ["#ff8fb1", "#9cc7ff", "#ffd27a", "#c8a8ff"][(i * 2 + (side > 0 ? 1 : 0)) % 4]);
  },
  corners(ctx, x, y, side) {
    if (side < 0) cake(ctx, x, y + 34, 40);
    else {
      balloon(ctx, x - 10, y - 4, 20, "#ff8fb1");
      balloon(ctx, x + 8, y - 12, 20, "#9cc7ff");
    }
  },
});

const halloween = themed({
  id: "halloween",
  name: "Spooky Cute",
  tagline: "Pumpkins, friendly ghosts & little bats",
  swatches: ["#2a1a3a", "#ff9a2e", "#fbf8ff"],
  bg(ctx, env) {
    fillBg(ctx, env.W, env.H, "#2e1d42", "#1b1029");
    scatter(env, 2200, (x, y, k) => circle(ctx, x, y, 0.5 + k, `rgba(255,220,150,${0.2 + k * 0.5})`));
    circle(ctx, env.W - 40, env.H * 0.5, 0, "transparent");
  },
  matColor: "#ff9a2e",
  matRadius: 8,
  photoRadius: 4,
  cap: "#ffb357",
  date: "#c8a8ff",
  font: "display",
  top(ctx, { W }) {
    circle(ctx, W - 28, 22, 13, "#ffe7a3");
    bat(ctx, 30, 20, 30, "#0e0716");
    bat(ctx, W / 2, 14, 22, "#0e0716");
  },
  gap(ctx, x, y, side, i) {
    if ((i + (side > 0 ? 1 : 0)) % 2) ghost(ctx, x, y, 18);
    else bat(ctx, x, y, 20, "#c8a8ff");
  },
  corners(ctx, x, y, side) {
    if (side < 0) pumpkin(ctx, x, y + 18, 40);
    else ghost(ctx, x, y + 10, 40);
  },
});

const romance = themed({
  id: "romance",
  name: "Sweetheart",
  tagline: "Soft pink, love hearts & a little sparkle",
  swatches: ["#ffd6e0", "#e0507e", "#ffffff"],
  bg(ctx, env) {
    fillBg(ctx, env.W, env.H, "#ffe3ea", "#ffc9d6");
    scatter(env, 3000, (x, y, k) => heart(ctx, x, y, 6 + k * 10, `rgba(224,80,126,${0.12 + k * 0.2})`));
    scatter(env, 9000, (x, y, k) => sparkle(ctx, x, y, 3 + k * 3, "rgba(255,255,255,.9)"));
  },
  matColor: "#ffffff",
  matRadius: 14,
  photoRadius: 10,
  cap: "#c2335f",
  date: "#e07a98",
  font: "script",
  top(ctx, { W }) {
    heartCluster(ctx, 28, 26, 18, ["#e0507e", "#ff8fb1", "#ffffff"]);
    heartCluster(ctx, W - 28, 26, 18, ["#e0507e", "#ffffff", "#ff8fb1"]);
  },
  gap(ctx, x, y, side) {
    heart(ctx, x, y + 2, 14, side < 0 ? "#e0507e" : "#ffffff");
  },
  corners(ctx, x, y) {
    heartCluster(ctx, x, y + 14, 26, ["#e0507e", "#ff8fb1", "#ffffff"]);
  },
});

const cats = themed({
  id: "cats",
  name: "Kitty Cats",
  tagline: "Cute kitties, paw prints & balls of yarn",
  swatches: ["#fff0e0", "#f4a259", "#ff8fb1"],
  bg(ctx, env) {
    fillBg(ctx, env.W, env.H, "#fff3e6", "#ffe4d1");
    scatter(env, 3200, (x, y, k) => pawPrint(ctx, x, y, 8 + k * 6, `rgba(244,162,89,${0.15 + k * 0.15})`, k * 6));
  },
  matColor: "#ffffff",
  matRadius: 12,
  photoRadius: 8,
  cap: "#c96a2b",
  date: "#e07a98",
  font: "script",
  top(ctx, { W }) {
    catFace(ctx, 30, 26, 30, "#f4a259");
    catFace(ctx, W - 30, 26, 30, "#8d8d99", "#ffc1cc");
  },
  gap(ctx, x, y, side, i) {
    if ((i + (side > 0 ? 1 : 0)) % 2) yarn(ctx, x, y + 2, 7, "#ff8fb1");
    else pawPrint(ctx, x, y + 2, 14, "#f4a259");
  },
  corners(ctx, x, y, side) {
    catFace(ctx, x, y + 10, 44, side < 0 ? "#2b2b33" : "#f4a259");
  },
});

const dogs = themed({
  id: "dogs",
  name: "Puppy Love",
  tagline: "Happy pups, bones & paw prints",
  swatches: ["#e8f4ff", "#d9a066", "#5b8fd6"],
  bg(ctx, env) {
    fillBg(ctx, env.W, env.H, "#eaf5ff", "#d6e9fb");
    scatter(env, 3400, (x, y, k) =>
      k < 0.5 ? pawPrint(ctx, x, y, 9 + k * 8, "rgba(91,143,214,.18)", k * 6) : bone(ctx, x, y, 14 + k * 4, k * 6, "rgba(255,255,255,.8)"),
    );
  },
  matColor: "#ffffff",
  matRadius: 12,
  photoRadius: 8,
  cap: "#3f6fb3",
  date: "#c48545",
  font: "display",
  top(ctx, { W }) {
    dogFace(ctx, 30, 26, 30);
    dogFace(ctx, W - 30, 26, 30, "#f3e2c7", "#6b4b33");
  },
  gap(ctx, x, y, side) {
    if (side < 0) bone(ctx, x, y + 2, 18, 0.6, "#ffffff");
    else pawPrint(ctx, x, y + 2, 14, "#5b8fd6");
  },
  corners(ctx, x, y, side) {
    dogFace(ctx, x, y + 10, 44, side < 0 ? "#d9a066" : "#3a3a3a", side < 0 ? "#8a5a33" : "#1d1d1d");
  },
});

const hedgehogs = themed({
  id: "hedgehogs",
  name: "Hedgehog Hug",
  tagline: "Little hedgehogs, mushrooms & autumn leaves",
  swatches: ["#f3ead2", "#7a5236", "#e0574f"],
  bg(ctx, env) {
    fillBg(ctx, env.W, env.H, "#f7efdc", "#ece0c2");
    scatter(env, 4200, (x, y, k) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(k * 6);
      ctx.fillStyle = ["rgba(224,87,79,.25)", "rgba(240,160,60,.25)", "rgba(110,150,80,.25)"][Math.floor(k * 3)];
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  },
  matColor: "#fffaf0",
  matRadius: 10,
  photoRadius: 6,
  cap: "#7a5236",
  date: "#b7493f",
  font: "script",
  top(ctx, { W }) {
    hedgehog(ctx, 32, 24, 34);
    hedgehog(ctx, W - 32, 24, 34, true);
  },
  gap(ctx, x, y, side) {
    if (side < 0) mushroom(ctx, x, y + 8, 18);
    else hedgehog(ctx, x, y, 20, true);
  },
  corners(ctx, x, y, side) {
    hedgehog(ctx, x + side * 2, y + 12, 50, side > 0);
    mushroom(ctx, x - side * 26, y + 36, 18, "#f0a03c");
  },
});

const critters = themed({
  id: "critters",
  name: "Pocket Pals",
  tagline: "Original cute pocket monsters to collect",
  swatches: ["#fff7c2", "#7fd68a", "#ff9e6b"],
  bg(ctx, env) {
    fillBg(ctx, env.W, env.H, "#fff8cf", "#ffeaa8");
    scatter(env, 5000, (x, y, k) => star(ctx, x, y, 3 + k * 4, "rgba(255,190,60,.45)"));
  },
  matColor: "#ffffff",
  matRadius: 14,
  photoRadius: 8,
  cap: "#3d6fd1",
  date: "#e0574f",
  font: "pixel",
  top(ctx, { W }) {
    critter(ctx, 30, 26, 30, "#9be09f", 0);
    critter(ctx, W - 30, 26, 30, "#ff9e6b", 1);
  },
  gap(ctx, x, y, side, i) {
    const k = ((i + (side > 0 ? 2 : 0)) % 4) as 0 | 1 | 2 | 3;
    critter(ctx, x, y + 2, 18, ["#9be09f", "#ff9e6b", "#8fc8ff", "#f6c1e0"][k], k);
  },
  corners(ctx, x, y, side) {
    critter(ctx, x, y + 14, 44, side < 0 ? "#8fc8ff" : "#f6c1e0", side < 0 ? 2 : 3);
  },
});

export const FRAMES: FrameTheme[] = [
  classic, santa, reindeer, plaid, cocoa, frosty, sugar, penguins, starry, vintage, candycane, snowy, gold, gingerbread, pink, retro90s,
  romance, birthday, halloween, cats, dogs, hedgehogs, critters,
  custom, booth, bare, bareblack,
];
export const FRAME_MAP = Object.fromEntries(FRAMES.map((f) => [f.id, f])) as Record<FrameId, FrameTheme>;
