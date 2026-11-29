// An on/off switch. It is a real checkbox, so it works inside a <form>.
export function Toggle({ name, defaultChecked }: { name: string; defaultChecked?: boolean }) {
  return (
    <label className="relative inline-flex cursor-pointer">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="h-6 w-10 rounded-full bg-rule transition peer-checked:bg-blue" />
      <span className="absolute top-1 left-1 size-4 rounded-full bg-white transition peer-checked:translate-x-4" />
    </label>
  );
}
