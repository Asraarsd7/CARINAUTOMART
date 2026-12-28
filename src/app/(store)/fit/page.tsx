import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { ProductSheet } from "@/components/product-tile";
import { VehiclePicker } from "@/components/vehicle-picker";
import { WaLink } from "@/components/wa-link";
import { getCatalogue } from "@/lib/catalogue";
import { filterProducts, fitStatus, vehicleIndex } from "@/lib/catalogue-query";
import { plural } from "@/lib/format";
import { getSite } from "@/lib/site";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export async function generateMetadata({ searchParams }: PageProps<"/fit">): Promise<Metadata> {
  const sp = await searchParams, make = one(sp.make), model = one(sp.model);
  const known = vehicleIndex((await getCatalogue()).products).find((m) => m.make === make);
  const car = known ? [make, known.models.some((m) => m.model === model) ? model : ""].filter(Boolean).join(" ") : "";
  const q = new URLSearchParams({ ...(car && { make }), ...(car !== make && car && { model }) });
  return { title: car ? `Listed for the ${car}` : "Shop by car", description: car ? `Products at Car In Automart listed by name for the ${car}.` : "Choose your make and model to see the covers and kits listed for it by name.", alternates: { canonical: q.size ? `/fit?${q}` : "/fit" } };
}

export default async function Fit({ searchParams }: PageProps<"/fit">) {
  const [cat, site, sp] = await Promise.all([getCatalogue(), getSite(), searchParams]);
  const index = vehicleIndex(cat.products);
  const make = index.find((m) => m.make === one(sp.make));
  const model = make?.models.find((m) => m.model === one(sp.model));
  const year = /^\d{4}$/.test(one(sp.year)) ? Number(one(sp.year)) : null;
  const vehicle = make && model ? { make: make.make, model: model.model, year } : null;
  const products = vehicle ? filterProducts(cat, { vehicle }) : [];
  const checkYear = vehicle ? products.filter((p) => fitStatus(p, vehicle).fit === "check-year") : [];
  const car = vehicle ? `${vehicle.make} ${vehicle.model}${year ? ` ${year}` : ""}` : "";
  const universal = cat.categories.filter((c) => ["dash-cams", "lighting", "tyre-care", "seat-comfort", "accessories"].includes(c.slug));
  return (
    <>
      <PageHead trail={[{ name: "Shop by car", href: "/fit" }]} title={vehicle ? car : make ? make.make : "Shop by car"}>
        {!vehicle && <p>Choose your car to see what is listed for it by name. We only show matches the listing states, so an empty result means “ask us”, not “it won&rsquo;t fit”.</p>}
      </PageHead>
      <div className="wrap max-w-4xl! mx-0! xl:ml-[max(0px,calc((100vw-92rem)/2))]!"><VehiclePicker key={`${make?.make}-${model?.model}-${year}`} index={index} initial={{ make: make?.make, model: model?.model, year }} /></div>
      <div className="wrap pt-12 pb-section">
        {vehicle ? (
          products.length ? (
            <>
              <h2 className="wide-sm text-xl">{plural(products.length, "product")} listed for this car</h2>
              {checkYear.length > 0 && <p className="mt-3 text-sm">Some of these are for certain years only. Check the listing, or pick your year above.</p>}
              <div className="mt-6"><ProductSheet items={products.map((product) => ({ kind: "product", product }))} columns="grid-cols-2 lg:grid-cols-4" eager={2} /></div>
            </>
          ) : <div className="rounded-sm bg-concrete p-7"><h2 className="wide-sm text-xl">Nothing is listed for that year</h2><p className="mt-3">Try “Any year”, or ask us.</p></div>
        ) : (
          <div className="columns-1 gap-10 sm:columns-2 lg:columns-3 xl:columns-4">{(make ? [make] : index).map((m) => (
            <div key={m.make} className="mb-9 break-inside-avoid"><h2 className="wide-sm border-b border-ink pb-2 text-lg">{m.make}</h2><ul>{m.models.map((x) => <li key={x.model} className="border-b border-line"><Link className="flex min-h-11 items-center justify-between text-sm hover:underline underline-offset-4" href={`/fit?${new URLSearchParams({ make: m.make, model: x.model })}`}>{x.model}<span className="num text-steel" aria-label={plural(x.count, "product")}>{x.count}</span></Link></li>)}</ul></div>
          ))}</div>
        )}
        {vehicle && (
          <div className="mt-14 grid gap-8 border-t border-ink pt-8 lg:grid-cols-2">
            <div><h2 className="wide-sm text-lg">Not tied to one car</h2><p className="mt-2 max-w-prose text-sm">These are not made for a single model. For bulbs and projectors, tell us your car and we confirm the fitting first.</p>
              <ul className="mt-4 flex flex-wrap gap-2">{universal.map((c) => <li key={c.slug}><Link className="btn btn-line" href={`/category/${c.slug}`}>{c.name}</Link></li>)}</ul></div>
            <div className="rounded-sm bg-concrete p-6 sm:p-8"><h2 className="wide-sm text-lg">Looking for something else for your {vehicle.model}?</h2><p className="mt-2 text-sm">Our listings do not name every car. Tell us what you want and we check.</p><div className="mt-5"><WaLink number={site.whatsapp} askCar={false} message={`Hi, my car is a ${car}. I'm looking for: `}>Ask about your {vehicle.model}</WaLink></div></div>
          </div>
        )}
      </div>
    </>
  );
}
