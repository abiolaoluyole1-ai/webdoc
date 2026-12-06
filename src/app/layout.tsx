import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PageTracker from "@/components/PageTracker";


export const metadata: Metadata = {
  title: { default: "WebDoc: a checkup for any website", template: "%s · WebDoc" },
  description:
    "Paste a website address and get a full health report in seconds: speed, SEO, broken links and accessibility, with plain-English fixes.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${GeistSans.variable} ${GeistMono.variable} antialiased min-h-screen flex flex-col`}>
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <PageTracker />
      </body>
    </html>
  );
}
