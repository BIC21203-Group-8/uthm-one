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

// One announcement for notifications/[id]. Only from the student's own courses.
export async function getNotification(id: string) {
  const student = await getCurrentStudent();
  return db.post.findFirst({
    where: {
      id,
      course: {
        sections: {
          some: { enrollments: { some: { studentId: student.id } } },
        },
      },
    },
    include: { course: true },
  });
}