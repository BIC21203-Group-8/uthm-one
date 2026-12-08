import { IconAlertTriangle } from "@tabler/icons-react";

type TextFieldProps = {
  label: string;
  name: string;
  type?: "text" | "password" | "email" | "tel" | "date";
  icon?: React.ReactNode; // shown inside the field, on the left
  defaultValue?: string | null;
  placeholder?: string;
  required?: boolean;
  readOnly?: boolean;
  autoComplete?: string; // helps phones fill it in: "tel", "email", "current-password", "new-password"
  error?: string | boolean; // a message shows in red under the field; `true` only turns the border red
  hint?: string; // grey help text under the field, hidden while there's an error
};

// A labelled input box (style guide: Field radius 10, red border + message on error, screen 34b).
export function TextField({
  label,
  name,
  type = "text",
  icon,
  defaultValue,
  placeholder,
  required,
  readOnly,
  autoComplete,
  error,
  hint,
}: TextFieldProps) {
  const id = `field-${name}`;
  const message = typeof error === "string" ? error : null;

  return (
    <div>
      <label htmlFor={id} className="text-caption font-bold">
        {label}
      </label>
      <span
        className={`rounded-field focus-within:border-blue relative mt-1 flex h-12 items-center gap-2 border-2 px-3 ${
          error ? "border-red" : "border-rule"
        } ${readOnly ? "bg-soft" : "bg-white"}`}
      >
        {icon && <span className="text-muted">{icon}</span>}
        <input
          id={id}
          name={name}
          type={type}
          defaultValue={defaultValue ?? undefined}
          placeholder={placeholder}
          required={required}
          readOnly={readOnly}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={message || hint ? `${id}-note` : undefined}
          className="text-meta placeholder:text-muted h-full min-w-0 flex-1 bg-transparent outline-none"
        />
      </span>
      {message ? (
        <p
          id={`${id}-note`}
          className="text-caption text-red mt-1.5 flex gap-1.5"
        >
          <IconAlertTriangle className="size-4 shrink-0" /> {message}
        </p>
      ) : (
        hint && (
          <p id={`${id}-note`} className="text-caption text-muted mt-1.5">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
