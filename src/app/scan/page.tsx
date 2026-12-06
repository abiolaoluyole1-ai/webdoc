import Link from "next/link";

export const metadata = { title: "Checkup" };

export default async function ScanPage({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const { url } = await searchParams;
  return (
    <section className="mx-auto max-w-2xl px-5 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-vital-deep">Coming in the next update</p>
      <h1 className="font-display text-5xl mt-4">The scanner is being wired up</h1>
      {url && <p className="mt-4 font-mono text-ink-soft break-all">{url}</p>}
      <p className="mt-4 text-ink-soft">Full checkups go live in Phase 2. Check back soon.</p>
      <Link href="/" className="inline-block mt-8 rounded-full border border-ink px-5 py-2 hover:bg-ink hover:text-paper">Back home</Link>
    </section>
  );
}
