import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { getCatalogue } from "@/lib/catalogue";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Brands", description: "Every brand at Car In Automart. Authorised dealer for Aozoom, Blaupunkt, Osram and Philips.", alternates: { canonical: "/brands" } };

export default async function Brands() {
  const cat = await getCatalogue();
  const names = new Map(cat.categories.map((c) => [c.slug, c.name]));
  const rows = cat.brands.map((b) => { const own = cat.products.filter((p) => p.brand === b.name && p.status === "published"); return { ...b, count: own.length, sells: [...new Set(own.map((p) => names.get(p.category)))].join(", ") }; }).filter((b) => b.count);
  const dealers = rows.filter((b) => b.authorisedDealer), rest = rows.filter((b) => !b.authorisedDealer);
  return (
    <>
      <PageHead trail={[{ name: "Brands", href: "/brands" }]} title="Brands"><p>We are an authorised dealer for {dealers.slice(0, -1).map((b) => b.name).join(", ")} and {dealers.at(-1)?.name}.</p></PageHead>
      <div className="wrap pb-section">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">{dealers.map((b) => (
          <li key={b.slug}><Link href={`/brands/${b.slug}`} className="group block">
            <span className="grid aspect-[4/3] place-items-center bg-concrete">{b.logo ? <Image src={b.logo.src} width={b.logo.width} height={b.logo.height} alt="" sizes="240px" className="max-h-16 w-auto max-w-[62%] object-contain mix-blend-multiply" /> : <span className="title text-xl">{b.name}</span>}</span>
            <span className="mt-3 flex justify-between gap-3 text-sm"><span className="font-medium underline-offset-4 group-hover:underline">{b.name}</span><span className="num text-steel">{plural(b.count, "product")}</span></span>
          </Link></li>
        ))}</ul>
        <ul className="mt-16 grid gap-x-10 border-t border-ink sm:grid-cols-2 xl:grid-cols-3">{rest.map((b) => (
          <li key={b.slug} className="border-b border-line"><Link href={`/brands/${b.slug}`} className="group flex min-h-20 items-center justify-between gap-5 py-3"><span className="title text-xl group-hover:underline underline-offset-4">{b.name}</span><span className="num text-right text-sm text-steel">{plural(b.count, "product")}<br />{b.sells}</span></Link></li>
        ))}</ul>
      </div>
    </>
  );
}
