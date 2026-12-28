import type { MetadataRoute } from "next";
import { POLICIES } from "@/data/policies";
import { getCatalogue } from "@/lib/catalogue";
import { RANGES } from "@/lib/catalogue-query";
import { env } from "@/lib/env";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cat = await getCatalogue();
  const live = cat.products.filter((p) => p.status === "published");
  const paths = ["", "/shop", "/fit", "/brands", "/services", "/about", "/contact", "/faqs", "/guides", "/guides/choosing-a-car-cover",
    ...cat.categories.filter((c) => live.some((p) => p.category === c.slug)).map((c) => `/category/${c.slug}`), ...cat.brands.filter((b) => live.some((p) => p.brand === b.name)).map((b) => `/brands/${b.slug}`),
    ...Object.keys(RANGES).map((s) => `/range/${s}`), ...live.map((p) => `/shop/${p.slug}`), ...Object.keys(POLICIES).map((s) => `/policies/${s}`)];
  return paths.map((p) => ({ url: `${env.siteUrl}${p}` }));
}
