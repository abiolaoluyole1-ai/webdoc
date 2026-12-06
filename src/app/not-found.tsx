import { Compass } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="glow-hero min-h-[70vh]">
      <div className="mx-auto max-w-lg px-5 py-20">
        <div className="card-lg p-8 text-center">
          <span className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-mint-50 text-mint-600"><Compass size={26} /></span>
          <h1 className="text-2xl font-extrabold tracking-tight mt-5">We couldn&apos;t find that page</h1>
          <p className="mt-2 text-muted">It may have been deleted, or it belongs to another account.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Link href="/" className="btn btn-ghost">Go home</Link>
            <Link href="/new" className="btn btn-primary">Run a checkup</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
