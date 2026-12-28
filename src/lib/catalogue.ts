import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import bundled from "@/data/catalogue.json";
import { db, hasDb, isMissingTable } from "./db";
import type { Brand, Catalogue, Category, Product } from "./types";

export const CATALOGUE_TAG = "catalogue";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const rowToProduct = (r: any): Product => ({
  slug: r.slug, legacySlug: r.legacy_slug, name: r.name, title: r.title, variant: r.variant, group: r.group_key, brand: r.brand, category: r.category,
  type: r.type, sku: r.sku, description: r.description, price: r.price, mrp: r.mrp, mrpVerified: r.mrp_verified, availability: r.availability, stock: r.stock,
  highlights: r.highlights, specs: r.specs, facets: r.facets, images: r.images, fitments: r.fitments, fitmentNote: r.fitment_note, featured: r.featured,
  status: r.status, countryOfOrigin: r.country_of_origin, manufacturer: r.manufacturer, warranty: r.warranty, notes: r.notes,
});
const rowToBrand = (r: any): Brand => ({ slug: r.slug, name: r.name, authorisedDealer: r.authorised_dealer, logo: r.logo });
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Always reads the source of truth. Checkout uses this so a stale cache can never set a price. */
export async function readCatalogue(): Promise<Catalogue> {
  if (hasDb()) {
    const sql = db();
    try {
      const [categories, brands, products] = await Promise.all([
        sql<Category[]>`select slug, name, blurb, position from categories order by position, name`,
        sql`select * from brands order by lower(name)`,
        sql`select * from products order by position, name`,
      ]);
      if (products.length) return { categories: [...categories], brands: brands.map(rowToBrand), products: products.map(rowToProduct) };
      console.warn("[catalogue] Database has no products. Using the bundled catalogue. Run `npm run db:seed`.");
    } catch (e) {
      if (!isMissingTable(e)) throw e;
      console.warn("[catalogue] Database has no tables. Using the bundled catalogue. Run `npm run db:migrate`.");
    }
  }
  return bundled as unknown as Catalogue;
}

const cached = unstable_cache(readCatalogue, ["catalogue-v1"], { tags: [CATALOGUE_TAG], revalidate: 3600 });

export const getCatalogue = cache(async (): Promise<Catalogue> => (hasDb() ? cached() : (bundled as unknown as Catalogue)));

export async function getProduct(slug: string) {
  const cat = await getCatalogue();
  const product = cat.products.find((p) => p.slug === slug && p.status === "published");
  return product ? { cat, product } : null;
}
