"use client";
import { useEffect, useState } from "react";
import { useCart } from "./client-store";
import type { Quote } from "./pricing";

export type ServerQuote = Quote & { canPayOnline: boolean };

/** Prices always come from the server. The browser only holds slugs and quantities. */
export function useQuote() {
  const { lines, replace } = useCart();
  const key = JSON.stringify(lines);
  const [state, setState] = useState<{ key: string; quote: ServerQuote } | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [notices, setNotices] = useState<string[]>([]);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const items = JSON.parse(key) as { slug: string; quantity: number }[];
    if (!items.length) return;
    const ctl = new AbortController();
    fetch("/api/cart/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }), signal: ctl.signal })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<ServerQuote>; })
      .then((quote) => {
        const settled = quote.lines.map(({ slug, quantity }) => ({ slug, quantity }));
        setState({ key: JSON.stringify(settled), quote });
        setFailedKey(null);
        if (quote.issues.length) { setNotices(quote.issues.map((i) => i.message)); replace(settled); }
      })
      .catch((e) => { if (e.name !== "AbortError") setFailedKey(key); });
    return () => ctl.abort();
  }, [key, replace, attempt]);
  return { lines, quote: lines.length ? (state?.quote ?? null) : null, stale: state?.key !== key, failed: failedKey === key, notices, retry: () => setAttempt((n) => n + 1) };
}
