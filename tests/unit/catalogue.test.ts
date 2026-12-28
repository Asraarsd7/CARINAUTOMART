import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import data from "@/data/catalogue.json";
import { facetsFor, filterProducts, fitStatus, RANGES, relatedProducts, toListItems, vehicleIndex } from "@/lib/catalogue-query";
import type { Catalogue } from "@/lib/types";

const cat = data as unknown as Catalogue;
const get = (slug: string) => cat.products.find((p) => p.slug === slug)!;

describe("imported catalogue", () => {
  it("keeps every product from the export", () => {
    expect(cat.products).toHaveLength(176);
    expect(new Set(cat.products.map((p) => p.slug)).size).toBe(176);
    expect(cat.products.filter((p) => p.status === "published")).toHaveLength(175);
    expect(cat.brands).toHaveLength(20);
    expect(cat.categories).toHaveLength(8);
  });
  it("points every product at a real category, brand and photo file", () => {
    const categories = new Set(cat.categories.map((c) => c.slug)), brands = new Set(cat.brands.map((b) => b.name));
    for (const p of cat.products) {
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(categories.has(p.category), p.slug).toBe(true);
      if (p.brand) expect(brands.has(p.brand), p.slug).toBe(true);
      for (const i of p.images) { expect(fs.existsSync(path.join("public", i.src)), i.src).toBe(true); expect(i.alt.length, i.src).toBeGreaterThan(0); }
    }
  });
  it("never shows an MRP the business has not verified, or a price it has not confirmed", () => {
    expect(cat.products.some((p) => p.mrpVerified)).toBe(false);
    expect(cat.products.filter((p) => p.price === 111109)).toHaveLength(0);
    for (const p of cat.products) if (p.price !== null) expect(Number.isInteger(p.price) && p.price > 0, p.slug).toBe(true);
  });
});

describe("filters and sorting", () => {
  const list = (q: Parameters<typeof filterProducts>[1]) => filterProducts(cat, q);
  it("filters by category, brand, price and stock", () => {
    expect(list({ category: "dash-cams" })).toHaveLength(31);
    expect(list({ brand: ["Osram", "Philips"] }).every((p) => ["Osram", "Philips"].includes(p.brand!))).toBe(true);
    const mid = list({ min: 5000, max: 10000 });
    expect(mid.length).toBeGreaterThan(0);
    expect(mid.every((p) => p.price! >= 5000 && p.price! <= 10000)).toBe(true);
    expect(list({ buyable: true }).every((p) => p.price && p.availability === "in_stock")).toBe(true);
  });
  it("hides drafts everywhere", () => {
    expect(list({}).some((p) => p.status === "draft")).toBe(false);
    expect(list({ q: "dachi 881" })).toHaveLength(0);
  });
  it("sorts by price with unpriced products last, in both directions", () => {
    for (const [sort, dir] of [["price-asc", 1], ["price-desc", -1]] as const) {
      const prices = list({ sort }).map((p) => p.price);
      const firstNull = prices.indexOf(null), priced = prices.slice(0, firstNull) as number[];
      expect(prices.slice(firstNull).every((p) => p === null)).toBe(true);
      expect(priced).toEqual([...priced].sort((a, b) => (a - b) * dir));
    }
  });
  it("needs every ticked feature but any ticked resolution", () => {
    expect(list({ category: "dash-cams", facets: { Features: ["GPS", "Wi-Fi"] } }).every((p) => p.facets.Features.includes("GPS") && p.facets.Features.includes("Wi-Fi"))).toBe(true);
    const res = list({ category: "dash-cams", facets: { Resolution: ["4K", "3K"] } });
    expect(new Set(res.flatMap((p) => p.facets.Resolution))).toEqual(new Set(["4K", "3K"]));
  });
  it("offers only filter values that exist, with right counts", () => {
    const view = list({ category: "dash-cams" });
    for (const g of facetsFor(view)) for (const o of g.options) {
      expect(view.filter((p) => (g.name === "Brand" ? p.brand === o.value : p.facets[g.name]?.includes(o.value)))).toHaveLength(o.count);
    }
  });
});

describe("vehicle fit", () => {
  it("matches only cars named on the listing", () => {
    expect(fitStatus({ fitments: [{ make: "Kia", model: "Seltos", listedAs: "Seltos" }] }, { make: "Kia", model: "Seltos", year: 2023 }).fit).toBe("yes");
    expect(fitStatus({ fitments: [{ make: "Kia", model: "Seltos", listedAs: "Seltos" }] }, { make: "Kia", model: "Sonet" }).fit).toBe("no");
    expect(fitStatus({ fitments: [] }, { make: "Kia", model: "Seltos" }).fit).toBe("no");
  });
  it("asks for the year when the listing names years", () => {
    const p = { fitments: [{ make: "Hyundai", model: "Creta", listedAs: "Creta", yearFrom: 2018, yearTo: 2022 }, { make: "Hyundai", model: "Creta", listedAs: "Creta", yearFrom: 2024 }] };
    const at = (year?: number) => fitStatus(p, { make: "Hyundai", model: "Creta", year }).fit;
    expect([at(), at(2017), at(2018), at(2022), at(2023), at(2024), at(2025)]).toEqual(["check-year", "no", "yes", "yes", "no", "yes", "no"]);
  });
  it("builds a finder where every choice leads somewhere", () => {
    for (const { make, models } of vehicleIndex(cat.products)) for (const { model, count } of models) {
      const found = filterProducts(cat, { vehicle: { make, model } });
      expect(found.length, `${make} ${model}`).toBeGreaterThan(0);
      expect(found.length).toBeLessThanOrEqual(count);
    }
  });
});

describe("ranges and related products", () => {
  it("folds a long range into one card and loses nothing", () => {
    const covers = filterProducts(cat, { category: "car-covers" }), items = toListItems(covers);
    expect(items.length).toBeLessThan(covers.length);
    expect(items.reduce((n, i) => n + (i.kind === "range" ? i.products.length : 1), 0)).toBe(covers.length);
    for (const i of items) if (i.kind === "range") expect(RANGES[i.group]).toBeDefined();
  });
  it("lists a short run one by one", () => expect(toListItems(filterProducts(cat, { category: "car-covers" }).slice(0, 2)).every((i) => i.kind === "product")).toBe(true));
  it("relates published products and never the product itself", () => {
    for (const p of cat.products.slice(0, 40)) for (const r of relatedProducts(cat, p)) { expect(r.slug).not.toBe(p.slug); expect(r.status).toBe("published"); }
    expect(relatedProducts(cat, get("70mai-a510-dual-channel")).every((r) => r.category === "dash-cams")).toBe(true);
  });
});
