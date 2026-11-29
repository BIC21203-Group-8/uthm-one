import { redirect } from "next/navigation";

import { auth } from "~/server/auth";
import { db } from "~/server/db";
import type { Student } from "~/shared/types";

// The signed-in student. Sends you to /sign-in if nobody is signed in.
export async function getCurrentStudent(): Promise<Student> {
  const session = await auth();
  const student = session
    ? await db.student.findUnique({ where: { id: session.user.id }, omit: { passwordHash: true } })
    : null;

  if (!student) redirect("/sign-in");
  return student;
}
