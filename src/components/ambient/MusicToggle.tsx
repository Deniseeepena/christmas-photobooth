"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Music, Music2 } from "lucide-react";
import { music } from "@/lib/music";

/** Floating ♪ button that turns the background music on and off. */
export default function MusicToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(music.isPlaying());
    return music.subscribe(setOn);
  }, []);

  return (
    <button
      type="button"
      onClick={() => music.toggle()}
      aria-pressed={on}
      aria-label={on ? "Turn music off" : "Play Christmas music"}
      title={on ? "Music off" : "Play Christmas music"}
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border-2 border-ink bg-cream py-2 pl-2.5 pr-3.5 text-sm font-bold text-ink shadow-[0_3px_0_#2b1d16] transition hover:-translate-y-0.5 active:translate-y-0.5 sm:bottom-5 sm:right-5"
    >
      <span className={`flex size-7 items-center justify-center rounded-full ${on ? "bg-berry text-cream" : "bg-ink/10"}`}>
        {on ? (
          <motion.span animate={{ rotate: [-12, 12, -12] }} transition={{ duration: 0.9, repeat: Infinity }}>
            <Music2 size={15} />
          </motion.span>
        ) : (
          <Music size={15} />
        )}
      </span>
      <span className="font-pixel text-base tracking-wider">{on ? "MUSIC ON" : "MUSIC OFF"}</span>
    </button>
  );
}
