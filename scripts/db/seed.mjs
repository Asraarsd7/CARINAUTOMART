#!/usr/bin/env node
/**
 * Loads src/data/catalogue.json into the database.
 * Existing rows are left alone, so admin edits survive. Pass --overwrite to
 * replace products, brands and categories with the bundled copy.
 */
import fs from "node:fs";
import path from "node:path";
import { root, sql } from "./connect.mjs";

const overwrite = process.argv.includes("--overwrite");
const { categories, brands, products } = JSON.parse(fs.readFileSync(path.join(root, "src/data/catalogue.json"), "utf8"));

async function put(tx, table, key, row) {
  const cols = Object.keys(row).filter((c) => c !== key);
  const result = overwrite
    ? await tx`insert into ${tx(table)} ${tx(row)} on conflict (${tx(key)}) do update set ${tx(row, cols)}`
    : await tx`insert into ${tx(table)} ${tx(row)} on conflict do nothing`;
  return result.count;
}

const counts = { categories: 0, brands: 0, products: 0 };
await sql.begin(async (tx) => {
  for (const c of categories) counts.categories += await put(tx, "categories", "slug", c);
  for (const b of brands) counts.brands += await put(tx, "brands", "slug", { slug: b.slug, name: b.name, authorised_dealer: b.authorisedDealer, logo: b.logo && tx.json(b.logo) });
  for (const [i, p] of products.entries()) {
    counts.products += await put(tx, "products", "slug", {
      slug: p.slug, legacy_slug: p.legacySlug ?? null, name: p.name, title: p.title, variant: p.variant, group_key: p.group, brand: p.brand,
      category: p.category, type: p.type, sku: p.sku, description: p.description, price: p.price, mrp: p.mrp, mrp_verified: false,
      availability: p.availability, stock: p.stock, highlights: tx.json(p.highlights), specs: tx.json(p.specs), facets: tx.json(p.facets),
      images: tx.json(p.images), fitments: tx.json(p.fitments), fitment_note: p.fitmentNote, featured: p.featured, status: p.status, notes: tx.json(p.notes), position: i,
    });
  }
});
console.log(`${overwrite ? "Wrote" : "Added"} ${counts.categories} categories, ${counts.brands} brands, ${counts.products} products.`);
await sql.end();
