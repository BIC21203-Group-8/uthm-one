"use server";

import { AuthError } from "next-auth";

import { signIn } from "~/server/auth";
import { formValues, type FormState } from "~/shared/forms";

// useActionState calls this with what it returned last time (unused here) and the form's data.
export async function signInAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    await signIn("credentials", {
      matricNo: formData.get("matricNo"),
      password: formData.get("password"),
      redirectTo: "/home",
    });
  } catch (error) {
    // Wrong details: answer the form instead of redirecting back to /sign-in?error=1.
    if (error instanceof AuthError) {
      return {
        ok: false,
        message: "Wrong matric number or password.",
        values: formValues(formData, ["password"]), // keep the matric number they typed
      };
    }
    throw error; // a successful sign-in "throws" a redirect to /home; let it through
  }
  return { ok: true };
}
