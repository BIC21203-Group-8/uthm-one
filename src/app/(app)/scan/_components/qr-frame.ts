// Reads one camera frame: decodes a QR code if it can, and otherwise looks for a QR code that is
// there but too small to read (its three corner squares), so the scanner can zoom in on it.
// No browser APIs here, so it can be tested in Node.
import {
  BarcodeFormat,
  BinaryBitmap,
  DecodeHintType,
  HybridBinarizer,
  QRCodeReader,
  RGBLuminanceSource,
  type ResultPointCallback,
} from "@zxing/library";
import FinderPatternFinder from "@zxing/library/esm/core/qrcode/detector/FinderPatternFinder";

// Where a QR code is, in the pixels of the image that was analysed.
export type QrSighting = {
  cx: number;
  cy: number;
  size: number; // width of the whole code
  moduleSize: number; // width of one black/white square
};

export type FrameResult =
  | { kind: "decoded"; text: string }
  | { kind: "sighted"; sighting: QrSighting }
  | { kind: "none" };

const hints = new Map<DecodeHintType, unknown>([
  [DecodeHintType.TRY_HARDER, true],
  [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]],
]);
const reader = new QRCodeReader();

// RGBA pixels to one grey byte per pixel (what zxing reads), into a reused buffer.
export function toLuminance(
  rgba: Uint8ClampedArray,
  out: Uint8ClampedArray,
): Uint8ClampedArray {
  for (let i = 0, j = 0; j < out.length; i += 4, j++) {
    out[j] = (rgba[i]! * 306 + rgba[i + 1]! * 601 + rgba[i + 2]! * 117) >> 10;
  }
  return out;
}

export function analyzeLuminance(
  luminance: Uint8ClampedArray,
  width: number,
  height: number,
  { decode = true }: { decode?: boolean } = {},
): FrameResult {
  const bitmap = new BinaryBitmap(
    new HybridBinarizer(new RGBLuminanceSource(luminance, width, height)),
  );

  if (decode) {
    try {
      return { kind: "decoded", text: reader.decode(bitmap, hints).getText() };
    } catch {
      // not readable in this frame; look for a code that is too small instead
    }
  }

  try {
    const info = new FinderPatternFinder(
      bitmap.getBlackMatrix(),
      undefined as unknown as ResultPointCallback,
    ).find(hints);
    const tl = info.getTopLeft();
    const tr = info.getTopRight();
    const bl = info.getBottomLeft();
    const moduleSize =
      (tl.getEstimatedModuleSize() +
        tr.getEstimatedModuleSize() +
        bl.getEstimatedModuleSize()) /
      3;
    const ax = tr.getX() - tl.getX();
    const ay = tr.getY() - tl.getY();
    const bx = bl.getX() - tl.getX();
    const by = bl.getY() - tl.getY();
    const top = Math.hypot(ax, ay);
    const left = Math.hypot(bx, by);
    const side = (top + left) / 2;
    // Corner square centres sit 3.5 squares in from the code's edges.
    const size = side + 7 * moduleSize;
    const sizes = [tl, tr, bl].map((p) => p.getEstimatedModuleSize());

    // Camera noise and text also look like corner squares now and then. A real code has three
    // of the same size, at the corners of a square, a sensible number of squares across.
    const squaresAcross = size / moduleSize;
    const plausible =
      Number.isFinite(size) &&
      moduleSize >= 1.2 &&
      Math.max(...sizes) / Math.min(...sizes) < 1.4 &&
      Math.max(top, left) / Math.min(top, left) < 1.25 &&
      Math.abs(ax * bx + ay * by) / (top * left) < 0.25 && // close to a right angle
      squaresAcross >= 19 &&
      squaresAcross <= 70;
    if (!plausible) return { kind: "none" };
    return {
      kind: "sighted",
      sighting: {
        cx: (tr.getX() + bl.getX()) / 2,
        cy: (tr.getY() + bl.getY()) / 2,
        size,
        moduleSize,
      },
    };
  } catch {
    return { kind: "none" };
  }
}

// How far to zoom so a QR code seen at `sighting` (in the visible frame's pixels) fills about
// 45% of the view, without zooming it off the edge. Returns the new zoom, or null to stay put.
export function planZoom({
  sighting,
  frameWidth,
  frameHeight,
  zoom,
  min,
  max,
}: {
  sighting: QrSighting;
  frameWidth: number;
  frameHeight: number;
  zoom: number;
  min: number;
  max: number;
}): number | null {
  const fraction = sighting.size / Math.min(frameWidth, frameHeight);

  let factor: number;
  if (fraction < 0.22) {
    factor = 0.45 / fraction;
    // Zoom is centred, so stop before the code's far edge leaves the frame.
    const reachX = Math.abs(sighting.cx - frameWidth / 2) + sighting.size / 2;
    const reachY = Math.abs(sighting.cy - frameHeight / 2) + sighting.size / 2;
    factor = Math.min(
      factor,
      (0.92 * frameWidth) / 2 / reachX,
      (0.92 * frameHeight) / 2 / reachY,
    );
    if (factor < 1.2) return null;
  } else if (fraction > 0.9) {
    factor = 0.6 / fraction;
  } else {
    return null;
  }

  const next = Math.min(max, Math.max(min, zoom * factor));
  return Math.abs(next - zoom) / zoom < 0.1 ? null : next;
}
