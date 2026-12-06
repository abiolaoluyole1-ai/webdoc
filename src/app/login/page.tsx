import { BellRing, CheckCircle2, Share2, TrendingUp } from "lucide-react";
import { redirect } from "next/navigation";
import { getViewer, safeNext } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; mode?: string; demo?: string }> }) {
  const { next, error, mode, demo } = await searchParams;
  const viewer = await getViewer();
  if (viewer) redirect(safeNext(next));
  return (
    <section className="glow-hero min-h-[85vh]">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="hidden lg:block rise">
          <p className="eyebrow">Free account</p>
          <h1 className="h-display text-5xl mt-3">Keep every checkup. Watch your sites 24/7.</h1>
          <ul className="mt-8 space-y-5">
            {[
              [TrendingUp, "Track progress", "Every checkup is saved, with before-and-after comparisons."],
              [BellRing, "Downtime alerts", "Get an email when a site goes down, and again when it's back."],
              [Share2, "Share with clients", "Send a clean public report link in one tap."],
            ].map(([Icon, t, b]) => {
              const I = Icon as typeof TrendingUp;
              return (
                <li key={t as string} className="flex gap-4">
                  <span className="grid place-items-center shrink-0 w-12 h-12 rounded-2xl bg-white shadow-soft text-mint-600"><I size={21} /></span>
                  <div><p className="font-bold">{t as string}</p><p className="text-muted text-sm mt-0.5">{b as string}</p></div>
                </li>
              );
            })}
          </ul>
          <p className="mt-8 text-sm text-muted inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-mint-500" /> Free forever · no card needed</p>
        </div>
        <div className="w-full max-w-md mx-auto lg:ml-auto">
          <LoginForm next={safeNext(next)} initialError={error ?? null} initialMode={mode === "signup" ? "signup" : "signin"} autoDemo={demo === "1"} />
        </div>
      </div>
    </section>
  );
}
