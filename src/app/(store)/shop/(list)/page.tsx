import type { Metadata } from "next";
import { Listing } from "@/components/listing";
import { PageHead } from "@/components/page-head";
import { isFiltered, parseListing } from "@/lib/listing-params";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const q = parseListing(await searchParams);
  return { title: q.q ? `Search: ${q.q}` : "Shop car accessories", description: "Dash cams, lighting, head units, covers, tyre care and seat comfort. Filter by brand, price and feature.", alternates: { canonical: "/shop" }, ...(isFiltered(q) && { robots: { index: false, follow: true } }) };
}

export default async function Shop({ searchParams }: PageProps<"/shop">) {
  const params = await searchParams;
  const { q } = parseListing(params);
  return (
    <>
      <PageHead trail={[{ name: "Shop", href: "/shop" }]} title={q ? `“${q}”` : "The whole shop"} />
      <div className="wrap pb-section"><Listing params={params} path="/shop" /></div>
    </>
  );
}
