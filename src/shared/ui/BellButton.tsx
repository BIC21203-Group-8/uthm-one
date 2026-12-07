import { IconBell } from "@tabler/icons-react";
import Link from "next/link";

type BellButtonProps = {
  count?: number; // red badge; hidden when 0
  onPhoto?: boolean; // see-through white style, for use on a photo header
};

// Hidden on desktop: the sidebar has a Notifications link there.
export function BellButton({ count = 0, onPhoto = false }: BellButtonProps) {
  return (
    <Link
      href="/notifications"
      aria-label={count > 0 ? `Notifications, ${count} new` : "Notifications"}
      className={`relative flex size-10 items-center justify-center rounded-full lg:hidden ${
        onPhoto ? "bg-white/20 text-white backdrop-blur-sm" : "bg-soft text-ink"
      }`}
    >
      <IconBell className="size-5" />
      {count > 0 && (
        <span className="bg-red absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-bold text-white ring-2 ring-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
