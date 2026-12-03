import type { MetadataRoute } from "next";

// PWA manifest only (installable to home screen). No service worker / offline support.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UTHM One",
    short_name: "UTHM One",
    description: "Your UTHM student portal",
    start_url: "/home",
    display: "standalone",
    background_color: "#F5F5FA",
    theme_color: "#2E3191",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml" },
      {
        src: "/icons/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
