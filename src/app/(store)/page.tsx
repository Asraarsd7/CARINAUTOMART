import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { JsonLd, storeJsonLd } from "@/components/json-ld";
import { OpenNow } from "@/components/open-now";
import { ProductImage } from "@/components/product-image";
import { ProductSheet } from "@/components/product-tile";
import { Reviews } from "@/components/reviews";
import { VehiclePicker } from "@/components/vehicle-picker";
import { AWARD, LEGAL } from "@/data/site";
import photos from "@/data/site-photos.json";
import { getCatalogue } from "@/lib/catalogue";
import { filterProducts, vehicleIndex } from "@/lib/catalogue-query";
import { inr, plural } from "@/lib/format";
import { clock } from "@/lib/hours";
import { getSite } from "@/lib/site";
import type { Product } from "@/lib/types";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Which product stands for each category, and how much room the tile gets. */
const MOSAIC: { slug: string; lead: string; className: string; tone: string }[] = [
  { slug: "dash-cams", lead: "pioneer-vrec-h520-dual-channel", className: "col-span-2 row-span-2", tone: "bg-signal" },
  { slug: "lighting", lead: "aozoom-led-projector-lenses", className: "col-span-1 row-span-1", tone: "bg-concrete" },
  { slug: "infotainment", lead: "pioneer-dmh-z5290bt", className: "col-span-1 row-span-1", tone: "bg-concrete" },
  { slug: "car-covers", lead: "gkg-body-cover-velvet-kiger-punch-baleno", className: "col-span-2 row-span-1", tone: "bg-graphite" },
];

export default async function Home() {
  const [cat, site] = await Promise.all([getCatalogue(), getSite()]);
  const live = cat.products.filter((p) => p.status === "published");
  const bySlug = new Map(live.map((p) => [p.slug, p]));
  const count = (slug: string) => live.filter((p) => p.category === slug).length;
  const from = (slug: string) => { const prices = live.flatMap((p) => (p.category === slug && p.price ? [p.price] : [])); return prices.length ? Math.min(...prices) : null; };
  const index = vehicleIndex(live);
  const shelf = live.filter((p) => p.featured).sort((a, b) => a.featured! - b.featured!).slice(0, 8);
  const onShelf = shelf.length ? shelf : filterProducts(cat, { buyable: true }).slice(0, 8);
  const rest = cat.categories.filter((c) => !MOSAIC.some((m) => m.slug === c.slug) && count(c.slug));

  return (
    <>
      <JsonLd data={storeJsonLd(site)} />

      {/* Hero: the shop's own bay, with the finder set as a number plate */}
      <section className="relative bg-concrete">
        <div className="grid lg:min-h-[min(46rem,calc(100dvh-7.5rem))] lg:grid-cols-[1fr_minmax(0,41%)]">
          <div className="flex flex-col justify-center px-gutter pt-10 pb-8 lg:py-16 lg:pr-12 2xl:pl-[max(var(--spacing-gutter),calc((100vw-92rem)/2+var(--spacing-gutter)))]">
            <h1 className="wide max-w-[13ch] text-3xl">Fit your car out properly.</h1>
            <p className="mt-5 max-w-[36rem] text-lg text-graphite lg:mt-7">Genuine dash cams, lights, head units and covers. Delivered free across South India, or fitted for you in Khammam and Hyderabad.</p>
            <div className="mt-8 lg:relative lg:z-10 lg:mt-12 lg:-mr-36 lg:max-w-[46rem]">
              <h2 className="mb-3 text-sm font-semibold">What do you drive?</h2>
              <VehiclePicker index={index} />
            </div>
            <p className="mt-6 text-sm">Not looking for something car-specific? <Link className="link font-semibold" href="/shop">Browse everything</Link></p>
          </div>
          <div className="relative aspect-[4/3.4] lg:aspect-auto">
            <Image src={photos["work-thar"].src} alt="A red Mahindra Thar in the Car In detailing bay, its bonnet reflecting the hexagon ceiling lights" fill preload fetchPriority="high" sizes="(min-width: 1024px) 42vw, 100vw" className="object-cover object-[50%_35%]" />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="wrap py-section" aria-labelledby="categories">
        <h2 id="categories" className="wide text-2xl">What we stock</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 lg:mt-10 lg:grid-cols-4 lg:gap-4">
          {MOSAIC.map((m) => {
            const c = cat.categories.find((x) => x.slug === m.slug), lead = bySlug.get(m.lead);
            if (!c || !count(m.slug)) return null;
            const big = m.className.includes("row-span-2"), photo = lead?.images[0]?.kind === "scene", price = from(m.slug);
            return (
              <Link key={m.slug} href={`/category/${m.slug}`} className={`group relative isolate flex min-h-52 flex-col overflow-hidden rounded-sm sm:min-h-72 ${m.className} ${m.tone} ${photo ? "on-dark text-white" : ""}`}>
                <div className={`absolute inset-0 -z-10 transition-transform duration-500 ease-out group-hover:scale-[1.03] ${big ? "top-[32%] mix-blend-multiply sm:top-[22%]" : photo ? "" : "top-[42%] mix-blend-multiply sm:top-[36%]"}`}>
                  <ProductImage image={lead?.images[0]} alt="" sizes={big ? "(min-width:1024px) 46vw, 100vw" : photo ? "(min-width:1024px) 46vw, 100vw" : "(min-width:1024px) 23vw, 50vw"} inset={big ? "px-[9%] pb-[7%]" : "px-[13%] pb-[9%]"} className={photo ? "object-[50%_72%]" : ""} />
                </div>
                {photo && <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink/85 via-ink/40 to-transparent" />}
                <div className="p-4 sm:p-6">
                  <h3 className={`wide-sm ${big ? "text-2xl" : "text-lg sm:text-xl"}`}>{c.name}</h3>
                  <p className="num mt-1 text-sm">{count(m.slug)} products{price ? `, from ${inr(price)}` : ""}</p>
                </div>
              </Link>
            );
          })}
        </div>
        <ul className="mt-3 grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:mt-4 lg:grid-cols-4">
          {rest.map((c) => (
            <li key={c.slug}><Link href={`/category/${c.slug}`} className="group flex min-h-20 items-center justify-between gap-4 border-b border-ink py-4">
              <span><span className="wide-sm block text-lg">{c.name}</span><span className="num text-sm text-steel">{count(c.slug)} products</span></span>
              <ArrowIcon className="shrink-0 transition-transform group-hover:translate-x-1" />
            </Link></li>
          ))}
        </ul>
      </section>

      {/* Shelf */}
      <section className="wrap pb-section" aria-labelledby="shelf">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="shelf" className="wide text-2xl">Picked from the shelf</h2>
          <Link href="/shop?buyable=1" className="link py-2 text-sm font-semibold">Everything you can buy online</Link>
        </div>
        <div className="mt-8"><ProductSheet items={onShelf.map((product: Product) => ({ kind: "product", product }))} columns="grid-cols-2 lg:grid-cols-4" /></div>
      </section>

      {/* Makes, set as running text */}
      <section className="bg-concrete py-section" aria-labelledby="makes">
        <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16">
          <div>
            <h2 id="makes" className="wide-sm text-xl">Listed by name for your car</h2>
            <p className="mt-4 text-graphite">Covers and fascia kits only work on the car they were made for. We match them by the model on the listing, and when we don&rsquo;t have a match we say so.</p>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 lg:gap-x-8 lg:gap-y-3">
            {index.map((m) => (
              <li key={m.make}><Link href={`/fit?make=${encodeURIComponent(m.make)}`} className="wide inline-flex min-h-11 items-start text-xl decoration-[3px] underline-offset-[6px] hover:underline lg:text-2xl">{m.make}<sup className="num mt-1 ml-1 text-xs font-semibold tracking-normal text-steel" aria-label={plural(m.models.length, "model")}>{m.models.length}</sup></Link></li>
            ))}
          </ul>
        </div>
      </section>

      {/* Workshop */}
      <section className="on-dark bg-ink py-section text-white" aria-labelledby="workshop">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm lg:col-span-7"><Image src={photos["work-bmw"].src} alt="Ceiling lights mirrored in the bonnet of a brown BMW X1 at Car In" fill sizes="(min-width:1024px) 56vw, 100vw" className="object-cover" /></div>
          <div className="lg:col-span-5 lg:pl-4">
            <h2 id="workshop" className="wide text-2xl">Then hand us the keys.</h2>
            <p className="mt-5 max-w-prose text-[#cfd4d7]">Film, coatings, washes, dents, alignment, tyres and oil, all done in store. Tell us the car and the job, and we send the price before you come.</p>
            <ul className="mt-8 columns-1 gap-8 border-t border-white/20 sm:columns-2 lg:columns-1 xl:columns-2">
              {site.services.map((s) => <li key={s.slug} className="break-inside-avoid border-b border-white/20"><Link href={`/services?service=${s.slug}#book`} className="flex min-h-12 items-center text-sm hover:underline underline-offset-4">{s.name}</Link></li>)}
            </ul>
            <Link href="/services" className="btn btn-signal mt-8">Book a service</Link>
          </div>
        </div>
      </section>

      <Reviews site={site} />

      {/* Showroom */}
      <section aria-labelledby="visit" className="bg-concrete">
        <div className="relative aspect-[4/3] w-full sm:aspect-[21/9]"><Image src={photos["showroom-front"].src} alt="The graphite front of the Car In Automart showroom on Wyra Road, Khammam, with cars in its open bays" fill sizes="100vw" className="object-cover object-[60%_62%]" /></div>
        <div className="wrap py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <h2 id="visit" className="wide max-w-[18ch] text-2xl">On Wyra Road since {LEGAL.since}</h2>
            <p className="text-sm"><OpenNow hours={site.hours} /><br /><span className="text-steel">{clock(site.hours.weekday.open)} to {clock(site.hours.weekday.close)}, Sundays until {clock(site.hours.sunday.close)}</span></p>
          </div>
          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {site.branches.map((b) => (
              <li key={b.id} className="border-t-2 border-ink pt-4">
                <h3 className="wide-sm text-lg">{b.name}</h3>
                <p className="text-sm text-steel">{b.kind}{b.host && ` at ${b.host}`}</p>
                <p className="mt-3 text-sm">{b.address}</p>
                <a className="link mt-2 inline-flex min-h-11 items-center text-sm font-semibold" href={b.mapUrl} target="_blank" rel="noopener">Directions<span className="sr-only"> to {b.name}</span></a>
              </li>
            ))}
          </ul>
          <a href={AWARD.url} target="_blank" rel="noopener" className="group mt-12 flex max-w-xl items-center gap-5">
            <Image src={photos["press-award"].src} width={photos["press-award"].width} height={photos["press-award"].height} alt="The award being presented on stage" sizes="160px" className="w-28 rounded-sm sm:w-36" />
            <span className="text-sm"><b className="block text-base">{AWARD.title}</b>{AWARD.body}<span className="mt-1 block font-semibold underline underline-offset-4 group-hover:decoration-2">Telangana Today&rsquo;s report</span></span>
          </a>
        </div>
      </section>
    </>
  );
}
