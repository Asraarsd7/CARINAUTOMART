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
        <div className="sheet"><ul className="grid-cols-2 lg:grid-cols-4">{dealers.map((b) => (
          <li key={b.slug} className="hover:bg-concrete"><Link href={`/brands/${b.slug}`} className="flex h-full flex-col p-5 sm:p-7">
            <span className="grid h-24 place-items-center sm:h-32">{b.logo ? <Image src={b.logo.src} width={b.logo.width} height={b.logo.height} alt="" sizes="240px" className="max-h-14 w-auto max-w-[85%] object-contain mix-blend-multiply" /> : <span className="wide-sm text-xl">{b.name}</span>}</span>
            <span className="mt-4 font-semibold">{b.name}</span><span className="num text-sm text-steel">{plural(b.count, "product")}</span>
          </Link></li>
        ))}</ul></div>
        <ul className="mt-12 grid gap-x-10 border-t border-ink sm:grid-cols-2 xl:grid-cols-3">{rest.map((b) => (
          <li key={b.slug} className="border-b border-line"><Link href={`/brands/${b.slug}`} className="group flex min-h-20 items-center justify-between gap-5 py-3"><span className="wide-sm text-xl group-hover:underline underline-offset-4">{b.name}</span><span className="num text-right text-sm text-steel">{plural(b.count, "product")}<br />{b.sells}</span></Link></li>
        ))}</ul>
      </div>
    </>
  );
}
