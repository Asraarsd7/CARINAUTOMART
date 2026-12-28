import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { AWARD, LEGAL } from "@/data/site";
import photos from "@/data/site-photos.json";
import { getCatalogue } from "@/lib/catalogue";

export const metadata: Metadata = { title: "About us", description: "Car In Automart has been in Khammam since 2012, selling, fitting and looking after cars from its showroom on Wyra Road.", alternates: { canonical: "/about" } };

export default async function About() {
  const cat = await getCatalogue();
  const dealers = cat.brands.filter((b) => b.authorisedDealer).map((b) => b.name);
  return (
    <>
      <PageHead trail={[{ name: "About", href: "/about" }]} title={`In Khammam since ${LEGAL.since}`}><p>Car In Automart sells car accessories, fits them, and looks after the cars they go on.</p></PageHead>
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[2/1] lg:aspect-[21/9]"><Image src={photos["showroom-front"].src} alt="The Car In Automart showroom on Wyra Road, Khammam" fill preload sizes="100vw" className="scale-[1.01] object-cover object-[50%_62%]" /></div>
      <div className="wrap grid gap-12 py-section lg:grid-cols-12 lg:gap-x-8">
        <div className="prose-car lg:col-span-6">
          <h2>What we do</h2>
          <p>The shop side stocks dash cams, headlights and fog lights, touchscreen head units, car covers, tyre inflators, jump starters and seat comfort. Order online and we deliver free across the southern states.</p>
          <p>The workshop side fits what we sell, with beam aiming for every light. It also handles paint protection film, ceramic and Teflon coating, washes, interior cleaning, denting and painting, alignment, tyres and oil.</p>
          <h2>Where we do it</h2>
          <p>The showroom is on Wyra Road in Khammam, beside National Mart. In Hyderabad we fit at The Detailing Mafia in Banjara Hills, Madhapur and Kompally. <Link href="/contact">See the addresses</Link>.</p>
          <h2>What you can hold us to</h2>
          <ul>
            <li>Genuine, branded products. We are an authorised dealer for {dealers.slice(0, -1).join(", ")} and {dealers.at(-1)}.</li>
            <li>If an authorised Indian seller has the same product for less, send us the link before you buy and we match it.</li>
            <li>We help with warranty claims: a WhatsApp message with your order number and warranty card is enough to start.</li>
            <li>We only say a product fits your car when the listing names your car. Otherwise, we check.</li>
          </ul>
        </div>
        <div className="grid content-start gap-10 lg:col-span-5 lg:col-start-8">
          <div className="relative aspect-[4/5]"><Image src={photos["work-thar"].src} alt="A red Mahindra Thar in the Car In detailing bay" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" /></div>
          <figure className="flex items-start gap-5 border-t border-ink pt-5"><Image src={photos["press-award"].src} width={photos["press-award"].width} height={photos["press-award"].height} alt="Two men on a stage holding a trophy and a framed certificate" sizes="160px" className="w-32 shrink-0" />
            <figcaption className="text-sm"><b className="block text-base">{AWARD.title}</b>{AWARD.body}<br /><a className="link mt-2 inline-block font-medium" href={AWARD.url} target="_blank" rel="noopener">Read Telangana Today&rsquo;s report</a></figcaption></figure>
        </div>
      </div>
    </>
  );
}
