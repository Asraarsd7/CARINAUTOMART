import Link from "next/link";
import { getCatalogue } from "@/lib/catalogue";
import { facetsFor, filterProducts, toListItems, type ListItem } from "@/lib/catalogue-query";
import { plural } from "@/lib/format";
import { isFiltered, parseListing, type SearchParams } from "@/lib/listing-params";
import { getSite } from "@/lib/site";
import { FilterBar, FilterPanel } from "./filters";
import { ProductSheet } from "./product-tile";
import { WaLink } from "./wa-link";

const PER_PAGE = 24;

export async function Listing({ params, scope, path }: { params: SearchParams; scope?: { category?: string; brand?: string }; path: string }) {
  const [cat, site] = await Promise.all([getCatalogue(), getSite()]);
  const query = parseListing(params);
  const base = { ...query, ...(scope?.category && { category: scope.category }), ...(scope?.brand && { brand: [scope.brand] }) };
  const products = filterProducts(cat, base);
  // Offer choices from everything in this section, so ticking one brand does not hide the others.
  const facets = facetsFor(filterProducts(cat, { q: query.q, category: base.category, brand: scope?.brand ? [scope.brand] : undefined })).filter((g) => !(scope?.brand && g.name === "Brand"))
    .filter((g) => base.category || g.name === "Brand");
  const items: ListItem[] = query.expand ? products.map((product) => ({ kind: "product", product })) : toListItems(products);
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE)), page = Math.min(query.page, pages);
  const shown = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const folded = products.length - items.length;
  const href = (changes: Record<string, string | null>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) for (const x of Array.isArray(v) ? v : v ? [v] : []) sp.append(k, x);
    for (const [k, v] of Object.entries(changes)) { sp.delete(k); if (v) sp.set(k, v); }
    const s = sp.toString();
    return s ? `${path}?${s}` : path;
  };
  const priced = products.some((p) => p.price !== null);

  return (
    <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12 xl:gap-16">
      <aside className="hidden lg:block"><div className="sticky top-28 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-2 pb-8 pl-1"><FilterPanel facets={facets} showPrice /></div></aside>
      <div>
        <FilterBar facets={facets} total={products.length} sort={query.sort!} hasPrices={priced} />
        <p className="mb-4 text-sm text-steel" role="status">
          {plural(products.length, "product")}{query.q && <> for “{query.q}”</>}
          {folded > 0 && <>. Covers made for one car are grouped. <Link className="link" href={href({ expand: "1", page: null })}>List all {products.length}</Link></>}
          {query.expand && <>. <Link className="link" href={href({ expand: null, page: null })}>Group the covers</Link></>}
        </p>
        <h2 className="sr-only">Products</h2>
        {shown.length ? <ProductSheet items={shown} eager={2} lead={page === 1 && shown.length > 6} columns={shown.length > 2 ? undefined : "grid-cols-2"} /> : (
          <div className="border-t border-ink pt-8 pb-10">
            <h2 className="title text-xl">Nothing matches {query.q ? `“${query.q}”` : "those filters"}</h2>
            <p className="mt-3 max-w-prose">We may still be able to get it. Tell us what you need, or widen the search.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <WaLink number={site.whatsapp} message={`Hi, I'm looking for: ${query.q ?? ""}`}>Ask on WhatsApp</WaLink>
              {isFiltered(query) && <Link className="btn btn-line" href={path}>Clear filters</Link>}
            </div>
          </div>
        )}
        {pages > 1 && (
          <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4 text-sm">
            {page > 1 ? <Link className="btn btn-line" rel="prev" href={href({ page: page === 2 ? null : String(page - 1) })}>Previous</Link> : <span />}
            <span className="num">Page {page} of {pages}</span>
            {page < pages ? <Link className="btn btn-line" rel="next" href={href({ page: String(page + 1) })}>Next</Link> : <span />}
          </nav>
        )}
      </div>
    </div>
  );
}
