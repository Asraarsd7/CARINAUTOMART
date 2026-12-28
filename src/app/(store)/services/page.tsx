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
      <div className="grid sm:grid-cols-[7fr_5fr]">
        <div className="relative aspect-[4/3] sm:aspect-auto sm:h-[clamp(24rem,46vw,46rem)]"><Image src={photos["work-bmw"].src} alt="Ceiling lights mirrored in the bonnet of a brown BMW X1" fill preload sizes="(min-width:640px) 58vw, 100vw" className="object-cover" /></div>
        <div className="relative aspect-[4/3] sm:aspect-auto"><Image src={photos["work-audi"].src} alt="A white Audi Q7 in the workshop" fill sizes="(min-width:640px) 42vw, 100vw" className="object-cover object-[30%_50%]" /></div>
      </div>
      <p className="wrap pt-3 text-xs text-steel">Customers&rsquo; cars in our own bays.</p>
      <div className="wrap grid gap-x-16 gap-y-12 py-section lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
        <div className="relative aspect-[4/5] self-start max-lg:hidden lg:sticky lg:top-28 lg:-ml-gutter"><Image src={photos["work-thar"].src} alt="A red Mahindra Thar in the detailing bay" fill sizes="(min-width:1024px) 38vw, 1px" className="object-cover" /></div>
        <div className="grid gap-14 lg:gap-20">{GROUPS.map(([g, sub]) => {
          const list = site.services.filter((s) => s.group === g);
          return list.length ? <section key={g} aria-label={g}><div className="flex items-baseline justify-between gap-6 border-b border-ink pb-3"><h2 className="text-sm">{g}</h2><p className="text-sm text-steel">{sub}</p></div>
            <ul>{list.map((s) => <li key={s.slug} className="grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-2 sm:items-baseline lg:py-5"><h3 className="title text-xl">{s.name}</h3><p className="text-sm text-graphite">{s.summary}</p></li>)}</ul></section> : null;
        })}</div>
      </div>
      <section id="book" className="bg-concrete py-14 lg:py-20"><div className="wrap">
        <h2 className="display text-2xl">Book a service</h2>
        <p className="mt-3 mb-9 max-w-prose">Pick what you need and we write the WhatsApp message for you. Rather talk? <a className="link num font-medium whitespace-nowrap" href={`tel:+91${site.phone}`}>Call {formatPhone(site.phone)}</a></p>
        <Booking key={pick} services={site.services} branches={site.branches} whatsapp={site.whatsapp} initialService={pick} />
      </div></section>
    </>
  );
}
