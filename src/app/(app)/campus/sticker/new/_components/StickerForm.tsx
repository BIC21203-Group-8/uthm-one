"use client"; // counts the things to fix as you type, and keeps the picked documents

import {
  IconAlertTriangle,
  IconCalendarEvent,
  IconCheck,
  IconPaperclip,
  IconX,
} from "@tabler/icons-react";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

import { emptyFormState, formValues } from "~/shared/forms";
import { SegmentedControl, SubmitButton, TextField } from "~/shared/ui";

import { applyForStickerAction } from "../actions";
import { checkApplication, DOCUMENTS, MAX_FILE_MB } from "../rules";

import { useT } from "~/shared/i18n/client";
const ACCEPT = ["image/jpeg", "image/png", "application/pdf"];

function fileSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function DisabledSubmit() {
  const t = useT();

  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled
      className="rounded-button bg-rule text-meta h-12 shrink-0 px-6 font-bold text-white"
    >
      {pending ? t("Sending…") : t("Submit")}
    </button>
  );
}

export function StickerForm() {
  const t = useT();

  const [state, formAction] = useActionState(
    applyForStickerAction,
    emptyFormState,
  );
  const [values, setValues] = useState<Record<string, string>>({});
  const [docs, setDocs] = useState<Record<string, string>>({}); // name → "grant.pdf · 540 KB"
  const [fileProblems, setFileProblems] = useState<Record<string, string>>({});
  const [tried, setTried] = useState(false); // errors show only after the first Submit

  // When the server answers with errors (e.g. a plate that already has a sticker), show them
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    if (state.values) setValues(state.values);
    setTried(true);
  }

  const current = { ...values, ...docs };
  const local = checkApplication(current, t);
  // A server-only error stays until that field is changed
  const fromServer = Object.fromEntries(
    Object.entries(state.errors ?? {}).filter(
      ([name]) => !local[name] && current[name] === state.values?.[name],
    ),
  );
  const errors = tried
    ? { ...local, ...fromServer, ...fileProblems }
    : fileProblems;
  const count = Object.keys(errors).length;

  function pickFile(name: string, file: File | undefined) {
    if (!file) return;
    const problem = !ACCEPT.includes(file.type)
      ? t("Use a JPG, PNG or PDF.")
      : file.size > MAX_FILE_MB * 1024 * 1024
        ? t("Over {max} MB. Use a smaller file.", { max: MAX_FILE_MB })
        : null;
    setFileProblems((p) => {
      const next = { ...p };
      if (problem) next[name] = problem;
      else delete next[name];
      return next;
    });
    if (!problem)
      setDocs((d) => ({
        ...d,
        [name]: `${file.name} · ${fileSize(file.size)}`,
      }));
  }

  function removeFile(name: string) {
    setDocs((d) => {
      const next = { ...d };
      delete next[name];
      return next;
    });
  }

  return (
    <form
      action={formAction}
      noValidate
      onChange={(e) => setValues(formValues(new FormData(e.currentTarget)))}
      onSubmit={(e) => {
        const now = formValues(new FormData(e.currentTarget));
        setValues(now);
        if (
          Object.keys(checkApplication(now, t)).length > 0 ||
          Object.keys(fileProblems).length > 0
        ) {
          e.preventDefault(); // nothing to send yet: show what to fix
          setTried(true);
        }
      }}
      className="flex flex-1 flex-col"
    >
      <div className="space-y-4">
        <SegmentedControl
          name="kind"
          value={state.values?.kind ?? "car"}
          options={[
            { value: "car", label: t("Car") },
            { value: "motorcycle", label: t("Motorcycle") },
          ]}
        />

        <TextField
          label={t("Plate number")}
          name="plateNo"
          placeholder={t("JTX 4821")}
          defaultValue={state.values?.plateNo}
          error={errors.plateNo}
        />

        <div className="grid gap-3 min-[360px]:grid-cols-2">
          <TextField
            label={t("Model")}
            name="model"
            placeholder={t("Honda City 1.5 V")}
            defaultValue={state.values?.model}
            error={errors.model}
          />
          <TextField
            label={t("Colour")}
            name="colour"
            placeholder={t("Platinum white")}
            defaultValue={state.values?.colour}
            error={errors.colour}
          />
        </div>

        <div className="grid gap-3 min-[360px]:grid-cols-2">
          <TextField
            label={t("Owner")}
            name="owner"
            placeholder={t("Self")}
            defaultValue={state.values?.owner}
            error={errors.owner}
          />
          <TextField
            label={t("Road tax expiry")}
            name="roadTaxExpiry"
            type="date"
            icon={<IconCalendarEvent className="size-5" />}
            defaultValue={state.values?.roadTaxExpiry}
            error={errors.roadTaxExpiry && true}
          />
        </div>
        {/* Full width, like the design: it's too long for half a row */}
        {errors.roadTaxExpiry && (
          <p className="text-caption text-red -mt-2.5 flex gap-1.5">
            <IconAlertTriangle className="size-4 shrink-0" />{" "}
            {errors.roadTaxExpiry}
          </p>
        )}

        <section>
          <h2 className="text-body mb-2 font-bold">{t("Documents")}</h2>
          <ul className="divide-rule rounded-card border-rule divide-y border">
            {DOCUMENTS.map((doc) => {
              const file = docs[doc.name];
              const problem = errors[doc.name];
              return (
                <li key={doc.name} className="flex items-center gap-3 p-3">
                  <input type="hidden" name={doc.name} value={file ?? ""} />
                  <span
                    className={`rounded-field flex size-10 shrink-0 items-center justify-center ${
                      problem
                        ? "bg-red-soft text-red"
                        : file
                          ? "bg-green-soft text-green"
                          : "bg-soft text-muted"
                    }`}
                  >
                    {problem ? (
                      <IconAlertTriangle className="size-5" />
                    ) : file ? (
                      <IconCheck className="size-5" />
                    ) : (
                      <IconPaperclip className="size-5" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-meta block font-bold">
                      {t(doc.label)}
                    </span>
                    <span
                      className={`text-caption block truncate ${problem ? "text-red" : "text-muted"}`}
                    >
                      {problem ??
                        file ??
                        t("JPG, PNG or PDF, up to {MAX_FILE_MB} MB", {
                          MAX_FILE_MB,
                        })}
                    </span>
                  </span>
                  {file ? (
                    <button
                      type="button"
                      onClick={() => removeFile(doc.name)}
                      aria-label={t("Remove {label}", { label: t(doc.label) })}
                      className="text-muted flex size-9 items-center justify-center rounded-full"
                    >
                      <IconX className="size-5" />
                    </button>
                  ) : (
                    <label className="text-meta text-blue cursor-pointer px-2 py-1 font-bold focus-within:underline">
                      {t("Upload")}
                      <input
                        type="file"
                        accept={ACCEPT.join(",")}
                        aria-label={t("Upload {label}", {
                          label: t(doc.label),
                        })}
                        className="sr-only"
                        onChange={(e) => {
                          pickFile(doc.name, e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="min-h-6 flex-1" />
      {/* Pinned to the bottom: the bottom nav is hidden on this screen (34). */}
      <div className="border-rule sticky bottom-0 -mx-4 border-t bg-white px-4 pt-3 pb-4">
        {count > 0 ? (
          <div className="flex items-center gap-3" role="status">
            <div className="min-w-0 flex-1">
              <p className="text-meta text-red font-extrabold">
                {count} {count === 1 ? t("thing") : t("things")} {t("to fix")}
              </p>
              <p className="text-caption text-muted">
                {t("Check the fields in red")}
              </p>
            </div>
            <DisabledSubmit />
          </div>
        ) : (
          <SubmitButton pendingText={t("Sending…")}>
            {t("Submit application")}
          </SubmitButton>
        )}
      </div>
    </form>
  );
}
