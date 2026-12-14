import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { Albert_Sans } from "next/font/google";
import { headers } from "next/headers";

import { I18nProvider } from "~/shared/i18n/client";
import { ms } from "~/shared/i18n/ms";
import { MotionProvider } from "~/shared/motion/MotionProvider";
import { getLang, getT } from "~/shared/i18n/server";
import { getPrefs } from "~/shared/prefs";
import { PrefsProvider } from "~/shared/prefs-client";

export const metadata: Metadata = {
  title: "UTHM One",
  description: "Your UTHM student portal",
  appleWebApp: { capable: true, title: "UTHM One" },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

// On iPhone and iPad, Safari zooms the page in whenever a text box smaller than 16px gets focus,
// and leaves it zoomed. maximum-scale=1 stops that, and iOS still lets people pinch to zoom.
// Android would block pinch zoom with it, so it is only sent to Apple devices (desktop Safari
// ignores the viewport tag).
export async function generateViewport(): Promise<Viewport> {
  const userAgent = (await headers()).get("user-agent") ?? "";
  const apple = /iPhone|iPad|iPod|Macintosh/.test(userAgent);
  return {
    themeColor: "#123B86",
    width: "device-width",
    initialScale: 1,
    ...(apple ? { maximumScale: 1 } : {}),
  };
}

const albertSans = Albert_Sans({
  subsets: ["latin"],
  variable: "--font-albert-sans",
});

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [lang, prefs, t] = await Promise.all([getLang(), getPrefs(), getT()]);

  return (
    <html
      lang={lang}
      className={albertSans.variable}
      data-text={prefs.textSize}
      data-contrast={prefs.highContrast ? "high" : undefined}
      data-motion={prefs.reduceMotion ? "reduce" : undefined}
      data-saver={prefs.dataSaver ? "on" : undefined}
    >
      <body>
        <a href="#main" className="skip-link">
          {t("Skip to main content")}
        </a>
        <I18nProvider lang={lang} dict={lang === "ms" ? ms : null}>
          <PrefsProvider prefs={prefs}>
            <MotionProvider>{children}</MotionProvider>
          </PrefsProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
