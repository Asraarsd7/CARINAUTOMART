"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { SORTS, type FacetGroup, type Sort } from "@/lib/catalogue-query";
import { plural } from "@/lib/format";
import { Dialog } from "./dialog";
import { CloseIcon, FilterIcon } from "./icons";

const keyFor = (group: string) => (group === "Brand" ? "brand" : `f.${group}`);

function useFilters() {
  const router = useRouter(), path = usePathname(), params = useSearchParams();
  const [pending, start] = useTransition();
  // Ticks show at once; the list catches up when the server answers.
  const [query, setQuery] = useOptimistic(params.toString());
  const sp = new URLSearchParams(query);
  const go = (edit: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(sp);
    edit(next);
    next.delete("page");
    start(() => { setQuery(next.toString()); router.replace(next.size ? `${path}?${next}` : path, { scroll: false }); });
  };
  const toggle = (key: string, value: string) => go((p) => {
    const now = p.getAll(key);
    p.delete(key);
    (now.includes(value) ? now.filter((v) => v !== value) : [...now, value]).forEach((v) => p.append(key, v));
  });
  const active = [...sp].filter(([k]) => k === "brand" || k === "buyable" || k === "min" || k === "max" || k.startsWith("f."));
  const clear = () => go((p) => { for (const k of [...p.keys()]) if (k === "brand" || k === "buyable" || k === "min" || k === "max" || k.startsWith("f.")) p.delete(k); });
  return { sp, go, toggle, active, clear, pending };
}

function PriceRange() {
  const { sp, go } = useFilters();
  const min = sp.get("min") ?? "", max = sp.get("max") ?? "";
  return (
    <form key={`${min}-${max}`} className="flex items-end gap-2" onSubmit={(e) => {
      e.preventDefault();
      const d = new FormData(e.currentTarget);
      go((p) => { for (const k of ["min", "max"]) { const v = String(d.get(k) ?? "").replace(/\D/g, ""); if (v) p.set(k, v); else p.delete(k); } });
    }}>
      <label className="min-w-0 grow text-xs text-steel">From ₹<input name="min" inputMode="numeric" defaultValue={min} className="field num mt-1 px-2.5" /></label>
      <label className="min-w-0 grow text-xs text-steel">To ₹<input name="max" inputMode="numeric" defaultValue={max} className="field num mt-1 px-2.5" /></label>
      <button className="btn btn-line px-3.5" type="submit">Go</button>
    </form>
  );
}

export function FilterPanel({ facets, showPrice }: { facets: FacetGroup[]; showPrice?: boolean }) {
  const { sp, toggle, active, clear, pending } = useFilters();
  const box = "size-5 shrink-0 accent-ink";
  return (
    <div className={`transition-opacity ${pending ? "opacity-60" : ""}`}>
      <div className="flex min-h-11 items-center justify-between"><p className="wide-sm text-lg">Filter</p>{active.length > 0 && <button type="button" onClick={clear} className="link min-h-11 text-sm">Clear</button>}</div>
      <label className="flex min-h-12 items-center gap-3 border-t border-line text-sm font-semibold"><input type="checkbox" className={box} checked={sp.get("buyable") === "1"} onChange={() => toggle("buyable", "1")} />In stock to buy online</label>
      {facets.map((g) => (
        <details key={g.name} open className="group border-t border-line">
          <summary className="flex min-h-12 items-center justify-between text-sm font-semibold">{g.name}<span aria-hidden className="text-lg font-normal group-open:hidden">+</span><span aria-hidden className="hidden text-lg font-normal group-open:inline">−</span></summary>
          <ul className="pb-3">{g.options.map((o) => (
            <li key={o.value}><label className="flex min-h-10 items-center gap-3 text-sm max-lg:min-h-11"><input type="checkbox" className={box} checked={sp.getAll(keyFor(g.name)).includes(o.value)} onChange={() => toggle(keyFor(g.name), o.value)} /><span className="grow">{o.value}</span><span className="num text-xs text-steel">{o.count}</span></label></li>
          ))}</ul>
        </details>
      ))}
      {showPrice && <div className="border-t border-line pt-4"><p className="mb-3 text-sm font-semibold">Price</p><PriceRange /></div>}
    </div>
  );
}

const chipLabel = (k: string, v: string) => (k === "buyable" ? "In stock online" : k === "min" ? `From ₹${v}` : k === "max" ? `Up to ₹${v}` : v);

export function FilterBar({ facets, total, sort, hasPrices }: { facets: FacetGroup[]; total: number; sort: Sort; hasPrices: boolean }) {
  const { go, toggle, active } = useFilters();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="mb-4 flex items-stretch gap-3 lg:justify-end">
        <button type="button" className="btn btn-line grow lg:hidden" onClick={() => setOpen(true)}><FilterIcon />Filter{active.length > 0 && <span className="num grid size-6 place-items-center rounded-full bg-signal text-xs text-ink">{active.length}</span>}</button>
        <label className="grow lg:flex lg:grow-0 lg:items-center lg:gap-3"><span className="sr-only text-sm lg:not-sr-only">Sort</span>
          <select className="field text-sm" value={sort} onChange={(e) => go((p) => (e.target.value === "featured" ? p.delete("sort") : p.set("sort", e.target.value)))}>
            {Object.entries(SORTS).filter(([k]) => hasPrices || !k.startsWith("price")).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      {active.length > 0 && (
        <ul className="mb-4 flex flex-wrap gap-2" aria-label="Filters in use">
          {active.map(([k, v]) => <li key={k + v}><button type="button" onClick={() => (k === "min" || k === "max" ? go((p) => p.delete(k)) : toggle(k, v))} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-ink pr-2 pl-3 text-xs font-semibold text-white">{chipLabel(k, v)}<CloseIcon width={16} height={16} /><span className="sr-only">Remove</span></button></li>)}
        </ul>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} label="Filter" className="drawer ml-auto h-dvh w-[min(25rem,100vw)] bg-white">
        <div className="grow overflow-y-auto overscroll-contain px-5 pt-2 pb-6"><FilterPanel facets={facets} showPrice /></div>
        <div className="shrink-0 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"><button type="button" className="btn btn-ink w-full" onClick={() => setOpen(false)}>Show {plural(total, "product")}</button></div>
      </Dialog>
    </>
  );
}
