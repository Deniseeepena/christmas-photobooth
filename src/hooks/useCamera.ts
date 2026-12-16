"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraStatus = "idle" | "loading" | "ready" | "error";
export type Facing = "user" | "environment";

export interface CameraState {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  status: CameraStatus;
  error: string | null;
  canSwitch: boolean;
  retry: () => void;
}

function describeError(err: unknown): string {
  const name = err instanceof DOMException ? err.name : "";
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Camera access was blocked. Allow camera access in your browser's site settings, then try again, or upload four photos instead.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "We couldn't find a camera on this device. You can upload four photos instead.";
    case "NotReadableError":
    case "AbortError":
      return "Your camera seems to be busy in another app or tab. Close it and try again.";
    default:
      return "Something went wrong starting the camera. Try again, or upload four photos instead.";
  }
}

/** Manages a getUserMedia stream and always stops tracks on unmount / deactivate. */
export function useCamera(active: boolean, facing: Facing): CameraState {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [canSwitch, setCanSwitch] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let current: MediaStream | null = null;
    const video = videoRef.current;

    async function start() {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        setError(
          window.isSecureContext
            ? "This browser doesn't support camera access. You can upload four photos instead."
            : "The camera only works over a secure (https) connection. Open the site over https, or upload four photos instead.",
        );
        return;
      }
      setStatus("loading");
      setError(null);
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1440 } },
          audio: false,
        });
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        current = s;
        setStream(s);
        const v = videoRef.current;
        if (v) {
          v.srcObject = s;
          await v.play().catch(() => undefined);
        }
        setStatus("ready");
        const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (!cancelled) setCanSwitch(devices.filter((d) => d.kind === "videoinput").length > 1);
      } catch (e) {
        if (cancelled) return;
        setStatus("error");
        setError(describeError(e));
      }
    }
    void start();

    return () => {
      cancelled = true;
      current?.getTracks().forEach((t) => t.stop());
      const v = video;
      if (v) v.srcObject = null;
      setStream(null);
    };
  }, [active, facing, attempt]);

  // stop the stream if the tab is closed / navigated away
  useEffect(() => {
    const stop = () => stream?.getTracks().forEach((t) => t.stop());
    window.addEventListener("pagehide", stop);
    return () => window.removeEventListener("pagehide", stop);
  }, [stream]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  return { videoRef, stream, status, error, canSwitch, retry };
}
