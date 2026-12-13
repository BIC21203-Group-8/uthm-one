import { SegmentedLinks } from "./SegmentedLinks";
import { SegmentedRadios } from "./SegmentedRadios";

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
  "relative isolate flex h-9 flex-1 items-center justify-center rounded-[8px] text-caption font-bold transition-colors";

export function SegmentedControl({
  options,
  value,
  name,
}: SegmentedControlProps) {
  const labelled = options.map((o) => ({
    value: o.value,
    label: o.count === undefined ? o.label : `${o.label} · ${o.count}`,
    href: o.href ?? "?",
  }));

  return (
    <div className="rounded-field bg-soft flex gap-1 p-1">
      {name ? (
        <SegmentedRadios
          options={labelled}
          value={value}
          name={name}
          className={`${base} cursor-pointer`}
        />
      ) : (
        <SegmentedLinks options={labelled} value={value} className={base} />
      )}
    </div>
  );
}
