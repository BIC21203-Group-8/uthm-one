// Owner: Edmund · Design: screens 01 "Sign in" and 01b "wrong password"
import Image from "next/image";

import { Photo } from "~/shared/ui/Photo";
import { SignInForm } from "./_components/SignInForm";

import { getLang, getT } from "~/shared/i18n/server";
import { setDeviceLanguageAction } from "./actions";
// White wordmark: over the photo on phones, above the card on wider screens
const logo = (
  <Image
    src="/images/uthm-one-logo-white.png"
    alt="UTHM One"
    width={491}
    height={111}
    priority
    className="h-auto w-[min(62vw,240px)] drop-shadow-md md:w-[280px]"
  />
);

export default async function SignInPage() {
  const t = await getT();
  const lang = await getLang();

  return (
    // Phone: the white sheet is only as tall as the form; the photo above fills whatever height is left,
    // so there is no empty gap under the button on tall phones (and it scrolls on very short ones).
    // Tablet/desktop: the photo fills the screen and the form sits in a centred card.
    <main
      id="main"
      tabIndex={-1}
      className="relative flex min-h-dvh flex-col bg-white outline-none md:items-center md:justify-center md:px-6 md:py-10"
    >
      <div className="bg-blue relative min-h-44 flex-1 overflow-hidden md:fixed md:inset-0">
        {/* "UTHM Entrance" by UTHM, Wikimedia Commons, CC BY-SA 3.0 */}
        <Photo
          src="/images/campus.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          quality={85}
          className="object-cover object-[50%_60%]"
        />
        {/* Light dim over the whole photo, darker towards the bottom so the white logo stands out */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/15 to-black/65 md:bg-black/45 md:bg-none" />
        <div className="absolute inset-x-0 bottom-10 px-6 md:hidden">
          {logo}
        </div>
      </div>

      <form
        action={setDeviceLanguageAction}
        aria-label={t("Language")}
        className="absolute top-4 right-4 z-20 flex rounded-full bg-black/40 p-1 text-sm font-bold text-white"
      >
        {(
          [
            ["en", "English"],
            ["ms", "Bahasa Melayu"],
          ] as const
        ).map(([code, label]) => (
          <button
            key={code}
            type="submit"
            name="language"
            value={code}
            lang={code}
            aria-pressed={lang === code}
            className={`rounded-full px-3 py-1.5 ${
              lang === code ? "text-blue bg-white" : ""
            }`}
          >
            {label}
          </button>
        ))}
      </form>

      <div className="relative mb-6 hidden md:block">{logo}</div>

      {/* White sheet that overlaps the photo (a floating card on wider screens) */}
      <div className="relative z-10 -mt-6 rounded-t-3xl bg-white px-6 pt-7 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:mt-0 md:w-full md:max-w-[420px] md:rounded-3xl md:p-8 md:shadow-2xl">
        <h1 className="text-page-title mb-6 font-extrabold">{t("Sign in")}</h1>

        <SignInForm />

        <p className="text-caption text-muted pt-6 text-center">
          {t("Universiti Tun Hussein Onn Malaysia")}
        </p>
      </div>
    </main>
  );
}
