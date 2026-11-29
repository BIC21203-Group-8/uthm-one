// Small status label. Pick the colour by meaning (style guide):
//   blue  = "Upcoming"      green = "Now", done, free
//   amber = "Fri", soon     red   = "Tomorrow", urgent only
//   grey  = "Full", neutral
type Colour = "blue" | "green" | "amber" | "red" | "grey";

type TagProps = {
  children: React.ReactNode;
  colour?: Colour;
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
    <span
      className={`rounded-tag text-caption inline-block px-2 py-0.5 font-bold whitespace-nowrap ${colours[colour]}`}
    >
      {children}
    </span>
  );
}

// The same colour for the same status everywhere (bookings, stickers, submissions):
//   <Tag colour={statusColour(booking.status)}>{booking.status}</Tag>
const STATUS_COLOURS: Record<string, Colour> = {
  pending: "amber",
  approved: "green",
  ready: "green",
  submitted: "green",
  graded: "green",
  open: "blue",
  upcoming: "blue",
  rejected: "red",
  cancelled: "grey",
  closed: "grey",
  full: "grey",
};

export function statusColour(status: string): Colour {
  return STATUS_COLOURS[status.toLowerCase()] ?? "grey";
}
