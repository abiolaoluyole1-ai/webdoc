"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLinks({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/monitors", label: "Monitors" },
    ...(isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];
  return (
    <nav className="hidden md:flex items-center gap-1 text-sm font-semibold mr-2" aria-label="Main">
      {links.map((l) => {
        const active = path === l.href || path.startsWith(`${l.href}/`);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}
            className={`rounded-full px-3.5 py-2 transition-colors ${active ? "bg-mint-50 text-forest" : "text-ink-2 hover:bg-mint-50"}`}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
