import { cookies, headers } from "next/headers";

// Accessibility and data saver settings. They are saved in cookies on this device (not in the database),
// because they depend on the phone and the connection, and so that the sign-in page can use them too.

export const TEXT_SIZES = ["normal", "large", "xlarge"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export type Prefs = {
  textSize: TextSize;
  highContrast: boolean;
  reduceMotion: boolean;
  dataSaver: boolean;
};

export const PREF_COOKIES = {
  textSize: "pref-text",
  highContrast: "pref-contrast",
  reduceMotion: "pref-motion",
  dataSaver: "pref-saver",
} as const;

export async function getPrefs(): Promise<Prefs> {
  const jar = await cookies();
  const text = jar.get(PREF_COOKIES.textSize)?.value;
  const saver = jar.get(PREF_COOKIES.dataSaver)?.value;
  // Browsers on "Lite mode" or a data saver plan send Save-Data: on. Use it until the student chooses.
  const browserSaves = (await headers()).get("save-data") === "on";
  return {
    textSize: TEXT_SIZES.find((s) => s === text) ?? "normal",
    highContrast: jar.get(PREF_COOKIES.highContrast)?.value === "1",
    reduceMotion: jar.get(PREF_COOKIES.reduceMotion)?.value === "1",
    dataSaver: saver ? saver === "1" : browserSaves,
  };
}
