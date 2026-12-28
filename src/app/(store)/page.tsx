import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import showroom from "@/assets/showroom-cut.webp";
import { JsonLd, storeJsonLd } from "@/components/json-ld";
import { AddTextButton } from "@/components/add-to-cart";
import { ModelName } from "@/components/model-name";
import { OpenNow } from "@/components/open-now";
import { Price } from "@/components/price";
import { ProductImage } from "@/components/product-image";
import { Reviews } from "@/components/reviews";
import { VehiclePicker } from "@/components/vehicle-picker";
import { AWARD } from "@/data/site";
import photos from "@/data/site-photos.json";
import { getCatalogue } from "@/lib/catalogue";
import { filterProducts, vehicleIndex } from "@/lib/catalogue-query";
import { inr } from "@/lib/format";
import { hoursInWords } from "@/lib/hours";
import { isBuyable } from "@/lib/pricing";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The product that stands for each department in the contents list. Anything else shows its own first photo. */
const FACE: Record<string, string> = { "dash-cams": "pioneer-vrec-h520-dual-channel", lighting: "aozoom-led-projector-lenses", infotainment: "blaupunkt-ft-lauderdale-900-9-inch", "car-covers": "gkg-body-cover-velvet-kiger-punch-baleno", "tyre-care": "blaupunkt-tyre-inflator-tif-30-da-12v" };

export default async function Home() {
  const [cat, site] = await Promise.all([getCatalogue(), getSite()]);
  const live = cat.products.filter((p) => p.status === "published");
  const bySlug = new Map(live.map((p) => [p.slug, p]));
  const index = vehicleIndex(live);
  const departments = cat.categories.flatMap((c) => {
    const own = live.filter((p) => p.category === c.slug), prices = own.flatMap((p) => (p.price ? [p.price] : []));
    const face = bySlug.get(FACE[c.slug]) ?? own.find((p) => p.images.length);
    return own.length ? [{ ...c, count: own.length, from: prices.length ? Math.min(...prices) : null, image: face?.images[0] }] : [];
  });
  const picked = live.filter((p) => p.featured).sort((a, b) => a.featured! - b.featured!);
  const [lead, ...shelf] = (picked.length > 4 ? picked : filterProducts(cat, { buyable: true })).slice(0, 7);
  const [main, ...others] = site.branches;

  return (
    <>
      <JsonLd data={storeJsonLd(site)} />

      {/* The showroom front is the page: headline on the skyline, the shop's own sign as the signature. */}
      <section className="on-dark overflow-hidden bg-ink text-ivory">
        <div className="wrap relative z-10 pt-10 sm:pt-14 lg:pt-[4vw] 2xl:pt-16">
          <h1 className="display max-w-[23ch] text-[clamp(2.5rem,5.7vw,6.25rem)] leading-[1.02]">Everything your car left the showroom without.</h1>
        </div>
        <div className="relative flex flex-col lg:mt-[2.2vw] lg:block">
          <div className="wrap relative z-10 mt-5 pb-9 sm:mt-7 lg:absolute lg:inset-x-0 lg:top-[4.2vw] lg:mt-0 lg:pb-0">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:block lg:w-[34vw] 2xl:w-[31rem]">
              <p className="max-w-[34ch] text-ivory/90 lg:text-[clamp(1rem,1.25vw,1.25rem)] lg:leading-normal">Dash cams, lights, head units and covers. Delivered free across South India, or fitted for you in Khammam and Hyderabad.</p>
              <div className="flex flex-wrap gap-3 max-[349px]:*:grow lg:mt-[1.8vw]"><Link href="/shop" className="btn btn-solid">Enter the shop</Link><Link href="/services" className="btn btn-line">Book the workshop</Link></div>
            </div>
          </div>
          <Image src={showroom} alt="The graphite front of the Car In Automart showroom on Wyra Road, Khammam, with cars in its open bays" preload fetchPriority="high" sizes="(min-width: 768px) 100vw, 190vw" className="aspect-[660/564] w-full object-cover object-right md:aspect-auto md:h-auto" />
        </div>
      </section>

      {/* The question every sale starts with */}
      <section className="wrap pt-section" aria-labelledby="finder">
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[auto_1fr] lg:items-end">
          <h2 id="finder" className="display text-2xl lg:pb-3">What fits my</h2>
          <VehiclePicker index={index} large />
        </div>
        <p className="mt-6 max-w-[62ch] text-sm text-steel">Covers and fascia kits only work on the car they were made for. We match by the model named on the listing, for {index.reduce((n, m) => n + m.models.length, 0)} models from {index.length} makes, and when nothing is listed we say so. <Link className="link text-ink" href="/fit">See every car</Link></p>
      </section>

      {/* Contents */}
      <section className="wrap py-section" aria-labelledby="departments">
        <h2 id="departments" className="sr-only">Departments</h2>
        <div className="departments grid gap-x-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <ul className="border-t border-ink">
            {departments.map((d) => (
              <li key={d.slug} className="border-b border-line">
                <Link href={`/category/${d.slug}`} className="group grid grid-cols-[1fr_5rem] items-center gap-x-5 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_6rem] sm:gap-x-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:py-6">
                  <span><span className="display block text-xl underline-offset-[6px] group-hover:underline lg:text-2xl">{d.name}</span><span className="num mt-1 block text-sm text-steel">{d.count} {d.count === 1 ? "product" : "products"}{d.from ? `, from ${inr(d.from)}` : ", priced on enquiry"}</span></span>
                  <span className="text-sm text-graphite max-sm:hidden">{d.blurb}</span>
                  <span className="relative block aspect-square bg-concrete lg:hidden"><ProductImage image={d.image} alt="" sizes="96px" inset="p-2" /></span>
                </Link>
              </li>
            ))}
          </ul>
          <div aria-hidden className="relative max-lg:hidden"><div className="sticky top-28 aspect-[4/5] overflow-hidden bg-concrete">
            {departments.map((d) => <div key={d.slug} className="face absolute inset-0 bg-concrete"><ProductImage image={d.image} alt="" sizes="(min-width:1024px) 38vw, 1px" inset="p-[12%]" /></div>)}
          </div></div>
        </div>
      </section>

      {/* One product, properly shown, and a short list beside it */}
      {lead && <section className="bg-concrete" aria-labelledby="counter">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="group relative flex min-h-[26rem] flex-col sm:min-h-[36rem] lg:min-h-[46rem]">
            <div className="absolute inset-x-0 top-0 bottom-36"><ProductImage image={lead.images[0]} alt={lead.images[0]?.alt ?? ""} sizes="(min-width:1024px) 55vw, 100vw" inset="p-[9%] lg:p-[11%]" /></div>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-gutter pb-8 lg:pb-12">
              <div><p className="text-sm text-steel">{lead.brand}</p>
                <h3 className="display text-2xl"><Link href={`/shop/${lead.slug}`} className="underline-offset-8 group-hover:underline after:absolute after:inset-0"><ModelName>{lead.title.replace(`${lead.brand} `, "")}</ModelName></Link></h3>
                <p className="mt-2 text-sm">{lead.highlights.filter((h) => h !== "Authorised dealer").join(", ")}</p></div>
              <div className="flex shrink-0 items-center gap-4 min-[375px]:block min-[375px]:text-right"><Price product={lead} />{isBuyable(lead) && <div className="min-[375px]:mt-2"><AddTextButton slug={lead.slug} name={lead.name} /></div>}</div>
            </div>
          </div>
          <div className="px-gutter pt-4 pb-14 lg:py-16 lg:pl-10">
            <div className="flex items-baseline justify-between gap-6 border-b border-ink pb-4"><h2 id="counter" className="title text-xl">On the counter</h2><Link href="/shop?buyable=1" className="link shrink-0 text-sm">All you can buy online</Link></div>
            <ul>{shelf.map((p) => (
              <li key={p.slug} className="group relative flex items-center gap-4 border-b border-ink/15 py-3.5 sm:gap-6">
                <span className="relative size-20 shrink-0 sm:size-24"><ProductImage image={p.images[0]} alt="" sizes="96px" inset="p-1" /></span>
                <span className="min-w-0 grow"><span className="block text-xs text-steel">{p.brand}</span><h3 className="text-sm leading-snug font-medium"><Link href={`/shop/${p.slug}`} className="underline-offset-4 group-hover:underline after:absolute after:inset-0">{p.title}</Link></h3><span className="mt-1 block"><Price product={p} /></span></span>
                {isBuyable(p) && <AddTextButton slug={p.slug} name={p.name} />}
              </li>
            ))}</ul>
          </div>
        </div>
      </section>}

      {/* Workshop: two photographs at different scales and the work set as one paragraph */}
      <section className="on-dark bg-ink text-ivory" aria-labelledby="workshop">
        <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[44rem] lg:min-h-[56rem]"><Image src={photos["work-thar"].src} alt="A red Mahindra Thar in the Car In detailing bay, its bonnet reflecting the hexagon ceiling lights" fill sizes="(min-width:768px) 42vw, 100vw" className="object-cover" /></div>
          <div className="flex flex-col justify-between gap-14 px-gutter py-14 lg:py-24 lg:pl-[6vw]">
            <div>
              <h2 id="workshop" className="text-sm text-ash">The workshop does</h2>
              <p className="display mt-4 text-xl leading-[1.42] sm:text-[clamp(1.375rem,2.5vw,2.375rem)] sm:leading-[1.34]">
                {site.services.map((s, i) => <Fragment key={s.slug}>{i > 0 && (i === site.services.length - 1 ? " and " : ", ")}<Link href={`/services?service=${s.slug}#book`} className="underline decoration-ivory/30 decoration-1 underline-offset-[6px] hover:decoration-signal hover:decoration-2">{i ? s.name.charAt(0).toLowerCase() + s.name.slice(1) : s.name}</Link></Fragment>)}.
              </p>
              <p className="mt-8 max-w-[44ch] text-ash">All of it is done in store. Tell us the car and the job, and we send the price before you come.</p>
              <Link href="/services" className="btn btn-solid mt-7">Book the workshop</Link>
            </div>
            <figure className="md:-mr-gutter md:ml-[12%]"><div className="relative aspect-[16/10]"><Image src={photos["work-bmw"].src} alt="Ceiling lights mirrored in the bonnet of a brown BMW X1 at Car In" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" /></div><figcaption className="mt-3 text-xs text-ash">Customers&rsquo; cars, in our own bays.</figcaption></figure>
          </div>
        </div>
      </section>

      <Reviews site={site} />

      {/* Where to find us: one showroom, three places that fit */}
      {main && <section aria-labelledby="visit" className="wrap pb-section">
        <div className="grid gap-x-12 gap-y-9 lg:grid-cols-12">
          <div className="relative aspect-[4/3] lg:col-span-7 lg:-ml-gutter"><Image src={photos["showroom-angle"].src} alt="The showroom sign and its board of services, from the road" fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" /></div>
          <div className="lg:col-span-5 lg:self-end">
            <h2 id="visit" className="display text-2xl">On Wyra Road, Khammam</h2>
            <p className="mt-5 max-w-[38ch]">{main.address}</p>
            <p className="mt-4 text-sm text-balance text-steel">{hoursInWords(site.hours)}<br /><OpenNow hours={site.hours} /></p>
            <p className="mt-5 flex flex-wrap gap-3"><a className="btn btn-solid" href={main.mapUrl} target="_blank" rel="noopener">Directions<span className="sr-only"> to {main.name}</span></a><Link className="btn btn-line" href="/contact">Call or write</Link></p>
            <p className="mt-6 text-sm text-steel">Named <a className="link text-ink" href={AWARD.url} target="_blank" rel="noopener">{AWARD.title}</a>.</p>
          </div>
        </div>
        {others.length > 0 && <div className="mt-14 border-t border-ink pt-5 lg:mt-20">
          <h3 className="title text-lg">In Hyderabad, we fit at {others[0].host}</h3>
          <ul className="mt-4">{others.map((b) => <li key={b.id} className="grid items-center gap-x-10 border-t border-line py-3 text-sm sm:grid-cols-[11rem_1fr_auto]"><span className="font-medium">{b.name}</span><span className="text-steel">{b.address}</span><a className="link inline-flex min-h-11 items-center" href={b.mapUrl} target="_blank" rel="noopener">Directions<span className="sr-only"> to {b.name}</span></a></li>)}</ul>
        </div>}
      </section>}
    </>
  );
}
