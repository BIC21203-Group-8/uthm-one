"use client";

import {
  IconBolt,
  IconCameraOff,
  IconKeyboard,
  IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { scanAttendanceAction } from "../actions";
import { startQrScanner, type QrScanner } from "./qr-scanner";

import { useT } from "~/shared/i18n/client";
type Course = {
  code: string;
  name: string;
  sectionId: string;
  sectionNumber: number;
  schedule: string;
  latestAttendance: string | null;
};

type Props = { courses: Course[] };
type ScanState =
  "scanning" | "denied" | "wrong-class" | "invalid" | "saving" | "error";

const CODE_LENGTH = 5;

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

function digitsOnly(value: string, maxLength: number) {
  return value.replace(/\D/g, "").slice(0, maxLength);
}

// Numbers-only OTP-style input: `length` single-digit boxes, auto-advance,
// backspace-to-previous, paste support, and completion callback (no submit).
function CodeOtpInput({
  value,
  length = CODE_LENGTH,
  disabled = false,
  invalid = false,
  onChange,
  onComplete,
}: {
  value: string;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
  onChange: (next: string) => void;
  onComplete: (complete: string) => void;
}) {
  const t = useT();

  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  // auto-focus the first digit when the input mounts
  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  const focusAt = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index));
    refs.current[clamped]?.focus();
  };

  const commit = (nextDigits: string[]) => {
    const combined = nextDigits.filter(Boolean).join("").slice(0, length);
    onChange(combined);
    if (combined.length === length) onComplete(combined);
    return combined;
  };

  const setDigit = (index: number, digit: string) => {
    const next = digits.slice();
    next[index] = digit;
    return commit(next);
  };

  return (
    <div
      className="flex items-center justify-center gap-2"
      role="group"
      aria-label={t("{length}-digit code", { length })}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={index === 0}
          maxLength={1}
          disabled={disabled}
          value={digit}
          aria-label={t("Digit {v0}", { v0: index + 1 })}
          aria-invalid={invalid || undefined}
          onChange={(event) => {
            const digit = digitsOnly(event.target.value, 1);
            // ignore clears; backspace handled in onKeyDown
            if (!digit) return;
            setDigit(index, digit);
            focusAt(index + 1);
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace") {
              event.preventDefault();
              if (digit) {
                setDigit(index, "");
              } else if (index > 0) {
                const next = digits.slice();
                next[index - 1] = "";
                commit(next);
                focusAt(index - 1);
              }
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              focusAt(index - 1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              focusAt(index + 1);
            } else if (
              event.key === " " ||
              event.key === "." ||
              event.key === "," ||
              event.key === "-"
            ) {
              event.preventDefault();
            }
          }}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = digitsOnly(
              event.clipboardData.getData("text"),
              length,
            );
            if (!pasted) return;
            onChange(pasted);
            focusAt(pasted.length - 1);
            if (pasted.length === length) onComplete(pasted);
          }}
          className={`rounded-field text-meta text-ink focus:border-blue size-12 border bg-white text-center font-extrabold shadow-sm transition-colors outline-none disabled:opacity-50 ${
            invalid ? "border-red-500" : "border-rule"
          }`}
        />
      ))}
    </div>
  );
}

export function ScanCamera({ courses }: Props) {
  const t = useT();

  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  // Bumped on every start/stop, so a camera that finishes opening after the scanner was
  // closed (or restarted) is shut again rather than left running.
  const cameraRunRef = useRef(0);
  const pinchRef = useRef<{ distance: number; zoom: number } | null>(null);
  const busyRef = useRef(false);
  const [state, setState] = useState<ScanState>("scanning");
  const [flash, setFlash] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [zoom, setZoom] = useState<{
    value: number;
    min: number;
    max: number;
  } | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [invalidManual, setInvalidManual] = useState(false);
  const [wrongCourse, setWrongCourse] = useState<{
    name: string | null;
    code: string | null;
  }>();
  const course = useMemo(() => todayCourse(courses), [courses]);

  const stopCamera = useCallback(() => {
    cameraRunRef.current++;
    try {
      scannerRef.current?.stop();
    } catch {
      // ignore
    }
    scannerRef.current = null;
    setFlash(false);
    setZoom(null);
  }, []);

  const processCode = useCallback(
    async (value: string, source: "camera" | "manual" = "camera") => {
      if (busyRef.current) return;
      busyRef.current = true;
      setState("saving");
      try {
        const result = await scanAttendanceAction(value);
        if (
          result.status === "recorded" ||
          result.status === "already-recorded"
        ) {
          router.push(
            `/scan/recorded?course=${encodeURIComponent(result.courseName)}&code=${encodeURIComponent(result.code)}&section=${result.sectionNumber}`,
          );
          return; // navigating away; leave busy set
        }
        if (result.status === "wrong-class") {
          stopCamera(); // "Scanning paused" — actually pause; retry restarts
          setWrongCourse({ name: result.courseName, code: result.code });
          setState("wrong-class");
          setShowCodeInput(false);
          setInvalidManual(false);
        } else {
          stopCamera();
          // invalid QR vs invalid typed code: different message
          setInvalidManual(source === "manual");
          setState("invalid");
        }
      } catch {
        // server action rejected / network / DB error: don't get stuck on "saving"
        stopCamera();
        setState("error");
      } finally {
        if (source === "manual") setManualCode("");
      }
      busyRef.current = false;
    },
    [router, stopCamera],
  );

  const startCamera = useCallback(async () => {
    stopCamera();
    setShowCodeInput(false);
    setState("scanning");
    setInvalidManual(false);
    const run = cameraRunRef.current;
    try {
      const scanner = await startQrScanner(videoRef.current!, {
        onDecode: (text) => void processCode(text, "camera"),
        onZoomChange: (value) => setZoom((z) => (z ? { ...z, value } : z)),
      });
      if (run !== cameraRunRef.current) {
        scanner.stop(); // closed or restarted while the camera was opening
        return;
      }
      scannerRef.current = scanner;
      setTorchSupported(scanner.torchSupported);
      setZoom({ value: scanner.getZoom(), ...scanner.zoomRange });
    } catch {
      // getUserMedia rejected (NotAllowedError, NotFoundError, NotReadableError, ...)
      if (run === cameraRunRef.current) setState("denied");
    }
  }, [processCode, stopCamera]);

  // Start scanning when the scanner opens; stop the camera on unmount.
  // Permission is requested here, not when launching other pages.
  useEffect(() => {
    void startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  const retry = () => {
    busyRef.current = false;
    setWrongCourse(undefined);
    setInvalidManual(false);
    void startCamera();
  };

  const openManual = () => {
    stopCamera();
    setShowCodeInput(true);
    setManualCode("");
    setInvalidManual(false);
  };

  const closeManual = () => {
    setShowCodeInput(false);
    setManualCode("");
    setInvalidManual(false);
    void startCamera();
  };

  const manual = showCodeInput;
  const scanning = state === "scanning" && !manual;
  // black dim only when manual input is in use or camera access is not allowed
  const dimmed = manual || state === "denied";

  const invalidMessage = invalidManual
    ? t("Code not recognised")
    : t("QR code not recognised");

  return (
    <section
      className="fixed inset-0 z-50 box-border flex h-dvh w-full touch-none flex-col overflow-hidden bg-[#11151f] text-white"
      // Pinch to zoom the camera, like the phone's camera app.
      onTouchStart={(event) => {
        const [a, b] = [event.touches[0], event.touches[1]];
        const scanner = scannerRef.current;
        pinchRef.current =
          a && b && scanner
            ? {
                distance: Math.hypot(
                  a.clientX - b.clientX,
                  a.clientY - b.clientY,
                ),
                zoom: scanner.getZoom(),
              }
            : null;
      }}
      onTouchMove={(event) => {
        const [a, b] = [event.touches[0], event.touches[1]];
        const pinch = pinchRef.current;
        if (!a || !b || !pinch || !scannerRef.current) return;
        const distance = Math.hypot(
          a.clientX - b.clientX,
          a.clientY - b.clientY,
        );
        scannerRef.current.setZoom(pinch.zoom * (distance / pinch.distance));
      }}
      onTouchEnd={() => {
        pinchRef.current = null;
      }}
    >
      <video
        ref={videoRef}
        muted
        playsInline
        className="absolute inset-0 size-full bg-[#11151f] object-cover"
      />
      {dimmed ? <div className="absolute inset-0 bg-black/70" /> : null}

      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between px-7 pt-2">
        <Link
          href="/home"
          aria-label={t("Close scanner")}
          className="flex size-9 items-center justify-center rounded-full bg-white/15"
        >
          <IconX className="size-5" />
        </Link>
        <h1 className="text-meta font-extrabold">{t("Scan attendance")}</h1>
        <button
          type="button"
          aria-label={t("Toggle flashlight")}
          disabled={!scanning || !torchSupported}
          onClick={async () => {
            const next = !flash;
            try {
              await scannerRef.current?.setTorch(next);
              setFlash(next);
            } catch {
              setFlash(false);
            }
          }}
          className="flex size-9 items-center justify-center rounded-full bg-white/15 disabled:opacity-40"
        >
          <IconBolt className={`size-5 ${flash ? "text-amber-300" : ""}`} />
        </button>
      </header>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-8 pb-32">
        {state === "wrong-class" ? (
          <div className="text-center text-white/60">
            {t("Scanning paused")}
          </div>
        ) : manual ? (
          <div className="w-full max-w-72 text-center">
            <h2 className="text-meta font-extrabold">{t("Enter code")}</h2>
            <div className="mt-4">
              <CodeOtpInput
                value={manualCode}
                length={CODE_LENGTH}
                disabled={state === "saving"}
                invalid={state === "invalid" && invalidManual}
                onChange={setManualCode}
                onComplete={(complete) => void processCode(complete, "manual")}
              />
            </div>
            {state === "invalid" && invalidManual ? (
              <p className="text-caption mt-3 font-bold text-red-300">
                {invalidMessage}
              </p>
            ) : null}
            {state === "error" ? (
              <p className="text-caption mt-3 font-bold text-red-300">
                {t("Couldn’t record attendance — try again.")}
              </p>
            ) : null}
            {state === "saving" ? (
              <p className="text-caption mt-3 text-white/60">
                {t("Recording attendance…")}
              </p>
            ) : null}
          </div>
        ) : state === "denied" ? (
          <div className="max-w-72 text-center">
            <span className="bg-blue/20 mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl text-blue-200">
              <IconCameraOff className="size-7" />
            </span>
            <h2 className="text-meta font-extrabold">
              {t("Camera access is off")}
            </h2>
            <p className="text-caption mt-1 text-white/60">
              {t(
                "Allow the camera for this site in your browser settings to scan attendance.",
              )}
            </p>
          </div>
        ) : state === "invalid" ? (
          <div className="text-center">
            <p className="font-bold">{invalidMessage}</p>
            <button
              type="button"
              onClick={retry}
              className="text-caption mt-3 underline"
            >
              {t("Scan again")}
            </button>
          </div>
        ) : state === "error" ? (
          <div className="text-center">
            <p className="font-bold">{t("Couldn’t record attendance")}</p>
            <button
              type="button"
              onClick={retry}
              className="text-caption mt-3 underline"
            >
              {t("Try again")}
            </button>
          </div>
        ) : scanning ? (
          <>
            <div className="relative size-56">
              <span className="absolute -top-1 -left-1 size-9 rounded-tl-xl border-t-[3px] border-l-[3px] border-white" />
              <span className="absolute -top-1 -right-1 size-9 rounded-tr-xl border-t-[3px] border-r-[3px] border-white" />
              <span className="absolute -bottom-1 -left-1 size-9 rounded-bl-xl border-b-[3px] border-l-[3px] border-white" />
              <span className="absolute -right-1 -bottom-1 size-9 rounded-br-xl border-r-[3px] border-b-[3px] border-white" />
              <div className="absolute inset-x-1 top-1/2 h-0.5 animate-pulse bg-white shadow-[0_0_12px_3px_rgba(255,255,255,0.7)]" />
            </div>
            <p className="text-caption mt-6 text-white/70">
              {t("Point at the QR code on the lecturer’s screen")}
            </p>
            {zoom ? (
              <button
                type="button"
                aria-label={t("Zoom")}
                onClick={() => {
                  // 1x → 2x → 3x → back to 1x, within what the camera allows
                  const steps = [zoom.min, 2, 3].filter(
                    (z) => z >= zoom.min && z <= zoom.max,
                  );
                  const next =
                    steps.find((z) => z > zoom.value + 0.05) ?? zoom.min;
                  scannerRef.current?.setZoom(next);
                }}
                className="text-caption mt-4 flex h-9 min-w-14 items-center justify-center rounded-full bg-black/45 px-3 font-bold tabular-nums"
              >
                {zoom.value.toFixed(1).replace(/\.0$/, "")}×
              </button>
            ) : null}
          </>
        ) : (
          // saving: not scanning, no indicator; focus on status
          <p className="text-caption text-white/70">
            {t("Recording attendance…")}
          </p>
        )}
      </div>

      <div className="text-ink relative z-10 rounded-t-[22px] bg-white px-4 pt-4 pb-6 shadow-2xl">
        {state === "wrong-class" ? (
          <div className="space-y-4">
            <div>
              <p className="text-meta font-extrabold">
                {t("This code is for another class")}
              </p>
              <p className="text-caption text-muted mt-1">
                {wrongCourse?.code ?? t("Unknown course")}
                {wrongCourse?.name ? ` ${wrongCourse.name}` : ""}
                {t(". You’re not registered in it.")}
              </p>
            </div>
            <button
              type="button"
              onClick={retry}
              className="rounded-button bg-blue text-caption h-11 w-full font-bold text-white"
            >
              {t("Scan again")}
            </button>
          </div>
        ) : (
          <>
            {course ? (
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-meta truncate font-extrabold">
                    {course.name}
                  </p>
                  <p className="text-caption text-muted truncate">
                    {t("Class")} {course.schedule} {t("· Sec.")}{" "}
                    {course.sectionNumber}
                  </p>
                </div>
                <span className="bg-blue/10 text-caption text-blue rounded-lg px-2 py-1 font-bold">
                  {course.latestAttendance === "present"
                    ? t("Recorded")
                    : t("Expected")}
                </span>
              </div>
            ) : (
              <p className="text-caption text-muted mb-3">
                {t("No current course registration found.")}
              </p>
            )}
            {manual ? (
              <button
                type="button"
                onClick={closeManual}
                className="rounded-button border-rule text-caption h-11 w-full border font-bold"
              >
                {t("Scan QR instead")}
              </button>
            ) : state === "denied" ? (
              <>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="rounded-button bg-blue text-caption mb-2 h-11 w-full font-bold text-white"
                >
                  {t("Allow camera")}
                </button>
                <button
                  type="button"
                  onClick={openManual}
                  className="rounded-button border-rule text-caption h-11 w-full border font-bold"
                >
                  <IconKeyboard className="mr-2 inline size-4" />
                  {t("Enter code instead")}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={openManual}
                className="rounded-button border-rule text-caption h-11 w-full border font-bold"
              >
                <IconKeyboard className="mr-2 inline size-4" />
                {t("Enter code")}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
