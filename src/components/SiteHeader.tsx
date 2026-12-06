import Link from "next/link";
import { getViewer } from "@/lib/auth";
import Logo from "./Logo";

export default async function SiteHeader() {
  const viewer = await getViewer();
  return (
    <header className="border-b border-line bg-paper/90 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
        <Link href="/" aria-label="WebDoc home"><Logo /></Link>
        <nav className="flex items-center gap-4 sm:gap-6 text-sm text-ink-soft">
          {viewer ? (
            <>
              <Link href="/dashboard" className="hover:text-ink">Dashboard</Link>
              {viewer.isAdmin && <Link href="/admin" className="hover:text-ink">Admin</Link>}
              <form action="/auth/signout" method="post">
                <button className="rounded-full border border-ink px-4 py-1.5 text-ink hover:bg-ink hover:text-paper transition-colors">Sign out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/#how" className="hidden sm:inline hover:text-ink">How it works</Link>
              <Link href="/#features" className="hidden sm:inline hover:text-ink">Features</Link>
              <Link href="/login" className="rounded-full border border-ink px-4 py-1.5 text-ink hover:bg-ink hover:text-paper transition-colors">Sign in</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
