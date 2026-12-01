// A very light blue box, for a reminder or hint. Same corners as <Card>, but tinted.
// It only adds the box; add your own padding, e.g. <TintCard className="p-4">.
type TintCardProps = {
  children: React.ReactNode;
  className?: string; // extra classes, usually the padding
};

export function TintCard({ children, className }: TintCardProps) {
  return (
    <div
      className={`rounded-card border-blue-rule bg-blue-tint border ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
