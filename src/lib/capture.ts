import type { Photo } from "./types";
import { ctx2d, makeCanvas, uid } from "./canvas";

/** Every booth photo is 4:3 landscape — like a classic photobooth frame. */
export const PHOTO_ASPECT = 4 / 3;
const MAX_W = 1200;

function cropToPhoto(
  source: CanvasImageSource,
  sw: number,
  sh: number,
  mirror: boolean,
  zoom = 1,
): HTMLCanvasElement {
  let cw = sw;
  let ch = sw / PHOTO_ASPECT;
  if (ch > sh) {
    ch = sh;
    cw = sh * PHOTO_ASPECT;
  }
  // digital zoom: keep the centre, like the live preview
  const z = Math.max(1, zoom);
  cw /= z;
  ch /= z;
  const sx = (sw - cw) / 2;
  const sy = (sh - ch) / 2;
  const outW = Math.min(MAX_W, Math.round(cw));
  const outH = Math.round(outW / PHOTO_ASPECT);
  const c = makeCanvas(outW, outH);
  const ctx = ctx2d(c);
  ctx.imageSmoothingQuality = "high";
  if (mirror) {
    ctx.translate(outW, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, sx, sy, cw, ch, 0, 0, outW, outH);
  return c;
}

function toPhoto(canvas: HTMLCanvasElement): Photo {
  const t = makeCanvas(320, 240);
  const tctx = ctx2d(t);
  tctx.imageSmoothingQuality = "high";
  tctx.drawImage(canvas, 0, 0, 320, 240);
  return { id: uid(), canvas, thumb: t.toDataURL("image/jpeg", 0.85) };
}

export function captureFromVideo(video: HTMLVideoElement, mirror: boolean, digitalZoom = 1): Photo {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) throw new Error("Camera is not ready yet");
  return toPhoto(cropToPhoto(video, vw, vh, mirror, digitalZoom));
}

export async function photoFromFile(file: File): Promise<Photo> {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image`);
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const p = toPhoto(cropToPhoto(bmp, bmp.width, bmp.height, false));
    bmp.close();
    return p;
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return toPhoto(cropToPhoto(img, img.naturalWidth, img.naturalHeight, false));
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}
