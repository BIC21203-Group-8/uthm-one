import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "~/server/auth";
import { db } from "~/server/db";
import type { Student } from "~/shared/types";

// The signed-in student. Sends you to /sign-in if nobody is signed in.
// cache(): looked up once per page load, however many parts of the page ask for it.
export const getCurrentStudent = cache(async (): Promise<Student> => {
  const session = await auth();
  const student = session
    ? await db.student.findUnique({
        where: { id: session.user.id },
        omit: { passwordHash: true },
      })
    : null;

  if (!student) redirect("/sign-in");
  return student;
});

// ── Me page: saving the student's own details ──────────────────────────────────────────
// Each function looks up who is signed in itself, so a student can only ever change their own row.

export async function updateMyDetails(details: {
  phone: string;
  personalEmail: string | null;
}): Promise<void> {
  const student = await getCurrentStudent();
  await db.student.update({ where: { id: student.id }, data: details });
}

export async function setMyNotifications(on: boolean): Promise<void> {
  const student = await getCurrentStudent();
  await db.student.update({
    where: { id: student.id },
    data: { notifications: on },
  });
}

export async function setMyLanguage(language: "en" | "ms"): Promise<void> {
  const student = await getCurrentStudent();
  await db.student.update({ where: { id: student.id }, data: { language } });
}

// Returns false (and changes nothing) if the current password is wrong.
export async function changeMyPassword(
  currentPassword: string,
  newPassword: string,
): Promise<boolean> {
  const student = await getCurrentStudent();
  const row = await db.student.findUniqueOrThrow({
    where: { id: student.id },
    select: { passwordHash: true },
  });

  if (!(await bcrypt.compare(currentPassword, row.passwordHash))) return false;

  await db.student.update({
    where: { id: student.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });
  return true;
}

// The language saved on an account, looked up by matric number. Used right after signing in,
// so Bahasa Melayu follows the student to a new phone. Null if there is no such student.
export async function getLanguageForMatricNo(
  matricNo: string,
): Promise<string | null> {
  const student = await db.student.findUnique({
    where: { matricNo: matricNo.trim().toUpperCase() },
    select: { language: true },
  });
  return student?.language ?? null;
}
