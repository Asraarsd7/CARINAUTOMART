import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing } from "@/components/listing";
import { PageHead } from "@/components/page-head";
import { getCatalogue } from "@/lib/catalogue";
import { isFiltered, parseListing } from "@/lib/listing-params";

const find = async (slug: string) => { const cat = await getCatalogue(); const brand = cat.brands.find((b) => b.slug === slug); return brand && cat.products.some((p) => p.brand === brand.name && p.status === "published") ? brand : null; };

export async function generateMetadata({ params, searchParams }: PageProps<"/brands/[slug]">): Promise<Metadata> {
  const brand = await find((await params).slug);
  return brand ? { title: `${brand.name} car accessories`, description: `Every ${brand.name} product at Car In Automart, with free delivery across South India.`, alternates: { canonical: `/brands/${brand.slug}` }, ...(isFiltered(parseListing(await searchParams)) && { robots: { index: false, follow: true } }) } : {};
}

export default async function BrandPage({ params, searchParams }: PageProps<"/brands/[slug]">) {
  const brand = await find((await params).slug);
  if (!brand) notFound();
  return (
    <>
      <PageHead trail={[{ name: "Brands", href: "/brands" }, { name: brand.name, href: `/brands/${brand.slug}` }]} title={brand.name}>{brand.authorisedDealer && <p>We are an authorised {brand.name} dealer.</p>}</PageHead>
      <div className="wrap pb-section"><Listing params={await searchParams} scope={{ brand: brand.name }} path={`/brands/${brand.slug}`} /></div>
    </>
  );
}
