"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, FlipHorizontal2, Zap, ZapOff, ImageUp, Loader2, RefreshCw, RotateCcw, SwitchCamera, X } from "lucide-react";
import { useCamera, type Facing } from "@/hooks/useCamera";
import { captureFromVideo, photoFromFile } from "@/lib/capture";
import { FILTER_MAP } from "@/lib/filters";
import { wait } from "@/lib/canvas";
import { sound } from "@/lib/sound";
import type { FilterId, PhotoSlots, ShotCount } from "@/lib/types";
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
  shots: ShotCount;
  setShots: (n: ShotCount) => void;
}

/** Remembers the flash setting between strips in this visit. */
let flashPreference = false;

/** One second per number: 5, 4, 3, 2, 1. */
const COUNT_MS = 1000;
const COUNTDOWN = [5, 4, 3, 2, 1];

export default function CameraStage(p: Props) {
  const { photos, retakeIndex, filter, intensity, mirror, shots } = p;
  const SHOTS = photos.length;
  const [facing, setFacing] = useState<Facing>("user");
  const [zoom, setZoomState] = useState(1);
  const [wide, setWide] = useState(false);
  const [flashOn, setFlashOnState] = useState(() => flashPreference);
  const setFlashOn = (on: boolean) => {
    flashPreference = on;
    setFlashOnState(on);
  };
  /** Full-screen white light for selfies (the "screen flash" phones use). */
  const [screenFlash, setScreenFlash] = useState(false);
  const [ultraWideId, setUltraWideId] = useState<string | null>(null);
  const cam = useCamera(true, facing, wide ? ultraWideId : null);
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

  // ── zoom & wide ──────────────────────────────────────────────
  const { hardwareZoom, setHardwareZoom, devices } = cam;
  // a separate ultra-wide lens for this side (iPhone/Android back cameras list one)
  useEffect(() => {
    const side = facing === "user" ? /front|user|facetime/i : /back|rear|environment/i;
    const ultra = devices.find((d) => /ultra ?wide/i.test(d.label) && side.test(d.label));
    if (ultra) setUltraWideId(ultra.deviceId);
  }, [devices, facing]);
  const wideAvailable = !!ultraWideId || (!!hardwareZoom && hardwareZoom.min < 1);
  /** Short message on the preview, e.g. when 0.5x isn't possible on this camera. */
  const [zoomNote, setZoomNote] = useState<string | null>(null);
  useEffect(() => {
    if (!zoomNote) return;
    const t = window.setTimeout(() => setZoomNote(null), 3200);
    return () => window.clearTimeout(t);
  }, [zoomNote]);
  /** Without a real wide lens, 0.5x shows the camera's whole view instead of cropping it ("semi-wide"). */
  const [videoAspect, setVideoAspect] = useState(4 / 3);
  const semiWide = wide && !wideAvailable;
  const goWide = () => {
    sound.pop();
    setZoomState(1);
    if (wideAvailable) {
      setWide(true);
      return;
    }
    if (Math.abs(videoAspect - 4 / 3) < 0.03) {
      // the camera already sends a 4:3 picture, so nothing is being cropped away
      setZoomNote("This camera is already showing its widest view.");
      return;
    }
    setWide(true);
    setZoomNote("Semi-wide: showing the camera's whole view ✨");
  };
  const maxZoom = Math.min(5, Math.max(3, hardwareZoom?.max ?? 3));
  const hwZoom = hardwareZoom ? Math.min(hardwareZoom.max, Math.max(Math.max(1, hardwareZoom.min), zoom)) : 1;
  /** What we still have to zoom by cropping, after the camera's own zoom. */
  const digitalZoom = wide ? 1 : zoom / hwZoom;
  const setZoom = (z: number) => {
    setWide(false);
    setZoomState(Math.round(Math.min(maxZoom, Math.max(1, z)) * 100) / 100);
  };
  useEffect(() => {
    if (!hardwareZoom) return;
    setHardwareZoom(wide && !ultraWideId ? hardwareZoom.min : hwZoom);
  }, [hardwareZoom, setHardwareZoom, wide, ultraWideId, hwZoom]);

  // pinch to zoom (phones) and trackpad pinch (laptops)
  const previewRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const setZoomRef = useRef(setZoom);
  setZoomRef.current = setZoom;
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    let startDist = 0;
    let startZoom = 1;
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        startDist = dist(e.touches);
        startZoom = zoomRef.current;
      }
    };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !startDist) return;
      e.preventDefault();
      setZoomRef.current(startZoom * (dist(e.touches) / startDist));
    };
    const onEnd = () => {
      startDist = 0;
    };
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return; // a trackpad pinch arrives as ctrl+wheel; plain scrolling still scrolls
      e.preventDefault();
      setZoomRef.current(zoomRef.current * Math.exp(-e.deltaY * 0.01));
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  // keep the <video> attached to the current stream
  const { videoRef, stream } = cam;
  const backdropRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const b = backdropRef.current;
    if (b && stream && b.srcObject !== stream) {
      b.srcObject = stream;
      void b.play().catch(() => undefined);
    }
  });
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const read = () => v.videoWidth && v.videoHeight && setVideoAspect(v.videoWidth / v.videoHeight);
    read();
    v.addEventListener("loadedmetadata", read);
    v.addEventListener("resize", read);
    return () => {
      v.removeEventListener("loadedmetadata", read);
      v.removeEventListener("resize", read);
    };
  }, [videoRef, stream]);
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
      for (const n of COUNTDOWN) {
        setCount(n);
        sound.beep(n);
        await wait(COUNT_MS);
        if (run.current !== id) return;
      }
      setCount(null);
      const v = videoRef.current;
      if (!v) break;
      const torch = flashOn && cam.hasTorch;
      if (flashOn) {
        // light the scene first, give the camera a moment to expose for it
        if (torch) await cam.setTorch(true);
        else setScreenFlash(true);
        await wait(torch ? 450 : 380);
      }
      try {
        current[i] = captureFromVideo(v, mirror, digitalZoom, semiWide);
      } catch {
        break;
      } finally {
        if (flashOn) {
          if (torch) void cam.setTorch(false);
          window.setTimeout(() => setScreenFlash(false), 120);
        }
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
  // preview the filter swatches on your first photo once you've taken one
  const firstShot = photos.find(Boolean)?.canvas ?? null;
  const ready = cam.status === "ready";

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-4 pb-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      {/* ── The booth ── */}
      <section className="paper card relative min-w-0 overflow-hidden p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between gap-3">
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

        <div
          ref={previewRef}
          className="relative mx-auto aspect-[4/3] w-full max-w-[calc(34svh*4/3)] lg:max-w-[calc(44svh*4/3)] overflow-hidden rounded-xl border-[3px] border-ink bg-night"
          style={{ touchAction: "pan-x pan-y" }}
        >
          {semiWide && (
            <video
              ref={backdropRef}
              playsInline
              muted
              autoPlay
              aria-hidden
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-80 blur-2xl"
              style={{ transform: mirror ? "scaleX(-1.1) scaleY(1.1)" : undefined, filter: `blur(24px) ${cssFilter(def, intensity).replace("none", "")}` }}
            />
          )}
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`relative h-full w-full transition-opacity duration-500 ${semiWide ? "object-contain" : "object-cover"} ${
              ready ? "opacity-100" : "opacity-0"
            }`}
            style={{
              transform: `${mirror ? "scaleX(-1) " : ""}scale(${digitalZoom})`,
              filter: cssFilter(def, intensity),
            }}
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

          <AnimatePresence>
            {zoomNote && (
              <motion.p
                className="pointer-events-none absolute inset-x-4 bottom-16 mx-auto max-w-sm rounded-xl bg-night/80 px-3 py-2 text-center text-sm text-cream backdrop-blur-sm"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="status"
              >
                {zoomNote}
              </motion.p>
            )}
          </AnimatePresence>

          {/* zoom chips, like a phone camera */}
          {ready && (
            <div className="absolute inset-x-0 bottom-3 flex justify-center">
              <div className="flex items-center gap-1 rounded-full bg-night/60 p-1 backdrop-blur-sm" role="group" aria-label="Zoom">
                <button
                  type="button"
                  disabled={busy}
                  onClick={goWide}
                  aria-pressed={wide}
                  aria-label="Zoom 0.5x wide angle"
                  title="Wide angle"
                  className={`flex h-9 min-w-9 items-center justify-center rounded-full px-2 font-pixel text-base transition ${
                    wide ? "bg-gold-soft text-ink" : wideAvailable ? "text-cream hover:bg-cream/15" : "text-cream/55 hover:bg-cream/10"
                  }`}
                >
                  0.5x
                </button>
                {[1, 2, 3].map((z) => {
                  const on = !wide && (z === 3 ? zoom >= 3 : zoom >= z && zoom < z + 1);
                  return (
                    <button
                      key={z}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        sound.pop();
                        setZoom(z);
                      }}
                      aria-pressed={on}
                      aria-label={`Zoom ${z}x`}
                      className={`flex h-9 min-w-9 items-center justify-center rounded-full px-2 font-pixel text-base transition ${
                        on ? "bg-gold-soft text-ink" : "text-cream hover:bg-cream/15"
                      }`}
                    >
                      {on ? `${Number(zoom.toFixed(1))}x` : `${z}x`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* top-right toggles */}
          <div className="absolute right-2 top-2 flex gap-2 sm:right-3 sm:top-3">
            <button
              type="button"
              className="icon-btn"
              aria-pressed={flashOn}
              aria-label={flashOn ? "Turn flash off" : "Turn flash on"}
              title={flashOn ? "Flash on" : "Flash off"}
              onClick={() => {
                sound.pop();
                setFlashOn(!flashOn);
              }}
              disabled={busy}
            >
              {flashOn ? <Zap size={18} /> : <ZapOff size={18} />}
            </button>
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
                  setWide(false);
                  setUltraWideId(null);
                  setZoomState(1);
                  p.setMirror(f === "user");
                }}
              >
                <SwitchCamera size={18} />
              </button>
            )}
          </div>
        </div>

        {/* zoom slider */}
        {ready && (
          <label className="mx-auto mt-2 flex w-full max-w-[calc(34svh*4/3)] items-center gap-3 px-1 lg:max-w-[calc(44svh*4/3)]">
            <span className="font-pixel text-base tracking-wider text-ink/70">Zoom</span>
            <input
              type="range"
              min={1}
              max={maxZoom}
              step={0.05}
              value={wide ? 1 : zoom}
              disabled={busy}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="candy-range flex-1"
              aria-label="Zoom"
            />
            <span className="w-12 text-right font-pixel text-base text-ink/70">
              {wide ? "0.5x" : `${Number(zoom.toFixed(1))}x`}
            </span>
          </label>
        )}

        {/* controls */}
        <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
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
            className="shutter flex size-16 items-center justify-center rounded-full text-cream sm:size-20"
          >
            {busy ? <Loader2 className="animate-spin" size={26} /> : <Camera size={28} strokeWidth={2.2} />}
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
        <p className="mt-1.5 text-center font-script text-base leading-tight text-ink/70 sm:text-lg">
          {busy
            ? "Smile! ✨"
            : retakeIndex !== null
              ? "One more go: press the big red button"
              : filled === 0
                ? SHOTS === 1
                  ? "Press the big red button: one solo snap after a 5-second countdown"
                  : `Press the big red button: ${SHOTS} snaps, with a 5-second countdown before each`
                : `${SHOTS - filled} to go: press to continue`}
        </p>
        {uploadError && <p className="mt-1 text-center text-sm text-berry">{uploadError}</p>}

        {/* filters: always right under the camera so you can switch them while you shoot */}
        <div className="mt-3 rounded-xl border-2 border-ink bg-night/95 p-2.5">
          <FilterPicker
            value={filter}
            onChange={p.setFilter}
            intensity={intensity}
            onIntensity={p.setIntensity}
            sample={firstShot}
            compact
          />
          <p className="mt-2 text-xs leading-relaxed text-cream/55">
            Tap a filter any time, even mid-countdown. You can still change it on your finished strip.
          </p>
        </div>

        {screenFlash && (
          <div className="pointer-events-none fixed inset-0 z-[90] bg-[#fffaf0]" aria-hidden />
        )}

        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple={retakeIndex === null}
          className="hidden"
          onChange={(e) => onFiles(e.target.files)}
        />
      </section>

      {/* ── Side panel: strip slots ── */}
      <aside className="flex min-w-0 flex-col gap-5 rounded-2xl border border-cream/10 bg-night/50 p-4 backdrop-blur-sm">
        <div className="flex flex-col gap-2">
          <span className="label text-gold-soft">Photos per print</span>
          <div className="flex w-full rounded-full border-2 border-ink bg-cream p-0.5" role="radiogroup" aria-label="Number of photos">
            {([1, 2, 3, 4] as const).map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={shots === n}
                disabled={busy || retakeIndex !== null}
                onClick={() => {
                  sound.pop();
                  p.setShots(n);
                }}
                className={`min-w-0 flex-1 whitespace-nowrap rounded-full px-1 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                  shots === n ? "bg-berry text-cream" : "text-ink/70 hover:text-ink"
                }`}
              >
                {n === 1 ? "1 photo" : `${n} photos`}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="label text-gold-soft">{SHOTS === 1 ? "Your solo print" : "Your strip"}</span>
            <span className="font-pixel text-base text-cream/60">
              {filled}/{SHOTS}
            </span>
          </div>
          <div className={`grid gap-2 lg:grid-cols-2 ${SHOTS <= 2 ? "grid-cols-2" : SHOTS === 3 ? "grid-cols-3" : "grid-cols-4"}`}>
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

        <p className="text-xs leading-relaxed text-cream/45">
          Everything is processed right here in your browser.
        </p>
      </aside>
    </div>
  );
}
