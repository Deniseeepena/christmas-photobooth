export type FilterId =
  | "original"
  | "vintage"
  | "bw"
  | "warm"
  | "cool"
  | "retro90s"
  | "glow"
  | "sepia"
  | "dreamy"
  | "contrast"
  | "boothbw"
  | "faded70s"
  | "instant"
  | "tintype"
  | "toycamera";

export type FrameId =
  | "classic"
  | "vintage"
  | "candycane"
  | "snowy"
  | "gold"
  | "gingerbread"
  | "pink"
  | "retro90s"
  | "plain"
  | "plainblack"
  | "santa"
  | "reindeer"
  | "bare"
  | "bareblack";

/** Vertical photobooth strip, or a square 2×2 card. */
export type Layout = "strip" | "grid";

/** A captured photo. `canvas` holds the raw (unfiltered) 4:3 image. */
export interface Photo {
  id: string;
  canvas: HTMLCanvasElement;
  thumb: string;
}

export type PhotoSlots = (Photo | null)[];

export interface StripText {
  caption: string;
  date: Date | null;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type BoothStage = "camera" | "developing" | "result";

export const SHOTS = 4;

/** How many photos a strip can hold. */
export type ShotCount = 1 | 3 | 4;
