import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PageTracker from "@/components/PageTracker";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://iblox-webdoc.vercel.app";
const TITLE = "WebDoc: a free checkup for any website";
const DESC = "Paste a website address and get a full health report in seconds: speed, SEO, broken links and accessibility, with plain-English AI fixes and 24/7 uptime monitoring.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: "%s · WebDoc" },
  description: DESC,
  applicationName: "WebDoc",
  authors: [{ name: "Abiola Oluyole (IBlox)" }],
  creator: "IBlox",
  keywords: ["website checker", "website health check", "SEO audit", "site speed test", "broken link checker", "accessibility checker", "uptime monitoring", "free website audit"],
  openGraph: { type: "website", siteName: "WebDoc", url: SITE, title: TITLE, description: "Speed, SEO, broken links and accessibility, with plain-English fixes.", locale: "en_US" },
  twitter: { card: "summary_large_image", title: TITLE, description: "Speed, SEO, broken links and accessibility, with plain-English fixes." },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0d4a35", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${GeistMono.variable} antialiased min-h-screen flex flex-col`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] btn btn-primary">Skip to content</a>
        <SiteHeader />
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter />
        <PageTracker />
      </body>
    </html>
  );
}
