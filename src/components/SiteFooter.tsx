"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";

const APP_ROUTES = ["/dashboard", "/monitors", "/admin", "/new", "/compare"];

export default function SiteFooter() {
  const path = usePathname();
  // signed-in app screens feel like an app: no marketing footer
  if (APP_ROUTES.some((r) => path === r || path.startsWith(`${r}/`))) return <div className="h-16" aria-hidden="true" />;
  return (
    <footer className="mt-24 border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-5 py-12 grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-muted max-w-xs">A free health checkup for any website: speed, Google search, broken links and accessibility, with fixes in plain English.</p>
        </div>
        <div className="text-sm">
          <p className="font-bold mb-3">Product</p>
          <ul className="space-y-2 text-muted">
            <li><Link href="/new" className="hover:text-ink">Run a checkup</Link></li>
            <li><Link href="/#monitoring" className="hover:text-ink">24/7 monitoring</Link></li>
            <li><Link href="/login?mode=signup" className="hover:text-ink">Create free account</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-bold mb-3">Built by</p>
          <p className="text-muted">Abiola Oluyole · IBlox</p>
          <p className="text-muted mt-1">Next.js · Supabase · Vercel · Gemini</p>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-muted">© 2026 WebDoc by IBlox. Free to use.</p>
      </div>
    </footer>
  );
}
