import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/add-to-cart";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EnquiryDialog } from "@/components/enquiry-form";
import { FitCheck } from "@/components/fit-check";
import { Gallery } from "@/components/gallery";
import { JsonLd, productJsonLd } from "@/components/json-ld";
import { Price } from "@/components/price";
import { ProductSheet } from "@/components/product-tile";
import { StickyBuy } from "@/components/sticky-buy";
import { WaLink } from "@/components/wa-link";
import { getCatalogue, getProduct } from "@/lib/catalogue";
import { fitmentYears, RANGES, relatedProducts } from "@/lib/catalogue-query";
import { enquiriesReady, env } from "@/lib/env";
import { isBuyable, MAX_QTY } from "@/lib/pricing";
import { getSite } from "@/lib/site";

export const revalidate = 3600;
export async function generateStaticParams() {
  return (await getCatalogue()).products.filter((p) => p.status === "published").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const hit = await getProduct((await params).slug);
  if (!hit) return {};
  const p = hit.product;
  const title = p.variant ? `${p.title} for ${p.variant}` : p.name;
  // Some listings have no description of their own: state only what the listing does say.
  const description = p.description || `${[title, p.type].filter(Boolean).join(". ")}. ${isBuyable(p) ? "In stock, with free delivery across South India." : "Ask Car In Automart for today's price."}`;
  return { title: title.length > 90 ? `${title.slice(0, 87)}…` : title, description, alternates: { canonical: `/shop/${p.slug}` }, openGraph: { title, description, ...(p.images[0] && { images: [{ url: p.images[0].src, width: p.images[0].width, height: p.images[0].height, alt: p.images[0].alt }] }) } };
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const [hit, site] = await Promise.all([getProduct((await params).slug), getSite()]);
  if (!hit) notFound();
  const { cat, product: p } = hit;
  const category = cat.categories.find((c) => c.slug === p.category)!;
  const brand = cat.brands.find((b) => b.name === p.brand);
  const range = p.group ? RANGES[p.group] : null;
  const related = relatedProducts(cat, p);
  const buyable = isBuyable(p);
  const full = p.variant ? `${p.title} for ${p.variant}` : p.name;
  const ask = `Hi, please send me the price and availability of:\n${full}\n${env.siteUrl}/shop/${p.slug}`;
  const specs: [string, string][] = [
    ...(p.brand ? [["Brand", p.brand] as [string, string]] : []), ...(p.type ? [["Type", p.type] as [string, string]] : []), ...p.specs.filter(([k]) => k !== "Type"),
    ...(p.sku ? [["SKU", p.sku] as [string, string]] : []), ...(p.warranty ? [["Warranty", p.warranty] as [string, string]] : []),
    ...(p.countryOfOrigin ? [["Country of origin", p.countryOfOrigin] as [string, string]] : []), ...(p.manufacturer ? [["Manufacturer or importer", p.manufacturer] as [string, string]] : []),
  ];
  const chips = p.highlights.filter((h) => h !== "Authorised dealer" && !h.startsWith("Made for the "));

  return (
    <>
      <JsonLd data={productJsonLd(p)} />
      <div className="wrap pt-5"><Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: category.name, href: `/category/${category.slug}` }, { name: full, href: `/shop/${p.slug}` }]} /></div>
      <div className="wrap grid gap-8 pt-4 pb-section lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14 lg:pt-6">
        <Gallery images={p.images} illustrative={p.category === "window-film"} />
        <div className="lg:sticky lg:top-28 lg:self-start">
          {brand && <Link href={`/brands/${brand.slug}`} className="inline-flex min-h-8 items-center text-sm font-semibold underline-offset-4 hover:underline">{brand.name}{brand.authorisedDealer && <span className="ml-2 font-normal text-steel">Authorised dealer</span>}</Link>}
          <h1 className="wide-sm mt-1 text-2xl [overflow-wrap:anywhere]">{p.title}</h1>
          {p.variant && <p className="plate plate-text mt-4 inline-block max-w-full px-4 py-2 text-base leading-snug">{p.variant}</p>}
          <div className="mt-5"><Price product={p} size="lg" /></div>
          <p className="mt-1.5 text-sm text-steel">
            {buyable ? <>In stock. GST and delivery included.</> : p.availability === "in_store" ? "Sold and fitted in store, not online." : p.availability === "out_of_stock" || p.stock === 0 ? "Out of stock online. Ask us when it is due." : "Tell us your car and we reply with the price and stock."}
          </p>
          {p.description && <p className="mt-5">{p.description}</p>}
          {chips.length > 0 && <ul className="mt-5 grid grid-cols-2 border-t border-line text-sm font-semibold">{chips.map((h) => <li key={h} className="border-b border-line py-2.5 pr-3">{h}</li>)}</ul>}
          {p.fitments.length > 0 && <FitCheck fitments={p.fitments} />}

          <div className="mt-6" id="buy">
            {buyable && <BuyBox slug={p.slug} name={full} max={Math.min(MAX_QTY, p.stock ?? MAX_QTY)} />}
            <div className={`grid gap-3 ${buyable ? "mt-1" : ""} sm:grid-cols-2`}>
              <WaLink number={site.whatsapp} message={ask} className={`btn ${buyable ? "btn-line" : "btn-signal"}`}>{buyable ? "Ask on WhatsApp" : "Get the price"}</WaLink>
              {enquiriesReady()
                ? <EnquiryDialog label="Ask for a call back" kind="product" subject={full} />
                : <a className="btn btn-line" href={`tel:+91${site.phone}`}>Call the shop</a>}
            </div>
          </div>

          <dl className="mt-8 border-t border-line text-sm">
            {buyable && <Row term="Delivery">Free. Leaves within 1 working day, then 1 to 3 days in Telangana and Andhra Pradesh, 7 to 8 days in the other southern states.</Row>}
            {p.category !== "window-film" && <Row term="Warranty">{p.warranty ?? "Manufacturer's warranty, card in the box. We help with claims on WhatsApp."}</Row>}
            {buyable && <Row term="Returns">Damaged, wrong or missing items within 48 hours, with your unboxing video. <Link className="link" href="/policies/returns">Returns policy</Link></Row>}
            <Row term="See it first">Khammam showroom, Wyra Road. <Link className="link" href="/contact">Directions and hours</Link></Row>
          </dl>
        </div>
      </div>

      {(p.specs.length > 0 || p.fitments.length > 0) && (
        <section className="bg-concrete py-14 lg:py-20">
          <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="wide-sm text-xl">Specification</h2>
              <dl className="mt-6 border-t border-ink">{specs.map(([k, v]) => <div key={k + v} className="grid grid-cols-[minmax(7rem,2fr)_3fr] gap-4 border-b border-ink/15 py-3 text-sm"><dt className="text-steel">{k}</dt><dd className="num font-semibold">{v}</dd></div>)}</dl>
              <p className="mt-4 text-xs text-steel">From the manufacturer&rsquo;s details as listed by the shop. If a figure you need is missing, ask us.</p>
            </div>
            {p.fitments.length > 0 && (
              <div>
                <h2 className="wide-sm text-xl">Listed for these cars</h2>
                <ul className="mt-6 border-t border-ink text-sm">{p.fitments.map((f) => (
                  <li key={f.listedAs} className="flex items-center justify-between gap-4 border-b border-ink/15 py-3"><span className="font-semibold">{f.listedAs}</span>{fitmentYears(f) && !f.listedAs.includes(String(f.yearFrom)) && <span className="num text-steel">{fitmentYears(f)}</span>}</li>
                ))}</ul>
                {p.fitmentNote && <p className="mt-4 text-sm">{p.fitmentNote}</p>}
                {range && <Link className="link mt-4 inline-flex min-h-11 items-center text-sm font-semibold" href={`/range/${range.slug}`}>This cover for other cars</Link>}
              </div>
            )}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="wrap py-section" aria-labelledby="related">
          <h2 id="related" className="wide-sm text-xl">{p.fitments.length && related.some((r) => r.fitments.length) ? "Also listed for the same car" : `More ${category.name.toLowerCase()}`}</h2>
          <div className="mt-6"><ProductSheet items={related.map((product) => ({ kind: "product", product }))} columns="grid-cols-2 lg:grid-cols-4" /></div>
        </section>
      )}
      {buyable && <StickyBuy slug={p.slug} name={p.title} price={p.price!} />}
    </>
  );
}

const Row = ({ term, children }: { term: string; children: React.ReactNode }) => <div className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-line py-3"><dt className="font-semibold">{term}</dt><dd>{children}</dd></div>;
