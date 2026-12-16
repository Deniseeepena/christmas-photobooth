export interface CanvasFonts {
  display: string;
  script: string;
  pixel: string;
  sans: string;
}

function cssVar(name: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

let cached: CanvasFonts | null = null;
let loading: Promise<CanvasFonts> | null = null;

/** Resolves the next/font family names and makes sure the faces are loaded before canvas drawing. */
export function loadCanvasFonts(): Promise<CanvasFonts> {
  if (cached) return Promise.resolve(cached);
  if (loading) return loading;
  const fonts: CanvasFonts = {
    display: cssVar("--font-fraunces", "Georgia, serif"),
    script: cssVar("--font-caveat", "cursive"),
    pixel: cssVar("--font-vt323", "monospace"),
    sans: cssVar("--font-dmsans", "system-ui, sans-serif"),
  };
  const specs = [
    `italic 700 40px ${fonts.display}`,
    `700 40px ${fonts.display}`,
    `600 40px ${fonts.display}`,
    `700 40px ${fonts.script}`,
    `400 40px ${fonts.pixel}`,
    `700 40px ${fonts.sans}`,
    `500 40px ${fonts.sans}`,
  ];
  loading = Promise.all(specs.map((s) => document.fonts.load(s).catch(() => [])))
    .then(() => document.fonts.ready)
    .then(() => {
      cached = fonts;
      return fonts;
    });
  return loading;
}
