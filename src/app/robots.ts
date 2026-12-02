import type { MetadataRoute } from "next";

// /robots.txt — the app holds personal data behind a login, so search
// engines are asked to stay out entirely. (The middleware does not run for
// .txt files, so this answers signed-out visitors too.)
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
