// Owner: Kai Teng · Activities: the list (screen 20), a course's activities (21),
// an assignment (22) and group work (23, 24).
import { db } from "~/server/db";
import { getCourseQuizzes } from "./quizzes";
import { getMyCourses } from "./courses";
import { getCurrentStudent } from "./student";

import { getT } from "~/shared/i18n/server";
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
  score: true,
  submittedAt: true,
  _count: { select: { files: true } },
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
          submissions: { select: submissionSelect },
        },
      },
    },
    orderBy: { dueAt: "asc" },
  });

  const items: ActivityItem[] = activities.map((a) => {
    const group = a.groups[0];
    const subs = a.isGroup ? (group?.submissions ?? []) : a.submissions;
    const sub = subs[0];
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
      groupFiles: group?.submissions[0]?._count.files ?? 0,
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
          include: {
            files: {
              include: { student: { select: { id: true, name: true } } },
              orderBy: { uploadedAt: "asc" },
            },
          },
        });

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
      submittedAt: submission.submittedAt,
      score: submission.score,
      note: submission.note,
      late: submission.submittedAt > activity.dueAt,
      files: submission.files.map((f) => ({
        id: f.id,
        name: f.fileName,
        sizeBytes: f.sizeBytes,
        uploadedAt: f.uploadedAt,
        // null when the student uploaded it themselves
        uploadedBy: f.student.id === student.id ? null : f.student.name,
        // Sample files ("#") have nothing stored to download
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

export const MAX_FILES = 10; // per submission

export type UploadTarget = {
  studentId: string;
  groupId: string | null;
};

// Where an upload for this activity goes: the student's own submission, or their group's.
// Checks the student may upload at all. Used by /api/activities/[id]/submission.
export async function getUploadTarget(
  activityId: string,
): Promise<Result<UploadTarget>> {
  const t = await getT();

  const activity = await getActivity(activityId);
  if (!activity) return { ok: false, error: t("Activity not found.") };
  if (activity.isGroup && !activity.group) {
    return { ok: false, error: t("Join a group first.") };
  }
  if (!activity.canUpload) {
    return {
      ok: false,
      error: t("{lockedReason}: you can't change it now.", {
        lockedReason: t(activity.lockedReason ?? ""),
      }),
    };
  }
  if ((activity.submission?.files.length ?? 0) >= MAX_FILES) {
    return {
      ok: false,
      error: t("You can upload up to {count} files. Remove one first.", {
        count: MAX_FILES,
      }),
    };
  }

  return {
    ok: true,
    studentId: activity.me,
    groupId: activity.group?.id ?? null,
  };
}

// Adds an uploaded file to the submission, starting the submission with the first file.
export async function saveSubmissionFile(
  activityId: string,
  target: UploadTarget,
  file: { fileUrl: string; fileName: string; sizeBytes: number },
) {
  await db.$transaction(async (tx) => {
    // Looked up again here, not taken from target: an upload can take minutes, and meanwhile a
    // groupmate's first upload may have started the submission (two would hide one's files), or
    // removing the last file may have deleted it.
    const existing = await tx.submission.findFirst({
      where: target.groupId
        ? { activityId, groupId: target.groupId }
        : { activityId, studentId: target.studentId, groupId: null },
      select: { id: true },
    });
    const { id } = existing
      ? await tx.submission.update({
          where: { id: existing.id },
          data: { submittedAt: new Date() },
        })
      : await tx.submission.create({
          data: {
            activityId,
            studentId: target.studentId,
            groupId: target.groupId,
          },
        });
    await tx.submissionFile.create({
      data: { ...file, submissionId: id, studentId: target.studentId },
    });
  });
}

// Removes one file from the student's (or their group's) submission. Removing the last file
// removes the submission too, so the activity shows as not submitted again.
// Returns the removed file's key, so the caller can delete it.
export async function removeMySubmissionFile(
  activityId: string,
  fileId: string,
): Promise<Result<{ fileUrl: string }>> {
  const t = await getT();

  const activity = await getActivity(activityId);
  const submission = activity?.submission;
  if (!submission?.files.some((f) => f.id === fileId)) {
    return { ok: false, error: t("File not found.") };
  }
  if (!activity?.canChange) {
    return {
      ok: false,
      error: t("{lockedReason}: you can't remove it now.", {
        lockedReason: t(activity?.lockedReason ?? ""),
      }),
    };
  }

  const removed = await db.$transaction(async (tx) => {
    const file = await tx.submissionFile.delete({
      where: { id: fileId },
      select: { fileUrl: true },
    });
    const left = await tx.submissionFile.count({
      where: { submissionId: submission.id },
    });
    if (left === 0) {
      await tx.submission.delete({ where: { id: submission.id } });
    }
    return file;
  });
  return { ok: true, fileUrl: removed.fileUrl };
}

// "Note to lecturer" (screen 22). Kept when the file is replaced.
export async function saveMySubmissionNote(
  activityId: string,
  note: string,
): Promise<Result> {
  const t = await getT();

  const activity = await getActivity(activityId);
  if (!activity?.submission)
    return { ok: false, error: t("Upload a file first.") };
  if (activity.submission.score != null) {
    return { ok: false, error: t("Graded: you can't change it now.") };
  }
  await db.submission.update({
    where: { id: activity.submission.id },
    data: { note: note.trim().slice(0, 500) || null },
  });
  return { ok: true };
}

// A stored file the student may download: their own, or one from their group.
export async function getMySubmissionFile(activityId: string, fileId: string) {
  const student = await getCurrentStudent();
  return db.submissionFile.findFirst({
    where: {
      id: fileId,
      submission: {
        activityId,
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

// Join a group (screen 23). One group per activity, and only while there's room and time.
export async function joinGroup(
  activityId: string,
  groupId: string,
): Promise<Result> {
  const student = await getCurrentStudent();

  return db.$transaction(async (tx) => {
    const t = await getT();

    const activity = await tx.activity.findFirst({
      where: { id: activityId, isGroup: true, ...inMyCourses(student.id) },
      select: { groupSize: true, joinBy: true, dueAt: true },
    });
    if (!activity) return { ok: false, error: t("Activity not found.") };
    if (new Date() > (activity.joinBy ?? activity.dueAt)) {
      return { ok: false, error: t("Joining has closed.") };
    }

    const already = await tx.group.count({
      where: { activityId, members: { some: { id: student.id } } },
    });
    if (already) return { ok: false, error: t("You're already in a group.") };

    const group = await tx.group.findFirst({
      where: { id: groupId, activityId },
      include: { _count: { select: { members: true } } },
    });
    if (!group) return { ok: false, error: t("Group not found.") };
    if (group._count.members >= activity.groupSize) {
      return {
        ok: false,
        error: t("{name} is full. Pick another group.", { name: group.name }),
      };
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
  const t = await getT();

  return db.$transaction(async (tx) => {
    const activity = await tx.activity.findFirst({
      where: { id: activityId, isGroup: true, ...inMyCourses(student.id) },
      select: { joinBy: true, dueAt: true },
    });
    if (!activity) return { ok: false, error: t("Activity not found.") };
    if (new Date() > (activity.joinBy ?? activity.dueAt)) {
      return {
        ok: false,
        error: t("Joining has closed, so you can't leave now."),
      };
    }

    const group = await tx.group.findFirst({
      where: { activityId, members: { some: { id: student.id } } },
      include: { members: { select: { id: true, name: true } } },
    });
    if (!group) return { ok: false, error: t("You're not in a group.") };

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
    // Their open tasks go back to "anyone"
    await tx.groupMessage.updateMany({
      where: { groupId: group.id, assigneeId: student.id },
      data: { assigneeId: null },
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

const CHAT_LIMIT = 100; // messages shown
export const MESSAGE_MAX = 500; // characters

// The student's group for this activity, or null if they haven't joined one.
const myGroup = (activityId: string, studentId: string) =>
  db.group.findFirst({
    where: { activityId, members: { some: { id: studentId } } },
    select: { id: true, members: { select: { id: true } } },
  });

// The latest messages in the student's own group, oldest first, with pinned ones on top.
export async function getGroupMessages(
  activityId: string,
): Promise<ChatMessage[] | null> {
  const student = await getCurrentStudent();
  const group = await myGroup(activityId, student.id);
  if (!group) return null;

  const messages = await db.groupMessage.findMany({
    where: { groupId: group.id },
    include: {
      author: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: CHAT_LIMIT,
  });

  return messages
    .reverse()
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    .map((m) => ({
      id: m.id,
      body: m.body,
      pinned: m.pinned,
      createdAt: m.createdAt,
      author: m.author,
      isTask: m.isTask,
      done: m.done,
      assignee: m.assignee,
    }));
}

// Post a message to the student's group, optionally as a task for one member (or anyone).
export async function postGroupMessage(
  activityId: string,
  body: string,
  task: { assigneeId: string | null } | null,
): Promise<Result> {
  const t = await getT();
  const student = await getCurrentStudent();
  const group = await myGroup(activityId, student.id);
  if (!group) return { ok: false, error: t("Join a group first.") };

  const text = body.trim().slice(0, MESSAGE_MAX);
  if (!text) return { ok: false, error: t("Write something first.") };

  const assigneeId = task?.assigneeId ?? null;
  if (assigneeId && !group.members.some((m) => m.id === assigneeId)) {
    return { ok: false, error: t("That person isn't in your group.") };
  }

  await db.groupMessage.create({
    data: {
      groupId: group.id,
      authorId: student.id,
      body: text,
      isTask: task !== null,
      assigneeId,
    },
  });
  return { ok: true };
}

// Pin or unpin a message. Any member of the group can.
export async function setMessagePinned(
  activityId: string,
  messageId: string,
  pinned: boolean,
): Promise<Result> {
  const t = await getT();
  const student = await getCurrentStudent();
  const result = await db.groupMessage.updateMany({
    where: {
      id: messageId,
      group: { activityId, members: { some: { id: student.id } } },
    },
    data: { pinned },
  });
  return result.count
    ? { ok: true }
    : { ok: false, error: t("Message not found.") };
}

// Tick a task done or undo it. Any member of the group can.
export async function setTaskDone(
  activityId: string,
  messageId: string,
  done: boolean,
): Promise<Result> {
  const t = await getT();
  const student = await getCurrentStudent();
  const result = await db.groupMessage.updateMany({
    where: {
      id: messageId,
      isTask: true,
      group: { activityId, members: { some: { id: student.id } } },
    },
    data: { done },
  });
  return result.count
    ? { ok: true }
    : { ok: false, error: t("Task not found.") };
}
