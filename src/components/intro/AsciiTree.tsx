"use client";

import { memo, useEffect, useState } from "react";
import { mulberry32 } from "@/lib/canvas";

type Kind = "space" | "star" | "leaf" | "edge" | "light" | "ornament" | "garland" | "trunk" | "gift" | "snow";

interface Cell {
  ch: string;
  kind: Kind;
  color?: string;
  phase?: number;
}

const COLS = 27;
const TIERS = [
  [1, 3, 5, 7, 9],
  [7, 11, 15, 19],
  [11, 15, 19, 23, 27],
];
const LEAVES = ["*", "+", "^", "*", ".", "*", "+"];
const GREENS = ["#2f8f4e", "#3fae5f", "#237a40", "#56c271", "#4aa865"];
const ORNAMENT_COLORS = ["#ff4d5e", "#ffcf4d", "#ff8fd1", "#6fd3ff", "#ff4d5e"];
const LIGHT_COLORS = ["#ffd66b", "#ff5d6c", "#7fe3ff", "#b6ff8a", "#ffa8e2"];

function pad(cells: Cell[]): Cell[] {
  const left = Math.floor((COLS - cells.length) / 2);
  const right = COLS - cells.length - left;
  const sp = (): Cell => ({ ch: " ", kind: "space" });
  return [...Array.from({ length: left }, sp), ...cells, ...Array.from({ length: right }, sp)];
}

function fromString(s: string, map: (ch: string, i: number) => Cell): Cell[] {
  return Array.from(s).map(map);
}

function buildTree(): Cell[][] {
  const rng = mulberry32(1225);
  const rows: Cell[][] = [pad([{ ch: "★", kind: "star" }])];
  let r = 0;
  for (const tier of TIERS) {
    for (const w of tier) {
      r++;
      const offset = Math.floor((COLS - w) / 2);
      const cells: Cell[] = [];
      for (let i = 0; i < w; i++) {
        const col = offset + i;
        if (w >= 3 && i === 0) cells.push({ ch: "/", kind: "edge" });
        else if (w >= 3 && i === w - 1) cells.push({ ch: "\\", kind: "edge" });
        else if (w > 3 && (col + r * 2) % 11 === 0) cells.push({ ch: "~", kind: "garland" });
        else {
          const p = rng();
          if (p < 0.12)
            cells.push({ ch: rng() > 0.5 ? "o" : "●", kind: "ornament", color: ORNAMENT_COLORS[Math.floor(rng() * 5)] });
          else if (p < 0.27) cells.push({ ch: rng() > 0.4 ? "✦" : "•", kind: "light", phase: Math.floor(rng() * 20) });
          else
            cells.push({
              ch: w === 1 ? "^" : LEAVES[Math.floor(rng() * LEAVES.length)],
              kind: "leaf",
              color: GREENS[Math.floor(rng() * GREENS.length)],
            });
        }
      }
      rows.push(pad(cells));
    }
  }
  rows.push(pad(fromString("|||", (ch) => ({ ch, kind: "trunk" }))));
  rows.push(
    pad(
      fromString("[✚]  |||  [♥]", (ch, i) => {
        if (ch === "|") return { ch, kind: "trunk" };
        if (ch === " ") return { ch, kind: "space" };
        if (ch === "[" || ch === "]") return { ch, kind: "gift", color: i < 5 ? "#ff4d5e" : "#ffcf4d" };
        return { ch, kind: "gift", color: i < 5 ? "#ffcf4d" : "#ff4d5e" };
      }),
    ),
  );
  rows.push(pad(fromString("·*·❄·*·.·*·❄·*·.·*·❄·*·", (ch) => ({ ch, kind: "snow" }))));
  return rows;
}

const TREE = buildTree();

const FLOATERS = (() => {
  const rng = mulberry32(77);
  return Array.from({ length: 16 }, (_, i) => ({
    ch: ["❄", "✦", "*", "·", "❅", "+"][i % 6],
    left: `${rng() * 100}%`,
    top: `${rng() * 92}%`,
    size: 0.6 + rng() * 0.9,
    dur: 4 + rng() * 5,
    delay: -rng() * 6,
  }));
})();

const Row = memo(function Row({ row, tick }: { row: Cell[]; tick: number }) {
  return (
    <div className="flex justify-center leading-[1.08]">
      {row.map((c, i) => {
        let style: React.CSSProperties | undefined;
        let cls = "";
        switch (c.kind) {
          case "star":
            cls = "star-glow text-[1.5em] leading-[0.8] text-[#ffd66b]";
            break;
          case "leaf":
            style = { color: c.color };
            break;
          case "edge":
            style = { color: "#1d6b3a" };
            break;
          case "garland":
            style = { color: (tick + i) % 2 ? "#f1d48a" : "#d9ab45" };
            break;
          case "ornament":
            style = { color: c.color, textShadow: `0 0 6px ${c.color}88` };
            break;
          case "light": {
            const ph = (tick + (c.phase ?? 0)) % 5;
            const color = LIGHT_COLORS[(Math.floor((tick + (c.phase ?? 0)) / 3) + (c.phase ?? 0)) % LIGHT_COLORS.length];
            const on = ph !== 0;
            style = {
              color,
              opacity: on ? 1 : 0.3,
              textShadow: on ? `0 0 4px ${color}, 0 0 10px ${color}` : "none",
            };
            cls = "transition-[opacity,text-shadow,color] duration-300";
            break;
          }
          case "trunk":
            style = { color: "#a8703f" };
            break;
          case "gift":
            style = { color: c.color };
            break;
          case "snow":
            style = { color: "#eaf6ff", opacity: 0.55 + ((i + tick) % 3) * 0.15 };
            break;
        }
        return (
          <span key={i} className={`inline-block w-[0.62em] text-center ${cls}`} style={style}>
            {c.ch === " " ? " " : c.ch}
          </span>
        );
      })}
    </div>
  );
});

/** The ASCII Christmas tree, with twinkling lights and drifting flakes. */
export default function AsciiTree({ bright = false }: { bright?: boolean }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setTick((t) => t + 1), bright ? 180 : 380);
    return () => window.clearInterval(id);
  }, [bright]);

  return (
    <div className="relative select-none font-pixel" aria-hidden>
      {FLOATERS.map((f, i) => (
        <span
          key={i}
          className="drift absolute text-cream/80"
          style={
            {
              left: f.left,
              top: f.top,
              fontSize: `${f.size}em`,
              "--dur": `${f.dur}s`,
              "--delay": `${f.delay}s`,
            } as React.CSSProperties
          }
        >
          {f.ch}
        </span>
      ))}
      <div className="relative px-[1.2em]">
        {TREE.map((row, r) => (
          <Row key={r} row={row} tick={tick} />
        ))}
      </div>
    </div>
  );
}
