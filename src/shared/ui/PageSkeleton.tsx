// Grey placeholders shown the moment you tap a link, while the next page loads on the server.
// header = false leaves out the title bar (e.g. under a course's photo header and tabs).
export function PageSkeleton({ header = true }: { header?: boolean }) {
  return (
    <div className="animate-pulse space-y-4" aria-hidden>
      {header && (
        <div className="flex items-center justify-between">
          <div className="bg-rule h-8 w-40 rounded-full" />
          <div className="bg-rule size-10 rounded-full" />
        </div>
      )}
      <div className="rounded-card bg-rule h-24" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="bg-rule size-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="bg-rule h-3.5 w-3/4 rounded-full" />
            <div className="bg-rule h-3 w-1/2 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
