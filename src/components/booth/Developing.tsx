"use client";

import { motion } from "framer-motion";
import type { PhotoSlots } from "@/lib/types";

const ORNAMENTS = ["#c1272d", "#f1d48a", "#1f4d36", "#fbf3e4"];

/** "Printing…" interlude: the strip slides out of the booth's slot while the ornaments bounce. */
export default function Developing({ photos }: { photos: PhotoSlots }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-10" role="status" aria-live="polite">
      <div className="relative flex flex-col items-center">
        <div className="slot relative z-10 h-4 w-52 rounded-full bg-black" />
        <div className="-mt-2 h-[340px] w-40 overflow-hidden">
          <motion.div
            className="mx-auto w-32 space-y-1.5 rounded-b-md bg-cream p-2 shadow-2xl"
            initial={{ y: -330 }}
            animate={{ y: 0 }}
            transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
          >
            {photos.map((ph, i) => (
              <motion.div
                key={i}
                className="aspect-[4/3] overflow-hidden bg-ink"
                initial={{ opacity: 0.1, filter: "brightness(2.2) sepia(1)" }}
                animate={{ opacity: 1, filter: "brightness(1) sepia(0)" }}
                transition={{ delay: 0.6 + i * 0.25, duration: 1.1 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {ph && <img src={ph.thumb} alt="" className="h-full w-full object-cover" />}
              </motion.div>
            ))}
            <div className="h-8" />
          </motion.div>
        </div>
      </div>
      <div className="mt-6 flex gap-3" aria-hidden>
        {ORNAMENTS.map((c, i) => (
          <motion.span
            key={c}
            className="block size-4 rounded-full border-2 border-ink"
            style={{ background: c }}
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12 }}
          />
        ))}
      </div>
      <p className="mt-4 font-pixel text-2xl tracking-[0.2em] text-gold-soft">DEVELOPING YOUR STRIP…</p>
      <p className="font-script text-xl text-cream/60">sprinkling a little Christmas magic ✨</p>
    </div>
  );
}
