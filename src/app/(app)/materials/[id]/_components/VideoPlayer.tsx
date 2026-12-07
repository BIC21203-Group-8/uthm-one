"use client"; // play, pause, seek and speed all happen in the browser, on the <video> element

import {
  IconBadgeCc,
  IconMaximize,
  IconPlayerPause,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { useRef, useState } from "react";

const SPEEDS = [1, 1.25, 1.5, 2];

// 760 -> "12:40"
function clock(seconds: number): string {
  const s = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

type Props = {
  src: string;
  captionsSrc: string | null; // a .vtt file; the CC button only shows when there is one
};

// The video and its controls (screen 11). The browser's own controls are off so it looks like the design.
export function VideoPlayer({ src, captionsSrc }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [captionsOn, setCaptionsOn] = useState(true);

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

  const button = "flex size-8 shrink-0 items-center justify-center";

  return (
    <div ref={box} className="bg-ink text-white">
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
        className="aspect-video w-full"
      >
        {captionsSrc && (
          <track
            kind="captions"
            src={captionsSrc}
            srcLang="en"
            label="English"
            default
          />
        )}
      </video>

      <div className="text-caption flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Pause" : "Play"}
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
          aria-label="Seek"
          className="h-1 min-w-0 flex-1 accent-white"
        />

        <span className="shrink-0 tabular-nums">
          {clock(time)} / {clock(duration)}
        </span>

        {captionsSrc && (
          <button
            type="button"
            onClick={toggleCaptions}
            aria-label="Captions"
            aria-pressed={captionsOn}
            className={`${button} ${captionsOn ? "text-white" : "text-white/50"}`}
          >
            <IconBadgeCc className="size-6" />
          </button>
        )}

        <button
          type="button"
          onClick={nextSpeed}
          aria-label="Playback speed"
          className="w-9 shrink-0 text-center font-bold"
        >
          {speed}×
        </button>

        <button
          type="button"
          onClick={() => void box.current?.requestFullscreen?.()}
          aria-label="Full screen"
          className={button}
        >
          <IconMaximize className="size-5" />
        </button>
      </div>
    </div>
  );
}