import {
  IconBallAmericanFootball,
  IconBallBaseball,
  IconBallBasketball,
  IconBallFootball,
  IconBallTennis,
  IconBallVolleyball,
  IconPingPong,
  IconTrophy,
} from "@tabler/icons-react";

import { ShuttlecockIcon } from "~/shared/ui";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  badminton: ShuttlecockIcon,
  volleyball: IconBallVolleyball,
  futsal: IconBallFootball,
  football: IconBallFootball,
  basketball: IconBallBasketball,
  netball: IconBallBasketball,
  tennis: IconBallTennis,
  pickleball: IconBallTennis,
  squash: IconBallTennis,
  "ping-pong": IconPingPong,
  rugby: IconBallAmericanFootball,
  softball: IconBallBaseball,
};

export function SportIcon({
  slug,
  className = "size-5",
}: {
  slug?: string;
  className?: string;
}) {
  const Icon = (slug ? ICONS[slug] : undefined) ?? IconTrophy;
  return <Icon className={className} />;
}

// The small light-blue square that holds an icon (screen 30).
export function IconTile({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-field bg-blue-soft text-blue flex size-10 shrink-0 items-center justify-center">
      {children}
    </span>
  );
}
