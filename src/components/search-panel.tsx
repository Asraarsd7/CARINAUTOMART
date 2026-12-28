"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { inr } from "@/lib/format";
import { search, type SearchEntry } from "@/lib/search";
import { CloseIcon, SearchIcon } from "./icons";
import { ProductImage } from "./product-image";

let indexPromise: Promise<SearchEntry[]> | null = null;
const loadIndex = () => (indexPromise ??= fetch("/api/search-index").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { indexPromise = null; throw e; }));

export function SearchPanel({ onClose, popular }: { onClose: () => void; popular: { name: string; slug: string }[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { loadIndex().then(setIndex, () => setFailed(true)); }, []);
  const deferred = useDeferredValue(q);
  const hits = useMemo(() => (index && deferred.trim() ? search(index, deferred) : []), [index, deferred]);
  const all = `/shop?q=${encodeURIComponent(q.trim())}`;

  return (
    <div className="flex h-full max-h-[inherit] flex-col">
      <form role="search" className="flex shrink-0 items-center border-b border-line pl-5" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { onClose(); router.push(all); } }}>
        <SearchIcon className="shrink-0 text-steel" />
        <input autoFocus type="search" enterKeyHint="search" aria-label="Search products, brands or your car" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } }} placeholder="Product, brand or car" autoComplete="off"
          className="h-16 min-w-0 grow bg-transparent px-4 text-lg placeholder:text-steel focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
        <button type="button" onClick={onClose} className="grid size-16 shrink-0 place-items-center" aria-label="Close search"><CloseIcon /></button>
      </form>
      <div className="overflow-y-auto overscroll-contain" aria-live="polite">
        {!deferred.trim() && (
          <div className="p-5">
            <p className="text-sm text-steel">Browse a category</p>
            <ul className="mt-3 flex flex-wrap gap-2">{popular.map((c) => <li key={c.slug}><Link className="btn btn-line" onClick={onClose} href={`/category/${c.slug}`}>{c.name}</Link></li>)}</ul>
          </div>
        )}
        {failed && deferred.trim() && <p className="p-5">Suggestions did not load. Press Enter to search the shop.</p>}
        {index && deferred.trim() && !hits.length && <p className="p-5">Nothing matches “{deferred.trim()}”. Try a brand, a product type or your car&rsquo;s model.</p>}
        {hits.length > 0 && (
          <>
            <ul>{hits.slice(0, 7).map((h) => (
              <li key={h.slug} className="border-b border-line">
                <Link href={`/shop/${h.slug}`} onClick={onClose} className="flex items-center gap-4 px-5 py-2.5 hover:bg-concrete">
                  <span className="relative size-14 shrink-0 bg-white">{h.image && <ProductImage image={{ src: h.image, kind: h.kind, alt: "", width: 0, height: 0 }} sizes="96px" inset="p-1" />}</span>
                  <span className="min-w-0 grow"><span className="block truncate text-sm font-semibold">{h.title}</span><span className="block truncate text-xs text-steel">{h.variant ? `For ${h.variant}` : h.type}</span></span>
                  <span className="num shrink-0 text-sm font-semibold">{h.price ? inr(h.price) : ""}</span>
                </Link>
              </li>
            ))}</ul>
            <Link href={all} onClick={onClose} className="block p-5 text-sm font-semibold underline underline-offset-4">See {hits.length === 1 ? "the result" : `all ${hits.length} results`}</Link>
          </>
        )}
      </div>
    </div>
  );
}
