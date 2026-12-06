import Link from "next/link";
import { getViewer } from "@/lib/auth";
import Logo from "./Logo";
import NavLinks from "./NavLinks";
import TabBar from "./TabBar";
import UserMenu from "./UserMenu";

export default async function SiteHeader() {
  const viewer = await getViewer();
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between gap-4">
          <Link href={viewer ? "/dashboard" : "/"} aria-label="WebDoc home" className="rounded-xl"><Logo /></Link>
          {viewer ? (
            <div className="flex items-center gap-2">
              <NavLinks isAdmin={viewer.isAdmin} />
              <Link href="/new" className="btn btn-primary btn-sm hidden md:inline-flex">New checkup</Link>
              <UserMenu name={viewer.name} email={viewer.email} />
            </div>
          ) : (
            <nav className="flex items-center gap-1 sm:gap-2 text-sm font-semibold" aria-label="Main">
              <Link href="/#how" className="hidden md:inline-flex rounded-full px-3 py-2 text-ink-2 hover:bg-mint-50">How it works</Link>
              <Link href="/#features" className="hidden md:inline-flex rounded-full px-3 py-2 text-ink-2 hover:bg-mint-50">Features</Link>
              <Link href="/#monitoring" className="hidden md:inline-flex rounded-full px-3 py-2 text-ink-2 hover:bg-mint-50">Monitoring</Link>
              <Link href="/login" className="rounded-full px-3 py-2 text-ink-2 hover:bg-mint-50">Sign in</Link>
              <Link href="/login?mode=signup" className="btn btn-primary btn-sm">Get started</Link>
            </nav>
          )}
        </div>
      </header>
      {viewer && <TabBar isAdmin={viewer.isAdmin} />}
    </>
  );
}
