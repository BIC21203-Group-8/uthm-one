"use client";

import { LazyMotion, MotionConfig } from "motion/react";

import { usePrefs } from "~/shared/prefs-client";

const loadFeatures = () => import("./features").then((m) => m.default);

// Put once in the root layout, inside PrefsProvider. Use the small `m.div` (not `motion.div`) in components.
// Nothing should start hidden with `initial`: the features arrive a moment after the page, so the
// animated bits here are only ones that move after a tap (sliding tab pills, banners, the quiz dialog).
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const { reduceMotion } = usePrefs();
  return (
    <LazyMotion features={loadFeatures} strict>
      {/* "always" keeps fades but drops movement; "user" follows the phone's own setting */}
      <MotionConfig
        reducedMotion={reduceMotion ? "always" : "user"}
        transition={snappy}
      >
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

// Quick and firm, with hardly any bounce. The default for everything animated with Motion.
export const snappy = {
  type: "spring",
  stiffness: 550,
  damping: 40,
  mass: 0.8,
} as const;
