import { IconBell, IconChevronRight } from "@tabler/icons-react";
import Link from "next/link";

import { getCurrentStudent, getUnreadNotificationCount } from "~/shared/data";
import { Avatar } from "~/shared/ui/Avatar";

import { getT } from "~/shared/i18n/server";
// Bottom of the desktop sidebar: notifications, then the signed-in student (links to Me).
export async function SidebarAccount() {
  const t = await getT();

  const [student, unread] = await Promise.all([
    getCurrentStudent(),
    getUnreadNotificationCount(),
  ]);

  return (
    <div className="space-y-2 border-t border-white/15 pt-4">
      <Link
        href="/notifications"
        className="rounded-button text-meta flex items-center gap-3 px-3 py-2.5 text-white/75 hover:bg-white/10"
      >
        <IconBell className="size-6" />
        <span className="flex-1">{t("Notifications")}</span>
        {unread > 0 && (
          <span className="bg-red text-caption flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Link>

      <Link
        href="/me"
        className="rounded-button flex items-center gap-3 bg-white/10 p-3 text-white hover:bg-white/15"
      >
        <Avatar name={student.name} />
        <span className="min-w-0 flex-1">
          <span className="text-meta block truncate font-bold">
            {student.name}
          </span>
          <span className="text-caption block text-white/70">
            {student.matricNo}
          </span>
        </span>
        <IconChevronRight className="size-5 shrink-0 text-white/60" />
      </Link>
    </div>
  );
}
