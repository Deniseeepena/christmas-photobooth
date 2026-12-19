"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Home, Volume2, VolumeX } from "lucide-react";
import FairyLights from "@/components/ambient/FairyLights";
import Footer from "@/components/ambient/Footer";
import { loadCanvasFonts, type CanvasFonts } from "@/lib/fonts";
import { sound } from "@/lib/sound";
import type { BoothStage, FilterId, FrameId, Layout, Photo, PhotoSlots, ShotCount } from "@/lib/types";
import CameraStage from "./CameraStage";
import Developing from "./Developing";
import ResultStage from "./ResultStage";

const empty = (n: ShotCount = 4): PhotoSlots => Array(n).fill(null);

/** The booth itself: owns the session state and moves between camera → developing → result. */
export default function Photobooth({ onExit }: { onExit: () => void }) {
  const [stage, setStage] = useState<BoothStage>("camera");
  const [shots, setShotsState] = useState<ShotCount>(4);
  const [photos, setPhotos] = useState<PhotoSlots>(() => empty(4));
  const [retakeIndex, setRetakeIndex] = useState<number | null>(null);
  const [filter, setFilter] = useState<FilterId>("original");
  const [intensity, setIntensity] = useState(1);
  const [frame, setFrame] = useState<FrameId>("classic");
  const [bgColor, setBgColor] = useState("#f6c1cc");
  const [layout, setLayout] = useState<Layout>("strip");
  const [mirror, setMirror] = useState(true);
  const [caption, setCaption] = useState(() => `Merry Christmas ${new Date().getFullYear()}`);
  const [showDate, setShowDate] = useState(true);
  const [date] = useState(() => new Date());
  const [fonts, setFonts] = useState<CanvasFonts | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(sound.isMuted());
    void loadCanvasFonts().then(setFonts);
  }, []);

  useEffect(() => {
    if (stage !== "developing") return;
    sound.chime();
    const t = window.setTimeout(() => setStage("result"), 2700);
    return () => window.clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stage]);

  /** Switch between 1-, 2-, 3- and 4-photo strips, keeping any photos already taken that still fit. */
  const setShots = (n: ShotCount) => {
    setShotsState(n);
    setPhotos((prev) => Array.from({ length: n }, (_, i) => prev[i] ?? null));
  };

  const complete = (p: PhotoSlots) => {
    setPhotos(p);
    if (retakeIndex !== null) {
      setRetakeIndex(null);
      setStage("result");
    } else {
      setStage("developing");
    }
  };

  const toggleMute = () => {
    const m = !muted;
    sound.setMuted(m);
    setMuted(m);
    if (!m) sound.pop();
  };

  const full = useMemo(() => (photos.every(Boolean) ? (photos as Photo[]) : null), [photos]);

  return (
    <motion.main
      className="booth-room relative flex min-h-dvh flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <FairyLights className="absolute inset-x-0 top-0 z-0 opacity-80" />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-12 pb-5 sm:pt-14">
        <button type="button" onClick={onExit} className="icon-btn" aria-label="Back to the tree" title="Back to the tree">
          <Home size={18} />
        </button>
        <div className="text-center">
          <h1 className="font-display text-2xl font-bold italic leading-none text-cream sm:text-3xl">
            Denise&apos;s <span className="text-berry">Photo Booth</span>
          </h1>
          <p className="mt-1 whitespace-nowrap font-pixel text-xs tracking-[0.15em] text-gold-soft/70 sm:text-sm sm:tracking-[0.25em]">SNAP · PRINT · ALL CHEER</p>
        </div>
        <button
          type="button"
          onClick={toggleMute}
          className="icon-btn"
          aria-pressed={muted}
          aria-label={muted ? "Unmute sounds" : "Mute sounds"}
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </header>

      <div className="relative z-10 flex flex-1 flex-col">
        <AnimatePresence mode="wait">
          {stage === "camera" && (
            <motion.div
              key="camera"
              className="flex flex-1 flex-col"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <CameraStage
                photos={photos}
                setPhotos={setPhotos}
                retakeIndex={retakeIndex}
                onCancelRetake={() => {
                  setRetakeIndex(null);
                  setStage("result");
                }}
                onComplete={complete}
                filter={filter}
                setFilter={setFilter}
                intensity={intensity}
                setIntensity={setIntensity}
                mirror={mirror}
                setMirror={setMirror}
                shots={shots}
                setShots={setShots}
              />
            </motion.div>
          )}
          {stage === "developing" && (
            <motion.div
              key="developing"
              className="flex flex-1 flex-col"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Developing photos={photos} />
            </motion.div>
          )}
          {stage === "result" && (
            <motion.div
              key="result"
              className="flex flex-1 flex-col"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {full && fonts ? (
                <ResultStage
                  photos={full}
                  fonts={fonts}
                  filter={filter}
                  setFilter={setFilter}
                  intensity={intensity}
                  setIntensity={setIntensity}
                  frame={frame}
                  setFrame={setFrame}
                  bgColor={bgColor}
                  setBgColor={setBgColor}
                  layout={layout}
                  setLayout={setLayout}
                  caption={caption}
                  setCaption={setCaption}
                  showDate={showDate}
                  setShowDate={setShowDate}
                  date={date}
                  onRetake={(i) => {
                    setRetakeIndex(i);
                    setStage("camera");
                  }}
                  onAnother={() => {
                    setPhotos(empty(shots));
                    setRetakeIndex(null);
                    setStage("camera");
                  }}
                />
              ) : (
                <p className="py-20 text-center font-pixel text-xl text-cream/60">wrapping your strip…</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Footer />
    </motion.main>
  );
}
