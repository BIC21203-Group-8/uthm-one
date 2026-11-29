// Owner: Edmund · Design: screen 02 "Me"
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";

import { getCurrentStudent } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { BookIcon, BellIcon, Button, Card, GlobeIcon, ListRow, ShieldIcon, Toggle, UserIcon } from "~/shared/ui";
import { signOutAction } from "./actions";

export default async function MePage() {
  const student = await getCurrentStudent();

  return (
    <div className="space-y-3">
      <PageHeader title="Me" />

      {/* Student ID card */}
      <section className="rounded-card bg-blue p-4 text-white">
        <div className="flex items-center justify-between">
          <Image src="/images/uthm-one-logo-white.png" alt="UTHM One" width={120} height={27} />
          <span className="text-caption font-bold">STUDENT</span>
        </div>
        <div className="mt-3 flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-card-title font-extrabold">{student.name}</p>
            <p className="text-caption text-white/80">{student.matricNo}</p>
            <p className="text-caption text-white/80">
              {student.programme} · Year {student.year}
            </p>
          </div>
          <div className="rounded-field bg-white p-1.5">
            <QRCodeSVG value={student.matricNo} size={64} />
          </div>
        </div>
      </section>

      <Card title="Account">
        <ListRow icon={<UserIcon className="size-5" />} title="Personal details" href="#" />
        <ListRow icon={<BookIcon className="size-5" />} title="Programme and semester" href="#" />
        <ListRow icon={<ShieldIcon className="size-5" />} title="Password and security" href="#" />
      </Card>

      <Card title="Preferences">
        <ListRow icon={<BellIcon className="size-5" />} title="Notifications" right={<Toggle name="notifications" defaultChecked />} />
        <ListRow icon={<GlobeIcon className="size-5" />} title="Language" right="English" href="#" />
      </Card>

      <form action={signOutAction}>
        <Button type="submit" variant="danger">
          Sign out
        </Button>
      </form>
    </div>
  );
}
