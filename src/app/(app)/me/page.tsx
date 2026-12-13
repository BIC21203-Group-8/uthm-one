// Owner: Edmund · Design: screen 02 "Me"
import {
  IconBell,
  IconAccessible,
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

import { getT } from "~/shared/i18n/server";
export default async function MePage() {
  const t = await getT();

  const student = await getCurrentStudent();
  const icon = "size-5 shrink-0 text-blue"; // every row icon looks the same

  return (
    <div data-wide className="space-y-5">
      <PageHeader title={t("Me")} />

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
              {t("STUDENT")}
            </span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-card-title font-extrabold">{student.name}</p>
              <p className="text-caption text-white/80">{student.matricNo}</p>
              <p className="text-caption text-white/80">
                {student.programme} {t("· Year")} {student.year}
              </p>
            </div>
            <div className="rounded-field shrink-0 bg-white p-2">
              <QRCodeSVG
                value={student.matricNo}
                size={72}
                title={t("Student ID {matricNo}", {
                  matricNo: student.matricNo,
                })}
              />
            </div>
          </div>
        </section>

        <div className="space-y-5">
          <Card title={t("Account")}>
            <ListRow
              icon={<IconUser className={icon} />}
              title={t("Personal details")}
              href="/me/personal"
            />
            <ListRow
              icon={<IconBook2 className={icon} />}
              title={t("Programme and semester")}
              href="/me/programme"
            />
            <ListRow
              icon={<IconShield className={icon} />}
              title={t("Password and security")}
              href="/me/security"
            />
          </Card>

          <Card title={t("Preferences")}>
            <ListRow
              icon={<IconBell className={icon} />}
              title={t("Notifications")}
              right={<NotificationsToggle on={student.notifications} />}
            />
            <ListRow
              icon={<IconWorld className={icon} />}
              title={t("Language")}
              right={languageName(student.language)}
              href="/me/language"
            />
            <ListRow
              icon={<IconAccessible className={icon} />}
              title={t("Accessibility and data saver")}
              href="/me/accessibility"
            />
          </Card>

          <form action={signOutAction}>
            <Button type="submit" variant="danger">
              {t("Sign out")}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
