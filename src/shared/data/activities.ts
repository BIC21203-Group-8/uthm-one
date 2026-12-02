import { db } from "~/server/db";
import { getCurrentStudent } from "./student";

// All activities from the courses this student is enrolled in.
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

// One activity, only if the student is enrolled in its course. Null otherwise.
export async function getMyActivity(id: string) {
  const student = await getCurrentStudent();

  return db.activity.findFirst({
    where: {
      id,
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
  });
}

// For uploads: the activity's id and due date, only if the student is enrolled.
export async function getMyActivityForUpload(activityId: string) {
  const student = await getCurrentStudent();

  return db.activity.findFirst({
    where: {
      id: activityId,
      course: {
        sections: {
          some: { enrollments: { some: { studentId: student.id } } },
        },
      },
    },
    select: { id: true, dueAt: true },
  });
}

// Save the file for this student: replaces the old one if it exists.
export async function saveMySubmission(activityId: string, fileUrl: string) {
  const student = await getCurrentStudent();
  const existing = await db.submission.findFirst({
    where: { activityId, studentId: student.id },
  });

  if (existing) {
    await db.submission.update({
      where: { id: existing.id },
      data: { fileUrl, submittedAt: new Date() },
    });
  } else {
    await db.submission.create({
      data: { activityId, studentId: student.id, fileUrl },
    });
  }
}

// Groups for one activity, with their members and how many seats are left.
export async function getActivityGroups(activityId: string) {
  return db.group.findMany({
    where: { activityId },
    include: { members: { select: { id: true, name: true } } },
    orderBy: { name: "asc" },
  });
}

// The group this student is in for one activity, or null.
export async function getMyGroup(activityId: string) {
  const student = await getCurrentStudent();
  return db.group.findFirst({
    where: { activityId, members: { some: { id: student.id } } },
    include: { members: { select: { id: true, name: true } } },
  });
}

// Files uploaded for a group (Submission rows with this groupId).
export async function getGroupFiles(groupId: string) {
  return db.submission.findMany({
    where: { groupId, fileUrl: { not: null } },
    include: { student: { select: { name: true } } },
    orderBy: { submittedAt: "desc" },
  });
}

// Save a file for the student's group. Replaces the group's existing file.
export async function saveGroupSubmission(
  activityId: string,
  groupId: string,
  fileUrl: string,
) {
  const student = await getCurrentStudent();
  const existing = await db.submission.findFirst({
    where: { activityId, groupId },
  });

  if (existing) {
    await db.submission.update({
      where: { id: existing.id },
      data: { fileUrl, studentId: student.id, submittedAt: new Date() },
    });
  } else {
    await db.submission.create({
      data: { activityId, groupId, studentId: student.id, fileUrl },
    });
  }
}

// Join a group for this activity. A student can be in only one group per activity.
export async function joinGroup(
  activityId: string,
  groupId: string,
): Promise<{ ok: boolean; error?: string }> {
  const MAX_MEMBERS = 4; // from the design: "4 per group"
  const student = await getCurrentStudent();

  const alreadyInGroup = await db.group.findFirst({
    where: { activityId, members: { some: { id: student.id } } },
    select: { id: true },
  });
  if (alreadyInGroup) return { ok: false, error: "You already have a group." };

  const group = await db.group.findFirst({
    where: { id: groupId, activityId },
    include: { members: { select: { id: true } } },
  });
  if (!group) return { ok: false, error: "Group not found." };
  if (group.members.length >= MAX_MEMBERS) {
    return { ok: false, error: "This group is full." };
  }

  await db.group.update({
    where: { id: groupId },
    data: { members: { connect: { id: student.id } } },
  });
  return { ok: true };
}
