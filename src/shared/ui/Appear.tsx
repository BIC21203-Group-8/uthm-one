"use client"; // AnimatePresence keeps the box on screen while it closes

import { AnimatePresence, m, useReducedMotion } from "motion/react";

import { usePrefs } from "~/shared/prefs-client";

// Opens and closes smoothly instead of popping in, for warnings and errors that come and go:
//   <Appear show={!!error}><p role="alert">…</p></Appear>
// The space it takes grows with it, so whatever is below slides down rather than jumping.
export function Appear({
  show,
  children,
}: {
  show: boolean;
  children: React.ReactNode;
}) {
  const { reduceMotion } = usePrefs();
  const still = useReducedMotion() || reduceMotion;

  return (
    // initial={false}: something already showing when the page loads just stays
    <AnimatePresence initial={false}>
      {show && (
        <m.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={
            still
              ? { duration: 0 }
              : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
          }
          className="overflow-hidden"
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  );
}
