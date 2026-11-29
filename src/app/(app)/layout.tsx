import { redirect } from "next/navigation";

import { auth } from "~/server/auth";
import { AppShell } from "~/shared/layout/AppShell";

// Everything inside (app) requires a signed-in student.
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/sign-in");

  return <AppShell>{children}</AppShell>;
}
