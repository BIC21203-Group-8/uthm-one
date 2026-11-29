"use client"; // saves as soon as the switch is flipped, with no Save button

import { useTransition } from "react";

import { Toggle } from "~/shared/ui";
import { setNotificationsAction } from "../actions";

export function NotificationsToggle({ on }: { on: boolean }) {
  // isPending is true while the server is saving. The switch is disabled meanwhile so it can't be flipped twice.
  const [isPending, startTransition] = useTransition();

  return (
    <Toggle
      name="notifications"
      label="Notifications"
      defaultChecked={on}
      disabled={isPending}
      onChange={(checked) =>
        startTransition(() => setNotificationsAction(checked))
      }
    />
  );
}
