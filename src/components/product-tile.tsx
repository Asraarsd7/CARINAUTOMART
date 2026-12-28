import Link from "next/link";
import { RANGES, type ListItem } from "@/lib/catalogue-query";
import { inr } from "@/lib/format";
import { isBuyable } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { AddTextButton } from "./add-to-cart";
import { ModelName } from "./model-name";
import { Price } from "./price";
import { ProductImage } from "./product-image";

const SIZES = "(min-width: 1280px) 22vw, (min-width: 768px) 32vw, 50vw";
const LEAD_SIZES = "(min-width: 1280px) 45vw, (min-width: 768px) 64vw, 100vw";

/** No box: a photograph on a flat ground with its caption underneath. The lead is the same thing, larger. */
function Tile({ href, image, eyebrow, title, detail, footer, action, priority, lead }: {
  href: string; image: Product["images"][number] | undefined; eyebrow?: string | null; title: string; detail?: string; footer: React.ReactNode; action?: React.ReactNode; priority?: boolean; lead?: boolean;
}) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className={`relative overflow-hidden bg-concrete ${lead ? "aspect-[5/4] md:aspect-auto md:min-h-80 md:grow" : "aspect-[4/5]"}`}>
        <ProductImage image={image} sizes={lead ? LEAD_SIZES : SIZES} priority={priority} alt="" inset={lead ? "p-[9%]" : "p-[10%]"} />
      </div>
      <div className={`flex flex-col pt-3 ${lead ? "" : "grow"}`}>
        {eyebrow && <p className="text-xs text-steel">{eyebrow}</p>}
        <h3 className={`[overflow-wrap:anywhere] ${lead ? "title mt-1 text-xl" : "mt-0.5 text-sm leading-snug font-medium"}`}>
          <Link href={href} className="underline-offset-4 group-hover:underline after:absolute after:inset-0"><ModelName>{title}</ModelName></Link>
        </h3>
        {detail && <p className={`mt-1 line-clamp-2 text-steel ${lead ? "text-sm" : "text-xs"}`}>{detail}</p>}
        <div className="mt-auto flex min-h-13 items-end justify-between gap-2 pt-2">{footer}{action}</div>
      </div>
    </article>
  );
}

const hidden = new Set(["Authorised dealer"]);

export function ProductTile({ product: p, priority, lead }: { product: Product; priority?: boolean; lead?: boolean }) {
  return (
    <Tile href={`/shop/${p.slug}`} image={p.images[0]} eyebrow={p.brand ?? p.type} title={p.title} priority={priority} lead={lead}
      detail={p.variant ? `For ${p.variant}` : p.highlights.filter((h) => !hidden.has(h)).slice(0, lead ? 5 : 3).join(", ") || p.type}
      footer={<Price product={p} />} action={isBuyable(p) ? <AddTextButton slug={p.slug} name={p.name} /> : null} />
  );
}

export function RangeTile({ item, href, priority }: { item: Extract<ListItem, { kind: "range" }>; href?: string; priority?: boolean }) {
  const range = RANGES[item.group];
  const cars = item.products.flatMap((p) => p.fitments).length;
  return (
    <Tile href={href ?? `/range/${range.slug}`} image={item.lead.images[0]} eyebrow={range.brand} title={range.name} priority={priority}
      detail={item.group === "gkg-velvet" ? `${item.products.length} sizes, listed for ${cars} cars` : `Made for ${cars} car models`}
      footer={<div><p className="num text-base font-medium">{item.fromPrice ? `From ${inr(item.fromPrice)}` : <span className="text-sm">Price on enquiry</span>}</p><p className="text-xs text-steel">Choose your car</p></div>} />
  );
}

/** With `lead`, the first product takes a block of four and sets the scale for the rest. */
export function ProductSheet({ items, columns = "grid-cols-2 md:grid-cols-3 xl:grid-cols-4", eager = 0, lead }: { items: ListItem[]; columns?: string; eager?: number; lead?: boolean }) {
  return (
    <ul className={`products grid grid-flow-dense gap-x-4 gap-y-9 sm:gap-x-6 lg:gap-y-14 ${columns}`}>
      {items.map((item, i) => {
        const first = lead && i === 0 && item.kind === "product" && Boolean(item.product.images.length);
        return (
          <li key={item.kind === "product" ? item.product.slug : item.group} className={first ? "col-span-2 md:row-span-2" : ""}>
            {item.kind === "product" ? <ProductTile product={item.product} priority={i < eager} lead={first} /> : <RangeTile item={item} priority={i < eager} />}
          </li>
        );
      })}
    </ul>
  );
}
