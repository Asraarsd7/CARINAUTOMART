import { describe, expect, it } from "vitest";
import data from "@/data/catalogue.json";
import { defaultSite } from "@/data/site";
import { imageSchema, orderSchema, productSchema, siteSections } from "@/lib/admin-schemas";
import type { Catalogue } from "@/lib/types";

const good = { name: "New thing", category: "dash-cams", availability: "in_stock", price: "1,299", status: "draft" };
const errors = (r: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) => r.error?.issues.map((i) => i.path[0]);

describe("admin product rules", () => {
  it("reads prices typed with commas and blanks", () => expect(productSchema.parse({ ...good, stock: "" })).toMatchObject({ price: 1299, stock: null, mrp: null, mrpVerified: false, images: [], notes: [] }));
  it.each([["price", "-5"], ["price", "12.5"], ["price", "abc"], ["stock", "-1"]])("rejects %s = %s", (k, v) => expect(errors(productSchema.safeParse({ ...good, [k]: v }))).toContain(k));
  it("rejects in stock without a price, and an MRP under the price", () => {
    expect(errors(productSchema.safeParse({ ...good, price: "" }))).toEqual(["price"]);
    expect(errors(productSchema.safeParse({ ...good, mrp: "100" }))).toEqual(["mrp"]);
  });
  it("checks years and photo addresses", () => {
    expect(productSchema.safeParse({ ...good, fitments: JSON.stringify([{ make: "Kia", model: "Seltos", yearFrom: "2022", yearTo: "2020" }]) }).success).toBe(false);
    expect(productSchema.parse({ ...good, fitments: JSON.stringify([{ make: "Kia", model: "Seltos", yearFrom: "2020", yearTo: "" }]) }).fitments).toEqual([{ make: "Kia", model: "Seltos", listedAs: "Seltos", yearFrom: 2020 }]);
    for (const src of ["https://evil.example/x.png", "javascript:alert(1)", "/admin"]) expect(imageSchema.safeParse({ src, width: 1, height: 1, kind: "scene", alt: "x" }).success).toBe(false);
  });
  it("can save every imported product back without losing anything", () => {
    for (const p of (data as unknown as Catalogue).products) {
      const r = productSchema.safeParse({
        name: p.name, title: p.title, variant: p.variant ?? "", brand: p.brand ?? "", category: p.category, type: p.type, sku: p.sku ?? "", group: p.group ?? "", description: p.description, price: String(p.price ?? ""), mrp: String(p.mrp ?? ""),
        availability: p.availability, stock: "", featured: String(p.featured ?? ""), status: p.status, highlights: JSON.stringify(p.highlights.map((text) => ({ text }))), specs: JSON.stringify(p.specs.map(([label, value]) => ({ label, value }))),
        facets: JSON.stringify(Object.entries(p.facets).map(([name, v]) => ({ name, values: v.join(", ") }))), fitments: JSON.stringify(p.fitments.map((f) => ({ ...f, yearFrom: f.yearFrom?.toString() ?? "", yearTo: f.yearTo?.toString() ?? "" }))), images: JSON.stringify(p.images), notes: p.notes.join("\n"), fitmentNote: p.fitmentNote ?? "",
      });
      expect(r.success, `${p.slug}: ${JSON.stringify(r.error?.issues)}`).toBe(true);
      expect(r.data).toMatchObject({ price: p.price, mrp: p.mrp, highlights: p.highlights, specs: p.specs, facets: p.facets, fitments: p.fitments, images: p.images, notes: p.notes });
    }
  });
});

describe("other admin rules", () => {
  const id = "3f2b8c1e-6c2a-4b8e-9a51-0a4f5d6c7b8a";
  it("needs a tracking number to ship and a safe link", () => {
    expect(errors(orderSchema.safeParse({ id, status: "shipped" }))).toEqual(["trackingNumber"]);
    expect(orderSchema.safeParse({ id, status: "shipped", trackingNumber: "A1", trackingUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(orderSchema.safeParse({ id, status: "shipped", trackingNumber: "A1", trackingUrl: "https://courier.example/A1" }).success).toBe(true);
  });
  it("round-trips the shop details", () => {
    const text = (rows: object[]) => JSON.stringify(rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v === null ? "" : String(v)]))));
    for (const key of ["branches", "services", "faqs", "reviews"] as const) expect(siteSections[key].parse({ [key]: text(defaultSite[key]) })).toEqual({ [key]: defaultSite[key] });
    expect(siteSections.rating.parse(defaultSite.rating)).toEqual({ rating: defaultSite.rating });
    expect(siteSections.hours.safeParse({ weekdayOpen: "21:00", weekdayClose: "10:00", sundayOpen: "10:00", sundayClose: "15:00", note: "" }).success).toBe(false);
  });
});
