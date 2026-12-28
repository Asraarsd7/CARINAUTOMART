import type { Metadata } from "next";
import Image from "next/image";
import { EnquiryForm } from "@/components/enquiry-form";
import { PhoneIcon, PinIcon } from "@/components/icons";
import { JsonLd, storeJsonLd } from "@/components/json-ld";
import { OpenNow } from "@/components/open-now";
import { PageHead } from "@/components/page-head";
import { WaLink } from "@/components/wa-link";
import photos from "@/data/site-photos.json";
import { enquiriesReady } from "@/lib/env";
import { formatPhone } from "@/lib/format";
import { clock } from "@/lib/hours";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Showroom, fitting points and contact", description: "Car In Automart in Khammam, Banjara Hills, Madhapur and Kompally. Addresses, hours, phone and WhatsApp.", alternates: { canonical: "/contact" } };
export const dynamic = "force-dynamic";

export default async function Contact() {
  const site = await getSite();
  const [main, ...others] = site.branches;
  return (
    <>
      <JsonLd data={storeJsonLd(site)} />
      <PageHead trail={[{ name: "Visit us", href: "/contact" }]} title="Visit or message us">
        <p>Every day {clock(site.hours.weekday.open)} to {clock(site.hours.weekday.close)}, Sundays until {clock(site.hours.sunday.close)}. {site.hours.note}</p>
      </PageHead>
      <div className="wrap flex flex-wrap items-center gap-3 pb-12">
        <WaLink number={site.whatsapp} message="Hi, I have a question." className="btn btn-signal">WhatsApp {formatPhone(site.whatsapp)}</WaLink>
        <a className="btn btn-line num" href={`tel:+91${site.phone}`}><PhoneIcon width={18} height={18} />Call {formatPhone(site.phone)}</a>
        <a className="btn btn-line" href={`mailto:${site.email}`}>{site.email}</a>
        <span className="text-sm sm:ml-2"><OpenNow hours={site.hours} /></span>
      </div>
      {main && <section className="bg-concrete lg:grid lg:grid-cols-2" aria-labelledby="b-main">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[30rem]"><Image src={photos["showroom-angle"].src} alt="The showroom from the road, with its board of services" fill preload sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /></div>
        <div className="flex flex-col justify-center px-gutter py-10 lg:px-16">
          <p className="text-sm text-steel">{main.kind}</p><h2 id="b-main" className="wide text-2xl">{main.name}</h2>
          <address className="mt-4 max-w-sm not-italic">{main.address}</address>
          <div className="mt-7 flex flex-wrap gap-3"><a className="btn btn-ink" href={main.mapUrl} target="_blank" rel="noopener"><PinIcon width={18} height={18} />Directions</a><WaLink number={site.whatsapp} message={`Hi, I would like to visit the ${main.name} showroom.`} className="btn btn-line">Tell us you&rsquo;re coming</WaLink></div>
        </div>
      </section>}
      <div className="wrap py-section">
        <h2 className="wide-sm text-xl">Fitting points in Hyderabad</h2><p className="mt-2 text-sm">Please book on WhatsApp before you come.</p>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">{others.map((b) => (
          <li key={b.id} id={b.id} className="border-t-2 border-ink pt-4"><h3 className="wide-sm text-lg">{b.name}</h3>{b.host && <p className="text-sm text-steel">at {b.host}</p>}<address className="mt-3 text-sm not-italic">{b.address}</address>
            <p className="mt-3 flex flex-wrap gap-x-6 text-sm font-semibold"><a className="link inline-flex min-h-11 items-center" href={b.mapUrl} target="_blank" rel="noopener">Directions<span className="sr-only"> to {b.name}</span></a><WaLink number={site.whatsapp} message={`Hi, I would like to visit the ${b.name} fitting point.`} className="link inline-flex min-h-11 items-center gap-1.5">Book</WaLink></p></li>
        ))}</ul>
      </div>
      {enquiriesReady() && <section id="message" className="border-t border-line"><div className="wrap grid gap-8 py-section lg:grid-cols-[1fr_minmax(0,32rem)] lg:justify-between">
        <div><h2 className="wide text-2xl">Or leave us a message</h2><p className="mt-4 max-w-md">Leave your number and we call you back in opening hours.</p></div>
        <EnquiryForm kind="general" subjects={["A product", "Headlight or fog light upgrade", "A dash cam (help me choose)", "Detailing or a service", "Something else"]} />
      </div></section>}
    </>
  );
}
