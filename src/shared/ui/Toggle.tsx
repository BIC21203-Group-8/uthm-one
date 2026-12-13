type ToggleProps = {
  name: string;
  label: string; // read out by screen readers, e.g. "Notifications"
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void; // only from a "use client" component
};

// An on/off switch. It is a real checkbox, so it also works inside a <form>.
export function Toggle({
  name,
  label,
  defaultChecked,
  disabled,
  onChange,
}: ToggleProps) {
  return (
    <label className="relative inline-flex cursor-pointer has-disabled:cursor-wait has-disabled:opacity-60">
      <input
        type="checkbox"
        role="switch"
        name={name}
        aria-label={label}
        defaultChecked={defaultChecked}
        disabled={disabled}
        onChange={onChange && ((e) => onChange(e.target.checked))}
        className="peer sr-only"
      />
      <span className="bg-rule peer-checked:bg-blue peer-focus-visible:ring-blue h-7 w-12 rounded-full transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2" />
      {/* the knob overshoots a touch, so it snaps into place */}
      <span className="absolute top-1 left-1 size-5 rounded-full bg-white shadow-sm transition-[translate,scale] duration-250 ease-[cubic-bezier(0.34,1.56,0.64,1)] peer-checked:translate-x-5 peer-active:scale-90" />
    </label>
  );
}
