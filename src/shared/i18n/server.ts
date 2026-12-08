import { cookies } from "next/headers";

import { ms } from "./ms";
import {
  isLang,
  LANG_COOKIE,
  makeT,
  malayDate,
  type Lang,
  type Translator,
} from "./translate";

// The language chosen on this device. It is set when the student signs in and on the Language page.
export async function getLang(): Promise<Lang> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(value) ? value : "en";
}

// In a server component:  const t = await getT();  ...  <h1>{t("Sign in")}</h1>
export async function getT(): Promise<Translator> {
  const lang = await getLang();
  const t = makeT(lang === "ms" ? ms : null);
  return Object.assign(t, {
    date: (text: string) => (lang === "ms" ? malayDate(text) : text),
  });
}
