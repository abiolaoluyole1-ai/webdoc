import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line mt-24">
      <div className="mx-auto max-w-6xl px-5 py-10 flex flex-col sm:flex-row gap-4 sm:items-center justify-between text-sm text-ink-soft">
        <Logo />
        <p>Built by Abiola Oluyole · Next.js, Supabase &amp; Vercel</p>
      </div>
    </footer>
  );
}
