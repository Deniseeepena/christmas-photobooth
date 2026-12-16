"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/** A small, round, waving Santa who says "ho ho ho!" when poked. */
export default function Santa({ className = "" }: { className?: string }) {
  const [talk, setTalk] = useState(false);

  const poke = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    setTalk(true);
    window.setTimeout(() => setTalk(false), 1800);
  };

  return (
    <motion.div
      className={`select-none ${className || "relative"}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9, type: "spring", stiffness: 140, damping: 12 }}
    >
      <AnimatePresence>
        {talk && (
          <motion.span
            className="absolute -top-9 left-1/2 whitespace-nowrap rounded-full border-2 border-ink bg-cream px-3 py-0.5 font-pixel text-base text-berry shadow-[0_2px_0_#2b1d16]"
            initial={{ opacity: 0, y: 6, x: "-50%", scale: 0.7 }}
            animate={{ opacity: 1, y: 0, x: "-50%", scale: 1 }}
            exit={{ opacity: 0, y: -4, x: "-50%" }}
          >
            ho ho ho!
          </motion.span>
        )}
      </AnimatePresence>
      <motion.svg
        viewBox="0 0 120 140"
        className="h-full w-full cursor-pointer drop-shadow-[0_6px_10px_rgba(0,0,0,.45)]"
        role="img"
        aria-label="A little Santa waving"
        tabIndex={0}
        onClick={poke}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && poke(e)}
        animate={talk ? { y: [0, -14, 0, -8, 0] } : { y: [0, -3, 0] }}
        transition={talk ? { duration: 0.8 } : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* boots */}
        <ellipse cx="44" cy="133" rx="13" ry="6" fill="#2b1d16" />
        <ellipse cx="76" cy="133" rx="13" ry="6" fill="#2b1d16" />
        {/* body */}
        <path d="M24 128 C 18 92, 34 72, 60 72 C 86 72, 102 92, 96 128 Z" fill="#d62839" />
        <rect x="56" y="76" width="8" height="52" fill="#fbf3e4" />
        <rect x="21" y="106" width="78" height="10" rx="3" fill="#2b1d16" />
        <rect x="52" y="103" width="16" height="16" rx="2" fill="none" stroke="#ffcf4d" strokeWidth="3" />
        <path d="M24 126 Q 60 134 96 126 L 97 131 Q 60 140 23 131 Z" fill="#fbf3e4" />
        {/* left arm resting */}
        <path d="M30 86 Q 16 100 22 112" stroke="#d62839" strokeWidth="11" strokeLinecap="round" fill="none" />
        <circle cx="22" cy="114" r="7" fill="#1f6b3a" />
        {/* right arm waving */}
        <motion.g
          style={{ transformOrigin: "88px 86px", transformBox: "view-box" }}
          animate={{ rotate: [0, -28, 0, -28, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
        >
          <path d="M88 86 Q 104 76 106 58" stroke="#d62839" strokeWidth="11" strokeLinecap="round" fill="none" />
          <rect x="99" y="60" width="14" height="6" rx="3" fill="#fbf3e4" />
          <circle cx="106" cy="54" r="7.5" fill="#1f6b3a" />
        </motion.g>
        {/* beard */}
        <g fill="#ffffff">
          <circle cx="40" cy="64" r="11" />
          <circle cx="48" cy="76" r="12" />
          <circle cx="60" cy="81" r="13" />
          <circle cx="72" cy="76" r="12" />
          <circle cx="80" cy="64" r="11" />
          <circle cx="60" cy="66" r="16" />
        </g>
        {/* face */}
        <circle cx="60" cy="50" r="17" fill="#f6c9a6" />
        <circle cx="49" cy="55" r="4.5" fill="#f07a8c" opacity=".55" />
        <circle cx="71" cy="55" r="4.5" fill="#f07a8c" opacity=".55" />
        <path d="M50 48 q 3.5 -4 7 0" stroke="#2b1d16" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M63 48 q 3.5 -4 7 0" stroke="#2b1d16" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <ellipse cx="53" cy="61" rx="8" ry="4.5" fill="#ffffff" transform="rotate(12 53 61)" />
        <ellipse cx="67" cy="61" rx="8" ry="4.5" fill="#ffffff" transform="rotate(-12 67 61)" />
        <circle cx="60" cy="56" r="4" fill="#ec8f7c" />
        <circle cx="58.8" cy="54.8" r="1.2" fill="#ffffff" opacity=".8" />
        {/* hat */}
        <path d="M40 38 C 42 12, 70 4, 92 22 L 88 28 C 76 18, 70 26, 80 38 Z" fill="#d62839" />
        <rect x="37" y="32" width="46" height="11" rx="5.5" fill="#ffffff" />
        <circle cx="92" cy="23" r="7" fill="#ffffff" />
      </motion.svg>
    </motion.div>
  );
}
