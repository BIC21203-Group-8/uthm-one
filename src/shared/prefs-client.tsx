"use client";

import { createContext, useContext } from "react";

import type { Prefs } from "./prefs";

const Context = createContext<Prefs | null>(null);

// Put once in the root layout, so client components and loading placeholders know the data saver setting too.
export function PrefsProvider({
  prefs,
  children,
}: {
  prefs: Prefs;
  children: React.ReactNode;
}) {
  return <Context.Provider value={prefs}>{children}</Context.Provider>;
}

export function usePrefs(): Prefs {
  return (
    useContext(Context) ?? {
      textSize: "normal",
      highContrast: false,
      reduceMotion: false,
      dataSaver: false,
    }
  );
}
