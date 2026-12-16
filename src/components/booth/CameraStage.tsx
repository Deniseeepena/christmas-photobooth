"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, FlipHorizontal2, ImageUp, Loader2, RefreshCw, RotateCcw, SwitchCamera, X } from "lucide-react";
import { useCamera, type Facing } from "@/hooks/useCamera";
import { captureFromVideo, photoFromFile } from "@/lib/capture";
import { FILTER_MAP } from "@/lib/filters";
import { wait } from "@/lib/canvas";
import { sound } from "@/lib/sound";
import { SHOTS, type FilterId, type PhotoSlots } from "@/lib/types";
import FilterPicker, { FilterOverlay, cssFilter } from "./FilterPicker";

interface Props {
  photos: PhotoSlots;
  setPhotos: (p: PhotoSlots) => void;
  /** When set, only this slot is (re)shot, then we go straight back to the result. */
  retakeIndex: number | null;
  onCancelRetake: () => void;
  onComplete: (p: PhotoSlots) => void;
  filter: FilterId;
  setFilter: (f: FilterId) => void;
  intensity: number;
  setIntensity: (k: number) => void;
  mirror: boolean;
  setMirror: (m: boolean) => void;
}

const COUNT_MS = 850;

export default function CameraStage(p: Props) {
  const { photos, retakeIndex, filter, intensity, mirror } = p;
  const [facing, setFacing] = useState<Facing>("user");
  const cam = useCamera(true, facing);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [flash, setFlash] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const run = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);

  // stop any running countdown when the stage unmounts
  useEffect(
    () => () => {
      run.current += 1;
    },
    [],
  );

  // keep the <video> attached to the current stream
  const { videoRef, stream } = cam;
  useEffect(() => {
    const v = videoRef.current;
    if (v && stream && v.srcObject !== stream) {
      v.srcObject = stream;
      void v.play().catch(() => undefined);
    }
  }, [videoRef, stream]);

  const targets = (current: PhotoSlots) =>
    retakeIndex !== null ? [retakeIndex] : current.flatMap((ph, i) => (ph ? [] : [i]));

  const filled = photos.filter(Boolean).length;
  const nextIndex = retakeIndex ?? photos.findIndex((ph) => !ph);
  const shownIndex = active ?? (nextIndex < 0 ? SHOTS - 1 : nextIndex);

  const finish = (current: PhotoSlots) => {
    if (current.every(Boolean)) p.onComplete(current);
  };

  const shoot = async () => {
    if (busy || cam.status !== "ready") return;
    sound.unlock();
    const id = ++run.current;
    setBusy(true);
    const current = [...photos];
    for (const i of targets(current)) {
      setActive(i);
      for (const n of [3, 2, 1]) {
        setCount(n);
        sound.beep(n);
        await wait(COUNT_MS);
        if (run.current !== id) return;
      }
      setCount(null);
      const v = videoRef.current;
      if (!v) break;
      try {
        current[i] = captureFromVideo(v, mirror);
      } catch {
        break;
      }
      sound.shutter();
      setFlash((f) => f + 1);
      p.setPhotos([...current]);
      await wait(900);
      if (run.current !== id) return;
    }
    setActive(null);
    setBusy(false);
    finish(current);
  };

  const restart = () => {
    run.current += 1;
    setBusy(false);
    setCount(null);
    setActive(null);
    p.setPhotos(Array(SHOTS).fill(null));
  };

  const clearSlot = (i: number) => {
    if (busy || retakeIndex !== null) return;
    sound.pop();
    const next = [...photos];
    next[i] = null;
    p.setPhotos(next);
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadError(null);
    setUploading(true);
    const current = [...photos];
    const slots = targets(current);
    try {
      const list = Array.from(files).slice(0, slots.length);
      const loaded = await Promise.all(list.map(photoFromFile));
      loaded.forEach((ph, j) => (current[slots[j]] = ph));
      p.setPhotos(current);
      sound.pop();
      const left = current.filter((x) => !x).length;
      if (left > 0) setUploadError(`Nice! ${left} more photo${left > 1 ? "s" : ""} to go: upload or snap ${left > 1 ? "them" : "it"}.`);
      finish(current);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Couldn't read that image.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const def = FILTER_MAP[filter];
  const ready = cam.status === "ready";

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 pb-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      {/* ── The booth ── */}
      <section className="paper card relative min-w-0 overflow-hidden p-3 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="hidden items-center gap-1.5 sm:flex" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className="marquee-bulb size-2.5 rounded-full" style={{ animationDelay: `${i * 0.24}s` }} />
            ))}
          </div>
          <motion.div
            key={retakeIndex !== null ? `r${retakeIndex}` : shownIndex}
            initial={{ y: -6, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mx-auto whitespace-nowrap rounded-full bg-ink px-4 py-1 font-pixel text-lg tracking-[0.2em] text-gold-soft sm:mx-0 sm:text-xl"
            aria-live="polite"
          >
            {retakeIndex !== null ? `RETAKE PHOTO ${retakeIndex + 1}` : `PHOTO ${Math.min(shownIndex + 1, SHOTS)} OF ${SHOTS}`}
          </motion.div>
          <div className="hidden items-center gap-1.5 sm:flex" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className="marquee-bulb size-2.5 rounded-full" style={{ animationDelay: `${(4 - i) * 0.24}s` }} />
            ))}
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border-[3px] border-ink bg-night">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`h-full w-full object-cover transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
            style={{ transform: mirror ? "scaleX(-1)" : undefined, filter: cssFilter(def, intensity) }}
          />
          {ready && <FilterOverlay def={def} k={intensity} />}

          {/* loading */}
          {cam.status === "loading" || cam.status === "idle" ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-cream/80">
              <motion.span
                className="text-4xl"
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              >
                ❄
              </motion.span>
              <p className="font-pixel text-lg tracking-widest">warming up the camera…</p>
              <p className="max-w-xs px-4 text-center text-xs text-cream/50">
                Your browser may ask for camera permission. Photos stay on your device.
              </p>
            </div>
          ) : null}

          {/* error */}
          {cam.status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-pine-deep/90 p-6 text-center">
              <span className="text-4xl">📷❄️</span>
              <p className="max-w-md text-sm text-cream/85 sm:text-base">{cam.error}</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" className="btn btn-cream btn-sm" onClick={cam.retry}>
                  <RefreshCw size={15} /> Try again
                </button>
                <button type="button" className="btn btn-gold btn-sm" onClick={() => fileInput.current?.click()}>
                  <ImageUp size={15} /> Upload {retakeIndex !== null ? "a photo" : "photos"}
                </button>
              </div>
            </div>
          )}

          {/* guide corners */}
          {ready && (
            <div className="pointer-events-none absolute inset-3 sm:inset-5" aria-hidden>
              {["left-0 top-0 border-l-2 border-t-2", "right-0 top-0 border-r-2 border-t-2", "left-0 bottom-0 border-l-2 border-b-2", "right-0 bottom-0 border-r-2 border-b-2"].map((c) => (
                <span key={c} className={`absolute size-6 border-cream/70 ${c}`} />
              ))}
            </div>
          )}

          {/* countdown */}
          <AnimatePresence>
            {count !== null && (
              <motion.div
                key={count}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                initial={{ scale: 1.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <span className="font-display text-[7rem] font-bold italic text-cream drop-shadow-[0_4px_0_#c1272d] sm:text-[10rem]">
                  {count}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* flash */}
          <AnimatePresence>
            {flash > 0 && (
              <motion.div
                key={flash}
                className="pointer-events-none absolute inset-0 bg-white"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>

          {/* top-right toggles */}
          <div className="absolute right-2 top-2 flex gap-2 sm:right-3 sm:top-3">
            <button
              type="button"
              className="icon-btn"
              aria-pressed={mirror}
              aria-label="Mirror camera"
              title="Mirror"
              onClick={() => p.setMirror(!mirror)}
              disabled={busy}
            >
              <FlipHorizontal2 size={18} />
            </button>
            {cam.canSwitch && (
              <button
                type="button"
                className="icon-btn"
                aria-label="Switch camera"
                title="Switch camera"
                disabled={busy}
                onClick={() => {
                  const f = facing === "user" ? "environment" : "user";
                  setFacing(f);
                  p.setMirror(f === "user");
                }}
              >
                <SwitchCamera size={18} />
              </button>
            )}
          </div>
        </div>

        {/* controls */}
        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="flex justify-start">
            {retakeIndex !== null ? (
              <button type="button" className="btn btn-cream btn-sm" onClick={p.onCancelRetake} disabled={busy}>
                <X size={15} /> Cancel
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-cream btn-sm"
                onClick={restart}
                disabled={filled === 0 && !busy}
                title="Start over"
              >
                <RotateCcw size={15} /> <span className="hidden sm:inline">Restart</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={shoot}
            disabled={!ready || busy}
            aria-label={busy ? "Taking photos" : "Take photos"}
            className="shutter flex size-20 items-center justify-center rounded-full text-cream sm:size-24"
          >
            {busy ? <Loader2 className="animate-spin" size={30} /> : <Camera size={34} strokeWidth={2.2} />}
          </button>
          <div className="flex justify-end">
            <button
              type="button"
              className="btn btn-cream btn-sm"
              onClick={() => fileInput.current?.click()}
              disabled={busy || uploading}
              title="Upload photos instead"
            >
              {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImageUp size={15} />}
              <span className="hidden sm:inline">Upload</span>
            </button>
          </div>
        </div>
        <p className="mt-3 text-center font-script text-xl text-ink/70">
          {busy
            ? "Smile! ✨"
            : retakeIndex !== null
              ? "One more go: press the big red button"
              : filled === 0
                ? "Press the big red button: 4 snaps, 3 seconds apart"
                : `${SHOTS - filled} to go: press to continue`}
        </p>
        {uploadError && <p className="mt-1 text-center text-sm text-berry">{uploadError}</p>}

        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple={retakeIndex === null}
          className="hidden"
          onChange={(e) => onFiles(e.target.files)}
        />
      </section>

      {/* ── Side panel: strip slots + filters ── */}
      <aside className="flex min-w-0 flex-col gap-5 rounded-2xl border border-cream/10 bg-night/50 p-4 backdrop-blur-sm">
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="label text-gold-soft">Your strip</span>
            <span className="font-pixel text-base text-cream/60">
              {filled}/{SHOTS}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
            {photos.map((ph, i) => {
              const isActive = (active ?? nextIndex) === i && (busy || retakeIndex === i);
              return (
                <div
                  key={i}
                  className={`slot relative aspect-[4/3] overflow-hidden rounded-md border-2 bg-black/50 ${
                    isActive ? "border-berry" : retakeIndex === i ? "border-gold-soft" : "border-cream/10"
                  }`}
                >
                  <AnimatePresence>
                    {ph && (
                      <motion.img
                        key={ph.id}
                        src={ph.thumb}
                        alt={`Photo ${i + 1}`}
                        className="h-full w-full object-cover"
                        initial={{ opacity: 0, scale: 1.2 }}
                        animate={{ opacity: retakeIndex === i ? 0.35 : 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        style={{ filter: cssFilter(def, intensity) }}
                      />
                    )}
                  </AnimatePresence>
                  {!ph && (
                    <span className="absolute inset-0 flex items-center justify-center font-pixel text-2xl text-cream/25">
                      {i + 1}
                    </span>
                  )}
                  {ph && retakeIndex === null && !busy && (
                    <button
                      type="button"
                      onClick={() => clearSlot(i)}
                      className="absolute right-1 top-1 rounded-full bg-night/80 p-1 text-cream opacity-90 transition hover:bg-berry"
                      aria-label={`Retake photo ${i + 1}`}
                      title="Retake this one"
                    >
                      <RotateCcw size={12} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <FilterPicker
          value={filter}
          onChange={p.setFilter}
          intensity={intensity}
          onIntensity={p.setIntensity}
          sample={null}
          compact
        />
        <p className="text-xs leading-relaxed text-cream/45">
          Pick a filter now, or change it on your finished strip later. Everything is processed right here in your
          browser.
        </p>
      </aside>
    </div>
  );
}
