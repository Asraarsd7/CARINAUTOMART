import { SORTS, type Query, type Sort } from "./catalogue-query";

export type SearchParams = Record<string, string | string[] | undefined>;
const all = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]).filter(Boolean);
const one = (v: string | string[] | undefined) => all(v)[0];
const amount = (v: string | undefined) => (v && /^\d{1,7}$/.test(v) ? Number(v) : undefined);

/** Facet filters travel as f.<Name>=<value>, so any facet added in the admin works without code. */
export function parseListing(sp: SearchParams): Query & { page: number; expand: boolean } {
  const facets: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(sp)) if (k.startsWith("f.")) facets[k.slice(2)] = all(v);
  const sort = one(sp.sort);
  return {
    q: one(sp.q)?.slice(0, 100), brand: all(sp.brand), facets, buyable: one(sp.buyable) === "1", min: amount(one(sp.min)), max: amount(one(sp.max)),
    vehicle: one(sp.make) && one(sp.model) ? { make: one(sp.make)!, model: one(sp.model)! } : null,
    sort: sort && Object.hasOwn(SORTS, sort) ? (sort as Sort) : "featured", page: Math.max(1, amount(one(sp.page)) ?? 1), expand: one(sp.expand) === "1",
  };
}
export const isFiltered = (q: ReturnType<typeof parseListing>) =>
  Boolean(q.q || q.brand?.length || Object.values(q.facets ?? {}).some((v) => v.length) || q.buyable || q.min !== undefined || q.max !== undefined || q.vehicle);
