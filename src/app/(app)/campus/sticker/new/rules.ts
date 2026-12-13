// The checks for a sticker application (screen 34b). Plain functions, no database, so the form
// can run them as you type ("3 things to fix") and the server action runs the very same ones.

import type { Translator as T } from "~/shared/i18n/translate";

export const DOCUMENTS = [
  { name: "licenceFile", label: "Driving licence" },
  { name: "roadTaxFile", label: "Road tax" },
  { name: "grantFile", label: "Vehicle grant" },
] as const;

export const MAX_FILE_MB = 5;

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Today in Malaysia, "2026-12-02", wherever this runs.
export function todayInMalaysia(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuala_Lumpur",
  }).format(new Date());
}

// "2026-03-14" → "14 Mar 2026"
function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}

// "jtx4821" → "JTX 4821", "wxy 1234a" → "WXY 1234 A". null if it isn't a Malaysian plate.
export function tidyPlate(raw: string): string | null {
  const m = /^([A-Z]{1,3})\s*(\d{1,4})\s*([A-Z]?)$/.exec(
    raw.trim().toUpperCase(),
  );
  if (!m) return null;
  return [m[1], m[2], m[3]].filter(Boolean).join(" ");
}

// One message per field that's wrong, keyed by the field's name. Empty means all good.
export function checkApplication(
  values: Record<string, string | undefined>,
  t: T,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const v = (name: string) => (values[name] ?? "").trim();

  if (!v("plateNo")) errors.plateNo = t("Enter the plate number.");
  else if (!tidyPlate(v("plateNo")))
    errors.plateNo = t("Letters and numbers only, like JTX 4821.");

  if (!v("model")) errors.model = t("Enter the model.");
  if (!v("colour")) errors.colour = t("Enter the colour.");
  if (!v("owner")) errors.owner = t("Who owns it? For example Self or Parent.");

  const expiry = v("roadTaxExpiry");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiry))
    errors.roadTaxExpiry = t("Pick the expiry date.");
  else if (expiry < todayInMalaysia())
    errors.roadTaxExpiry = t("Road tax expired on {date}. Renew it first.", {
      date: t.date(longDate(expiry)),
    });

  for (const doc of DOCUMENTS) {
    if (!v(doc.name)) errors[doc.name] = t("Required");
  }
  return errors;
}
