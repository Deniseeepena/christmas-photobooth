"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Download, Grid2x2, Loader2, RectangleVertical, RotateCcw, Share2, Sparkles } from "lucide-react";
import { FILTER_MAP, applyFilter } from "@/lib/filters";
import { FRAMES, FRAME_MAP } from "@/lib/frames";
import { EXPORT_SCALE, geometryFor, renderStrip } from "@/lib/strip";
import { canvasToBlob, makeCanvas } from "@/lib/canvas";
import type { CanvasFonts } from "@/lib/fonts";
import { sound } from "@/lib/sound";
import type { FilterId, FrameId, Layout, Photo, StripText } from "@/lib/types";
import FilterPicker from "./FilterPicker";

interface Props {
  photos: Photo[];
  fonts: CanvasFonts;
  filter: FilterId;
  setFilter: (f: FilterId) => void;
  intensity: number;
  setIntensity: (k: number) => void;
  frame: FrameId;
  setFrame: (f: FrameId) => void;
  /** Background colour for the "Plain Color" frame. */
  bgColor: string;
  setBgColor: (c: string) => void;
  layout: Layout;
  setLayout: (l: Layout) => void;
  caption: string;
  setCaption: (c: string) => void;
  showDate: boolean;
  setShowDate: (d: boolean) => void;
  date: Date;
  onRetake: (i: number) => void;
  onAnother: () => void;
}

type Busy = null | "save" | "share";

function fileName(layout: Layout, ext: string) {
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return `denises-christmas-photobooth-${layout === "grid" ? "square" : "strip"}-${stamp}.${ext}`;
}

/** Colour choices for the "Plain" frame; the rainbow button opens a full color picker. */
const BG_COLORS: { group: string; colors: [string, string][] }[] = [
  {
    group: "Pastels",
    colors: [
      ["#f6c1cc", "Pastel pink"], ["#ffd9e4", "Baby pink"], ["#ffd6c2", "Peach"], ["#ffe8b8", "Butter yellow"],
      ["#fff5c9", "Lemon"], ["#d6f5d0", "Pistachio"], ["#bfe3d0", "Mint"], ["#c9f0ec", "Aqua"],
      ["#cfe6f7", "Baby blue"], ["#c7d7f5", "Periwinkle"], ["#dccbf5", "Lavender"], ["#ecd3f2", "Lilac"],
    ],
  },
  {
    group: "Classics",
    colors: [
      ["#ffffff", "White"], ["#f7f1e3", "Cream"], ["#e9e4da", "Oat"], ["#c9c4bb", "Light gray"],
      ["#8a8a8a", "Gray"], ["#3b3b3b", "Charcoal"], ["#111111", "Black"], ["#c8a27a", "Latte"],
    ],
  },
  {
    group: "Bold",
    colors: [
      ["#c8102e", "Christmas red"], ["#8e1b3a", "Berry"], ["#ff5d8f", "Hot pink"], ["#ff8a3d", "Orange"],
      ["#e8c56a", "Gold"], ["#1f4d36", "Pine green"], ["#3aa17e", "Emerald"], ["#2a7de1", "Blue"],
      ["#13204a", "Navy"], ["#6b3fa0", "Purple"], ["#6b3e26", "Chocolate"],
    ],
  },
];

const LAYOUTS: { id: Layout; name: string; hint: (n: number) => string; Icon: typeof Grid2x2 }[] = [
  { id: "strip", name: "Strip", hint: (n) => (n === 1 ? "tall print" : `${n} in a row`), Icon: RectangleVertical },
  { id: "grid", name: "Square", hint: (n) => (n === 1 ? "square print" : n === 2 ? "side by side" : n === 3 ? "2 + 1" : "2 × 2 grid"), Icon: Grid2x2 },
];

export default function ResultStage(p: Props) {
  const { photos, fonts, filter, frame, caption, showDate, date, bgColor } = p;
  const layout: Layout = p.layout;
  const count = photos.length;
  /** Every frame tile shares one shape; footer-less frames sit inside it. */
  const tile = geometryFor(layout, "classic", count);
  const intensity = useDeferredValue(p.intensity);
  const deferredCaption = useDeferredValue(caption);
  const preview = useRef<HTMLCanvasElement>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [canShare, setCanShare] = useState(false);
  /** Phones/tablets save to the photo library through the share sheet; computers download a file. */
  const [saveViaShare, setSaveViaShare] = useState(false);

  const text: StripText = useMemo(
    () => ({ caption: deferredCaption, date: showDate ? date : null }),
    [deferredCaption, showDate, date],
  );

  const filtered = useMemo(
    () => photos.map((ph) => applyFilter(ph.canvas, FILTER_MAP[filter], intensity)),
    [photos, filter, intensity],
  );

  // main preview
  useEffect(() => {
    if (!preview.current) return;
    renderStrip(preview.current, { photos: filtered, frame, layout, text, fonts, scale: 2, color: bgColor });
  }, [filtered, frame, layout, text, fonts, bgColor]);

  // little previews of every frame with the user's own photos
  const framePreviews = useMemo(() => {
    const c = makeCanvas(1, 1);
    return Object.fromEntries(
      FRAMES.map((f) => {
        renderStrip(c, { photos: filtered, frame: f.id, layout, text, fonts, scale: layout === "grid" ? 0.3 : 0.45, color: bgColor });
        return [f.id, c.toDataURL("image/jpeg", 0.82)];
      }),
    ) as Record<FrameId, string>;
  }, [filtered, layout, text, fonts, bgColor]);

  useEffect(() => {
    try {
      const probe = new File([new Blob()], "x.png", { type: "image/png" });
      const ok = typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] });
      setCanShare(ok);
      setSaveViaShare(ok && window.matchMedia("(pointer: coarse)").matches);
    } catch {
      setCanShare(false);
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const exportBlob = async (type: "image/png" | "image/jpeg") => {
    const full = photos.map((ph) => applyFilter(ph.canvas, FILTER_MAP[filter], p.intensity));
    const c = makeCanvas(1, 1);
    renderStrip(c, {
      photos: full,
      frame,
      layout,
      text: { caption, date: showDate ? date : null },
      fonts,
      scale: EXPORT_SCALE,
      color: bgColor,
    });
    return canvasToBlob(c, type, type === "image/jpeg" ? 0.94 : undefined);
  };

  const downloadFile = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName(layout, "png");
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  /** "Save image": straight to Photos on a phone (via the share sheet), a PNG download on a computer. */
  const save = async () => {
    if (busy) return;
    setBusy("save");
    let blob: Blob | null = null;
    try {
      blob = await exportBlob("image/png");
      if (saveViaShare) {
        // files only (no text), so "Save Image" is the first option in the sheet
        await navigator.share({ files: [new File([blob], fileName(layout, "png"), { type: "image/png" })] });
        setToast("Saved to your photos 🎄");
      } else {
        downloadFile(blob);
        setToast("Saved your strip 🎄");
      }
      sound.tada();
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      // the share sheet was refused: fall back to a normal download
      if (blob) {
        downloadFile(blob);
        setToast("Saved your strip 🎄");
      } else {
        setToast("Hmm, saving didn't work. Please try again.");
      }
    } finally {
      setBusy(null);
    }
  };

  /** Share the picture; where a browser can't share files, copy it to the clipboard (or save it) instead. */
  const share = async () => {
    if (busy) return;
    setBusy("share");
    let blob: Blob | null = null;
    try {
      blob = await exportBlob("image/png");
      if (canShare) {
        const file = new File([blob], fileName(layout, "png"), { type: "image/png" });
        await navigator.share({ files: [file], title: "My Christmas photo strip", text: "Merry Christmas! ✨" });
        return;
      }
      if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
        const copied = navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        const timeout = new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("timeout")), 4000));
        await Promise.race([copied, timeout]);
        sound.pop();
        setToast("Picture copied! Paste it into a message or email to share 🎄");
        return;
      }
      throw new Error("no sharing");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      if (blob) {
        downloadFile(blob);
        setToast("This browser can't share pictures, so it's saved for you to share 🎄");
      } else {
        setToast("Hmm, sharing didn't work. Please try again.");
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 pb-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start">
      {/* ── The print ── */}
      <div className="flex flex-col items-center lg:sticky lg:top-6">
        <div
          className={`slot relative z-10 h-3 rounded-full bg-black ${layout === "grid" ? "w-[min(92vw,460px)]" : "w-[min(78vw,300px)]"}`}
          aria-hidden
        />
        <div className="-mt-1.5 overflow-hidden px-6 pb-8">
          <motion.div
            key={layout}
            initial={{ y: "-100%" }}
            animate={{ y: 0, rotate: [0, 0, -1.2] }}
            transition={{ duration: 1.2, ease: [0.3, 0.8, 0.3, 1] }}
            className="origin-top"
          >
            <canvas
              ref={preview}
              className={`block h-auto shadow-[0_20px_40px_rgba(0,0,0,.55),0_2px_0_rgba(0,0,0,.4)] ${
                layout === "grid" ? "w-[min(82vw,420px)]" : "w-[min(62vw,260px)] sm:w-[260px] lg:w-[280px]"
              }`}
              role="img"
              aria-label="Your finished Christmas photo strip"
            />
          </motion.div>
        </div>
      </div>

      {/* ── Controls ── */}
      <div className="flex min-w-0 flex-col gap-6">
        <div>
          <motion.h2
            className="font-display text-3xl font-bold italic text-cream sm:text-4xl"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {count === 1 ? "Your print is ready" : "Your strip is ready"} <span className="wiggle inline-block">🎄</span>
          </motion.h2>
          <p className="mt-1 text-cream/60">Dress it up, then take it home. Changes apply to the saved image.</p>
        </div>

        {/* layout */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="label text-gold-soft">Layout</span>
          <div className="flex rounded-full border-2 border-ink bg-cream p-1 shadow-[0_3px_0_#2b1d16]" role="radiogroup" aria-label="Layout">
            {LAYOUTS.map(({ id, name, hint, Icon }) => {
              const on = id === layout;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    sound.pop();
                    p.setLayout(id);
                  }}
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold transition ${
                    on ? "bg-berry text-cream" : "text-ink/70 hover:text-ink"
                  }`}
                >
                  <Icon size={16} /> {name}
                  <span className={`hidden font-normal sm:inline ${on ? "text-cream/75" : "text-ink/45"}`}>· {hint(count)}</span>
                </button>
              );
            })}
          </div>
        </div>


        {/* actions */}
        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="btn btn-red" onClick={save} disabled={!!busy}>
            {busy === "save" ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />} Save image
          </button>
          <button type="button" className="btn btn-cream" onClick={share} disabled={!!busy}>
            {busy === "share" ? <Loader2 size={17} className="animate-spin" /> : <Share2 size={17} />} Share
          </button>
          <button type="button" className="btn btn-green" onClick={p.onAnother} disabled={!!busy}>
            <Sparkles size={17} /> Take another strip
          </button>
        </div>

        {/* frames */}
        <section className="rounded-2xl border border-cream/10 bg-night/50 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="label text-gold-soft">Frame</span>
            <span className="truncate pl-3 font-script text-lg text-cream/70">
              {FRAMES.find((f) => f.id === frame)?.tagline}
            </span>
          </div>
          <div className="no-scrollbar -mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 pb-1 pt-1.5"
            role="radiogroup"
            aria-label="Frame">
            {FRAMES.map((f) => {
              const on = f.id === frame;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  title={`${f.name}: ${f.tagline}`}
                  onClick={() => {
                    sound.pop();
                    p.setFrame(f.id);
                  }}
                  className={`group flex shrink-0 snap-start flex-col items-center gap-1.5 ${layout === "grid" ? "w-24" : "w-16"}`}
                >
                  <span
                    className={`relative block w-full overflow-hidden rounded-md border-2 transition-all ${
                      on
                        ? "-translate-y-1 border-gold-soft shadow-[0_0_0_2px_#c1272d,0_8px_16px_rgba(0,0,0,.5)]"
                        : "border-transparent group-hover:-translate-y-0.5 group-hover:border-cream/40"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={framePreviews[f.id]}
                      alt=""
                      className="block w-full object-contain"
                      style={{ aspectRatio: `${tile.W} / ${tile.H}` }}
                    />
                    {on && (
                      <span className="absolute right-1 top-1 rounded-full bg-gold-soft p-0.5 text-ink">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className={`text-center text-[11px] font-semibold leading-tight ${on ? "text-gold-soft" : "text-cream/70"}`}>
                    {f.name}
                  </span>
                </button>
              );
            })}
          </div>
          {frame === "custom" && (
            <div className="mt-3 rounded-xl border border-cream/15 bg-night/60 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="label text-gold-soft">Strip color</span>
                <label
                  className="relative flex cursor-pointer items-center gap-2 rounded-full border border-cream/25 px-2.5 py-1 text-xs font-semibold text-cream/80 hover:border-cream/60"
                  title="Pick any color"
                >
                  <span
                    className="size-4 rounded-full"
                    style={{ background: "conic-gradient(#ff5f6d, #ffc371, #7fe39a, #79c7ff, #c8a8ff, #ff5f6d)" }}
                  />
                  Any color
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => p.setBgColor(e.target.value)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </label>
              </div>
              <div className="flex flex-col gap-2" role="radiogroup" aria-label="Strip color">
                {BG_COLORS.map(({ group, colors }) => (
                  <div key={group}>
                    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-cream/50">{group}</span>
                    <div className="flex flex-wrap gap-2">
                      {colors.map(([c, name]) => (
                        <button
                          key={c}
                          type="button"
                          role="radio"
                          aria-checked={bgColor === c}
                          aria-label={name}
                          title={name}
                          onClick={() => {
                            sound.pop();
                            p.setBgColor(c);
                          }}
                          className={`size-8 rounded-full border-2 transition ${
                            bgColor === c ? "scale-110 border-gold-soft shadow-[0_0_0_2px_#c1272d]" : "border-cream/30 hover:border-cream/70"
                          }`}
                          style={{ background: c }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* filters */}
        <section className="rounded-2xl border border-cream/10 bg-night/50 p-4 backdrop-blur-sm">
          <FilterPicker
            value={filter}
            onChange={p.setFilter}
            intensity={p.intensity}
            onIntensity={p.setIntensity}
            sample={photos[0]?.canvas ?? null}
            compact
          />
        </section>

        {/* caption + date */}
        {FRAME_MAP[frame].noFooter ? (
          <section className="rounded-2xl border border-cream/10 bg-night/50 p-4 text-cream/60 backdrop-blur-sm">
            <span className="label mb-1 block text-gold-soft">Caption</span>
            &ldquo;{FRAME_MAP[frame].name}&rdquo; has no caption or date. Pick any other design to add one.
          </section>
        ) : (
        <section className="grid gap-4 rounded-2xl border border-cream/10 bg-night/50 p-4 backdrop-blur-sm sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="block">
            <span className="label mb-2 block text-gold-soft">Caption</span>
            <input
              value={caption}
              maxLength={32}
              onChange={(e) => p.setCaption(e.target.value)}
              placeholder="Leave empty for no caption"
              className="w-full rounded-xl border-2 border-ink bg-cream px-4 py-2.5 font-display text-lg italic text-ink placeholder:text-ink/35 focus:outline-none focus:ring-2 focus:ring-gold-soft"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-3 pb-2.5">
            <input
              type="checkbox"
              checked={showDate}
              onChange={(e) => p.setShowDate(e.target.checked)}
              className="peer sr-only"
            />
            <span className="relative h-7 w-12 rounded-full border-2 border-ink bg-cream/20 transition peer-checked:bg-pine after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-cream after:transition peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-gold-soft" />
            <span className="font-pixel text-lg tracking-wider text-cream/80">Show date</span>
          </label>
        </section>
        )}

        {/* retakes */}
        <section className="rounded-2xl border border-cream/10 bg-night/50 p-4 backdrop-blur-sm">
          <span className="label mb-3 block text-gold-soft">Not your best angle? Retake one</span>
          <div className="grid grid-cols-4 gap-2.5">
            {photos.map((ph, i) => (
              <button
                key={ph.id}
                type="button"
                onClick={() => p.onRetake(i)}
                className="group relative aspect-[4/3] overflow-hidden rounded-md border-2 border-cream/15 transition hover:border-berry"
                aria-label={`Retake photo ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ph.thumb} alt="" className="h-full w-full object-cover transition group-hover:scale-105 group-hover:brightness-50" />
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-cream opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <RotateCcw size={18} />
                  <span className="font-pixel text-sm tracking-wider">RETAKE</span>
                </span>
                <span className="absolute bottom-1 left-1 rounded bg-night/75 px-1.5 font-pixel text-xs text-cream group-hover:opacity-0">
                  {i + 1}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="rounded-full border-2 border-ink bg-cream px-5 py-2.5 text-center font-semibold text-ink shadow-xl"
            role="status"
          >
            {toast}
          </motion.div>
        </div>
      )}
    </div>
  );
}
