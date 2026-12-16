"use client";

import { useMemo } from "react";
import { FILTERS, applyFilter, cssFilter, getNoiseDataURL, makeSampleScene, shrink, type FilterDef } from "@/lib/filters";
import type { FilterId } from "@/lib/types";

/** Live-preview approximation of a filter's tints, vignette and grain for the <video> element. */
export function FilterOverlay({ def, k }: { def: FilterDef; k: number }) {
  if (def.id === "original" || k <= 0) return null;
  return (
    <>
      {def.tints?.map((t, i) => (
        <div
          key={i}
          className="pointer-events-none absolute inset-0"
          style={{ background: t.color, opacity: t.alpha * k, mixBlendMode: t.blend }}
        />
      ))}
      {def.vignette ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${def.vignette * k}) 100%)`,
          }}
        />
      ) : null}
      {def.grain ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url(${getNoiseDataURL()})`,
            backgroundSize: "128px 128px",
            mixBlendMode: "overlay",
            opacity: def.grain * k,
          }}
        />
      ) : null}
    </>
  );
}

export { cssFilter };

interface Props {
  value: FilterId;
  onChange: (f: FilterId) => void;
  intensity: number;
  onIntensity: (k: number) => void;
  /** Photo to preview swatches on; a festive sample scene is used when absent. */
  sample: HTMLCanvasElement | null;
  compact?: boolean;
}

export default function FilterPicker({ value, onChange, intensity, onIntensity, sample, compact }: Props) {
  const swatches = useMemo(() => {
    const base = shrink(sample ?? makeSampleScene(), 160, 120);
    return Object.fromEntries(FILTERS.map((f) => [f.id, applyFilter(base, f, 1).toDataURL("image/jpeg", 0.8)]));
  }, [sample]);

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="label text-gold-soft">Filter</span>
        <span className="font-script text-lg text-cream/70">
          {FILTERS.find((f) => f.id === value)?.name}
        </span>
      </div>
      <div
        className={
          compact
            ? "no-scrollbar -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1"
            : "grid grid-cols-5 gap-2"
        }
        role="radiogroup"
        aria-label="Filter"
      >
        {FILTERS.map((f) => {
          const on = f.id === value;
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(f.id)}
              title={f.name}
              className={`group relative shrink-0 snap-start overflow-hidden rounded-lg border-2 transition-all ${
                compact ? "w-[4.6rem]" : ""
              } ${on ? "scale-[1.04] border-gold-soft shadow-[0_0_0_2px_#c1272d]" : "border-cream/15 hover:border-cream/50"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={swatches[f.id]} alt="" className="aspect-[4/3] w-full object-cover" />
              <span
                className={`block truncate px-1 py-0.5 text-center text-[10px] font-semibold leading-tight ${
                  on ? "bg-gold-soft text-ink" : "bg-night/80 text-cream/80"
                }`}
              >
                {f.name}
              </span>
            </button>
          );
        })}
      </div>
      <label className={`mt-3 flex items-center gap-3 ${value === "original" ? "opacity-40" : ""}`}>
        <span className="font-pixel text-base tracking-wider text-cream/70">Intensity</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(intensity * 100)}
          disabled={value === "original"}
          onChange={(e) => onIntensity(Number(e.target.value) / 100)}
          className="candy-range flex-1"
          aria-label="Filter intensity"
        />
        <span className="w-10 text-right font-pixel text-base text-cream/70">{Math.round(intensity * 100)}%</span>
      </label>
    </div>
  );
}
