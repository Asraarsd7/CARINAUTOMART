import { describe, expect, it } from "vitest";
import { isBuyable, quoteCart } from "@/lib/pricing";
import type { Product } from "@/lib/types";

const product = (o: Partial<Product>): Product => ({
  slug: "a", name: "A", title: "A", variant: null, group: null, brand: null, category: "c", type: "", sku: null, description: "", price: 100, mrp: null, availability: "in_stock", stock: null,
  highlights: [], specs: [], facets: {}, images: [], fitments: [], fitmentNote: null, featured: null, status: "published", notes: [], ...o,
});

describe("cart quote", () => {
  it("adds up in whole rupees with free delivery", () => {
    const q = quoteCart([{ slug: "a", quantity: 2 }, { slug: "b", quantity: 1 }], [product({}), product({ slug: "b", price: 14289 })]);
    expect(q).toMatchObject({ itemCount: 3, subtotal: 14489, shipping: 0, total: 14489, issues: [] });
  });
  it("merges repeated lines before applying limits", () => {
    expect(quoteCart([{ slug: "a", quantity: 6 }, { slug: "a", quantity: 6 }], [product({})]).lines[0].quantity).toBe(10);
  });
  it("caps at counted stock and says so", () => {
    const q = quoteCart([{ slug: "a", quantity: 5 }], [product({ stock: 3 })]);
    expect(q.total).toBe(300); expect(q.issues).toHaveLength(1);
  });
  it.each([["draft", { status: "draft" }], ["no price", { price: null }], ["out of stock", { availability: "out_of_stock" }], ["enquiry only", { availability: "enquire" }], ["zero stock", { stock: 0 }]] as [string, Partial<Product>][])("drops a product that is %s", (_n, o) => {
    const q = quoteCart([{ slug: "a", quantity: 1 }], [product(o)]);
    expect(q.lines).toHaveLength(0); expect(q.total).toBe(0); expect(q.issues).toHaveLength(1);
    expect(isBuyable(product(o))).toBe(false);
  });
  it("ignores negative, fractional and unknown lines", () => {
    const q = quoteCart([{ slug: "a", quantity: -5 }, { slug: "a", quantity: 0.5 }, { slug: "ghost", quantity: 1 }], [product({})]);
    expect(q.total).toBe(0); expect(q.issues.map((i) => i.slug)).toEqual(["ghost"]);
  });
});
