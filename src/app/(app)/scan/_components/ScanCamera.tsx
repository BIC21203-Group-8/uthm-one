"use client";

import {
  IconBolt,
  IconCameraOff,
  IconKeyboard,
  IconX,
} from "@tabler/icons-react";
import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { scanAttendanceAction } from "../actions";

type Course = {
  code: string;
  name: string;
  sectionId: string;
  sectionNumber: number;
  schedule: string;
  latestAttendance: string | null;
};

type Props = { courses: Course[] };
type ScanState = "scanning" | "denied" | "wrong-class" | "invalid" | "saving";

function todayCourse(courses: Course[]) {
  const day = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kuala_Lumpur",
    weekday: "short",
  }).format(new Date());
  const matches = courses.filter((course) =>
    new RegExp(`^${day}\\b`, "i").test(course.schedule.trim()),
  );
  return matches[0] ?? courses[0] ?? null;
}

export function ScanCamera({ courses }: Props) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const busyRef = useRef(false);
  const [state, setState] = useState<ScanState>("scanning");
  const [flash, setFlash] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [wrongCourse, setWrongCourse] = useState<{ name: string | null; code: string | null }>();
  const course = useMemo(() => todayCourse(courses), [courses]);

  const processCode = useCallback(
    async (value: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setState("saving");
      const result = await scanAttendanceAction(value);
      if (result.status === "recorded" || result.status === "already-recorded") {
        router.push(
          `/scan/recorded?course=${encodeURIComponent(result.courseName)}&code=${encodeURIComponent(result.code)}&section=${result.sectionNumber}`,
        );
        return;
      }
      if (result.status === "wrong-class") {
        setWrongCourse({ name: result.courseName, code: result.code });
        setState("wrong-class");
      } else {
        setState("invalid");
      }
      busyRef.current = false;
    },
    [router],
  );

  const startCamera = useCallback(async () => {
    setState("scanning");
    try {
      const reader = new BrowserQRCodeReader();
      controlsRef.current = await reader.decodeFromVideoDevice(
        undefined,
        videoRef.current!,
        (result, error) => {
          if (result) void processCode(result.getText());
          if (error && error.name === "NotAllowedError") setState("denied");
        },
      );
    } catch {
      setState("denied");
    }
  }, [processCode]);

  useEffect(() => {
    void startCamera();
    return () => controlsRef.current?.stop();
  }, [startCamera]);

  const retry = () => {
    busyRef.current = false;
    setWrongCourse(undefined);
    void startCamera();
  };

  return (
    <section className="fixed inset-0 z-50 mx-auto flex w-full max-w-[430px] flex-col overflow-hidden bg-[#11151f] text-white">
      <video
        ref={videoRef}
        muted
        playsInline
        className="absolute inset-0 size-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-[#11151f]/50 to-[#11151f]/90" />

      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between px-7 pt-2">
        <Link
          href="/home"
          aria-label="Close scanner"
          className="flex size-9 items-center justify-center rounded-full bg-white/15"
        >
          <IconX className="size-5" />
        </Link>
        <h1 className="text-meta font-extrabold">Scan attendance</h1>
        <button
          type="button"
          aria-label="Toggle flashlight"
          onClick={async () => {
            const next = !flash;
            try {
              await controlsRef.current?.switchTorch?.(next);
              setFlash(next);
            } catch {
              setFlash(false);
            }
          }}
          className="flex size-9 items-center justify-center rounded-full bg-white/15"
        >
          <IconBolt className={`size-5 ${flash ? "text-amber-300" : ""}`} />
        </button>
      </header>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-8 pb-32">
        {state === "denied" ? (
          <div className="max-w-72 text-center">
            <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-blue/20 text-blue-200">
              <IconCameraOff className="size-7" />
            </span>
            <h2 className="text-meta font-extrabold">Camera access is off</h2>
            <p className="text-caption mt-1 text-white/60">
              Allow the camera for this site in your browser settings to scan attendance.
            </p>
          </div>
        ) : state === "wrong-class" ? (
          <div className="text-center text-white/60">Scanning paused</div>
        ) : state === "invalid" ? (
          <div className="text-center">
            <p className="font-bold">QR code not recognised</p>
            <button type="button" onClick={retry} className="mt-3 text-caption underline">
              Scan again
            </button>
          </div>
        ) : (
          <>
            <div className={`relative size-56 ${state === "saving" ? "opacity-50" : ""}`}>
              <span className="absolute -left-1 -top-1 size-9 rounded-tl-xl border-l-[3px] border-t-[3px] border-white" />
              <span className="absolute -right-1 -top-1 size-9 rounded-tr-xl border-r-[3px] border-t-[3px] border-white" />
              <span className="absolute -bottom-1 -left-1 size-9 rounded-bl-xl border-b-[3px] border-l-[3px] border-white" />
              <span className="absolute -bottom-1 -right-1 size-9 rounded-br-xl border-b-[3px] border-r-[3px] border-white" />
              <div className="absolute inset-x-1 top-1/2 h-0.5 animate-pulse bg-white shadow-[0_0_12px_3px_rgba(255,255,255,0.7)]" />
            </div>
            <p className="text-caption mt-6 text-white/70">
              {state === "saving" ? "Recording attendance…" : "Point at the QR code on the lecturer’s screen"}
            </p>
          </>
        )}
      </div>

      <div className="relative z-10 rounded-t-[22px] bg-white px-4 pb-6 pt-4 text-ink shadow-2xl">
        {state === "wrong-class" ? (
          <div className="space-y-4">
            <div>
              <p className="text-meta font-extrabold">This code is for another class</p>
              <p className="text-caption text-muted mt-1">
                {wrongCourse?.code ?? "Unknown course"}{wrongCourse?.name ? ` ${wrongCourse.name}` : ""}. You’re not registered in it.
              </p>
            </div>
            <button type="button" onClick={retry} className="h-11 w-full rounded-button bg-blue text-caption font-bold text-white">
              Scan again
            </button>
          </div>
        ) : (
          <>
            {course ? (
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-meta font-extrabold">{course.name}</p>
                  <p className="text-caption text-muted truncate">
                    Class {course.schedule} · Sec. {course.sectionNumber}
                  </p>
                </div>
                <span className="rounded-lg bg-blue/10 px-2 py-1 text-caption font-bold text-blue">
                  {course.latestAttendance === "present" ? "Recorded" : "Expected"}
                </span>
              </div>
            ) : (
              <p className="text-caption text-muted mb-3">No current course registration found.</p>
            )}
            {showCodeInput ? (
              <form
                className="flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void processCode(manualCode);
                }}
              >
                <input
                  value={manualCode}
                  onChange={(event) => setManualCode(event.target.value)}
                  placeholder="Enter course code"
                  aria-label="Course code"
                  className="h-11 min-w-0 flex-1 rounded-field border border-rule px-3 text-caption text-ink"
                />
                <button type="submit" className="rounded-button bg-blue px-4 text-caption font-bold text-white">
                  Submit
                </button>
              </form>
            ) : state === "denied" ? (
              <>
                <button type="button" onClick={() => void startCamera()} className="mb-2 h-11 w-full rounded-button bg-blue text-caption font-bold text-white">Allow camera</button>
                <button type="button" onClick={() => setShowCodeInput(true)} className="h-11 w-full rounded-button border border-rule text-caption font-bold"><IconKeyboard className="mr-2 inline size-4" />Enter code instead</button>
              </>
            ) : (
              <button type="button" onClick={() => setShowCodeInput(true)} className="h-11 w-full rounded-button border border-rule text-caption font-bold"><IconKeyboard className="mr-2 inline size-4" />Enter code</button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
