import {
  Accessibility, ArrowRight, BellRing, Bot, CheckCircle2, Gauge, Link2Off, Search, Share2, ShieldCheck, Sparkles, TrendingUp, Zap,
} from "lucide-react";
import Link from "next/link";
import ScanForm from "@/components/ScanForm";
import ScoreRing from "@/components/ScoreRing";
import { getPublicStats } from "@/lib/publicStats";

const features = [
  { Icon: Gauge, title: "Speed test", body: "Real load-time scores from Google's own testing engine, measured on a phone." },
  { Icon: Search, title: "Google search basics", body: "Titles, descriptions, headings and sitemaps: everything that keeps a site off page one." },
  { Icon: Link2Off, title: "Broken links", body: "We follow every link we find and flag the ones that lead nowhere." },
  { Icon: Accessibility, title: "Accessibility", body: "Missing image text, unlabeled forms and other things that lock people out." },
  { Icon: Sparkles, title: "Plain-English fixes", body: "Every problem comes with a short, clear fix written by AI. No jargon." },
  { Icon: BellRing, title: "24/7 monitoring", body: "We check your site every 30 minutes and email you the moment it goes down." },
];

function fmt(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const stats = await getPublicStats();

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden glow-hero">
        <div className="absolute inset-0 dot-grid opacity-40 [mask-image:radial-gradient(70%_60%_at_50%_30%,black,transparent)] pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-5 pt-12 pb-16 sm:pt-20 lg:pb-28 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-14 items-center">
          <div className="rise min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-mint-100 px-3 py-1.5 text-xs font-bold text-forest shadow-soft">
              <span className="w-2 h-2 rounded-full bg-mint-500" /> Free website checkup · no sign-up
            </span>
            <h1 className="h-display mt-6 text-[2.6rem] sm:text-6xl lg:text-[4.2rem] text-ink">
              Find out what&apos;s wrong with your website <span className="text-mint-500">in seconds.</span>
            </h1>
            <p className="mt-5 text-lg text-muted max-w-xl leading-relaxed">
              Paste any address. WebDoc checks speed, Google search basics, broken links and accessibility, then tells you how to fix each problem in plain English.
            </p>
            <div id="check" className="mt-8 max-w-xl scroll-mt-28"><ScanForm autoFocus={false} /></div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={16} className="text-mint-500" /> Results in ~30 seconds</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={16} className="text-mint-500" /> Up to 25 pages checked</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={16} className="text-mint-500" /> 100% free</span>
            </div>
            <Link href="/login?demo=1" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-forest hover:text-mint-600">
              Or explore the demo dashboard <ArrowRight size={16} />
            </Link>
          </div>

          {/* Product collage */}
          <div className="relative h-[500px] hidden lg:block" aria-hidden="true">
            <div className="absolute left-0 top-10 w-[272px] card-lg p-6 float-a">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">yourwebsite.com</p>
                <span className="badge badge-ok">Healthy</span>
              </div>
              <div className="mt-4 flex justify-center"><ScoreRing score={92} size={150} /></div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                {[["Speed", 94], ["SEO", 100], ["Access.", 88], ["Links", 100]].map(([l, v]) => (
                  <div key={l} className="rounded-xl bg-mint-50 px-3 py-2 flex justify-between font-semibold"><span className="text-muted">{l}</span><span className="tnum">{v}</span></div>
                ))}
              </div>
            </div>
            <div className="absolute right-0 top-0 w-[236px] card-lg p-4 float-b z-10">
              <div className="flex items-center gap-2 text-xs font-bold text-mint-600"><Sparkles size={15} /> AI fix</div>
              <p className="mt-2 text-sm font-semibold">6 images have no alt text</p>
              <p className="mt-1 text-xs text-muted leading-relaxed">Add a short description to each image so screen readers and Google understand it: <code className="font-mono text-forest">alt=&quot;Red sneakers&quot;</code></p>
            </div>
            <div className="absolute right-0 top-[196px] w-[236px] rounded-[24px] glow-dark text-white p-4 shadow-glow float-c z-10">
              <div className="flex items-center gap-2 text-xs font-bold text-mint-200"><Zap size={15} /> Loading on a phone</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div><p className="text-[11px] text-white/60">First paint</p><p className="text-xl font-extrabold tnum">0.9s</p></div>
                <div><p className="text-[11px] text-white/60">Main content</p><p className="text-xl font-extrabold tnum">1.4s</p></div>
              </div>
              <svg viewBox="0 0 200 40" className="mt-3 w-full"><path className="pulse-trace" d="M0 28 L30 24 L55 26 L80 14 L105 18 L130 8 L160 12 L200 4" fill="none" stroke="#34cf8b" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </div>
            <div className="absolute left-8 bottom-0 w-[290px] card-lg p-4 flex items-center gap-3 float-b z-20">
              <span className="grid place-items-center w-11 h-11 rounded-2xl bg-crit-bg text-crit"><BellRing size={20} /></span>
              <div className="min-w-0">
                <p className="text-sm font-bold">shop.example.com is down</p>
                <p className="text-xs text-muted">Email sent · 2 min ago</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REAL NUMBERS */}
      {stats && stats.scans > 0 && (
        <section className="mx-auto max-w-6xl px-5 -mt-8 relative z-10">
          <div className="card-lg grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-line">
            {[
              ["Checkups run", fmt(stats.scans)],
              ["Pages examined", fmt(stats.pages)],
              ["AI fixes written", fmt(stats.fixes)],
              ["Sites watched now", fmt(stats.monitors)],
            ].map(([label, value], i) => (
              <div key={label} className={`p-6 text-center ${i === 1 ? "border-t-0" : ""}`}>
                <p className="text-3xl font-extrabold tracking-tight tnum">{value}</p>
                <p className="text-sm text-muted mt-1">{label}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-muted mt-3">Live numbers from WebDoc&apos;s database</p>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section id="how" className="mx-auto max-w-6xl px-5 pt-24 scroll-mt-20">
        <p className="eyebrow">How it works</p>
        <h2 className="h-section text-4xl sm:text-5xl mt-3 max-w-2xl">Three steps. Thirty seconds. One clear report.</h2>
        <ol className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            [Search, "Paste your address", "Yours, a client's or a competitor's. No account needed for the first checkup."],
            [Gauge, "We run the checkup", "WebDoc visits up to 25 pages, tests every link and runs Google's speed test."],
            [Sparkles, "Fix what matters", "Get a scored report with the most serious problems first, each with a plain-English fix."],
          ].map(([Icon, title, body], i) => {
            const I = Icon as typeof Search;
            return (
              <li key={title as string} className="card p-7 relative">
                <span className="absolute top-6 right-6 text-5xl font-extrabold text-mint-50 tnum select-none">0{i + 1}</span>
                <span className="grid place-items-center w-12 h-12 rounded-2xl bg-mint-50 text-mint-600"><I size={22} /></span>
                <p className="mt-5 text-lg font-bold">{title as string}</p>
                <p className="mt-2 text-muted leading-relaxed">{body as string}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-6xl px-5 pt-24 scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Everything in one report</p>
            <h2 className="h-section text-4xl sm:text-5xl mt-3 max-w-xl">Like a doctor&apos;s visit, for your website</h2>
          </div>
          <p className="text-muted max-w-sm">Every report is scored out of 100 and sorted from critical to minor, so you always know what to fix first.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ Icon, title, body }) => (
            <div key={title} className="card p-7 group hover:shadow-card hover:-translate-y-0.5 transition">
              <span className="grid place-items-center w-12 h-12 rounded-2xl bg-mint-50 text-mint-600 group-hover:bg-mint-500 group-hover:text-white transition-colors"><Icon size={22} /></span>
              <p className="mt-5 text-lg font-bold">{title}</p>
              <p className="mt-2 text-muted leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* MONITORING + ACCOUNT */}
      <section id="monitoring" className="mx-auto max-w-6xl px-5 pt-24 scroll-mt-20">
        <div className="rounded-[32px] glow-dark text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center overflow-hidden">
          <div>
            <p className="eyebrow text-mint-200">Free account</p>
            <h2 className="h-section text-4xl sm:text-5xl mt-3">Keep watch, even while you sleep</h2>
            <ul className="mt-7 space-y-4">
              {[
                [BellRing, "Downtime alerts", "Checks every 30 minutes, with an email the moment it goes down and when it's back."],
                [TrendingUp, "History & before-and-after", "See if your score is going up, and exactly what you fixed."],
                [Share2, "Share with clients", "Send a clean public report link and see how many times it's opened."],
              ].map(([Icon, t, b]) => {
                const I = Icon as typeof BellRing;
                return (
                  <li key={t as string} className="flex gap-4">
                    <span className="grid place-items-center shrink-0 w-11 h-11 rounded-2xl bg-white/10 text-mint-200"><I size={20} /></span>
                    <div><p className="font-bold">{t as string}</p><p className="text-white/70 text-sm mt-0.5">{b as string}</p></div>
                  </li>
                );
              })}
            </ul>
            <Link href="/login?mode=signup" className="btn btn-mint mt-8">Create free account <ArrowRight size={18} /></Link>
          </div>
          <div className="relative" aria-hidden="true">
            <div className="rounded-[24px] bg-white text-ink p-5 shadow-glow">
              <div className="flex items-center justify-between">
                <p className="font-bold">yourwebsite.com</p>
                <span className="badge badge-ok"><span className="w-1.5 h-1.5 rounded-full bg-mint-500" /> Up</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[["24h", "100%"], ["7 days", "99.9%"], ["Avg", "312ms"]].map(([l, v]) => (
                  <div key={l} className="rounded-2xl bg-mint-50 py-3"><p className="text-lg font-extrabold tnum">{v}</p><p className="text-[11px] text-muted font-semibold">{l}</p></div>
                ))}
              </div>
              <svg viewBox="0 0 300 80" className="mt-4 w-full">
                <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12b371" stopOpacity="0.25" /><stop offset="1" stopColor="#12b371" stopOpacity="0" /></linearGradient></defs>
                <path d="M0 50 C30 40 50 55 80 45 S130 30 160 38 S220 20 250 28 S290 22 300 18 V80 H0Z" fill="url(#area)" />
                <path d="M0 50 C30 40 50 55 80 45 S130 30 160 38 S220 20 250 28 S290 22 300 18" fill="none" stroke="#12b371" strokeWidth="2.5" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-3xl px-5 pt-24 text-center">
        <span className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-mint-50 text-mint-600"><ShieldCheck size={26} /></span>
        <h2 className="h-section text-4xl sm:text-5xl mt-5">Give your site a checkup now</h2>
        <p className="mt-3 text-muted">It&apos;s free, it takes about 30 seconds, and you don&apos;t need an account.</p>
        <div className="mt-8 max-w-xl mx-auto"><ScanForm size="lg" /></div>
        <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted"><Bot size={16} /> Fixes written by Google Gemini · Speed data from Google PageSpeed</p>
      </section>
    </>
  );
}
