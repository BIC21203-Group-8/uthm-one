// Building blocks for loading placeholders. Grey shapes roughly where the real content will be.
// The pulse comes from the parent (animate-pulse), so a whole screen pulses together.

export function Bone({ className = "" }: { className?: string }) {
  return <div className={`bg-rule rounded-full ${className}`} />;
}

// A row with an icon square and two lines of text, like most lists in the app.
export function SkeletonRow({
  icon = "size-11 rounded-xl",
}: {
  icon?: string;
}) {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className={`bg-rule shrink-0 ${icon}`} />
      <div className="flex-1 space-y-2">
        <Bone className="h-3.5 w-3/4" />
        <Bone className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function SkeletonRows({
  count = 4,
  boxed = false,
  icon,
}: {
  count?: number;
  boxed?: boolean; // inside a bordered card
  icon?: string;
}) {
  return (
    <div
      className={
        boxed
          ? "rounded-card border-rule divide-rule divide-y border px-3"
          : "divide-rule divide-y"
      }
    >
      {Array.from({ length: count }, (_, i) => (
        <SkeletonRow key={i} icon={icon} />
      ))}
    </div>
  );
}

// A section title on the left (real text, since it never changes) and maybe a link-sized bone on the right.
export function SkeletonSectionTitle({
  title,
  link = true,
}: {
  title?: string;
  link?: boolean;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      {title ? (
        <h2 className="text-body font-bold">{title}</h2>
      ) : (
        <Bone className="h-4 w-32" />
      )}
      {link && <Bone className="h-3.5 w-12" />}
    </div>
  );
}
