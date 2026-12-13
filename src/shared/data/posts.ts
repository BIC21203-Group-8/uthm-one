// Owner: Rui Long · Posts: a course's feed (screen 08), one post with its replies (screen 09).
import { db } from "~/server/db";
import { getCourse } from "./courses";
import { getCurrentStudent } from "./student";

// A row in the posts tab: a lecturer's post, or a file the lecturer added to Materials.
export type FeedItem =
  | {
      type: "post";
      id: string;
      author: string;
      body: string;
      pinned: boolean;
      replyCount: number;
      createdAt: Date;
    }
  | {
      type: "material";
      id: string;
      week: number;
      title: string;
      kind: string;
      sizeBytes: number | null;
      createdAt: Date;
    };

// The feed of one of the student's courses: pinned posts first, then newest first.
// Null if the student isn't enrolled in the course.
export async function getCoursePosts(code: string): Promise<FeedItem[] | null> {
  const course = await getCourse(code);
  if (!course) return null;

  const [posts, materials] = await Promise.all([
    db.post.findMany({
      where: { courseId: course.id },
      include: { _count: { select: { replies: true } } },
    }),
    db.material.findMany({ where: { courseId: course.id } }),
  ]);

  const items: FeedItem[] = [
    ...posts.map((p) => ({
      type: "post" as const,
      id: p.id,
      author: p.author,
      body: p.body,
      pinned: p.pinned,
      replyCount: p._count.replies,
      createdAt: p.createdAt,
    })),
    ...materials.map((m) => ({
      type: "material" as const,
      id: m.id,
      week: m.week,
      title: m.title,
      kind: m.kind,
      sizeBytes: m.sizeBytes,
      createdAt: m.createdAt,
    })),
  ];

  const pinned = (item: FeedItem) =>
    item.type === "post" && item.pinned ? 1 : 0;
  return items.sort(
    (a, b) =>
      pinned(b) - pinned(a) || b.createdAt.getTime() - a.createdAt.getTime(),
  );
}

// Posts from the last 3 days: the badge on the Posts tab, same window as "new posts" on the Courses list.
export async function countNewPosts(courseId: string): Promise<number> {
  const now = new Date();
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
  return db.post.count({
    where: { courseId, createdAt: { gte: threeDaysAgo, lte: now } },
  });
}

// Only posts from courses the student is enrolled in.
const inMyCourses = (studentId: string) => ({
  course: { sections: { some: { enrollments: { some: { studentId } } } } },
});

// One post with its replies, oldest first. Null if it doesn't exist or isn't in one of the student's courses.
export async function getPost(id: string) {
  const student = await getCurrentStudent();
  return db.post.findFirst({
    where: { id, ...inMyCourses(student.id) },
    include: {
      course: { select: { code: true } },
      replies: { orderBy: { createdAt: "asc" } },
    },
  });
}

// Adds the signed-in student's reply. The name and the student come from the login, never from the form.
// Returns false (and saves nothing) if the post isn't in one of the student's courses.
export async function addReply(postId: string, body: string): Promise<boolean> {
  const student = await getCurrentStudent();
  const post = await db.post.findFirst({
    where: { id: postId, ...inMyCourses(student.id) },
    select: { id: true },
  });
  if (!post) return false;

  await db.reply.create({
    data: { postId, studentId: student.id, author: student.name, body },
  });
  return true;
}
