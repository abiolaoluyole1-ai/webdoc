import { redirect } from "next/navigation";
import { getViewer, safeNext } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const viewer = await getViewer();
  if (viewer) redirect(safeNext(next));
  return (
    <section className="mx-auto max-w-md px-5 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-vital-deep text-center">Free account</p>
      <h1 className="font-display text-5xl text-center mt-3">Keep your checkups</h1>
      <p className="mt-3 text-center text-ink-soft">Save reports, compare scans over time, share links with clients and watch your sites around the clock.</p>
      <LoginForm next={safeNext(next)} initialError={error ?? null} />
    </section>
  );
}
