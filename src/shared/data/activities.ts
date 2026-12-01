import { db } from "~/server/db";
import { getCurrentStudent } from "./student";

export async function getMyActivities() {
  const student = await getCurrentStudent();

  return db.activity.findMany({
    where: {
      course: {
        sections: {
          some: { enrollments: { some: { studentId: student.id } } },
        },
      },
    },
    include: {
      course: true,
      submissions: { where: { studentId: student.id } },
    },
    orderBy: { dueAt: "asc" },
  });
}
