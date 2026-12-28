import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Gallery } from "@/components/gallery";
import { VehiclePicker } from "@/components/vehicle-picker";
import { WaLink } from "@/components/wa-link";
import { getCatalogue } from "@/lib/catalogue";
import { RANGES, vehicleIndex } from "@/lib/catalogue-query";
import { inr } from "@/lib/format";
import { getSite } from "@/lib/site";

export const revalidate = 3600;
export const generateStaticParams = () => Object.keys(RANGES).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/range/[slug]">): Promise<Metadata> {
  const range = RANGES[(await params).slug];
  return range ? { title: range.name, description: range.intro, alternates: { canonical: `/range/${range.slug}` } } : {};
}

export default async function RangePage({ params }: PageProps<"/range/[slug]">) {
  const { slug } = await params;
  const range = Object.hasOwn(RANGES, slug) ? RANGES[slug] : null;
  const [cat, site] = await Promise.all([getCatalogue(), getSite()]);
  const products = cat.products.filter((p) => p.group === slug && p.status === "published");
  if (!range || !products.length) notFound();
  const index = vehicleIndex(products);
  const single = products.every((p) => p.fitments.length === 1);
  const byCar = new Map(products.flatMap((p) => p.fitments.map((f) => [`${f.make}|${f.model}`, p] as const)));
  return (
    <>
      <div className="wrap pt-5"><Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Car covers", href: "/category/car-covers" }, { name: range.name, href: `/range/${slug}` }]} /></div>
      <div className="wrap grid gap-8 pt-4 pb-14 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16 lg:pt-6">
        <Gallery images={products[0].images} />
        <div className="self-center">
          <h1 className="display text-2xl">{range.name}</h1>
          <p className="mt-5 text-lg text-graphite">{range.intro}</p>
          <h2 className="mt-8 mb-3 text-sm font-medium">Choose your car</h2>
          <VehiclePicker index={index} />
          <p className="mt-5 text-sm">Not in the list? <WaLink number={site.whatsapp} message={`Hi, do you have the ${range.name} for my car?`} className="link inline-flex items-center gap-1.5 font-medium">Ask us on WhatsApp</WaLink></p>
        </div>
      </div>
      <section className="bg-concrete py-14 lg:py-20"><div className="wrap">
        {single ? (
          <>
            <h2 className="title text-xl">Every car it is made for</h2>
            <div className="mt-8 columns-1 gap-10 sm:columns-2 lg:columns-3 xl:columns-4">{index.map((m) => (
              <div key={m.make} className="mb-8 break-inside-avoid"><h3 className="border-b border-ink pb-2 font-medium">{m.make}</h3><ul>{m.models.map((x) => <li key={x.model} className="border-b border-ink/15"><Link className="flex min-h-11 items-center text-sm hover:underline underline-offset-4" href={`/shop/${byCar.get(`${m.make}|${x.model}`)!.slug}`}>{x.model}</Link></li>)}</ul></div>
            ))}</div>
          </>
        ) : (
          <>
            <h2 className="title text-xl">Sizes and prices</h2>
            <ul className="mt-6 border-t border-ink">{[...products].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9)).map((p) => (
              <li key={p.slug} className="border-b border-ink/15"><Link href={`/shop/${p.slug}`} className="group flex items-center justify-between gap-6 py-4"><span className="text-sm group-hover:underline underline-offset-4 sm:text-base">{p.variant}</span><span className="num shrink-0 text-lg font-medium">{p.price ? inr(p.price) : "Ask us"}</span></Link></li>
            ))}</ul>
          </>
        )}
      </div></section>
    </>
  );
}
