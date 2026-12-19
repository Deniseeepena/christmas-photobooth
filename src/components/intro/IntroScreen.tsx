"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import AsciiTree from "./AsciiTree";
import FairyLights from "@/components/ambient/FairyLights";
import Footer from "@/components/ambient/Footer";
import { sound } from "@/lib/sound";
import { music } from "@/lib/music";
import Santa from "./Santa";
import Snowman from "./Snowman";

const GREETING = "Merry Christmas!";
const BURST = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2;
  const d = 140 + (i % 4) * 55;
  return {
    x: Math.cos(a) * d,
    y: Math.sin(a) * d,
    ch: ["✦", "❄", "✧", "★", "·"][i % 5],
    color: ["#ffd66b", "#ffffff", "#ff8fa3", "#9fe7ff", "#b7f5a0"][i % 5],
  };
});

/** Opening screen: the clickable ASCII tree and the way into the booth. */
export default function IntroScreen({ onEnter }: { onEnter: () => void }) {
  const [entering, setEntering] = useState(false);

  const enter = () => {
    if (entering) return;
    setEntering(true);
    sound.unlock();
    sound.chime();
    // let the magic chime ring out on its own, then fade the music in
    if (music.prefersOn()) music.start(1.6);
    window.setTimeout(onEnter, 1100);
  };

  return (
    <motion.main
      className="night-sky relative flex min-h-dvh flex-col items-center overflow-hidden"
      exit={{ opacity: 0, scale: 1.08, filter: "blur(6px)" }}
      transition={{ duration: 0.7, ease: "easeInOut" }}
    >
      <FairyLights className="absolute inset-x-0 top-0 z-10" />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pt-14 pb-4">
        <motion.p
          className="mb-3 text-center font-script text-3xl font-bold text-gold-soft drop-shadow-[0_2px_0_rgba(0,0,0,.5)] sm:text-4xl"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <span className="hidden text-2xl text-gold-soft/70 sm:inline">✦</span> Denise&apos;s Christmas Photo Booth{" "}
          <span className="hidden text-2xl text-gold-soft/70 sm:inline">✦</span>
        </motion.p>

        <div className="relative">
        <motion.button
          type="button"
          onClick={enter}
          aria-label="Enter the photobooth"
          className="group relative cursor-pointer rounded-3xl text-[13px] sm:text-[17px] md:text-[20px] outline-none"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={entering ? { scale: [1, 1.08, 0.96], opacity: 1 } : { opacity: 1, scale: 1 }}
          whileHover={entering ? undefined : { scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: entering ? 0.9 : 0.6, ease: "easeOut" }}
        >
          <span className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-gold/0 blur-3xl transition-colors duration-500 group-hover:bg-gold/15" />
          <AsciiTree bright={entering} />
          {entering &&
            BURST.map((b, i) => (
              <motion.span
                key={i}
                className="pointer-events-none absolute left-1/2 top-[40%] text-xl"
                style={{ color: b.color, textShadow: `0 0 10px ${b.color}` }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                animate={{ x: b.x, y: b.y, opacity: 0, scale: 1.4, rotate: 180 }}
                transition={{ duration: 1.05, ease: "easeOut" }}
              >
                {b.ch}
              </motion.span>
            ))}
        </motion.button>
        <Snowman className="absolute -left-6 bottom-0 h-24 w-20 sm:-left-24 sm:h-36 sm:w-32 md:-left-32" />
        <Santa className="absolute -right-6 bottom-0 h-24 w-20 sm:-right-24 sm:h-36 sm:w-32 md:-right-32" />
        </div>

        <h1 className="mt-5 font-display text-3xl font-bold italic text-cream sm:text-5xl" aria-label="Merry Christmas!">
          <motion.span
            className="mr-2 inline-block text-gold-soft"
            animate={{ rotate: [0, 20, -10, 0], scale: [1, 1.25, 1] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          >
            ✨
          </motion.span>
          {Array.from(GREETING).map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: [0, -5, 0] }}
              transition={{
                opacity: { delay: 0.5 + i * 0.05 },
                y: { delay: 1.2 + i * 0.08, duration: 1.6, repeat: Infinity, repeatDelay: 2.2 },
              }}
            >
              {ch === " " ? " " : ch}
            </motion.span>
          ))}
          <motion.span
            className="ml-2 inline-block text-gold-soft"
            animate={{ rotate: [0, -20, 10, 0], scale: [1, 1.25, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: 1.2 }}
          >
            ✨
          </motion.span>
        </h1>

        <motion.p
          className="mt-3 font-script text-2xl text-cream/80 sm:text-3xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.8 }}
        >
          Your little Christmas photobooth awaits…
        </motion.p>

        <motion.button
          type="button"
          onClick={enter}
          className="btn btn-red mt-7 px-7 py-3.5 font-pixel text-xl tracking-widest sm:text-2xl"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6 }}
        >
          ENTER THE PHOTOBOOTH 🎄
        </motion.button>
        <p className="mt-3 font-pixel text-sm tracking-wider text-cream/40">(psst… you can click the tree too)</p>
      </div>

      <Footer />

      {entering && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-50 bg-snow"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 0.85] }}
          transition={{ duration: 1.1, times: [0, 0.55, 1] }}
        />
      )}
    </motion.main>
  );
}
