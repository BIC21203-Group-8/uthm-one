// Download one course file (Home, screen 10, notifications). A file with a real address is sent
// there. The sample data has no file behind most materials ("#"), so for those this makes a short
// PDF with the file's details, so the download button still gives the student something.
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

import { auth } from "~/server/auth";
import { getMaterial } from "~/shared/data";

type Ctx = { params: Promise<{ id: string }> };

// The built-in PDF fonts only draw basic Latin characters.
const safe = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "?");

export async function GET(request: Request, { params }: Ctx) {
  if (!(await auth())) return new Response("Please sign in.", { status: 401 });
  const { id } = await params;
  const material = await getMaterial(id);
  if (!material) return new Response("Not found.", { status: 404 });

  if (material.url.startsWith("/") || material.url.startsWith("http")) {
    return Response.redirect(new URL(material.url, request.url), 302);
  }

  const blue = rgb(0x12 / 255, 0x3b / 255, 0x86 / 255);
  const grey = rgb(0x5c / 255, 0x66 / 255, 0x7a / 255);
  const pdf = await PDFDocument.create();
  pdf.setTitle(safe(material.title));
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const page = pdf.addPage([595, 842]);

  page.drawText("UTHM One", {
    x: 48,
    y: 790,
    size: 12,
    font: bold,
    color: blue,
  });
  page.drawText(safe(material.title), {
    x: 48,
    y: 750,
    size: 22,
    font: bold,
    maxWidth: 500,
  });
  const details = [
    material.courseCode,
    material.week > 0 ? `Week ${material.week}` : null,
    material.topic,
    material.lecturer,
  ].filter(Boolean);
  page.drawText(safe(details.join("  ·  ")), {
    x: 48,
    y: 722,
    size: 11,
    font,
    color: grey,
    maxWidth: 500,
  });
  page.drawText("This is a sample file from the UTHM One demo data.", {
    x: 48,
    y: 680,
    size: 11,
    font,
  });

  const name = `${material.title}.pdf`;
  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes) as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
