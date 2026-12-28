import type { Metadata } from "next";
import Image from "next/image";
import { Booking } from "@/components/booking";
import { PageHead } from "@/components/page-head";
import photos from "@/data/site-photos.json";
import { formatPhone } from "@/lib/format";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Car detailing and service in Khammam and Hyderabad", description: "Paint protection film, ceramic and Teflon coating, washes, interior cleaning, denting and painting, alignment, tyres and oil change.", alternates: { canonical: "/services" } };

const GROUPS = [["Protect", "For the paint and the underbody"], ["Clean", "Inside and out"], ["Repair", "Bodywork, wheels and engine oil"]] as const;

export default async function Services({ searchParams }: PageProps<"/services">) {
  const [site, sp] = await Promise.all([getSite(), searchParams]);
  const pick = Array.isArray(sp.service) ? sp.service[0] : sp.service;
  return (
    <>
      <PageHead trail={[{ name: "Detailing and service", href: "/services" }]} title="Detailing and service"><p>All of it is done in store, at the Khammam showroom and our three Hyderabad fitting points. The price depends on the car and the work, so we send it before you come.</p></PageHead>
      <div className="wrap grid grid-cols-2 gap-3 lg:grid-cols-12 lg:gap-4">
        <figure className="col-span-2 lg:col-span-7"><div className="relative aspect-[4/3] lg:aspect-auto lg:h-[34rem]"><Image src={photos["work-bmw"].src} alt="Ceiling lights mirrored in the bonnet of a brown BMW X1" fill preload sizes="(min-width:1024px) 56vw, 100vw" className="rounded-sm object-cover" /></div></figure>
        <figure className="lg:col-span-5 lg:grid lg:h-[34rem] lg:grid-rows-2 lg:gap-4 max-lg:contents">
          <div className="relative aspect-square lg:aspect-auto"><Image src={photos["work-audi"].src} alt="A white Audi Q7 in the workshop" fill sizes="(min-width:1024px) 40vw, 50vw" className="rounded-sm object-cover" /></div>
          <div className="relative aspect-square lg:aspect-auto"><Image src={photos["work-thar"].src} alt="A red Mahindra Thar in the detailing bay" fill sizes="(min-width:1024px) 40vw, 50vw" className="rounded-sm object-cover object-[50%_62%]" /></div>
        </figure>
        <p className="col-span-2 text-xs text-steel lg:col-span-12">Customers&rsquo; cars in our own bays.</p>
      </div>
      <div className="wrap grid gap-12 py-section lg:grid-cols-3 lg:gap-10">
        {GROUPS.map(([g, sub]) => {
          const list = site.services.filter((s) => s.group === g);
          return list.length ? <section key={g} aria-label={g}><h2 className="wide-sm text-xl">{g}</h2><p className="text-sm text-steel">{sub}</p>
            <ul className="mt-5 border-t-2 border-ink">{list.map((s) => <li key={s.slug} className="border-b border-line py-4"><h3 className="font-semibold">{s.name}</h3><p className="mt-0.5 text-sm text-graphite">{s.summary}</p></li>)}</ul></section> : null;
        })}
      </div>
      <section id="book" className="bg-concrete py-14 lg:py-20"><div className="wrap">
        <h2 className="wide text-2xl">Book a service</h2>
        <p className="mt-3 mb-9 max-w-prose">Pick what you need and we write the WhatsApp message for you. Rather talk? <a className="link num font-semibold whitespace-nowrap" href={`tel:+91${site.phone}`}>Call {formatPhone(site.phone)}</a></p>
        <Booking key={pick} services={site.services} branches={site.branches} whatsapp={site.whatsapp} initialService={pick} />
      </div></section>
    </>
  );
}
