"use client"; // keeps track of the picked option so the white box can slide to it

import { useId, useState } from "react";

import { SegmentPill } from "./SegmentedLinks";

type RadioOption = { value: string; label: string };

// The form mode of <SegmentedControl>. Use that, not this.
export function SegmentedRadios({
  options,
  value,
  name,
  className,
}: {
  options: RadioOption[];
  value: string;
  name: string;
  className: string;
}) {
  const [picked, setPicked] = useState(value);
  const id = useId();

  return options.map((o) => (
    <label
      key={o.value}
      className={`${className} has-focus-visible:ring-blue has-focus-visible:ring-2 ${o.value === picked ? "text-ink" : "text-muted"}`}
    >
      <input
        type="radio"
        name={name}
        value={o.value}
        defaultChecked={o.value === value}
        onChange={() => setPicked(o.value)}
        className="sr-only"
      />
      {o.value === picked && <SegmentPill id={id} />}
      {o.label}
    </label>
  ));
}
