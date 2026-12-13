// Translating the screens. Every piece of text is written in English in the code and passed through t():
//
//   t("Sign in")                      -> "Log masuk" when the student chose Bahasa Melayu
//   t("Hello {name}", { name })       -> {name} is filled in after translating
//
// The Malay text lives in ms.ts. A sentence that is missing there simply stays in English.

export type Lang = "en" | "ms";
export type Dict = Record<string, string>;
export type Vars = Record<string, string | number | null | undefined>;
export type T = (text: string, vars?: Vars) => string;
// t plus t.date(), which turns the English day and month words of a date from dates.ts into Malay
export type Translator = T & { date: (text: string) => string };

export const LANG_COOKIE = "lang";

export function isLang(value: unknown): value is Lang {
  return value === "en" || value === "ms";
}

function fill(text: string, vars?: Vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (all, key: string) =>
    key in vars ? String(vars[key] ?? "") : all,
  );
}

export function makeT(dict: Dict | null): T {
  return (text, vars) => fill(dict?.[text] ?? text, vars);
}

// English day, month and "x ago" words in a date made by dates.ts, turned into Malay.
const DATE_WORDS: Record<string, string> = {
  Mon: "Isn",
  Tue: "Sel",
  Wed: "Rab",
  Thu: "Kha",
  Fri: "Jum",
  Sat: "Sab",
  Sun: "Ahd",
  May: "Mei",
  Aug: "Ogo",
  Oct: "Okt",
  Dec: "Dis",
  Today: "Hari ini",
  Tomorrow: "Esok",
  Yesterday: "Semalam",
  now: "kini",
  AM: "PG",
  PM: "PTG",
};

export function malayDate(text: string): string {
  return text.replace(/\b[A-Za-z]+\b/g, (w) => DATE_WORDS[w] ?? w);
}

// "Volleyball · Court B" or just "Court B" or "Futsal", with the sport and the court word translated.
// The names in the database stay English; only what the student reads changes.
export function facilityLabel(text: string, t: T): string {
  return text
    .split(" · ")
    .map((part) => {
      const court = /^(Court|Table|Field) (\w+)$/.exec(part);
      return court ? `${t(court[1]!)} ${court[2]}` : t(part);
    })
    .join(" · ");
}
