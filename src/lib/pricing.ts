import type { OrderItem, Product } from "./types";

export const MAX_QTY = 10;
export type CartLine = { slug: string; quantity: number };
export type QuoteLine = OrderItem & { lineTotal: number; available: number };
export type Quote = {
  lines: QuoteLine[];
  /** Lines that were dropped or changed, in words a customer can act on. */
  issues: { slug: string; message: string }[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
};

export const isBuyable = (p: Product) =>
  p.status === "published" && p.price !== null && p.price > 0 && p.availability === "in_stock" && (p.stock === null || p.stock > 0);

/** The only place cart money is worked out. The browser sends slugs and quantities, never prices. */
export function quoteCart(lines: CartLine[], products: Product[]): Quote {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const wanted = new Map<string, number>();
  for (const { slug, quantity } of lines) {
    if (!Number.isInteger(quantity) || quantity < 1) continue;
    wanted.set(slug, (wanted.get(slug) ?? 0) + quantity);
  }
  const quote: Quote = { lines: [], issues: [], itemCount: 0, subtotal: 0, shipping: 0, total: 0 };
  for (const [slug, requested] of wanted) {
    const p = bySlug.get(slug);
    if (!p || p.status !== "published") {
      quote.issues.push({ slug, message: "A product in your cart is no longer listed, so we removed it." });
      continue;
    }
    if (!isBuyable(p) || p.price === null) {
      quote.issues.push({ slug, message: `${p.name} cannot be bought online right now, so we removed it. Ask us on WhatsApp.` });
      continue;
    }
    const available = Math.min(MAX_QTY, p.stock ?? MAX_QTY);
    const quantity = Math.min(requested, available);
    if (quantity < requested) quote.issues.push({ slug, message: `We can send ${quantity} of ${p.name} in one order, so we changed the quantity.` });
    const lineTotal = p.price * quantity;
    quote.lines.push({ slug, name: p.title, variant: p.variant, price: p.price, quantity, image: p.images[0]?.src ?? null, lineTotal, available });
    quote.itemCount += quantity;
    quote.subtotal += lineTotal;
  }
  // Shipping is free on every order (shop policy).
  quote.total = quote.subtotal + quote.shipping;
  return quote;
}
