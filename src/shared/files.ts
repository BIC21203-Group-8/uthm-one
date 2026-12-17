// Labels for a file row, e.g. "PDF · 1.2 MB · uploaded 25 Nov, 12:19 PM" (screen 22).
// Plain functions with no server code, so client components can use them too.

//   fileSize(1_234_567)   "1.2 MB"
//   fileSize(840_000)     "840 KB"
export function fileSize(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${Math.round(bytes / 1000)} KB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

//   fileType("lab7_report.pdf")   "PDF"
export function fileType(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1, dot + 5).toUpperCase() : "File";
}

// Where a course file's download button goes (src/app/(app)/materials/[id]/download/route.ts).
export function materialDownloadUrl(id: string): string {
  return `/materials/${id}/download`;
}
