import { PDFDocument, rgb, StandardFonts, type PDFFont } from "pdf-lib";

import { getMyExams } from "~/shared/data";

type Ctx = { params: Promise<{ id: string }> };

const MY = "Asia/Kuala_Lumpur";
const when = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: MY,
  }).format(d);

// The built-in PDF fonts only draw basic Latin characters.
const safe = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "?");

function fit(text: string, font: PDFFont, size: number, maxWidth: number) {
  let t = safe(text);
  if (font.widthOfTextAtSize(t, size) <= maxWidth) return t;
  while (t.length > 1 && font.widthOfTextAtSize(`${t}...`, size) > maxWidth) {
    t = t.slice(0, -1);
  }
  return `${t}...`;
}

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (id !== "exam") return new Response("Not found", { status: 404 });

  const { student, session, exams } = await getMyExams();
  if (exams.length === 0) return new Response("Not found", { status: 404 });

  const blue = rgb(0x12 / 255, 0x3b / 255, 0x86 / 255);
  const grey = rgb(0x5c / 255, 0x66 / 255, 0x7a / 255);
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  let page = pdf.addPage([595, 842]);
  let y = 790;

  page.drawText("UTHM One", { x: 48, y, size: 12, font: bold, color: blue });
  y -= 30;
  page.drawText("Final examination timetable", {
    x: 48,
    y,
    size: 20,
    font: bold,
  });
  y -= 22;
  if (session) {
    page.drawText(safe(session), { x: 48, y, size: 11, font, color: grey });
    y -= 24;
  }
  page.drawText(fit(`${student.name} (${student.matricNo})`, bold, 11, 500), {
    x: 48,
    y,
    size: 11,
    font: bold,
  });
  y -= 16;
  page.drawText(fit(student.programme, font, 10, 500), {
    x: 48,
    y,
    size: 10,
    font,
    color: grey,
  });
  y -= 32;

  const header = () => {
    page.drawText("Course", { x: 48, y, size: 10, font: bold, color: blue });
    page.drawText("Date and time", {
      x: 300,
      y,
      size: 10,
      font: bold,
      color: blue,
    });
    page.drawText("Venue", { x: 490, y, size: 10, font: bold, color: blue });
    y -= 6;
    page.drawLine({
      start: { x: 48, y },
      end: { x: 547, y },
      thickness: 0.8,
      color: blue,
    });
    y -= 18;
  };
  header();

  for (const e of exams) {
    if (y < 90) {
      page = pdf.addPage([595, 842]);
      y = 790;
      header();
    }
    page.drawText(fit(`${e.code} ${e.name}`, font, 10, 245), {
      x: 48,
      y,
      size: 10,
      font,
    });
    page.drawText(fit(when(e.startsAt), font, 10, 180), {
      x: 300,
      y,
      size: 10,
      font,
    });
    page.drawText(fit(e.venue, font, 10, 57), { x: 490, y, size: 10, font });
    y -= 22;
  }

  y -= 14;
  page.drawText("Bring your student ID card to every paper.", {
    x: 48,
    y,
    size: 10,
    font: bold,
  });
  y -= 14;
  page.drawText("Students without an ID will not be allowed into the hall.", {
    x: 48,
    y,
    size: 10,
    font,
    color: grey,
  });

  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes) as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="exam-timetable.pdf"',
      "Cache-Control": "private, no-store",
    },
  });
}
