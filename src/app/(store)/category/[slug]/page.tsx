import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Listing } from "@/components/listing";
import { PageHead } from "@/components/page-head";
import { VehiclePicker } from "@/components/vehicle-picker";
import { WaLink } from "@/components/wa-link";
import { getCatalogue } from "@/lib/catalogue";
import { vehicleIndex } from "@/lib/catalogue-query";
import { isFiltered, parseListing } from "@/lib/listing-params";
import { getSite } from "@/lib/site";

const find = async (slug: string) => { const cat = await getCatalogue(); return { cat, category: cat.categories.find((c) => c.slug === slug) }; };

export async function generateMetadata({ params, searchParams }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { category } = await find((await params).slug);
  if (!category) return {};
  return { title: `${category.name} for cars`, description: `${category.blurb} From Car In Automart, Khammam and Hyderabad.`, alternates: { canonical: `/category/${category.slug}` }, ...(isFiltered(parseListing(await searchParams)) && { robots: { index: false, follow: true } }) };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const [{ cat, category }, site, sp] = await Promise.all([find(slug), getSite(), searchParams]);
  if (!category) notFound();
  const inCategory = cat.products.filter((p) => p.category === slug);
  const others = cat.categories.filter((c) => c.slug !== slug && cat.products.some((p) => p.category === c.slug && p.status === "published"));
  return (
    <>
      <PageHead trail={[{ name: "Shop", href: "/shop" }, { name: category.name, href: `/category/${slug}` }]} title={category.name}><p>{category.blurb}</p></PageHead>
      {slug === "car-covers" && (
        <div className="bg-signal"><div className="wrap flex flex-col gap-4 py-8 lg:flex-row lg:items-center lg:gap-10">
          <h2 className="wide-sm shrink-0 text-xl">Which car is it for?</h2><div className="w-full max-w-3xl"><VehiclePicker index={vehicleIndex(inCategory)} /></div>
        </div></div>
      )}
      {slug === "window-film" && (
        <div className="wrap"><div className="flex flex-col gap-5 rounded-sm bg-concrete p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="max-w-prose">Film is sold and fitted in store. Tell us your car and which windows, and we confirm the film, the shade and the price, within the rules for tinted glass in India.</p>
          <WaLink number={site.whatsapp} message="Hi, please send me a price for window film (front, rear or sides): " className="btn btn-ink shrink-0">Ask about film</WaLink>
        </div></div>
      )}
      <div className="wrap pt-8 pb-section"><Listing params={sp} scope={{ category: slug }} path={`/category/${slug}`} /></div>
      <nav aria-label="Other categories" className="border-t border-line"><ul className="wrap flex flex-wrap gap-x-7 py-6">{others.map((c) => <li key={c.slug}><Link className="inline-flex min-h-11 items-center text-sm font-semibold hover:underline underline-offset-4" href={`/category/${c.slug}`}>{c.name}</Link></li>)}</ul></nav>
    </>
  );
}
