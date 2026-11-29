// Icons: use Tabler (https://tabler.io/icons). Search there, then import the React version:
//   import { IconCalendar } from "@tabler/icons-react";
//   <IconCalendar className="size-5" />
// The 1.8 stroke from the style guide is set for every Tabler icon in globals.css.
//
// This file only holds the few icons in the design that Tabler doesn't have.

type IconProps = { className?: string };

function Icon({
  className,
  children,
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className ?? "size-6"}
    >
      {children}
    </svg>
  );
}

// The Scan button in the bottom bar: scan corners around a small QR code.
export const ScanIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
    <rect x="8" y="8" width="3" height="3" rx="0.5" />
    <rect x="13" y="8" width="3" height="3" rx="0.5" />
    <rect x="8" y="13" width="3" height="3" rx="0.5" />
    <path d="M13 13h3v3M13 16h.01" />
  </Icon>
);

// Badminton (Campus sports grid): a shuttlecock, tilted.
export const ShuttlecockIcon = (p: IconProps) => (
  <Icon {...p}>
    <g transform="rotate(30 12 12)">
      <path d="M9 18a3 3 0 0 0 6 0zM9 18 6 4h12l-3 14M10.5 18 10 4M13.5 18l.5-14M7.5 11h9" />
    </g>
  </Icon>
);
