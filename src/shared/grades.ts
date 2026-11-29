import type { Mark, MyEnrollment } from "~/shared/types";

// UTHM grade scale: lowest mark for each grade, and its grade points.
export const GRADES = [
  { grade: "A", min: 80, points: 4.0 },
  { grade: "A-", min: 75, points: 3.67 },
  { grade: "B+", min: 70, points: 3.33 },
  { grade: "B", min: 65, points: 3.0 },
  { grade: "B-", min: 60, points: 2.67 },
  { grade: "C+", min: 55, points: 2.33 },
  { grade: "C", min: 50, points: 2.0 },
  { grade: "C-", min: 47, points: 1.67 },
  { grade: "D+", min: 44, points: 1.33 },
  { grade: "D", min: 40, points: 1.0 },
  { grade: "E", min: 0, points: 0 },
];

export function gradeFor(percent: number): string {
  return GRADES.find((g) => percent >= g.min)?.grade ?? "E";
}

export function pointsFor(grade: string): number {
  return GRADES.find((g) => g.grade === grade)?.points ?? 0;
}

// Coursework so far, e.g. { score: 24.6, marked: 28, total: 40, classAverage: 20.7 }
export function coursework(marks: Mark[]) {
  const marked = marks.filter((m) => m.score !== null);
  const sum = (list: number[]) =>
    Math.round(list.reduce((a, b) => a + b, 0) * 10) / 10;
  return {
    score: sum(marked.map((m) => m.score ?? 0)),
    marked: sum(marked.map((m) => m.outOf)),
    total: sum(marks.map((m) => m.outOf)),
    classAverage: sum(marked.map((m) => m.classAverage ?? 0)),
  };
}

// Percent of the marked coursework, e.g. 88. Null if nothing is marked yet.
export function courseworkPercent(marks: Mark[]): number | null {
  const cw = coursework(marks);
  return cw.marked > 0 ? Math.round((cw.score / cw.marked) * 100) : null;
}

// Final exam mark needed for a grade, if the rest of the coursework goes like it has so far.
export function finalExamNeeded(marks: Mark[], grade: string): number {
  const cw = coursework(marks);
  const expectedCoursework =
    cw.marked > 0 ? (cw.score / cw.marked) * cw.total : 0;
  const min = GRADES.find((g) => g.grade === grade)?.min ?? 0;
  return Math.ceil(min - expectedCoursework);
}

// GPA of a list of graded courses, e.g. 3.71
export function gpa(enrollments: MyEnrollment[]): number {
  const credits = enrollments.reduce((sum, e) => sum + e.course.credits, 0);
  const points = enrollments.reduce(
    (sum, e) => sum + pointsFor(e.grade ?? "E") * e.course.credits,
    0,
  );
  return credits > 0 ? Math.round((points / credits) * 100) / 100 : 0;
}

// "Sem 2 · 2025/2026" → "2025/2026 2", so semesters sort oldest first.
export function sessionOrder(session: string): string {
  const [sem = "", year = ""] = session.split(" · ");
  return `${year} ${sem}`;
}
