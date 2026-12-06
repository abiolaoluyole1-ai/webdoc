"use client";

import { Activity, LayoutGrid, Plus, ShieldCheck, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Phone-only bottom navigation for signed-in users. */
export default function TabBar({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  useEffect(() => {
    document.body.classList.add("has-tabbar");
    return () => document.body.classList.remove("has-tabbar");
  }, []);
  const tabs = [
    { href: "/dashboard", label: "Dashboard", Icon: LayoutGrid },
    { href: "/monitors", label: "Monitors", Icon: Activity },
    null,
    isAdmin ? { href: "/admin", label: "Admin", Icon: ShieldCheck } : { href: "/", label: "Home", Icon: Home },
  ];
  const isActive = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  return (
    <nav aria-label="App" className="md:hidden fixed inset-x-0 bottom-0 z-50 px-4" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto max-w-md grid grid-cols-4 items-center rounded-[28px] bg-forest px-2 py-2 shadow-[0_18px_40px_-12px_rgba(13,74,53,0.6)]">
        {tabs.map((t, i) =>
          t === null ? (
            <div key="new" className="grid place-items-center">
              <Link href="/new" aria-label="New checkup"
                className="-mt-9 grid place-items-center w-16 h-16 rounded-full bg-mint-400 text-forest border-[5px] border-bg shadow-glow active:scale-95 transition-transform">
                <Plus size={28} strokeWidth={2.6} />
              </Link>
            </div>
          ) : (
            <Link key={t.href} href={t.href} aria-current={isActive(t.href) ? "page" : undefined}
              className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 text-[11px] font-semibold transition-colors ${isActive(t.href) ? "text-mint-400" : "text-white/70"} ${i === 0 ? "" : ""}`}>
              <t.Icon size={21} strokeWidth={2.2} aria-hidden="true" />
              {t.label}
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}
