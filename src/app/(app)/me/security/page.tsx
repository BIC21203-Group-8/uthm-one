// Owner: Edmund · Reached from "Password and security" on screen 02 "Me" (not drawn in the design)
import { PageHeader } from "~/shared/layout/PageHeader";
import { PasswordForm } from "./_components/PasswordForm";

export default async function SecurityPage() {
  return (
    <div className="space-y-5">
      <PageHeader title="Password and security" backHref="/me" />
      <section>
        <h2 className="text-caption mb-2 font-bold">Change password</h2>
        <PasswordForm />
      </section>
    </div>
  );
}
