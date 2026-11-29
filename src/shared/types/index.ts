// Generated from prisma/schema.prisma.
import type * as Prisma from "../../../generated/prisma";

export type Course = Prisma.Course;
export type Section = Prisma.Section;
export type Enrollment = Prisma.Enrollment;
export type Mark = Prisma.Mark;
export type Material = Prisma.Material;
export type Post = Prisma.Post;
export type Activity = Prisma.Activity;
export type Group = Prisma.Group;
export type Submission = Prisma.Submission;
export type Quiz = Prisma.Quiz;
export type Attendance = Prisma.Attendance;
export type Booking = Prisma.Booking;
export type VehicleApplication = Prisma.VehicleApplication;

// A student, without the password hash.
export type Student = Omit<Prisma.Student, "passwordHash">;

// A course this semester, with the student's section.
export type MyCourse = Course & { section: Section };

// One course the student has taken or is taking, with its marks.
export type MyEnrollment = Enrollment & {
  course: Course;
  section: Section;
  marks: Mark[];
};
