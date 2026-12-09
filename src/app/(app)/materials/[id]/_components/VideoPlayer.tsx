"use client"; // play, pause, seek and speed all happen in the browser, on the <video> element

import {
  IconBadgeCc,
  IconMaximize,
  IconPlayerPause,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";

import { useT } from "~/shared/i18n/client";

const SPEEDS = [1, 1.25, 1.5, 2];

// 760 -> "12:40"
function clock(seconds: number): string {
  const s = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

type Props = {
  src: string;
  captionsLabel: string; // the language of the captions, e.g. "English"
  captionsSrc: string | null; // a .vtt file; the CC button only shows when there is one
};

// The video and its controls (screen 11). The browser's own controls are off so it looks like the design.
export function VideoPlayer({ src, captionsSrc, captionsLabel }: Props) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [full, setFull] = useState(false);

  // The video can finish loading before this page is "live", and then onLoadedMetadata never fires.
  // Read the length once here too, or the seek bar stays stuck at 0.
  useEffect(() => {
    const v = video.current;
    if (v && v.readyState >= 1) setDuration(v.duration);
  }, []);

  // Keep `full` right when the player goes full screen or leaves it, including with the Esc key.
  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  function togglePlay() {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  }

  function seek(to: number) {
    if (video.current) video.current.currentTime = to;
    setTime(to);
  }

  function nextSpeed() {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]!;
    if (video.current) video.current.playbackRate = next;
    setSpeed(next);
  }

  function toggleCaptions() {
    const track = video.current?.textTracks[0];
    if (!track) return;
    track.mode = captionsOn ? "hidden" : "showing";
    setCaptionsOn(!captionsOn);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (box.current?.requestFullscreen) {
      void box.current.requestFullscreen();
    } else {
      // iPhone Safari can only put the <video> itself full screen, with its own controls
      const v = video.current as
        (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
      v?.webkitEnterFullscreen?.();
    }
  }

  const button = "flex size-8 shrink-0 items-center justify-center";

  return (
    <div
      ref={box}
      className={`bg-ink text-white ${full ? "flex h-full flex-col" : ""}`}
    >
      <video
        ref={video}
        src={src}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        // full screen: the video fills the space above the controls instead of pushing them off screen
        className={
          full ? "min-h-0 w-full flex-1 object-contain" : "aspect-video w-full"
        }
      >
        {captionsSrc && (
          <track
            kind="captions"
            src={captionsSrc}
            srcLang="en"
            label={captionsLabel}
            default
          />
        )}
      </video>

      <div className="text-caption flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? t("Pause") : t("Play")}
          className={button}
        >
          {playing ? (
            <IconPlayerPause className="size-5 fill-current" />
          ) : (
            <IconPlayerPlay className="size-5 fill-current" />
          )}
        </button>

        <input
          type="range"
          min={0}
          max={Number.isFinite(duration) ? duration : 0}
          step={0.1}
          value={time}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label={t("Seek")}
          className="h-1 min-w-0 flex-1 accent-white"
        />

        <span className="shrink-0 tabular-nums">
          {clock(time)} / {clock(duration)}
        </span>

        {captionsSrc && (
          <button
            type="button"
            onClick={toggleCaptions}
            aria-label={t("Captions")}
            aria-pressed={captionsOn}
            className={`${button} ${captionsOn ? "text-white" : "text-white/50"}`}
          >
            <IconBadgeCc className="size-6" />
          </button>
        )}

        <button
          type="button"
          onClick={nextSpeed}
          aria-label={t("Playback speed")}
          className="w-9 shrink-0 text-center font-bold"
        >
          {speed}×
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={full ? t("Exit full screen") : t("Full screen")}
          className={button}
        >
          <IconMaximize className="size-5" />
        </button>
      </div>
    </div>
  );
}
