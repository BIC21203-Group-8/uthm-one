// What to show when a list is empty, e.g. "No files yet" (screen 10b) or "No bookings" (screen 30b).
// Not the same as <Placeholder>, which only means "this page isn't built yet".
type EmptyStateProps = {
  title: string;
  text?: string;
  icon?: React.ReactNode; // optional Tabler icon, shown in a grey square
  boxed?: boolean; // dashed box, for a small empty section inside a page (screen 30b)
};

export function EmptyState({
  title,
  text,
  icon,
  boxed = false,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center text-center ${
        boxed
          ? "rounded-card border-rule border border-dashed px-4 py-5"
          : "px-6 py-10"
      }`}
    >
      {icon && (
        <span className="rounded-field bg-soft text-muted mb-3 flex size-12 items-center justify-center">
          {icon}
        </span>
      )}
      <p className="text-meta font-bold">{title}</p>
      {text && <p className="text-caption text-muted mt-0.5">{text}</p>}
    </div>
  );
}
