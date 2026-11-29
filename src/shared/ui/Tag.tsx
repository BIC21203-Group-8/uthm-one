// Small status label. Pick the colour by meaning (style guide):
//   blue  = "Upcoming"      green = "Now", done, free
//   amber = "Fri", soon     red   = "Tomorrow", urgent only
//   grey  = "Full", neutral
type TagProps = {
  children: React.ReactNode;
  colour?: "blue" | "green" | "amber" | "red" | "grey";
};

const colours = {
  blue: "bg-blue-soft text-blue",
  green: "bg-green-soft text-green",
  amber: "bg-amber-soft text-amber",
  red: "bg-red-soft text-red",
  grey: "bg-soft text-muted",
};

export function Tag({ children, colour = "blue" }: TagProps) {
  return (
    <span className={`inline-block rounded-tag px-2 py-0.5 text-caption font-bold ${colours[colour]}`}>
      {children}
    </span>
  );
}
