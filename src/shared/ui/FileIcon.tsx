// A file with its type on a coloured label, e.g. a red "PDF" (style guide, "File types").
// Pass the file name or just the type: <FileIcon type="lab7_report.pdf" /> or <FileIcon type="pdf" />
const TYPES: Record<string, { label: string; colour: string }> = {
  pdf: { label: "PDF", colour: "#C8312B" },
  zip: { label: "ZIP", colour: "#9A6A12" },
  mp4: { label: "MP4", colour: "#5B3FA8" },
  video: { label: "MP4", colour: "#5B3FA8" },
  doc: { label: "DOC", colour: "#2B579A" },
  docx: { label: "DOCX", colour: "#2B579A" },
  ppt: { label: "PPT", colour: "#C2471B" },
  pptx: { label: "PPTX", colour: "#C2471B" },
  slides: { label: "PPTX", colour: "#C2471B" },
  jpg: { label: "JPG", colour: "#5C667A" },
  png: { label: "PNG", colour: "#5C667A" },
};

function typeOf(type: string) {
  const ext = type.split(".").pop()!.toLowerCase();
  return (
    TYPES[ext] ?? { label: ext.slice(0, 4).toUpperCase(), colour: "#5C667A" }
  );
}

// The same label the icon shows, for text next to it: fileLabel("slides") -> "PPTX"
export function fileLabel(type: string): string {
  return typeOf(type).label;
}

// 412000 -> "412 KB", 2400000 -> "2.4 MB"
export function fileSize(bytes: number): string {
  if (bytes < 1_000_000) return `${Math.max(1, Math.round(bytes / 1000))} KB`;
  return `${(bytes / 1_000_000).toFixed(1).replace(/\.0$/, "")} MB`;
}

export function FileIcon({
  type,
  className = "h-10 w-8",
}: {
  type: string;
  className?: string;
}) {
  const { label, colour } = typeOf(type);

  return (
    <svg viewBox="0 0 32 40" aria-hidden className={`shrink-0 ${className}`}>
      {/* page with a folded corner */}
      <path
        d="M6 2h14l8 8v26a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z M20 2v6a2 2 0 0 0 2 2h6"
        fill="white"
        stroke={colour}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <rect x="1" y="21" width="30" height="11" rx="2" fill={colour} />
      <text
        x="16"
        y="29.2"
        textAnchor="middle"
        fill="white"
        fontSize={label.length > 3 ? 6.6 : 8}
        fontWeight={800}
        fontFamily="inherit"
      >
        {label}
      </text>
    </svg>
  );
}
