// The white sheet that overlaps the bottom of the photo on Home.
export function HomeSheet({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 -mx-4 -mt-6 space-y-5 rounded-t-3xl bg-white px-5 pt-6 pb-3">
      {children}
    </div>
  );
}
