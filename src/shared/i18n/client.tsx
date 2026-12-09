"use client";

import { createContext, useContext, useMemo } from "react";

import {
  makeT,
  malayDate,
  type Dict,
  type Lang,
  type Translator,
} from "./translate";

const Context = createContext<{ lang: Lang; dict: Dict | null }>({
  lang: "en",
  dict: null,
});

// Put once in the root layout. The Malay text is only sent to the browser when it is needed.
export function I18nProvider({
  lang,
  dict,
  children,
}: {
  lang: Lang;
  dict: Dict | null;
  children: React.ReactNode;
}) {
  const value = useMemo(() => ({ lang, dict }), [lang, dict]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

// In a "use client" component:  const t = useT();  ...  <p>{t("Saved")}</p>
export function useT(): Translator {
  const { lang, dict } = useContext(Context);
  return useMemo(
    () =>
      Object.assign(makeT(dict), {
        date: (text: string) => (lang === "ms" ? malayDate(text) : text),
      }),
    [lang, dict],
  );
}

// The current language, for things like picking the caption track of a video.
export function useLang(): Lang {
  return useContext(Context).lang;
}
