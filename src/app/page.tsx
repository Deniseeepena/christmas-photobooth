"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import IntroScreen from "@/components/intro/IntroScreen";
import Photobooth from "@/components/booth/Photobooth";
import Snowfall from "@/components/ambient/Snowfall";
import SparkleCursor from "@/components/ambient/SparkleCursor";
import MusicToggle from "@/components/ambient/MusicToggle";

export default function Home() {
  const [view, setView] = useState<"intro" | "booth">("intro");

  return (
    <>
      <Snowfall className="z-30 opacity-60" />
      <SparkleCursor />
      <MusicToggle />
      <div className="relative z-[2]">
        <AnimatePresence mode="wait">
          {view === "intro" ? (
            <IntroScreen key="intro" onEnter={() => setView("booth")} />
          ) : (
            <Photobooth key="booth" onExit={() => setView("intro")} />
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
