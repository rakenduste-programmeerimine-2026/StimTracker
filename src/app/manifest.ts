import type { MetadataRoute } from "next";
import { THEME_COLOR } from "@/lib/theme";

// Web app manifest (/manifest.webmanifest): lets the user add StimTracker to
// the phone's home screen and open it like an app, without the browser bar.
// The middleware never redirects it, because the file has an extension.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StimTracker",
    short_name: "StimTracker",
    description: "Kofeiini ja nikotiini jälgija",
    lang: "et",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: THEME_COLOR.dark,
    theme_color: THEME_COLOR.dark,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // Android crops this to its own shape, so the logo sits well inside.
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
