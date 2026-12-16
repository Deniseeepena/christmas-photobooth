"use client";

import { useEffect, useRef } from "react";

const CHARS = ["✦", "✧", "❄", "·", "✶"];
const COLORS = ["#ffd66b", "#ffffff", "#ff8fa3", "#9fe7ff", "#b7f5a0"];

/** A little trail of sparkles following the mouse (desktop only, respects reduced motion). */
export default function SparkleCursor() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 45 || el.childElementCount > 28) return;
      last = now;
      const s = document.createElement("span");
      s.className = "cursor-sparkle";
      s.textContent = CHARS[Math.floor(Math.random() * CHARS.length)];
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      s.style.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      s.style.fontSize = `${8 + Math.random() * 9}px`;
      s.style.setProperty("--dx", `${(Math.random() - 0.5) * 30}px`);
      s.addEventListener("animationend", () => s.remove(), { once: true });
      el.appendChild(s);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" />;
}
