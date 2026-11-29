type TextFieldProps = {
  label: string;
  name: string;
  type?: "text" | "password" | "email";
  icon?: React.ReactNode; // shown inside the field, on the left
  defaultValue?: string;
  required?: boolean;
  error?: boolean; // red border
};

// A labelled input box. Show the error message yourself, under the field.
export function TextField({ label, name, type = "text", icon, defaultValue, required, error }: TextFieldProps) {
  return (
    <label className="block">
      <span className="text-caption font-bold">{label}</span>
      <span
        className={`mt-1 flex h-12 items-center gap-2 rounded-field border-2 px-3 focus-within:border-blue ${
          error ? "border-red" : "border-rule"
        }`}
      >
        {icon && <span className="text-muted">{icon}</span>}
        <input
          name={name}
          type={type}
          defaultValue={defaultValue}
          required={required}
          className="h-full min-w-0 flex-1 bg-transparent text-meta outline-none"
        />
      </span>
    </label>
  );
}
