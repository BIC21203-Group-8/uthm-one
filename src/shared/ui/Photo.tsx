"use client";

import Image, { type ImageProps } from "next/image";

import { usePrefs } from "../prefs-client";

// A photo that is left out when the student turned on Data saver (Me → Accessibility and data saver).
// Use it for photos, not for logos or icons. Put a coloured background behind it so the space is not empty.
export function Photo(props: ImageProps) {
  const { dataSaver } = usePrefs();
  if (dataSaver) return null;
  // eslint-disable-next-line jsx-a11y/alt-text -- alt comes in through props
  return <Image {...props} />;
}
