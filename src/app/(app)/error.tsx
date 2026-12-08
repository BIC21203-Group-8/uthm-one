"use client"; // error boundaries must be client components

import { IconAlertTriangle } from "@tabler/icons-react";
import { useEffect } from "react";

import { EmptyState } from "~/shared/ui/EmptyState";

import { useT } from "~/shared/i18n/client";
// If a page fails to load (e.g. the database didn't answer), show this instead of a blank
// "Application error" screen. The bottom nav stays, so you can still go somewhere else.
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="pt-10">
      <EmptyState
        icon={<IconAlertTriangle className="size-6" />}
        title={t("This page didn't load")}
        text={t("Check your connection and try again.")}
      />
      <div className="flex justify-center">
        <button
          type="button"
          onClick={reset}
          className="bg-blue rounded-button text-meta px-6 py-3 font-bold text-white"
        >
          {t("Try again")}
        </button>
      </div>
    </div>
  );
}
