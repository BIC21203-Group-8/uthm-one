// Thin bar showing how full something is. percent: 0–100.
export function ProgressBar({ percent, colour = "bg-blue" }: { percent: number; colour?: string }) {
  return (
    <div className="h-1 overflow-hidden rounded-full bg-rule">
      <div className={`h-full rounded-full ${colour}`} style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
    </div>
  );
}
