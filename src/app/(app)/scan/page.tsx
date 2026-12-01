// Owner: Jia Hong · Design: screen 15 "Scan"
import { PageHeader } from "~/shared/layout/PageHeader";
import { getMyScanCourses } from "~/shared/data";
import { ScanCamera } from "./_components/ScanCamera";

export default async function ScanPage() {
  const courses = await getMyScanCourses();
  return (
    <ScanCamera courses={courses} />
  );
}
