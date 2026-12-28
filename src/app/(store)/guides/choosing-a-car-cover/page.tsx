import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageHead } from "@/components/page-head";
import { WaLink } from "@/components/wa-link";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Choosing a car cover", description: "Size, fabric, straps and how to put it on. What to check before you buy a car cover.", alternates: { canonical: "/guides/choosing-a-car-cover" } };

const Shot = ({ src, alt, caption }: { src: string; alt: string; caption: string }) => <figure className="my-8"><Image src={src} width={600} height={800} alt={alt} sizes="(min-width:700px) 600px, 100vw" className="aspect-[4/3] w-full rounded-sm object-cover" /><figcaption className="mt-2 text-sm text-steel">{caption}</figcaption></figure>;

export default async function Guide() {
  const site = await getSite();
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: "Choosing a car cover", datePublished: "2026-12-20", author: { "@type": "Organization", name: "Car In Automart" } }} />
      <PageHead trail={[{ name: "Guides", href: "/guides" }, { name: "Choosing a car cover", href: "/guides/choosing-a-car-cover" }]} title="Choosing a car cover"><p>A car parked outside in South India takes a beating: sun all afternoon, dust every evening, bird droppings, tree sap and, in the monsoon, rain. A good cover keeps most of that off. A bad one flaps in the wind, rubs the paint, or holds moisture against it.</p></PageHead>
      <article className="wrap pb-section"><div className="prose-car">
        <h2>Get the size for your car first</h2>
        <p>Size matters more than anything else. A cover that is too big catches the wind, balloons up and slaps against the body, and over weeks that rubbing dulls the paint. One that is too small strains at the seams and slips off the bumpers.</p>
        <p>Covers come in sizes for groups of cars of the same length and shape. One size fits a Kia Carens, a Hyundai Alcazar and an MG Hector; another fits a Tata Punch, a Baleno and a Nissan Magnite. Check that your model is named in the size, not only its type, because two hatchbacks can be quite different lengths.</p>
        <p>Some covers, such as the <Link href="/range/carmore-titan-shield">CARMORE Titan Shield</Link>, are made for one model. <Link href="/fit">Choose your car</Link> and we show only what is listed for it.</p>
        <h2>Fabric: what it keeps out, and what it lets out</h2>
        <ul>
          <li><b>Sun and dust.</b> A silver, reflective outer layer turns back much of the sun, so the car stays cooler and the paint fades more slowly.</li>
          <li><b>Rain.</b> A water-resistant cover keeps most rain off, but a car should not stay wrapped in a wet cover for days. Moisture trapped underneath can mark the paint.</li>
          <li><b>Scratches.</b> The inside should be soft where it touches the paint. Rough fabric on the inside is worse than no cover.</li>
        </ul>
        <p>Stitched seams with piping hold their shape better and last longer than plain folded edges.</p>
        <Shot src="/media/catalogue/gkg-cover-2.webp" alt="Silver cover fabric with a red piped seam" caption="The outer fabric and a piped seam, close up." />
        <h2>Straps that keep it on</h2>
        <p>Elastic at the front and back hems pulls the cover under the bumpers. For a car parked in the open, look for straps too. They tie under the car or around the wheels and stop the wind lifting the cover off.</p>
        <Shot src="/media/catalogue/gkg-cover-3.webp" alt="A black strap tied through a wheel" caption="A strap tied at the wheel holds the cover down in the wind." />
        <h2>How to put it on without scratching the paint</h2>
        <ul>
          <li>Wash off or wipe away dust first. Dust trapped under a cover rubs the paint like sandpaper.</li>
          <li>Let the engine and bonnet cool for a few minutes.</li>
          <li>Find the front, hook it over the front bumper and unroll it backwards over the roof.</li>
          <li>Pull the hems under the bumpers, then tie the straps.</li>
        </ul>
        <p>To take it off, fold each side up onto the roof, then roll it from front to back. It goes on the same way next time.</p>
        <h2>When a cover is not enough</h2>
        <p>A cover protects a parked car. It does not stop the heat in a car you drive every day; <Link href="/category/window-film">window film</Link> and a sunshade do that better. If you park under a tree, though, a cover is the only thing that keeps sap and droppings off the paint.</p>
      </div>
      <div className="mt-12 flex flex-wrap gap-3"><Link href="/category/car-covers" className="btn btn-signal">See car covers</Link><WaLink number={site.whatsapp} message="Hi, which car cover fits my car?" className="btn btn-line">Ask which one fits</WaLink></div></article>
    </>
  );
}
