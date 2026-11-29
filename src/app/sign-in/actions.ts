"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

import { signIn } from "~/server/auth";

export async function signInAction(formData: FormData) {
  try {
    await signIn("credentials", {
      matricNo: formData.get("matricNo"),
      password: formData.get("password"),
      redirectTo: "/home",
    });
  } catch (error) {
    if (error instanceof AuthError) redirect("/sign-in?error=1");
    throw error; // a successful sign-in "throws" a redirect to /home; let it through
  }
}
