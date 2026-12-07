// Owner: Edmund · Design: screen 02 "Me"
import {
  IconBell,
  IconBook2,
  IconShield,
  IconUser,
  IconWorld,
} from "@tabler/icons-react";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";

import { getCurrentStudent } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Button, Card, ListRow } from "~/shared/ui";
import { signOutAction } from "./actions";
import { NotificationsToggle } from "./_components/NotificationsToggle";
import { languageName } from "./language/languages";

export default async function MePage() {
  const student = await getCurrentStudent();
  const icon = "size-5 shrink-0 text-blue"; // every row icon looks the same

  return (
    <div data-wide className="space-y-5">
      <PageHeader title="Me" />

      {/* Desktop: the ID card stays on the left, the lists are on the right */}
      <div className="space-y-5 lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:space-y-0 lg:gap-x-8">
        {/* Student ID card. The QR code holds the matric number, for scanning at counters. */}
        <section className="rounded-card bg-blue p-4 text-white lg:sticky lg:top-20 lg:p-5">
          <div className="flex items-center justify-between">
            <Image
              src="/images/uthm-one-logo-white.png"
              alt="UTHM One"
              width={142}
              height={32}
            />
            <span className="text-caption font-bold tracking-wide">
              STUDENT
            </span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-card-title font-extrabold">{student.name}</p>
              <p className="text-caption text-white/80">{student.matricNo}</p>
              <p className="text-caption text-white/80">
                {student.programme} · Year {student.year}
              </p>
            </div>
            <div className="rounded-field shrink-0 bg-white p-2">
              <QRCodeSVG
                value={student.matricNo}
                size={72}
                title={`Student ID ${student.matricNo}`}
              />
            </div>
          </div>
        </section>

        <div className="space-y-5">
          <Card title="Account">
            <ListRow
              icon={<IconUser className={icon} />}
              title="Personal details"
              href="/me/personal"
            />
            <ListRow
              icon={<IconBook2 className={icon} />}
              title="Programme and semester"
              href="/me/programme"
            />
            <ListRow
              icon={<IconShield className={icon} />}
              title="Password and security"
              href="/me/security"
            />
          </Card>

          <Card title="Preferences">
            <ListRow
              icon={<IconBell className={icon} />}
              title="Notifications"
              right={<NotificationsToggle on={student.notifications} />}
            />
            <ListRow
              icon={<IconWorld className={icon} />}
              title="Language"
              right={languageName(student.language)}
              href="/me/language"
            />
          </Card>

          <form action={signOutAction}>
            <Button type="submit" variant="danger">
              Sign out
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
