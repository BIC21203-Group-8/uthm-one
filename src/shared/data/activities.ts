// Owner: Kai Teng · Activities: the list (screen 20), a course's activities (21),
// an assignment (22) and group work (23, 24).
import { db } from "~/server/db";
import { getCourseQuizzes } from "./quizzes";
import { getMyCourses } from "./courses";
import { getCurrentStudent } from "./student";

// Only activities from the student's own courses.
const inMyCourses = (studentId: string) => ({
  course: {
    sections: { some: { enrollments: { some: { studentId } } } },
  },
});

// Natural order, so "Group 10" comes after "Group 9".
const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, undefined, { numeric: true });

// ── Lists (screens 20 and 21) ───────────────────────────────────────────────────────────

export type ActivityTab = "todo" | "submitted" | "graded";

export type ActivityItem = {
  id: string;
  href: string;
  title: string;
  courseCode: string;
  type: "individual" | "group" | "quiz";
  kind: string; // "lab" | "assignment" | "project" | "quiz"
  tab: ActivityTab;
  dueAt: Date; // for a quiz: when it closes
  // Activities
  outOf: number | null; // worth this many final-mark points, e.g. 3 for a 3% lab
  score: number | null;
  submittedAt: Date | null;
  late: boolean;
  groupName: string | null; // group work: the student's group, null if they haven't joined one
  groupFiles: number; // group work: files the group has uploaded
  // Quizzes
  opensAt: Date | null;
  quizState: "open" | "upcoming" | "closed" | null;
  durationMin: number | null;
  totalMarks: number | null;
};

const submissionSelect = {
  id: true,
  fileUrl: true,
  score: true,
  submittedAt: true,
} as const;

// The student's activities, soonest first. Pass a course id for one course (screen 21);
// without it the student's quizzes are included too (screen 20).
export async function getMyActivities(courseId?: string) {
  const student = await getCurrentStudent();

  const activities = await db.activity.findMany({
    where: courseId
      ? { courseId, ...inMyCourses(student.id) }
      : inMyCourses(student.id),
    include: {
      course: { select: { code: true } },
      // Individual work: the student's own submission
      submissions: {
        where: { studentId: student.id, groupId: null },
        select: submissionSelect,
      },
      // Group work: the student's group and what it has uploaded
      groups: {
        where: { members: { some: { id: student.id } } },
        select: {
          name: true,
          submissions: {
            select: submissionSelect,
            orderBy: { submittedAt: "desc" },
          },
        },
      },
    },
    orderBy: { dueAt: "asc" },
  });

  const items: ActivityItem[] = activities.map((a) => {
    const group = a.groups[0];
    const subs = a.isGroup ? (group?.submissions ?? []) : a.submissions;
    const sub = subs.find((s) => s.fileUrl) ?? subs[0];
    // Group files stay open to change until the due date (screen 24), so group work stays in
    // "To do" until then, showing "1 file from your group" (screen 20).
    const open = a.isGroup && a.dueAt > new Date();
    const tab: ActivityTab =
      sub?.score != null ? "graded" : sub && !open ? "submitted" : "todo";
    return {
      id: a.id,
      href: a.isGroup ? `/activities/${a.id}/group` : `/activities/${a.id}`,
      title: a.title,
      courseCode: a.course.code,
      type: a.isGroup ? "group" : "individual",
      kind: a.kind,
      tab,
      dueAt: a.dueAt,
      outOf: a.outOf,
      score: sub?.score ?? null,
      submittedAt: sub?.submittedAt ?? null,
      late: !!sub && sub.submittedAt > a.dueAt,
      groupName: group?.name ?? null,
      groupFiles: group ? group.submissions.length : 0,
      opensAt: null,
      quizState: null,
      durationMin: null,
      totalMarks: null,
    };
  });

  if (!courseId) items.push(...(await myQuizItems()));
  return items.sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
}

// Quizzes for screen 20, from the same data as each course's Quizzes tab (screen 25).
async function myQuizItems(): Promise<ActivityItem[]> {
  const courses = await getMyCourses();
  const perCourse = await Promise.all(
    courses.map(async (c) => ({
      code: c.code,
      q: await getCourseQuizzes(c.code),
    })),
  );
  const now = new Date();

  return perCourse.flatMap(({ code, q }) => {
    if (!q) return [];
    const rows = [...q.open, ...q.upcoming, ...q.completed];
    return rows.flatMap((r): ActivityItem[] => {
      const done = r.attempt === "submitted" || r.score != null;
      // A quiz that closed without an attempt has nothing left to do: leave it out.
      if (!done && r.closesAt <= now) return [];
      return [
        {
          id: r.id,
          href: `/quizzes/${r.id}`,
          title: r.title,
          courseCode: code,
          type: "quiz",
          kind: "quiz",
          tab: r.score != null ? "graded" : done ? "submitted" : "todo",
          dueAt: r.closesAt,
          outOf: r.weight,
          score: r.score,
          submittedAt: r.takenAt,
          late: false,
          groupName: null,
          groupFiles: 0,
          opensAt: r.opensAt,
          quizState:
            r.closesAt <= now
              ? "closed"
              : r.opensAt > now
                ? "upcoming"
                : "open",
          durationMin: r.durationMin,
          totalMarks: r.totalMarks,
        },
      ];
    });
  });
}

// ── One activity (screens 22, 23, 24) ────────────────────────────────────────────────────

// Everything the assignment and group pages show. Null if it isn't in one of the student's courses.
export async function getActivity(id: string) {
  const student = await getCurrentStudent();

  const activity = await db.activity.findFirst({
    where: { id, ...inMyCourses(student.id) },
    include: {
      course: { select: { code: true, name: true } },
      _count: { select: { groups: true } },
    },
  });
  if (!activity) return null;

  const group = activity.isGroup
    ? await db.group.findFirst({
        where: { activityId: id, members: { some: { id: student.id } } },
        include: {
          members: { select: { id: true, name: true, matricNo: true } },
        },
      })
    : null;

  // Group work has one submission per group; no group yet means nothing submitted.
  const submission =
    activity.isGroup && !group
      ? null
      : await db.submission.findFirst({
          where: group
            ? { activityId: id, groupId: group.id }
            : { activityId: id, studentId: student.id, groupId: null },
          include: { student: { select: { id: true, name: true } } },
          orderBy: { submittedAt: "desc" },
        });

  const files = submission
    ? await db.submissionFile.findMany({
        where: { submissionId: submission.id },
        orderBy: { uploadedAt: "asc" },
      })
    : [];

  const rules = submissionRules(activity, submission);

  return {
    ...activity,
    me: student.id,
    group: group && {
      ...group,
      // The leader first, then the student, then everyone else by name
      members: [...group.members].sort(
        (a, b) =>
          rank(b, group.leaderId, student.id) -
            rank(a, group.leaderId, student.id) || byName(a, b),
      ),
    },
    submission: submission && {
      id: submission.id,
      fileName: submission.fileName ?? submission.fileUrl ?? "File",
      sizeBytes: submission.sizeBytes,
      submittedAt: submission.submittedAt,
      score: submission.score,
      note: submission.note,
      late: submission.submittedAt > activity.dueAt,
      uploadedBy:
        submission.student.id === student.id ? null : submission.student.name,
      downloadable: !!submission.fileUrl?.startsWith("uploads/"),
      files: files.map((f) => ({
        id: f.id,
        fileName: f.fileName,
        sizeBytes: f.sizeBytes,
        uploadedAt: f.uploadedAt,
        downloadable: f.fileUrl.startsWith("uploads/"),
      })),
    },
    canUpload: rules.canUpload,
    canChange: rules.canChange,
    lockedReason: rules.reason,
  };
}

const rank = (m: { id: string }, leaderId: string | null, me: string) =>
  (m.id === leaderId ? 2 : 0) + (m.id === me ? 1 : 0);

// What the student may still do with their submission:
// - before the due date: upload, replace and remove freely;
// - after it: a first, late upload is still taken (marked down 10% a day), but no more changes;
// - once it's graded: nothing.
function submissionRules(
  activity: { dueAt: Date },
  submission: { score: number | null } | null,
) {
  if (submission?.score != null) {
    return { canUpload: false, canChange: false, reason: "Graded" };
  }
  if (new Date() > activity.dueAt) {
    return submission
      ? {
          canUpload: false,
          canChange: false,
          reason: "The due date has passed",
        }
      : { canUpload: true, canChange: false, reason: null };
  }
  return { canUpload: true, canChange: true, reason: null };
}

// The groups to pick from (screen 23), in order.
export async function getActivityGroups(activityId: string) {
  const groups = await db.group.findMany({
    where: { activityId },
    include: { members: { select: { id: true, name: true } } },
  });
  return groups.sort(byName);
}

// ── Saving (the upload route and the actions) ─────────────────────────────────────────────

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

// Where an upload for this activity goes: the student's own submission, or their group's.
// Checks the student may upload at all. Used by /api/activities/[id]/submission.
export async function getUploadTarget(activityId: string): Promise<
  Result<{
    studentId: string;
    groupId: string | null;
    existing: { id: string; fileUrl: string | null } | null;
  }>
> {
  const activity = await getActivity(activityId);
  if (!activity) return { ok: false, error: "Activity not found." };
  if (activity.isGroup && !activity.group) {
    return { ok: false, error: "Join a group first." };
  }
  if (!activity.canUpload) {
    return {
      ok: false,
      error: `${activity.lockedReason}: you can't change it now.`,
    };
  }

  const existing = activity.submission
    ? await db.submission.findUnique({
        where: { id: activity.submission.id },
        select: { id: true, fileUrl: true },
      })
    : null;
  return {
    ok: true,
    studentId: activity.me,
    groupId: activity.group?.id ?? null,
    existing,
  };
}

// Saves an uploaded file. Each upload adds a file to the submission (up to 100 MB each).
// The latest file also stays on the submission itself, so the older pages keep working.
export async function saveSubmission(
  activityId: string,
  target: {
    studentId: string;
    groupId: string | null;
    existing: { id: string; fileUrl: string | null } | null;
  },
  file: { fileUrl: string; fileName: string; sizeBytes: number },
) {
  const latest = {
    fileUrl: file.fileUrl,
    fileName: file.fileName,
    sizeBytes: file.sizeBytes,
    studentId: target.studentId,
    submittedAt: new Date(),
  };

  if (target.existing) {
    await db.submission.update({
      where: { id: target.existing.id },
      data: latest,
    });
    await db.submissionFile.create({
      data: {
        submissionId: target.existing.id,
        fileUrl: file.fileUrl,
        fileName: file.fileName,
        sizeBytes: file.sizeBytes,
      },
    });
    return null;
  }

  const created = await db.submission.create({
    data: { ...latest, activityId, groupId: target.groupId },
  });
  await db.submissionFile.create({
    data: {
      submissionId: created.id,
      fileUrl: file.fileUrl,
      fileName: file.fileName,
      sizeBytes: file.sizeBytes,
    },
  });
  return null;
}

// Removes the student's (or their group's) file. Returns the removed file's key.
export async function removeMySubmission(
  activityId: string,
): Promise<Result<{ fileUrl: string | null }>> {
  const activity = await getActivity(activityId);
  if (!activity?.submission) return { ok: false, error: "Nothing to remove." };
  if (!activity.canChange) {
    return {
      ok: false,
      error: `${activity.lockedReason}: you can't remove it now.`,
    };
  }
  const removed = await db.submission.delete({
    where: { id: activity.submission.id },
    select: { fileUrl: true },
  });
  return { ok: true, fileUrl: removed.fileUrl };
}

// "Note to lecturer" (screen 22). Kept when the file is replaced.
export async function saveMySubmissionNote(
  activityId: string,
  note: string,
): Promise<Result> {
  const activity = await getActivity(activityId);
  if (!activity?.submission)
    return { ok: false, error: "Upload a file first." };
  if (activity.submission.score != null) {
    return { ok: false, error: "Graded: you can't change it now." };
  }
  await db.submission.update({
    where: { id: activity.submission.id },
    data: { note: note.trim().slice(0, 500) || null },
  });
  return { ok: true };
}

// A stored file the student may download: their own, or one from their group.
export async function getMySubmissionFile(submissionId: string) {
  const student = await getCurrentStudent();
  return db.submission.findFirst({
    where: {
      id: submissionId,
      activity: inMyCourses(student.id),
      OR: [
        { studentId: student.id, groupId: null },
        { group: { members: { some: { id: student.id } } } },
      ],
    },
    select: { fileUrl: true, fileName: true },
  });
}

// Join a group (screen 23). One group per activity, and only while there's room and time.
export async function joinGroup(
  activityId: string,
  groupId: string,
): Promise<Result> {
  const student = await getCurrentStudent();

  return db.$transaction(async (tx) => {
    const activity = await tx.activity.findFirst({
      where: { id: activityId, isGroup: true, ...inMyCourses(student.id) },
      select: { groupSize: true, joinBy: true, dueAt: true },
    });
    if (!activity) return { ok: false, error: "Activity not found." };
    if (new Date() > (activity.joinBy ?? activity.dueAt)) {
      return { ok: false, error: "Joining has closed." };
    }

    const already = await tx.group.count({
      where: { activityId, members: { some: { id: student.id } } },
    });
    if (already) return { ok: false, error: "You're already in a group." };

    const group = await tx.group.findFirst({
      where: { id: groupId, activityId },
      include: { _count: { select: { members: true } } },
    });
    if (!group) return { ok: false, error: "Group not found." };
    if (group._count.members >= activity.groupSize) {
      return { ok: false, error: `${group.name} is full. Pick another group.` };
    }

    await tx.group.update({
      where: { id: groupId },
      data: {
        members: { connect: { id: student.id } },
        // The first to join an empty group leads it
        ...(group._count.members === 0 && { leaderId: student.id }),
      },
    });
    return { ok: true };
  });
}

// Leave your group (only before joining closes). If you were the leader, the next member takes over.
export async function leaveGroup(activityId: string): Promise<Result> {
  const student = await getCurrentStudent();

  return db.$transaction(async (tx) => {
    const activity = await tx.activity.findFirst({
      where: { id: activityId, isGroup: true, ...inMyCourses(student.id) },
      select: { joinBy: true, dueAt: true },
    });
    if (!activity) return { ok: false, error: "Activity not found." };
    if (new Date() > (activity.joinBy ?? activity.dueAt)) {
      return {
        ok: false,
        error: "Joining has closed, so you can't leave now.",
      };
    }

    const group = await tx.group.findFirst({
      where: { activityId, members: { some: { id: student.id } } },
      include: { members: { select: { id: true, name: true } } },
    });
    if (!group) return { ok: false, error: "You're not in a group." };

    const remaining = group.members
      .filter((m) => m.id !== student.id)
      .sort(byName);
    const nextLeader =
      group.leaderId === student.id
        ? (remaining[0]?.id ?? null)
        : group.leaderId;

    await tx.group.update({
      where: { id: group.id },
      data: {
        members: { disconnect: { id: student.id } },
        leaderId: nextLeader,
      },
    });
    return { ok: true };
  });
}
// ── Group chat ───────────────────────────────────────────────────────────────────────

export type ChatMessage = {
  id: string;
  body: string;
  pinned: boolean;
  createdAt: Date;
  author: { id: string; name: string };
  isTask: boolean;
  done: boolean;
  assignee: { id: string; name: string } | null;
};

// Messages in the student's own group for this activity, pinned first, then newest.
export async function getGroupMessages(
  activityId: string,
): Promise<ChatMessage[] | null> {
  const student = await getCurrentStudent();
  const group = await db.group.findFirst({
    where: { activityId, members: { some: { id: student.id } } },
    select: { id: true },
  });
  if (!group) return null;

  const messages = await db.groupMessage.findMany({
    where: { groupId: group.id },
    include: {
      author: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return messages
    .map((m) => ({
      id: m.id,
      body: m.body,
      pinned: m.pinned,
      createdAt: m.createdAt,
      author: m.author,
      isTask: m.isTask,
      done: m.done,
      assignee: m.assignee,
    }))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

// Post a message to the student's group. Returns false if they're not in a group.
export async function postGroupMessage(
  activityId: string,
  body: string,
  asTask: { assigneeId: string | null } | null,
): Promise<Result> {
  const student = await getCurrentStudent();
  const group = await db.group.findFirst({
    where: { activityId, members: { some: { id: student.id } } },
    select: { id: true, members: { select: { id: true } } },
  });
  if (!group) return { ok: false, error: "Join a group first." };

  const text = body.trim().slice(0, 500);
  if (!text) return { ok: false, error: "Write something first." };

  // A task can only be given to someone in this group.
  const assigneeId = asTask?.assigneeId ?? null;
  if (assigneeId && !group.members.some((m) => m.id === assigneeId)) {
    return { ok: false, error: "That person isn't in your group." };
  }

  await db.groupMessage.create({
    data: {
      groupId: group.id,
      authorId: student.id,
      body: text,
      isTask: asTask !== null,
      assigneeId,
    },
  });
  return { ok: true };
}

// Pin or unpin a message in the student's group.
export async function setMessagePinned(
  messageId: string,
  pinned: boolean,
): Promise<Result> {
  const student = await getCurrentStudent();
  const result = await db.groupMessage.updateMany({
    where: { id: messageId, group: { members: { some: { id: student.id } } } },
    data: { pinned },
  });
  return result.count
    ? { ok: true }
    : { ok: false, error: "Message not found." };
}

// Tick a task done or undo it. Any group member can do it.
export async function setTaskDone(
  messageId: string,
  done: boolean,
): Promise<Result> {
  const student = await getCurrentStudent();
  const result = await db.groupMessage.updateMany({
    where: {
      id: messageId,
      isTask: true,
      group: { members: { some: { id: student.id } } },
    },
    data: { done },
  });
  return result.count ? { ok: true } : { ok: false, error: "Task not found." };
}

// Removes one file from the student's submission. Returns its stored key, so the caller can delete it.
export async function removeOneFile(
  activityId: string,
  fileId: string,
): Promise<Result<{ fileUrl: string }>> {
  const activity = await getActivity(activityId);
  if (!activity?.submission) return { ok: false, error: "Nothing to remove." };
  if (!activity.canChange) {
    return {
      ok: false,
      error: `${activity.lockedReason}: you can't remove it now.`,
    };
  }
  const file = await db.submissionFile.findFirst({
    where: { id: fileId, submissionId: activity.submission.id },
  });
  if (!file) return { ok: false, error: "File not found." };

  await db.submissionFile.delete({ where: { id: fileId } });
  return { ok: true, fileUrl: file.fileUrl };
}

// One stored file, only if it belongs to the student's own submission or their group's.
export async function getMySubmissionFileById(fileId: string) {
  const student = await getCurrentStudent();
  return db.submissionFile.findFirst({
    where: {
      id: fileId,
      submission: {
        activity: inMyCourses(student.id),
        OR: [
          { studentId: student.id, groupId: null },
          { group: { members: { some: { id: student.id } } } },
        ],
      },
    },
    select: { fileUrl: true, fileName: true },
  });
}
