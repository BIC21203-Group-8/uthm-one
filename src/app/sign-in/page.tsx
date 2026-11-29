// Owner: Edmund · Design: screens 01 "Sign in" and 01b "wrong password"
import { IconAlertTriangle, IconLock, IconUser } from "@tabler/icons-react";
import Image from "next/image";

import { Button, TextField } from "~/shared/ui";
import { signInAction } from "./actions";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    // Fills exactly one screen: the photo takes whatever height the form doesn't need.
    // The photo runs edge to edge (no white bars on wide screens); the form stays phone-width.
    <main className="flex h-dvh flex-col bg-white">
      <div className="bg-blue relative min-h-36 flex-1 overflow-hidden">
        {/* "UTHM Entrance" by UTHM, Wikimedia Commons, CC BY-SA 3.0 */}
        <Image
          src="/images/campus.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          quality={85}
          className="object-cover object-[50%_65%]"
        />
        {/* Dark fade from the bottom so the white logo stands out */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 to-transparent" />
        {/* Logo lines up with the form's left edge, whatever the screen width */}
        <div className="absolute inset-x-0 bottom-9 mx-auto max-w-[430px] px-4">
          <Image
            src="/images/uthm-one-logo-white.png"
            alt="UTHM One"
            width={200}
            height={45}
          />
        </div>
      </div>

      {/* White sheet that overlaps the photo */}
      <div className="relative -mt-5 rounded-t-[20px] bg-white px-4 pt-5 pb-4">
        <div className="mx-auto max-w-[398px]">
          <h1 className="text-heading mb-4 font-extrabold">Sign in</h1>

          <form action={signInAction} className="space-y-3">
            <TextField
              label="Matric number"
              name="matricNo"
              icon={<IconUser className="size-5" />}
              defaultValue="AI230145"
              required
            />
            <div>
              <TextField
                label="Password"
                name="password"
                type="password"
                icon={<IconLock className="size-5" />}
                required
                error={!!error}
              />
              {error && (
                <p className="text-caption text-red mt-1.5 flex gap-1.5">
                  <IconAlertTriangle className="size-4 shrink-0" /> Wrong matric
                  number or password.
                </p>
              )}
            </div>

            <div className="text-caption flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="remember"
                  defaultChecked
                  className="accent-blue size-4"
                />
                Keep me signed in
              </label>
              <a href="#" className="text-blue font-bold">
                Forgot password?
              </a>
            </div>

            <Button type="submit">Sign in</Button>
          </form>

          <p className="text-caption text-muted pt-5 text-center">
            Universiti Tun Hussein Onn Malaysia
            <br />
            Same account as SMAP and Author
          </p>
        </div>
      </div>
    </main>
  );
}
