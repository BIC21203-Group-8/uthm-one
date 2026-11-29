// The languages a student can pick: what's saved in Student.language → the name shown on screen.
export const LANGUAGES = {
  en: "English",
  ms: "Bahasa Melayu",
} as const;

export type Language = keyof typeof LANGUAGES;

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && value in LANGUAGES;
}

export function languageName(code: string): string {
  return isLanguage(code) ? LANGUAGES[code] : LANGUAGES.en;
}
