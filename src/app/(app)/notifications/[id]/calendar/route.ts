import { EXAM_MINUTES, getMyExams } from "~/shared/data";

type Ctx = { params: Promise<{ id: string }> };

// 2027-01-22T01:00:00.000Z -> 20270122T010000Z
const stamp = (d: Date) =>
  d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

const esc = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/[,;]/g, (m) => `\\${m}`)
    .replace(/\r?\n/g, "\\n");

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (id !== "exam") return new Response("Not found", { status: 404 });

  const { exams } = await getMyExams();
  if (exams.length === 0) return new Response("Not found", { status: 404 });

  const now = stamp(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//UTHM One//Exam Timetable//EN",
    "CALSCALE:GREGORIAN",
  ];

  for (const e of exams) {
    const end = new Date(e.startsAt.getTime() + EXAM_MINUTES * 60 * 1000);
    lines.push(
      "BEGIN:VEVENT",
      `UID:exam-${e.code}-${e.startsAt.getTime()}@uthm-one`,
      `DTSTAMP:${now}`,
      `DTSTART:${stamp(e.startsAt)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${esc(`Final exam: ${e.name} (${e.code})`)}`,
      `LOCATION:${esc(e.venue)}`,
      `DESCRIPTION:${esc("Bring your student ID card. Students without an ID will not be allowed into the hall.")}`,
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(`Exam tomorrow: ${e.code}`)}`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");

  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="exam-timetable.ics"',
      "Cache-Control": "private, no-store",
    },
  });
}
