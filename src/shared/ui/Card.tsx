type CardProps = {
  children: React.ReactNode;
  title?: string; // small bold label above the card, e.g. "Account"
  className?: string; // extra classes for the outer box, e.g. "md:hidden"
};

// A white box with a thin border. Rows inside get a line between them.
export function Card({ children, title, className = "" }: CardProps) {
  return (
    <section className={className}>
      {title && <h2 className="text-caption mb-2 font-bold">{title}</h2>}
      <div className="divide-rule rounded-card border-rule divide-y overflow-hidden border bg-white">
        {children}
      </div>
    </section>
  );
}
