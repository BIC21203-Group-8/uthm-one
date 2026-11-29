// Each tab is a folder: src/app/(app)/courses/[code]/<segment>/page.tsx
export const COURSE_TABS = [
  { segment: "overview", label: "Overview" },
  { segment: "posts", label: "Posts" },
  { segment: "materials", label: "Materials" },
  { segment: "activities", label: "Activities" },
  { segment: "quizzes", label: "Quizzes" },
  { segment: "marks", label: "Marks" },
  { segment: "lecturer", label: "Lecturer" },
];

export type CourseTabPageProps = { params: Promise<{ code: string }> };
