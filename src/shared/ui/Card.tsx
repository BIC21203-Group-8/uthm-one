type CardProps = {
  children: React.ReactNode;
  title?: string; // small bold label above the card, e.g. "Account"
};

// A white box with a thin border. Rows inside get a line between them.
export function Card({ children, title }: CardProps) {
  return (
    <section>
      {title && <h2 className="text-caption mb-2 font-bold">{title}</h2>}
      <div className="divide-rule rounded-card border-rule divide-y overflow-hidden border bg-white">
        {children}
      </div>
    </section>
  );
}
