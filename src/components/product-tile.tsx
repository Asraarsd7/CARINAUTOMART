import Link from "next/link";
import { RANGES, type ListItem } from "@/lib/catalogue-query";
import { inr } from "@/lib/format";
import { isBuyable } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { AddIconButton } from "./add-to-cart";
import { Price } from "./price";
import { ProductImage } from "./product-image";

const SIZES = "(min-width: 1280px) 280px, (min-width: 1024px) 30vw, (min-width: 640px) 33vw, 50vw";

function Tile({ href, image, eyebrow, title, detail, footer, action, priority }: {
  href: string; image: Product["images"][number] | undefined; eyebrow?: string | null; title: string; detail?: string; footer: React.ReactNode; action?: React.ReactNode; priority?: boolean;
}) {
  return (
    <article className="group flex h-full flex-col">
      <div className="relative aspect-square overflow-hidden bg-white">
        <div className="absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.03]"><ProductImage image={image} sizes={SIZES} priority={priority} alt="" /></div>
      </div>
      <div className="flex grow flex-col p-3.5 pt-3 sm:p-5 sm:pt-4">
        {eyebrow && <p className="text-xs text-steel">{eyebrow}</p>}
        <h3 className="mt-0.5 text-sm leading-snug font-semibold [overflow-wrap:anywhere]">
          <Link href={href} className="after:absolute after:inset-0 group-hover:underline underline-offset-4">{title}</Link>
        </h3>
        {detail && <p className="mt-1.5 line-clamp-2 text-xs text-steel">{detail}</p>}
        <div className="mt-auto flex min-h-14 items-end justify-between gap-2 pt-3">{footer}{action}</div>
      </div>
    </article>
  );
}

const hidden = new Set(["Authorised dealer"]);

export function ProductTile({ product: p, priority }: { product: Product; priority?: boolean }) {
  return (
    <Tile href={`/shop/${p.slug}`} image={p.images[0]} eyebrow={p.brand ?? p.type} title={p.title} priority={priority}
      detail={p.variant ? `For ${p.variant}` : p.highlights.filter((h) => !hidden.has(h)).slice(0, 3).join(", ") || p.type}
      footer={<Price product={p} />} action={isBuyable(p) ? <AddIconButton slug={p.slug} name={p.name} /> : null} />
  );
}

export function RangeTile({ item, href, priority }: { item: Extract<ListItem, { kind: "range" }>; href?: string; priority?: boolean }) {
  const range = RANGES[item.group];
  const cars = item.products.flatMap((p) => p.fitments).length;
  return (
    <Tile href={href ?? `/range/${range.slug}`} image={item.lead.images[0]} eyebrow={range.brand} title={range.name} priority={priority}
      detail={item.group === "gkg-velvet" ? `${item.products.length} sizes, listed for ${cars} cars` : `Made for ${cars} car models`}
      footer={<div><p className="num text-lg font-bold">{item.fromPrice ? <><span className="text-sm font-semibold">From </span>{inr(item.fromPrice)}</> : <span className="text-sm font-semibold">Price on enquiry</span>}</p><p className="text-xs text-steel">Choose your car</p></div>} />
  );
}

export function ProductSheet({ items, columns = "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4", eager = 0 }: { items: ListItem[]; columns?: string; eager?: number }) {
  return (
    <div className="sheet">
      <ul className={columns}>
        {items.map((item, i) => (
          <li key={item.kind === "product" ? item.product.slug : item.group}>
            {item.kind === "product" ? <ProductTile product={item.product} priority={i < eager} /> : <RangeTile item={item} priority={i < eager} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
