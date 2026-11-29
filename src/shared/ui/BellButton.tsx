import Link from "next/link";

import { BellIcon } from "./icons";

type BellButtonProps = {
  count?: number; // red badge; hidden when 0
  onPhoto?: boolean; // see-through white style, for use on a photo header
};

export function BellButton({ count = 0, onPhoto = false }: BellButtonProps) {
  return (
    <Link
      href="/notifications"
      aria-label={count > 0 ? `Notifications, ${count} new` : "Notifications"}
      className={`relative flex size-10 items-center justify-center rounded-full ${
        onPhoto ? "bg-white/20 text-white backdrop-blur-sm" : "bg-soft text-ink"
      }`}
    >
      <BellIcon className="size-5" />
      {count > 0 && (
        <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red px-1 text-[10px] leading-none font-bold text-white ring-2 ring-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
