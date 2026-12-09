// Owner: Edmund · Reached from "Language" on screen 02 "Me" (not drawn in the design)
import { IconCheck } from "@tabler/icons-react";

import { getCurrentStudent } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { setLanguageAction } from "./actions";
import { LANGUAGES, type Language } from "./languages";

import { getT } from "~/shared/i18n/server";
export default async function LanguagePage() {
  const t = await getT();

  const student = await getCurrentStudent();

  return (
    <>
      <PageHeader title={t("Language")} backHref="/me" />

      {/* Each row is a submit button: tapping one saves it and goes back to Me. Works without any JavaScript. */}
      <form
        action={setLanguageAction}
        className="divide-rule rounded-card border-rule divide-y overflow-hidden border"
      >
        {(Object.keys(LANGUAGES) as Language[]).map((code) => {
          const selected = code === student.language;
          return (
            <button
              key={code}
              type="submit"
              name="language"
              value={code}
              aria-pressed={selected}
              className="text-meta flex min-h-12 w-full items-center px-4 text-left font-semibold"
            >
              <span className="flex-1">{LANGUAGES[code]}</span>
              {selected && <IconCheck className="text-blue size-5" />}
            </button>
          );
        })}
      </form>

      <p className="text-caption text-muted mt-3">
        {t(
          "Names of courses, lecturers and posts are shown as they were written.",
        )}
      </p>
    </>
  );
}
