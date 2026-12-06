import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://iblox-webdoc.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/dashboard", "/monitors", "/report/", "/r/", "/compare"] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
