import { BarcodeFormat, EncodeHintType, QRCodeWriter } from "@zxing/library";

import { getT } from "~/shared/i18n/server";
// A real, scannable QR code, drawn on the server as one SVG path (no image to load).
export async function QrCode({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const t = await getT();

  const hints = new Map([[EncodeHintType.MARGIN, 0]]);
  const matrix = new QRCodeWriter().encode(
    value,
    BarcodeFormat.QR_CODE,
    0,
    0,
    hints,
  );
  const size = matrix.getWidth();

  let d = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (matrix.get(x, y)) d += `M${x} ${y}h1v1h-1z`;
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={t("Booking QR code")}
      className={className}
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}
