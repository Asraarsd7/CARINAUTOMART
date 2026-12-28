import Image from "next/image";
import Link from "next/link";
import { ActionForm, SaveBar } from "@/components/admin/form";
import { AdminHead, Pager, Tag } from "@/components/admin/parts";
import { readCatalogue } from "@/lib/catalogue";
import { plural } from "@/lib/format";
import { search, toSearchEntry } from "@/lib/search";
import type { Product } from "@/lib/types";
import { AvailabilityOptions, StatusOptions } from "@/components/admin/product-form";
import { quickEdit } from "../../actions";

export const metadata = { title: "Products" };
const VIEWS: Record<string, [string, (p: Product) => boolean]> = {
  all: ["All products", () => true], "low-stock": ["Counted stock at 2 or fewer", (p) => p.status === "published" && p.availability === "in_stock" && p.stock !== null && p.stock <= 2],
  "to-confirm": ["Something to confirm", (p) => p.notes.length > 0], "no-photo": ["Without a photo", (p) => p.status === "published" && !p.images.length],
  "no-price": ["Price on enquiry", (p) => p.status === "published" && p.price === null], draft: ["Drafts", (p) => p.status === "draft"],
};
const PER = 30;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Products({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams, cat = await readCatalogue();
  const q = one(sp.q).slice(0, 100), category = one(sp.category), view = Object.hasOwn(VIEWS, one(sp.view)) ? one(sp.view) : "all";
  let list = cat.products.filter(VIEWS[view][1]);
  if (category) list = list.filter((p) => p.category === category);
  if (q) { const by = new Map(list.map((p) => [p.slug, p])); list = search(list.map((p) => toSearchEntry(p, "")), q).map((e) => by.get(e.slug)!); }
  const pages = Math.max(1, Math.ceil(list.length / PER)), page = Math.min(pages, Math.max(1, Number(one(sp.page)) || 1));
  const href = (n: number) => `/admin/products?${new URLSearchParams({ ...(q && { q }), ...(category && { category }), ...(view !== "all" && { view }), page: String(n) })}`;
  return (
    <>
      <AdminHead title="Products"><Link href="/admin/products/new" className="btn btn-solid">Add a product</Link></AdminHead>
      {one(sp.deleted) && <p role="status" className="mb-5 text-sm font-semibold text-green">The product was deleted.</p>}
      <form className="mb-5 grid gap-3 rounded-sm border border-line bg-white p-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <input className="field" type="search" name="q" defaultValue={q} aria-label="Search products" placeholder="Search products" />
        <select className="field" name="category" defaultValue={category} aria-label="Category"><option value="">Every category</option>{cat.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <select className="field" name="view" defaultValue={view} aria-label="Show">{Object.entries(VIEWS).map(([v, [label]]) => <option key={v} value={v}>{label}</option>)}</select>
        <button className="btn btn-solid">Show</button>
      </form>
      <p className="mb-3 text-sm text-steel">{plural(list.length, "product")}. Leave the price blank for “price on enquiry”, and stock blank if you do not count it.</p>
      <ul className="border border-line bg-white">
        {list.slice((page - 1) * PER, page * PER).map((p) => (
          <li key={p.slug} className="grid gap-4 border-b border-line p-4 last:border-b-0 xl:grid-cols-[1fr_auto] xl:items-center">
            <div className="flex min-w-0 items-center gap-4">
              <div className="relative size-14 shrink-0 bg-white">{p.images[0] ? <Image src={p.images[0].src} alt="" fill sizes="96px" className="object-contain" /> : <span className="grid h-full place-items-center bg-concrete text-center text-xs text-steel">No photo</span>}</div>
              <div className="min-w-0"><Link href={`/admin/products/${p.slug}`} className="text-sm font-semibold hover:underline underline-offset-4">{p.name}</Link><p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-steel">{cat.categories.find((c) => c.slug === p.category)?.name}{p.status === "draft" && <Tag tone="quiet">Draft</Tag>}{p.notes.length > 0 && <Tag tone="wait">To confirm</Tag>}</p></div>
            </div>
            <ActionForm key={`${p.price}|${p.stock}|${p.availability}|${p.status}`} action={quickEdit} className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[7rem_5.5rem_11rem_9.5rem_auto]">
              <input type="hidden" name="slug" value={p.slug} />
              <input className="field num" name="price" inputMode="numeric" defaultValue={p.price ?? ""} placeholder="Price ₹" aria-label={`Price of ${p.name}`} />
              <input className="field num" name="stock" inputMode="numeric" defaultValue={p.stock ?? ""} placeholder="Stock" aria-label={`Stock of ${p.name}`} />
              <select className="field" name="availability" defaultValue={p.availability} aria-label={`Availability of ${p.name}`}><AvailabilityOptions /></select>
              <select className="field" name="status" defaultValue={p.status} aria-label={`Visibility of ${p.name}`}><StatusOptions /></select>
              <SaveBar tone="btn-line" className="col-span-2 sm:col-span-1" />
            </ActionForm>
          </li>
        ))}
        {!list.length && <li className="p-8 text-sm">No products match. <Link className="link" href="/admin/products">Show all</Link></li>}
      </ul>
      <Pager page={page} pages={pages} href={href} />
    </>
  );
}
