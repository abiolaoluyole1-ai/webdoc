import ScanForm from "@/components/ScanForm";

const checks = [
  { label: "Speed", score: 92, tone: "vital" },
  { label: "SEO", score: 78, tone: "warn" },
  { label: "Accessibility", score: 64, tone: "warn" },
  { label: "Best practices", score: 100, tone: "vital" },
] as const;

const features = [
  { title: "Speed check", body: "Real load-time scores from Google's own testing engine, for mobile and desktop." },
  { title: "Google search basics", body: "Missing titles, weak descriptions, broken headings: everything that keeps a site off page one." },
  { title: "Broken links", body: "We follow every link we find and flag the ones that lead nowhere." },
  { title: "Accessibility", body: "Missing image text, low contrast and other things that lock people out." },
  { title: "Plain-English fixes", body: "Every problem comes with a short explanation and the exact fix, written by AI." },
  { title: "24/7 monitoring", body: "Add your site and we check it every 30 minutes. If it goes down, you get an email." },
];

function toneClass(t: string) {
  return t === "vital" ? "text-vital" : t === "warn" ? "text-warn" : "text-crit";
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 chart-grid opacity-40 pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-5 pt-16 pb-20 sm:pt-24 grid lg:grid-cols-[1.15fr_1fr] gap-14 items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-vital-deep mb-5">Website checkup · free</p>
            <h1 className="font-display text-5xl sm:text-7xl leading-[0.95] tracking-tight">
              Find out what&apos;s wrong with your website <em className="text-vital-deep">in seconds.</em>
            </h1>
            <p className="mt-6 text-lg text-ink-soft max-w-xl">
              Paste any address. WebDoc checks speed, Google search basics, broken links and accessibility,
              then tells you how to fix each problem in plain English.
            </p>
            <div className="mt-9 max-w-xl"><ScanForm /></div>
            <p className="mt-4 text-sm text-ink-soft">No sign-up needed for your first checkup.</p>
          </div>

          {/* Sample report card */}
          <div className="relative">
            <div className="rounded-3xl border border-ink bg-white p-6 shadow-[8px_8px_0_var(--ink)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-xs text-ink-soft">PATIENT</p>
                  <p className="font-mono text-sm">yourwebsite.com</p>
                </div>
                <span className="rounded-full bg-vital/10 text-vital-deep text-xs font-medium px-3 py-1">Stable</span>
              </div>
              <svg viewBox="0 0 400 80" className="w-full my-5" aria-hidden="true">
                <path
                  className="pulse-trace"
                  d="M0 50 H90 L105 50 L115 20 L130 72 L142 38 L152 50 H230 L242 50 L252 14 L266 74 L278 40 L288 50 H400"
                  fill="none" stroke="var(--vital)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
                />
              </svg>
              <div className="grid grid-cols-2 gap-3">
                {checks.map((c) => (
                  <div key={c.label} className="rounded-xl border border-line p-3">
                    <p className="text-xs text-ink-soft">{c.label}</p>
                    <p className={`font-mono text-3xl ${toneClass(c.tone)}`}>{c.score}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-paper p-3 text-sm">
                <p className="font-medium">⚠ 6 images have no description</p>
                <p className="text-ink-soft mt-1">Screen readers can&apos;t describe them. Add an <code className="font-mono">alt</code> text to each image.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-4xl sm:text-5xl">How it works</h2>
        <ol className="mt-10 grid md:grid-cols-3 gap-6">
          {[
            ["01", "Paste your address", "Type in any website. Yours, a client's, or a competitor's."],
            ["02", "We run the checkup", "WebDoc visits up to 25 pages and runs Google's speed test."],
            ["03", "Fix what matters", "Get a scored report with the most serious problems first."],
          ].map(([n, t, b]) => (
            <li key={n} className="border-t-2 border-ink pt-5">
              <p className="font-mono text-sm text-vital-deep">{n}</p>
              <p className="mt-2 text-xl font-medium">{t}</p>
              <p className="mt-2 text-ink-soft">{b}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-line bg-paper-2/60">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-4xl sm:text-5xl max-w-2xl">Everything a website needs checked, in one report</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line border border-line rounded-2xl overflow-hidden">
            {features.map((f) => (
              <div key={f.title} className="bg-paper p-6">
                <p className="text-lg font-medium">{f.title}</p>
                <p className="mt-2 text-ink-soft">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for + CTA */}
      <section className="mx-auto max-w-6xl px-5 py-20 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="font-display text-4xl sm:text-5xl">Made for people who build and own websites</h2>
          <ul className="mt-6 space-y-3 text-ink-soft">
            <li><span className="text-ink font-medium">Web designers:</span> hand clients a clean report with every launch.</li>
            <li><span className="text-ink font-medium">Business owners:</span> know your site is fast, findable and online.</li>
            <li><span className="text-ink font-medium">Agencies:</span> watch every client site from one dashboard.</li>
          </ul>
        </div>
        <div className="rounded-3xl bg-ink text-paper p-8">
          <p className="font-display text-3xl">Give your site a checkup now.</p>
          <div className="mt-6"><ScanForm size="sm" /></div>
        </div>
      </section>
    </>
  );
}
