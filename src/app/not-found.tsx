import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-soft">404</p>
      <h1 className="font-display text-5xl mt-3">Nothing here</h1>
      <p className="mt-4 text-ink-soft">This page or report doesn&apos;t exist, or it belongs to someone else.</p>
      <Link href="/" className="inline-block mt-8 rounded-full border border-ink px-5 py-2 hover:bg-ink hover:text-paper">Go home</Link>
    </section>
  );
}
