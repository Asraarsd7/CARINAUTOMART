import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { PageHead } from "@/components/page-head";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };
export default async function Cart() {
  const site = await getSite();
  return <><PageHead trail={[{ name: "Cart", href: "/cart" }]} title="Your cart" /><div className="wrap pb-section"><CartView whatsapp={site.whatsapp} /></div></>;
}
