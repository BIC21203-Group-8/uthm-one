// The attendance scanner's camera: opens the back camera in HD with continuous focus, reads about
// ten frames a second, and zooms in by itself when it sees a QR code too small to read
// (a lecturer's screen from the back of the room).
//
// Decoding uses the browser's own BarcodeDetector where there is one (Chrome on Android) and
// zxing otherwise (iPhone). Zoom is the camera's own where it has one (most Android phones);
// otherwise (iPhone) the picture is scaled up on screen and the frames are enlarged before
// decoding, which zxing needs for small codes.
import {
  analyzeLuminance,
  planZoom,
  toLuminance,
  type QrSighting,
} from "./qr-frame";

export type QrScanner = {
  stop(): void;
  torchSupported: boolean;
  setTorch(on: boolean): Promise<void>;
  zoomRange: { min: number; max: number };
  getZoom(): number;
  // Manual zoom (pinch, zoom button) pauses auto-zoom for a while.
  setZoom(zoom: number): void;
};

type Options = {
  onDecode(text: string): void;
  onZoomChange?(zoom: number): void;
};

type DetectedBarcode = { rawValue: string };
type BarcodeDetectorLike = {
  detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
};
type BarcodeDetectorClass = {
  new (options: { formats: string[] }): BarcodeDetectorLike;
  getSupportedFormats(): Promise<string[]>;
};
type CameraCapabilities = MediaTrackCapabilities & {
  zoom?: { min: number; max: number };
  torch?: boolean;
  focusMode?: string[];
};

const FRAME_INTERVAL_MS = 90;
const MAX_ANALYSE_SIDE = 1280; // longest side of the image handed to the decoder
const HARDWARE_ZOOM_CAP = 5; // beyond this, phone zoom is too shaky to read anything
const DIGITAL_ZOOM_MAX = 3;
const ZOOM_SETTLE_MS = 800; // let the camera refocus after a zoom before judging again
const MANUAL_ZOOM_HOLD_MS = 6000;
const ZOOM_RESET_AFTER_MS = 5000; // nothing seen for this long: go back to no zoom

async function nativeDetector(): Promise<BarcodeDetectorLike | null> {
  const Detector = (globalThis as { BarcodeDetector?: BarcodeDetectorClass })
    .BarcodeDetector;
  if (!Detector) return null;
  try {
    const formats = await Detector.getSupportedFormats();
    return formats.includes("qr_code")
      ? new Detector({ formats: ["qr_code"] })
      : null;
  } catch {
    return null;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Throws what getUserMedia throws (NotAllowedError when camera access is refused).
export async function startQrScanner(
  video: HTMLVideoElement,
  options: Options,
): Promise<QrScanner> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: { ideal: "environment" },
      width: { ideal: 1920 },
      height: { ideal: 1080 },
      frameRate: { ideal: 30 },
    },
  });
  try {
    return await runScanner(video, stream, options);
  } catch (error) {
    // Never leave the camera on (and its light lit) if setting up fails part way.
    stream.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
    throw error;
  }
}

async function runScanner(
  video: HTMLVideoElement,
  stream: MediaStream,
  { onDecode, onZoomChange }: Options,
): Promise<QrScanner> {
  const track = stream.getVideoTracks()[0]!;
  const caps: CameraCapabilities =
    typeof track.getCapabilities === "function" ? track.getCapabilities() : {};

  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  try {
    await video.play();
  } catch {
    // autoplay of a muted inline video is allowed; ignore odd rejections
  }

  if (caps.focusMode?.includes("continuous")) {
    track
      .applyConstraints({
        advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet],
      })
      .catch(() => undefined);
  }

  // ── Zoom ──
  const hardware =
    caps.zoom && caps.zoom.max > caps.zoom.min ? caps.zoom : null;
  const zoomRange = hardware
    ? {
        min: hardware.min,
        max: Math.min(hardware.max, HARDWARE_ZOOM_CAP),
      }
    : { min: 1, max: DIGITAL_ZOOM_MAX };
  let zoom = hardware
    ? ((track.getSettings() as { zoom?: number }).zoom ?? zoomRange.min)
    : 1;
  const baseZoom = zoom;
  let zoomChangedAt = 0;
  let manualZoomAt = -Infinity;
  let zoomRun = 0;

  const clampZoom = (z: number) =>
    Math.min(zoomRange.max, Math.max(zoomRange.min, z));

  const applyZoom = (target: number, smooth: boolean) => {
    target = clampZoom(target);
    if (target === zoom) return;
    const from = zoom;
    zoom = target;
    zoomChangedAt = performance.now();
    onZoomChange?.(target);

    if (!hardware) {
      video.style.transition = smooth ? "transform 300ms ease-out" : "none";
      video.style.transform = target === 1 ? "" : `scale(${target})`;
      return;
    }
    // Step the camera's zoom over ~250ms rather than jumping; a newer zoom cancels this one.
    const run = ++zoomRun;
    const steps = smooth ? 5 : 1;
    void (async () => {
      for (let i = 1; i <= steps; i++) {
        if (run !== zoomRun || stopped) return;
        const z = from + ((target - from) * i) / steps;
        try {
          await track.applyConstraints({
            advanced: [{ zoom: z } as MediaTrackConstraintSet],
          });
        } catch {
          return;
        }
        if (i < steps) await sleep(50);
      }
    })();
  };

  // ── Auto-zoom ──
  // Zoom only once the same small code is seen in two frames in a row, so a stray pattern
  // in the background never makes the camera jump.
  let lastSighting: (QrSighting & { at: number }) | null = null;
  let lastSeenAt = performance.now();

  const onSighting = (
    s: QrSighting,
    frameWidth: number,
    frameHeight: number,
  ) => {
    const now = performance.now();
    lastSeenAt = now;
    const prev = lastSighting;
    lastSighting = { ...s, at: now };
    const confirmed =
      prev !== null &&
      now - prev.at < 1500 &&
      Math.hypot(prev.cx - s.cx, prev.cy - s.cy) < s.size * 0.5 &&
      s.size / prev.size > 0.7 &&
      s.size / prev.size < 1.4;
    if (!confirmed) return;
    if (now - zoomChangedAt < ZOOM_SETTLE_MS) return;
    if (now - manualZoomAt < MANUAL_ZOOM_HOLD_MS) return;

    const next = planZoom({
      sighting: s,
      frameWidth,
      frameHeight,
      zoom,
      min: zoomRange.min,
      max: zoomRange.max,
    });
    if (next !== null) {
      lastSighting = null; // positions change once zoomed
      applyZoom(next, true);
    }
  };

  // ── Frame loop ──
  const detector = await nativeDetector();
  // One canvas per scan area, so they aren't resized every frame.
  const canvases = [0, 1, 2].map(() => {
    const canvas = document.createElement("canvas");
    return {
      canvas,
      ctx: canvas.getContext("2d", { willReadFrequently: true })!,
    };
  });
  let luminance = new Uint8ClampedArray(0);
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let tick = 0;
  let lastText = "";
  let lastTextAt = 0;

  const report = (text: string) => {
    const now = performance.now();
    lastSeenAt = now;
    if (text === lastText && now - lastTextAt < 1500) return;
    lastText = text;
    lastTextAt = now;
    onDecode(text);
  };

  const scanFrame = async () => {
    const W = video.videoWidth;
    const H = video.videoHeight;
    if (!W || !H) return;
    tick++;

    // The part of the video on screen: all of it, or the middle when zoomed on screen.
    const digital = hardware ? 1 : zoom;
    const vw = W / digital;
    const vh = H / digital;
    // Each frame looks at one of three areas in turn:
    // 0. the whole view, for codes held off to one side (and for spotting small ones to zoom to);
    // 1. the square under the viewfinder, enlarged up to 2.5x. zxing needs about 3 pixels per QR
    //    square, so enlarging lets it read codes from much further away (tested: a code with
    //    2-pixel squares went from 0 of 12 reads to 12 of 12);
    // 2. the middle 60%, a little enlarged.
    const pass = tick % 3;
    const square = Math.min(vw, vh) * 0.5;
    const sw = pass === 0 ? vw : pass === 1 ? square : vw * 0.6;
    const sh = pass === 0 ? vh : pass === 1 ? square : vh * 0.6;
    const sx = (W - sw) / 2;
    const sy = (H - sh) / 2;
    const scale = Math.min(
      MAX_ANALYSE_SIDE / Math.max(sw, sh),
      pass === 1 ? 2.5 : 1.5,
    );
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));
    const { canvas, ctx } = canvases[pass]!;
    if (canvas.width !== dw || canvas.height !== dh) {
      canvas.width = dw;
      canvas.height = dh;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, dw, dh);

    if (detector) {
      try {
        const found = await detector.detect(canvas);
        const text = found.find((b) => b.rawValue)?.rawValue;
        if (text) return report(text);
      } catch {
        // fall through to zxing
      }
      // The built-in detector only reports codes it can read; zxing still spots small
      // ones for auto-zoom, in the whole view only, to save battery.
      if (pass !== 0) return;
    }

    const pixels = ctx.getImageData(0, 0, dw, dh).data;
    if (luminance.length !== dw * dh)
      luminance = new Uint8ClampedArray(dw * dh);
    const result = analyzeLuminance(toLuminance(pixels, luminance), dw, dh, {
      decode: !detector,
    });
    if (result.kind === "decoded") return report(result.text);
    if (result.kind === "sighted") {
      // Back from the analysed image to the visible frame's pixels.
      const s = result.sighting;
      onSighting(
        {
          cx: (sx + s.cx / scale - (W - vw) / 2) * digital,
          cy: (sy + s.cy / scale - (H - vh) / 2) * digital,
          size: (s.size / scale) * digital,
          moduleSize: (s.moduleSize / scale) * digital,
        },
        W,
        H,
      );
    }
  };

  const loop = async () => {
    if (stopped) return;
    const started = performance.now();
    if (video.readyState >= 2 && !document.hidden) {
      try {
        await scanFrame();
      } catch {
        // a bad frame; carry on with the next one
      }
      // Zoomed in on something that has gone away: zoom back out so people can aim again.
      if (
        zoom !== baseZoom &&
        started - lastSeenAt > ZOOM_RESET_AFTER_MS &&
        started - zoomChangedAt > ZOOM_RESET_AFTER_MS &&
        started - manualZoomAt > ZOOM_RESET_AFTER_MS
      ) {
        applyZoom(baseZoom, true);
      }
    }
    if (stopped) return;
    timer = setTimeout(
      () => void loop(),
      Math.max(20, FRAME_INTERVAL_MS - (performance.now() - started)),
    );
  };
  void loop();

  return {
    stop() {
      stopped = true;
      clearTimeout(timer);
      stream.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
      video.style.transform = "";
      video.style.transition = "";
    },
    torchSupported: caps.torch === true,
    async setTorch(on) {
      await track.applyConstraints({
        advanced: [{ torch: on } as MediaTrackConstraintSet],
      });
    },
    zoomRange,
    getZoom: () => zoom,
    setZoom(z) {
      manualZoomAt = performance.now();
      lastSighting = null;
      applyZoom(z, false);
    },
  };
}
