"use client"; // saves as soon as the switch is flipped, with no Save button

import { startTransition } from "react";

import { Toggle } from "~/shared/ui";
import { setNotificationsAction } from "../actions";

export function NotificationsToggle({ on }: { on: boolean }) {
  // The switch flips at once; saving happens in the background. Server actions run one at a time,
  // so flipping it quickly twice still saves in order and ends on the last position.
  return (
    <Toggle
      name="notifications"
      label="Notifications"
      defaultChecked={on}
      onChange={(checked) =>
        startTransition(() => setNotificationsAction(checked))
      }
    />
  );
}
