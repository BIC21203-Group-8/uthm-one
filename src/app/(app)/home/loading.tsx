export default function Loading() {
  return (
    <div className="animate-pulse space-y-3">
      <div className="h-48 rounded-b-card bg-soft" />
      <div className="space-y-3 px-4">
        <div className="h-16 rounded-card bg-soft" />
        <div className="h-20 rounded-card bg-soft" />
        <div className="h-10 rounded-card bg-soft" />
      </div>
    </div>
  );
}