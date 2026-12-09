"use client"; // changes the URL when a box changes

import { IconChevronDown } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { useT } from "~/shared/i18n/client";
import { facilityLabel } from "~/shared/i18n/translate";
type Props = {
  sports: { slug: string; name: string }[];
  sport: string;
  courts: string[];
  court: string | null;
  week: string;
};

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="rounded-card border-rule focus-within:border-blue relative block border-2 px-3 py-1.5">
      <span className="text-caption text-muted block">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="text-meta w-full appearance-none bg-transparent pr-6 font-bold outline-none"
      >
        {children}
      </select>
      <IconChevronDown className="text-muted pointer-events-none absolute right-3 bottom-2.5 size-5" />
    </label>
  );
}

export function BookingFilters({ sports, sport, courts, court, week }: Props) {
  const t = useT();

  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function go(next: { sport: string; court: string }) {
    const q = new URLSearchParams({ sport: next.sport, week });
    if (next.court) q.set("court", next.court);
    startTransition(() =>
      router.replace(`/campus/booking?${q.toString()}`, { scroll: false }),
    );
  }

  return (
    <div
      className={`grid grid-cols-2 gap-2 transition-opacity ${pending ? "opacity-60" : ""}`}
    >
      <Select
        label={t("Sport")}
        value={sport}
        onChange={(s) => go({ sport: s, court: "" })}
      >
        {sports.map((s) => (
          <option key={s.slug} value={s.slug}>
            {facilityLabel(s.name, t)}
          </option>
        ))}
      </Select>
      <Select
        label={t("Court")}
        value={court ?? ""}
        onChange={(c) => go({ sport, court: c })}
      >
        <option value="">{t("Any court")}</option>
        {courts.map((c) => (
          <option key={c} value={c}>
            {facilityLabel(c, t)}
          </option>
        ))}
      </Select>
    </div>
  );
}
