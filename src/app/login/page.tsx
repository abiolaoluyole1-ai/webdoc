import Link from "next/link";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md px-5 py-24 text-center">
      <h1 className="font-display text-5xl">Sign in</h1>
      <p className="mt-4 text-ink-soft">Accounts arrive in Phase 4. You can already run a checkup without one.</p>
      <Link href="/" className="inline-block mt-8 rounded-full border border-ink px-5 py-2 hover:bg-ink hover:text-paper">Back home</Link>
    </section>
  );
}
