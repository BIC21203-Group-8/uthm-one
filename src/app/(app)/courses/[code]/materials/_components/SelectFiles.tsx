"use client"; // which files are ticked lives in the browser until Download is pressed

import { IconCheck, IconDownload } from "@tabler/icons-react";
import { createContext, useContext, useState } from "react";

import { useT } from "~/shared/i18n/client";
import { Button } from "~/shared/ui";

type File = { id: string; title: string; url: string };

type Selection = {
  selecting: boolean;
  setSelecting: (on: boolean) => void;
  picked: File[];
  toggle: (file: File) => void;
};

const SelectionContext = createContext<Selection | null>(null);

function useSelection() {
  const selection = useContext(SelectionContext);
  if (!selection) throw new Error("Wrap the list in <SelectFiles>");
  return selection;
}

// The "Select" button on screen 10: tick several files and download them in one go.
// The list itself stays a server component; only the parts below read the selection.
export function SelectFiles({ children }: { children: React.ReactNode }) {
  const [selecting, setSelectingState] = useState(false);
  const [picked, setPicked] = useState<File[]>([]);

  function setSelecting(on: boolean) {
    setSelectingState(on);
    if (!on) setPicked([]);
  }

  function toggle(file: File) {
    setPicked((now) =>
      now.some((f) => f.id === file.id)
        ? now.filter((f) => f.id !== file.id)
        : [...now, file],
    );
  }

  return (
    <SelectionContext.Provider
      value={{ selecting, setSelecting, picked, toggle }}
    >
      {children}
      {selecting && <DownloadBar />}
    </SelectionContext.Provider>
  );
}

export function SelectButton() {
  const t = useT();
  const { selecting, setSelecting } = useSelection();

  return (
    <button
      type="button"
      onClick={() => setSelecting(!selecting)}
      aria-pressed={selecting}
      className="bg-soft rounded-field text-meta h-12 shrink-0 px-4 font-bold"
    >
      {selecting ? t("Cancel") : t("Select")}
    </button>
  );
}

// The row's own button (download, play, open), or a tick box while selecting.
// Web links can't be downloaded, so they keep their button.
export function FileAction({
  file,
  children,
}: {
  file: File & { kind: string };
  children: React.ReactNode;
}) {
  const t = useT();
  const { selecting, picked, toggle } = useSelection();
  if (!selecting || file.kind === "link") return children;

  const isPicked = picked.some((f) => f.id === file.id);
  return (
    <label className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center">
      <input
        type="checkbox"
        checked={isPicked}
        onChange={() => toggle(file)}
        aria-label={t("Select {name}", { name: file.title })}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`peer-focus-visible:ring-blue/40 flex size-6 items-center justify-center rounded-full border-2 peer-focus-visible:ring-2 ${
          isPicked ? "border-blue bg-blue text-white" : "border-muted/50"
        }`}
      >
        {isPicked && <IconCheck className="size-4" />}
      </span>
    </label>
  );
}

// Pinned to the bottom while selecting. The bottom nav is hidden meanwhile (data-hide-nav).
function DownloadBar() {
  const t = useT();
  const { picked, setSelecting } = useSelection();
  const [message, setMessage] = useState("");

  // "#" is the sample data's stand-in for a file that isn't really there
  const ready = picked.filter((f) => f.url !== "#");
  const missing = picked.length - ready.length;

  function download() {
    // One link click per file. The browser may ask once whether this site can download several files.
    ready.forEach((file, i) => {
      setTimeout(() => {
        const a = document.createElement("a");
        a.href = file.url;
        a.download = "";
        document.body.append(a);
        a.click();
        a.remove();
      }, i * 300);
    });

    if (missing === 0) {
      setSelecting(false);
      return;
    }
    setMessage(
      missing === 1
        ? t("1 file isn't available to download yet.")
        : t("{n} files aren't available to download yet.", { n: missing }),
    );
  }

  return (
    <div
      data-hide-nav
      className="border-rule sticky bottom-0 -mx-4 border-t bg-white px-4 pt-3 pb-4 lg:mx-0 lg:px-0"
    >
      <p
        aria-live="polite"
        className="text-caption text-muted mb-2 empty:hidden"
      >
        {message}
      </p>
      <div className="flex items-center gap-3">
        <p
          aria-live="polite"
          className="text-meta min-w-0 flex-1 font-extrabold"
        >
          {picked.length === 1
            ? t("1 file selected")
            : t("{n} files selected", { n: picked.length })}
        </p>
        <div className="w-40 shrink-0">
          <Button disabled={picked.length === 0} onClick={download}>
            <IconDownload className="size-5" />
            {t("Download")}
          </Button>
        </div>
      </div>
    </div>
  );
}
