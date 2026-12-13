// Owner: Edmund · Reached from "Password and security" on screen 02 "Me" (not drawn in the design)
import { PageHeader } from "~/shared/layout/PageHeader";
import { PasswordForm } from "./_components/PasswordForm";

import { getT } from "~/shared/i18n/server";
export default async function SecurityPage() {
  const t = await getT();

  return (
    <div className="space-y-5">
      <PageHeader title={t("Password and security")} backHref="/me" />
      <section>
        <h2 className="text-caption mb-2 font-bold">{t("Change password")}</h2>
        <PasswordForm />
      </section>
    </div>
  );
}
