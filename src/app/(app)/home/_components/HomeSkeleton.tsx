// Grey placeholders for the white sheet on Home while its data loads (design: screen 03b).
export function HomeSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-hidden>
      <div className="rounded-card bg-rule h-20" />
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-button bg-rule h-9 flex-1" />
        ))}
      </div>
      <div className="space-y-3">
        <div className="bg-rule h-3.5 w-2/5 rounded-full" />
        <div className="flex items-center gap-3">
          <div className="bg-rule size-10 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2">
            <div className="bg-rule h-3 w-4/5 rounded-full" />
            <div className="bg-rule h-3 w-1/2 rounded-full" />
          </div>
        </div>
      </div>
      <div className="space-y-3">
        <div className="bg-rule h-3.5 w-1/3 rounded-full" />
        <div className="space-y-2">
          <div className="bg-rule h-3 w-3/5 rounded-full" />
          <div className="bg-rule h-3 w-1/3 rounded-full" />
        </div>
        <div className="space-y-2">
          <div className="bg-rule h-3 w-2/3 rounded-full" />
          <div className="bg-rule h-3 w-1/3 rounded-full" />
        </div>
      </div>
    </div>
  );
}
