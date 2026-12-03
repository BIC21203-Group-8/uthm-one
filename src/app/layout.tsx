import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { Albert_Sans } from "next/font/google";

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

export const viewport: Viewport = {
  themeColor: "#123B86",
  width: "device-width",
  initialScale: 1,
};

const albertSans = Albert_Sans({
  subsets: ["latin"],
  variable: "--font-albert-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={albertSans.variable}>
      <body>{children}</body>
    </html>
  );
}
