import { search, toSearchEntry } from "./search";
import type { Catalogue, Fitment, Product, Vehicle } from "./types";

export const SORTS = { featured: "Featured", "price-asc": "Price: low to high", "price-desc": "Price: high to low", name: "Name: A to Z" } as const;
export type Sort = keyof typeof SORTS;

export type Query = {
  q?: string; category?: string; brand?: string[]; facets?: Record<string, string[]>;
  buyable?: boolean; min?: number; max?: number; vehicle?: Vehicle | null; sort?: Sort;
};

// ── Vehicles ────────────────────────────────────────────────────────────────

/** "no" also covers cars we simply have no listing for. We never infer a fit. */
export function fitStatus(p: Pick<Product, "fitments">, v: Vehicle): { fit: "yes" | "check-year" | "no"; fitment?: Fitment } {
  const candidates = p.fitments.filter((f) => f.make === v.make && f.model === v.model);
  for (const f of candidates) {
    if (f.yearFrom === undefined) return { fit: "yes", fitment: f };
    if (!v.year) return { fit: "check-year", fitment: f };
    if (v.year >= f.yearFrom && v.year <= (f.yearTo ?? f.yearFrom)) return { fit: "yes", fitment: f };
  }
  return { fit: "no" };
}

export type VehicleIndex = { make: string; models: { model: string; count: number; hasYears: boolean }[] }[];
export function vehicleIndex(products: Product[]): VehicleIndex {
  const makes = new Map<string, Map<string, { count: number; hasYears: boolean }>>();
  for (const p of products) {
    if (p.status !== "published") continue;
    for (const f of p.fitments) {
      const models = makes.get(f.make) ?? makes.set(f.make, new Map()).get(f.make)!;
      const m = models.get(f.model) ?? { count: 0, hasYears: false };
      models.set(f.model, { count: m.count + 1, hasYears: m.hasYears || f.yearFrom !== undefined });
    }
  }
  return [...makes].map(([make, models]) => ({
    make, models: [...models].map(([model, m]) => ({ model, ...m })).sort((a, b) => a.model.localeCompare(b.model, "en", { numeric: true })),
  })).sort((a, b) => a.make.localeCompare(b.make));
}

export const fitmentYears = (f: Fitment) =>
  f.yearFrom === undefined ? null : f.yearTo && f.yearTo !== f.yearFrom ? `${f.yearFrom}–${f.yearTo}` : String(f.yearFrom);

// ── Filtering ───────────────────────────────────────────────────────────────

const canBuy = (p: Product) => p.price !== null && p.availability === "in_stock" && (p.stock === null || p.stock > 0);

function sortProducts(list: Product[], sort: Sort): Product[] {
  const byName = (a: Product, b: Product) => a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true });
  const byPrice = (dir: 1 | -1) => (a: Product, b: Product) => {
    if (a.price === null || b.price === null) return a.price === b.price ? byName(a, b) : a.price === null ? 1 : -1;
    return (a.price - b.price) * dir || byName(a, b);
  };
  const out = [...list];
  if (sort === "name") return out.sort(byName);
  if (sort === "price-asc") return out.sort(byPrice(1));
  if (sort === "price-desc") return out.sort(byPrice(-1));
  // Featured: hand-picked first, then things you can buy, then those with a photo.
  const rank = (p: Product) => (p.featured ? p.featured : 1000) + (canBuy(p) ? 0 : 2000) + (p.images.length ? 0 : 4000);
  return out.sort((a, b) => rank(a) - rank(b));
}

export function filterProducts(cat: Catalogue, query: Query): Product[] {
  let list = cat.products.filter((p) => p.status === "published");
  if (query.category) list = list.filter((p) => p.category === query.category);
  if (query.vehicle) list = list.filter((p) => fitStatus(p, query.vehicle!).fit !== "no");
  if (query.brand?.length) list = list.filter((p) => p.brand && query.brand!.includes(p.brand));
  if (query.buyable) list = list.filter(canBuy);
  if (query.min !== undefined) list = list.filter((p) => p.price !== null && p.price >= query.min!);
  if (query.max !== undefined) list = list.filter((p) => p.price !== null && p.price <= query.max!);
  for (const [name, values] of Object.entries(query.facets ?? {})) {
    if (!values.length) continue;
    // Several features ticked means "has all of these"; anything else means "any of these".
    list = list.filter((p) => (name === "Features" ? values.every((v) => p.facets[name]?.includes(v)) : values.some((v) => p.facets[name]?.includes(v))));
  }
  if (query.q?.trim()) {
    const names = new Map(cat.categories.map((c) => [c.slug, c.name]));
    const bySlug = new Map(list.map((p) => [p.slug, p]));
    const hits = search(list.map((p) => toSearchEntry(p, names.get(p.category) ?? "")), query.q).map((e) => bySlug.get(e.slug)!);
    return query.sort && query.sort !== "featured" ? sortProducts(hits, query.sort) : hits;
  }
  return sortProducts(list, query.sort ?? "featured");
}

export type FacetGroup = { name: string; options: { value: string; count: number }[] };
/** Facets come from the products in view, so a filter that would return nothing is never offered. */
export function facetsFor(products: Product[]): FacetGroup[] {
  const groups = new Map<string, Map<string, number>>();
  const add = (g: string, v: string) => {
    const m = groups.get(g) ?? groups.set(g, new Map()).get(g)!;
    m.set(v, (m.get(v) ?? 0) + 1);
  };
  for (const p of products) {
    if (p.brand) add("Brand", p.brand);
    for (const [g, vs] of Object.entries(p.facets)) vs.forEach((v) => add(g, v));
  }
  const RES = ["4K", "3K", "2.7K", "5MP", "2K", "1296p", "1080p"];
  return [...groups].map(([name, m]) => ({
    name,
    options: [...m].map(([value, count]) => ({ value, count })).sort((a, b) =>
      name === "Resolution" ? RES.indexOf(a.value) - RES.indexOf(b.value) : name === "Brand" ? a.value.localeCompare(b.value, "en", { sensitivity: "base" }) : b.count - a.count),
  })).filter((g) => g.options.length > 1);
}

// ── Ranges: one card for many near-identical, car-specific products ─────────

export const RANGES: Record<string, { slug: string; name: string; brand: string; intro: string }> = {
  "carmore-titan-shield": { slug: "carmore-titan-shield", name: "CARMORE Titan Shield Car Cover", brand: "CARMORE", intro: "A two-tone red and navy body cover with 4-layer shield technology and pockets for the mirrors. Each one is made for a single car model." },
  "gkg-velvet": { slug: "gkg-velvet", name: "GKG Velvet Series Body Cover", brand: "GKG", intro: "One cover, seven sizes. Each size is listed for a group of cars, and the price goes with the size." },
};

export type ListItem =
  | { kind: "product"; product: Product }
  | { kind: "range"; group: string; products: Product[]; lead: Product; fromPrice: number | null };

/** Folds a range into one card when more than three of its members are in view. */
export function toListItems(products: Product[]): ListItem[] {
  const counts = new Map<string, Product[]>();
  for (const p of products) if (p.group) (counts.get(p.group) ?? counts.set(p.group, []).get(p.group)!).push(p);
  const done = new Set<string>();
  const items: ListItem[] = [];
  for (const p of products) {
    const members = p.group && RANGES[p.group] ? counts.get(p.group)! : null;
    if (!members || members.length <= 3) { items.push({ kind: "product", product: p }); continue; }
    if (done.has(p.group!)) continue;
    done.add(p.group!);
    const prices = members.flatMap((m) => (m.price === null ? [] : [m.price]));
    items.push({ kind: "range", group: p.group!, products: members, lead: p, fromPrice: prices.length ? Math.min(...prices) : null });
  }
  return items;
}

export function relatedProducts(cat: Catalogue, p: Product, limit = 4): Product[] {
  const shared = (o: Product) => Object.entries(p.facets).reduce((n, [g, vs]) => n + vs.filter((v) => o.facets[g]?.includes(v)).length, 0);
  const near = (o: Product) => (p.price && o.price ? Math.max(0, 2 - Math.abs(Math.log(o.price / p.price)) * 2) : 0);
  const pool = cat.products.filter((o) => o.slug !== p.slug && o.status === "published" && o.images.length);
  if (p.fitments.length) {
    // Car-specific: what else is listed for the same car.
    const same = pool.filter((o) => o.fitments.some((f) => p.fitments.some((g) => f.make === g.make && f.model === g.model)));
    if (same.length) return same.slice(0, limit);
    return pool.filter((o) => o.category === p.category && canBuy(o)).slice(0, limit);
  }
  return pool.filter((o) => o.category === p.category).map((o) => ({ o, s: shared(o) + near(o) + (canBuy(o) ? 1 : 0) }))
    .sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.o);
}
