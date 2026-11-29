// Owner: Edmund · Reached from "Password and security" on screen 02 "Me" (not drawn in the design)
import { IconShieldCheck } from "@tabler/icons-react";

import { getCurrentStudent } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { PasswordForm } from "./_components/PasswordForm";

export default async function SecurityPage() {
  const student = await getCurrentStudent();

  return (
    <div className="space-y-5">
      <PageHeader title="Password and security" backHref="/me" />

      <div className="rounded-card bg-soft flex gap-3 p-4">
        <IconShieldCheck className="text-blue size-6 shrink-0" />
        <p className="text-caption text-muted">
          You sign in as{" "}
          <span className="text-ink font-bold">{student.matricNo}</span>. This
          is the same account as SMAP and Author, so a new password works there
          too.
        </p>
      </div>

      <section>
        <h2 className="text-caption mb-2 font-bold">Change password</h2>
        <PasswordForm />
      </section>
    </div>
  );
}
