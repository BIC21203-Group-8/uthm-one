import { db } from "~/server/db";
import { getCurrentStudent } from "./student";

// Number on the bell. For now: course posts from the last 3 days.
export async function getUnreadNotificationCount(): Promise<number> {
  const student = await getCurrentStudent();
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

  return db.post.count({
    where: {
      createdAt: { gte: threeDaysAgo },
      course: {
        sections: {
          some: { enrollments: { some: { studentId: student.id } } },
        },
      },
    },
  });
}
