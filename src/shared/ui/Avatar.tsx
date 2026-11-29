// Round initials for a person, e.g. "HR" for Dr. Hafiz Rahman (posts, lecturer, group members).
// The same name always gets the same colour.
const COLOURS = [
  "bg-blue-soft text-blue",
  "bg-green-soft text-green",
  "bg-amber-soft text-amber",
  "bg-purple-soft text-purple",
];

// Titles that shouldn't become initials: "Ts. Dr. Hafiz Rahman" → "HR"
const TITLES = new Set([
  "dr",
  "ts",
  "prof",
  "en",
  "pn",
  "cik",
  "mr",
  "ms",
  "mrs",
]);

export function initials(name: string): string {
  const words = name
    .split(/\s+/)
    .filter(
      (w) =>
        w &&
        w !== "bin" &&
        w !== "binti" &&
        !TITLES.has(w.replace(".", "").toLowerCase()),
    );
  return words
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

type AvatarProps = {
  name: string;
  size?: "sm" | "md" | "lg"; // 32px (lists), 40px (posts), 80px (lecturer page)
};

const SIZES = {
  sm: "size-8 text-[11px]",
  md: "size-10 text-caption",
  lg: "size-20 text-heading",
};

export function Avatar({ name, size = "md" }: AvatarProps) {
  const n = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-extrabold ${SIZES[size]} ${COLOURS[n % COLOURS.length]}`}
    >
      {initials(name)}
    </span>
  );
}
