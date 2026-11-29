// Owner: Edmund · Design: screens 01 "Sign in" and 01b "wrong password"
import Image from "next/image";

import { AlertIcon, Button, LockIcon, TextField, UserIcon } from "~/shared/ui";
import { signInAction } from "./actions";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    // Fills exactly one screen: the photo takes whatever height the form doesn't need.
    <main className="mx-auto flex h-dvh max-w-[430px] flex-col bg-white">
      <div className="relative min-h-36 flex-1">
        <Image src="/images/campus.jpg" alt="" fill priority quality={90} className="object-cover" />
        {/* Dark fade from the bottom so the white logo stands out */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 to-transparent" />
        <Image
          src="/images/uthm-one-logo-white.png"
          alt="UTHM One"
          width={200}
          height={45}
          className="absolute bottom-9 left-4"
        />
      </div>

      {/* White sheet that overlaps the photo */}
      <div className="relative -mt-5 rounded-t-[20px] bg-white px-4 pt-5 pb-4">
        <h1 className="mb-4 text-heading font-extrabold">Sign in</h1>

        <form action={signInAction} className="space-y-3">
          <TextField label="Matric number" name="matricNo" icon={<UserIcon className="size-5" />} defaultValue="AI230145" required />
          <div>
            <TextField label="Password" name="password" type="password" icon={<LockIcon className="size-5" />} required error={!!error} />
            {error && (
              <p className="mt-1.5 flex gap-1.5 text-caption text-red">
                <AlertIcon className="size-4 shrink-0" /> Wrong matric number or password.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-caption">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="remember" defaultChecked className="size-4 accent-blue" />
              Keep me signed in
            </label>
            <a href="#" className="font-bold text-blue">
              Forgot password?
            </a>
          </div>

          <Button type="submit">Sign in</Button>
        </form>

        <p className="pt-5 text-center text-caption text-muted">
          Universiti Tun Hussein Onn Malaysia
          <br />
          Same account as SMAP and Author
        </p>
      </div>
    </main>
  );
}
