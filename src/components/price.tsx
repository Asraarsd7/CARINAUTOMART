import { inr } from "@/lib/format";
import type { Product } from "@/lib/types";

export function Price({ product: p, size = "sm" }: { product: Pick<Product, "price" | "mrp" | "mrpVerified" | "availability">; size?: "sm" | "lg" }) {
  const big = size === "lg" ? "text-2xl font-medium tracking-tight" : "text-base font-medium";
  if (p.price === null) {
    return <p className={size === "lg" ? "title text-xl" : "text-sm font-medium"}>{p.availability === "in_store" ? "Sold in store" : "Price on enquiry"}</p>;
  }
  // An MRP appears only after someone has checked it against the box.
  const mrp = p.mrpVerified && p.mrp && p.mrp > p.price ? p.mrp : null;
  return (
    <p className="num flex flex-wrap items-baseline gap-x-3">
      <span className={big}>{inr(p.price)}</span>
      {mrp && <span className="text-sm text-steel">MRP <s>{inr(mrp)}</s></span>}
    </p>
  );
}
