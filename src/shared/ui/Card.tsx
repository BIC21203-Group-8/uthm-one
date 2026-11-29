type CardProps = {
  children: React.ReactNode;
  title?: string; // small bold label above the card, e.g. "Account"
};

// A white box with a thin border. Rows inside get a line between them.
export function Card({ children, title }: CardProps) {
  return (
    <section>
      {title && <h2 className="mb-2 text-caption font-bold">{title}</h2>}
      <div className="divide-y divide-rule overflow-hidden rounded-card border border-rule bg-white">
        {children}
      </div>
    </section>
  );
}
