import Link from "next/link";

// Grey bar of options where one is picked: "All · Courses · University" (screen 04),
// "To do · Submitted · Graded" (20), "Car · Motorcycle" (34).
//
// Two ways to use it:
//
// 1. Links (to switch what a page shows). The page reads ?tab= from searchParams:
//      <SegmentedControl
//        value={tab}
//        options={[{ value: "all", label: "All", href: "?tab=all" }, { value: "courses", label: "Courses", href: "?tab=courses" }]}
//      />
//
// 2. Inside a <form> (to pick a value that gets saved). Give it a name instead of hrefs:
//      <SegmentedControl name="kind" value="car" options={[{ value: "car", label: "Car" }, { value: "motorcycle", label: "Motorcycle" }]} />
//    The form then sends kind=car or kind=motorcycle.
type Option = {
  value: string;
  label: string;
  count?: number; // shown after the label, e.g. "To do · 5"
  href?: string; // link mode
};

type SegmentedControlProps = {
  options: Option[];
  value: string; // the picked option (link mode) or the starting one (form mode)
  name?: string; // form mode
};

const base =
  "flex h-9 flex-1 items-center justify-center rounded-[8px] text-caption font-bold transition";
const picked = "bg-white text-ink shadow-sm";
const notPicked = "text-muted";

export function SegmentedControl({
  options,
  value,
  name,
}: SegmentedControlProps) {
  return (
    <div className="rounded-field bg-soft flex gap-1 p-1">
      {options.map((o) => {
        const label =
          o.count === undefined ? o.label : `${o.label} · ${o.count}`;

        if (name) {
          return (
            <label
              key={o.value}
              className={`${base} cursor-pointer ${notPicked} has-checked:text-ink has-checked:bg-white has-checked:shadow-sm`}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                defaultChecked={o.value === value}
                className="sr-only"
              />
              {label}
            </label>
          );
        }

        return (
          <Link
            key={o.value}
            href={o.href ?? "?"}
            replace
            scroll={false}
            aria-current={o.value === value ? "page" : undefined}
            className={`${base} ${o.value === value ? picked : notPicked}`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
