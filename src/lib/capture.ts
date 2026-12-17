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

/**
 * "Semi-wide": keep the camera's whole view inside the 4:3 photo instead of cropping it,
 * and fill any leftover space with a soft blurred copy (like phone stories).
 */
function fitToPhoto(source: CanvasImageSource, sw: number, sh: number, mirror: boolean): HTMLCanvasElement {
  const outW = Math.min(MAX_W, Math.max(640, Math.round(Math.max(sw, sh * PHOTO_ASPECT))));
  const outH = Math.round(outW / PHOTO_ASPECT);
  const c = makeCanvas(outW, outH);
  const ctx = ctx2d(c);
  ctx.imageSmoothingQuality = "high";
  if (mirror) {
    ctx.translate(outW, 0);
    ctx.scale(-1, 1);
  }
  // blurred backdrop: shrink a cover-fit copy a lot, then scale it back up
  const tiny = makeCanvas(outW / 24, outH / 24);
  const t = ctx2d(tiny);
  const cover = Math.max(tiny.width / sw, tiny.height / sh);
  t.drawImage(source, (tiny.width - sw * cover) / 2, (tiny.height - sh * cover) / 2, sw * cover, sh * cover);
  ctx.globalAlpha = 0.85;
  ctx.drawImage(tiny, 0, 0, outW, outH);
  ctx.globalAlpha = 1;
  // the whole frame, fitted inside
  const fit = Math.min(outW / sw, outH / sh);
  const dw = sw * fit;
  const dh = sh * fit;
  ctx.drawImage(source, 0, 0, sw, sh, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
  return c;
}

export function captureFromVideo(video: HTMLVideoElement, mirror: boolean, digitalZoom = 1, fitWhole = false): Photo {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) throw new Error("Camera is not ready yet");
  return toPhoto(fitWhole ? fitToPhoto(video, vw, vh, mirror) : cropToPhoto(video, vw, vh, mirror, digitalZoom));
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
