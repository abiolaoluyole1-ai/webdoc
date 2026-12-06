export const UA = "Mozilla/5.0 (compatible; WebDocBot/1.0; +https://iblox-webdoc.vercel.app)";

export async function timedFetch(url: string, opts: RequestInit & { timeoutMs?: number } = {}) {
  const { timeoutMs = 10000, ...init } = opts;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  const start = Date.now();
  try {
    const res = await fetch(url, {
      redirect: "follow",
      ...init,
      signal: ctrl.signal,
      headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml,*/*;q=0.8", ...(init.headers || {}) },
    });
    return { res, ms: Date.now() - start };
  } finally {
    clearTimeout(t);
  }
}

/** Runs async tasks with a concurrency limit. */
export async function pool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx]);
    }
  });
  await Promise.all(workers);
  return out;
}
