"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/** A small snowman with a scarf and top hat who says "let it snow!" when poked. Santa's buddy on the other side of the tree. */
export default function Snowman({ className = "" }: { className?: string }) {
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
      transition={{ delay: 1.05, type: "spring", stiffness: 140, damping: 12 }}
    >
      <AnimatePresence>
        {talk && (
          <motion.span
            className="absolute -top-9 left-1/2 whitespace-nowrap rounded-full border-2 border-ink bg-cream px-3 py-0.5 font-pixel text-base text-[#1f6b3a] shadow-[0_2px_0_#2b1d16]"
            initial={{ opacity: 0, y: 6, x: "-50%", scale: 0.7 }}
            animate={{ opacity: 1, y: 0, x: "-50%", scale: 1 }}
            exit={{ opacity: 0, y: -4, x: "-50%" }}
          >
            let it snow!
          </motion.span>
        )}
      </AnimatePresence>
      <motion.svg
        viewBox="0 0 120 140"
        className="h-full w-full cursor-pointer drop-shadow-[0_6px_10px_rgba(0,0,0,.45)]"
        role="img"
        aria-label="A little snowman waving"
        tabIndex={0}
        onClick={poke}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && poke(e)}
        animate={talk ? { y: [0, -14, 0, -8, 0] } : { y: [0, -3, 0] }}
        transition={talk ? { duration: 0.8 } : { duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
      >
        {/* right stick arm resting */}
        <path d="M86 84 L 106 100 M 99 94 L 104 88" stroke="#7a4a26" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* left stick arm waving */}
        <motion.g
          style={{ transformOrigin: "34px 84px", transformBox: "view-box" }}
          animate={{ rotate: [0, 26, 0, 26, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }}
        >
          <path d="M34 84 L 14 62 M 20 69 L 12 70 M 18 66 L 19 58" stroke="#7a4a26" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </motion.g>
        {/* snow balls */}
        <circle cx="60" cy="112" r="26" fill="#f4f9ff" />
        <path d="M36 118 a 26 26 0 0 0 48 0 a 30 12 0 0 1 -48 0 Z" fill="#cfe3f5" />
        <circle cx="60" cy="78" r="20" fill="#f9fcff" />
        <path d="M42 84 a 20 20 0 0 0 36 0 a 24 9 0 0 1 -36 0 Z" fill="#d9e9f7" />
        {/* coal buttons */}
        <circle cx="60" cy="102" r="3" fill="#2b1d16" />
        <circle cx="60" cy="114" r="3" fill="#2b1d16" />
        <circle cx="60" cy="74" r="2.6" fill="#2b1d16" />
        <circle cx="60" cy="84" r="2.6" fill="#2b1d16" />
        {/* head */}
        <circle cx="60" cy="44" r="16" fill="#ffffff" />
        <circle cx="49" cy="49" r="3.5" fill="#f07a8c" opacity=".5" />
        <circle cx="71" cy="49" r="3.5" fill="#f07a8c" opacity=".5" />
        <circle cx="54" cy="41" r="2.3" fill="#2b1d16" />
        <circle cx="66" cy="41" r="2.3" fill="#2b1d16" />
        <path d="M60 45 L 75 48 L 60 49 Z" fill="#ff8a2a" />
        <path d="M52 52 q 8 5 16 0" stroke="#2b1d16" strokeWidth="2" strokeLinecap="round" strokeDasharray="0.1 3.6" fill="none" />
        {/* scarf */}
        <path d="M42 58 Q 60 66 78 58 L 78 65 Q 60 73 42 65 Z" fill="#d62839" />
        <path d="M68 63 L 74 86 L 64 86 L 61 65 Z" fill="#d62839" />
        <path d="M65 72 L 72 72 M 66 79 L 73 79" stroke="#fbf3e4" strokeWidth="2.5" />
        {/* top hat */}
        <rect x="40" y="26" width="40" height="6" rx="3" fill="#2b1d16" />
        <rect x="47" y="6" width="26" height="22" rx="2" fill="#2b1d16" />
        <rect x="47" y="20" width="26" height="5" fill="#1f6b3a" />
        <circle cx="68" cy="22.5" r="3" fill="#d62839" />
      </motion.svg>
    </motion.div>
  );
}
