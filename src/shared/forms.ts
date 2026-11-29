import type { ZodError } from "zod";

// What a server action sends back to its form, so the form can show errors or "Saved".
// See src/app/(app)/me/personal for the full example.
export type FormState = {
  ok: boolean; // true after a successful save
  message?: string; // one line for the whole form: "Saved" or "Something went wrong"
  errors?: Record<string, string>; // one message per field name: { phone: "Use a Malaysian number" }
  values?: Record<string, string>; // what was typed, so the fields keep it after a failed save
};

export const emptyFormState: FormState = { ok: false };

// Turns zod's errors into { fieldName: "first message for that field" }.
export function fieldErrors(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= issue.message;
  }
  return errors;
}

// The text fields of a form as a plain object. Leave out passwords: never send them back.
export function formValues(
  formData: FormData,
  except: string[] = [],
): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (
      typeof value === "string" &&
      !key.startsWith("$") &&
      !except.includes(key)
    )
      values[key] = value;
  }
  return values;
}
