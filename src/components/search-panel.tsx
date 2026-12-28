"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { inr } from "@/lib/format";
import { search, type SearchEntry } from "@/lib/search";
import type { MenuCategory } from "./header-client";
import { CloseIcon, SearchIcon } from "./icons";
import { ProductImage } from "./product-image";

let indexPromise: Promise<SearchEntry[]> | null = null;
const loadIndex = () => (indexPromise ??= fetch("/api/search-index").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { indexPromise = null; throw e; }));
const SHOWN = 8;

/** Fills the visible screen: the field stays put at the top and only the results scroll. */
export function SearchPanel({ onClose, categories }: { onClose: () => void; categories: MenuCategory[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { loadIndex().then(setIndex, () => setFailed(true)); }, []);
  const term = useDeferredValue(q).trim();
  const hits = useMemo(() => (index && term ? search(index, term) : []), [index, term]);
  const all = `/shop?q=${encodeURIComponent(q.trim())}`;
  const status = !term ? "" : failed ? "Suggestions did not load. Press Search to look through the shop." : !index ? "Loading products…" : !hits.length ? `Nothing matches “${term}”. Try a brand, a product type or your car’s model.` : "";

  return (
    <>
      <form role="search" className="shrink-0 border-b border-ink" onSubmit={(e) => { e.preventDefault(); if (!q.trim()) { input.current?.focus(); return; } onClose(); router.push(all); }}>
        <div className="wrap flex h-18 items-center gap-2 sm:gap-4 lg:h-24">
          <SearchIcon className="shrink-0 max-sm:hidden" />
          <input ref={input} data-autofocus type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } }}
            aria-label="Search products, brands or your car" placeholder="Product, brand or car"
            className="display min-w-0 self-stretch grow bg-transparent text-xl placeholder:text-steel focus:outline-none lg:text-2xl [&::-webkit-search-cancel-button]:hidden" />
          <button type="submit" className="btn btn-solid shrink-0 px-4 sm:px-5">Search</button>
          <button type="button" onClick={onClose} className="-mr-3 grid size-12 shrink-0 place-items-center" aria-label="Close search"><CloseIcon /></button>
        </div>
      </form>
      {/* Dragging the results puts the keyboard away, as it does in iPadOS's own search lists. */}
      <div data-results className="min-h-0 grow overflow-y-auto overscroll-contain" onTouchMove={() => { if (document.activeElement === input.current) input.current?.blur(); }}>
        <div className="wrap pt-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] lg:pt-8">
          <p role="status" className={status ? "py-2" : "sr-only"}>{status || (term ? `${hits.length} results` : "")}</p>
          {hits.length > 0 && (
            <>
              <ul className="grid md:grid-cols-2 md:gap-x-10">{hits.slice(0, SHOWN).map((h) => (
                <li key={h.slug} className="border-b border-line">
                  <Link href={`/shop/${h.slug}`} onClick={onClose} className="group flex items-center gap-4 py-2.5">
                    <span className="relative size-16 shrink-0 bg-concrete">{h.image && <ProductImage image={{ src: h.image, kind: h.kind, alt: "", width: 0, height: 0 }} sizes="96px" inset="p-1.5" />}</span>
                    <span className="min-w-0 grow"><span className="line-clamp-2 text-sm font-medium underline-offset-4 group-hover:underline">{h.title}</span><span className="block truncate text-xs text-steel">{h.variant ? `For ${h.variant}` : h.type}</span></span>
                    <span className="num shrink-0 text-sm">{h.price ? inr(h.price) : ""}</span>
                  </Link>
                </li>
              ))}</ul>
              <Link href={all} onClick={onClose} className="link mt-3 inline-flex min-h-12 items-center text-sm font-medium">See {hits.length === 1 ? "the result" : `all ${hits.length} results`}</Link>
            </>
          )}
          {!term && (
            <ul className="grid grid-cols-1 min-[360px]:grid-cols-2 min-[360px]:gap-x-8 lg:gap-x-16">{categories.map((c) => (
              <li key={c.slug} className="border-b border-line"><Link onClick={onClose} href={`/category/${c.slug}`} className="title flex min-h-14 items-center justify-between gap-3 text-lg underline-offset-4 hover:underline lg:min-h-16 lg:text-xl">{c.name}<span className="num font-sans text-sm tracking-normal text-steel">{c.count}</span></Link></li>
            ))}</ul>
          )}
        </div>
      </div>
    </>
  );
}
