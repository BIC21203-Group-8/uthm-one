// Coloured square with a course's short name, e.g. "WEB". Each course always gets the same colour.
const COLOURS = [
  { badge: "bg-blue-soft text-blue", bar: "bg-blue" },
  { badge: "bg-green-soft text-green", bar: "bg-green" },
  { badge: "bg-amber-soft text-amber", bar: "bg-amber" },
  { badge: "bg-purple-soft text-purple", bar: "bg-purple" },
  // no red: red is only for urgent things
];

// Picks a colour from the course code, so it's the same on every page.
export function courseColour(code: string) {
  const n = [...code].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return COLOURS[n % COLOURS.length]!;
}

export function CourseBadge({
  code,
  shortName,
}: {
  code: string;
  shortName: string;
}) {
  return (
    <span
      className={`rounded-field flex size-10 shrink-0 items-center justify-center text-[11px] font-extrabold ${courseColour(code).badge}`}
    >
      {shortName}
    </span>
  );
}
