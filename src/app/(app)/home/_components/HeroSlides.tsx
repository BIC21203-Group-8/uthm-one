"use client"; // the slideshow changes by itself, so it needs state and a timer

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { useLang, useT } from "~/shared/i18n/client";
import { usePrefs } from "~/shared/prefs-client";

import { HERO_PHOTOS } from "./heroMedia";

const SECONDS = 5;

// The photo behind the Home greeting. It changes every few seconds and the last slide is a short
// captioned video. With Data saver on nothing is loaded, and with Reduce motion on it stays on
// the first photo.
export function HeroSlides() {
  const t = useT();
  const lang = useLang();
  const { dataSaver, reduceMotion } = usePrefs();
  const [index, setIndex] = useState(0);
  const video = useRef<HTMLVideoElement>(null);

  const count = HERO_PHOTOS.length + 1; // the photos, then the video
  const onVideo = index === HERO_PHOTOS.length;
  const stopped = reduceMotion;

  useEffect(() => {
    if (stopped || onVideo) return;
    const timer = setTimeout(
      () => setIndex((i) => (i + 1) % count),
      SECONDS * 1000,
    );
    return () => clearTimeout(timer);
  }, [stopped, onVideo, index, count]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (stopped) el.pause();
    else void el.play().catch(() => undefined);
  }, [stopped, onVideo]);

  if (dataSaver) return null;

  const next = (index + 1) % count;

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={t("Campus life")}
      className="absolute inset-0"
    >
      {HERO_PHOTOS.map((photo, i) =>
        // Only the slide on screen and the one after it are loaded
        i === index || i === next ? (
          <Image
            key={photo.src}
            src={photo.src}
            alt={i === index ? t(photo.alt) : ""}
            aria-hidden={i !== index}
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 1024px, 100vw"
            className={`object-cover object-center transition-opacity duration-700 motion-reduce:transition-none ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : null,
      )}

      {onVideo && (
        <>
          <video
            ref={video}
            autoPlay
            muted
            playsInline
            poster="/media/johor-timelapse-poster.jpg"
            aria-label={t("How the area around us has grown")}
            aria-describedby="video-transcript"
            onEnded={() => setIndex(0)}
            className="absolute inset-0 h-full w-full bg-black object-cover"
          >
            <source src="/media/johor-timelapse.mp4" type="video/mp4" />
            <track
              kind="captions"
              src="/media/johor-timelapse.en.vtt"
              srcLang="en"
              label="English"
              default={lang === "en"}
            />
            <track
              kind="captions"
              src="/media/johor-timelapse.ms.vtt"
              srcLang="ms"
              label="Bahasa Melayu"
              default={lang === "ms"}
            />
          </video>
          <p id="video-transcript" className="sr-only">
            {t(
              "Satellite pictures of Johor Bahru, Malaysia, shown year after year.",
            )}{" "}
            {t(
              "Green forest and plantation land slowly turns into towns, roads and industrial areas.",
            )}{" "}
            {t(
              "Over about thirty years the built-up area around the Johor Strait keeps growing.",
            )}
          </p>
        </>
      )}

      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/50 via-black/10 to-black/70" />
    </div>
  );
}
