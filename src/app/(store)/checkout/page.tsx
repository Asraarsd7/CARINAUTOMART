import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { PageHead } from "@/components/page-head";
import { checkoutReady } from "@/lib/env";
import { getSite } from "@/lib/site";
import { WaLink } from "@/components/wa-link";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Checkout() {
  const site = await getSite();
  return (
    <>
      <PageHead trail={[{ name: "Cart", href: "/cart" }, { name: "Checkout", href: "/checkout" }]} title="Checkout" />
      <div className="wrap pb-section">{checkoutReady() ? <CheckoutForm phone={site.phone} whatsapp={site.whatsapp} /> : (
        <div className="rounded-sm bg-concrete p-8 sm:p-12"><h2 className="wide-sm text-xl">Online payment is not open yet</h2><p className="mt-3 max-w-prose">We can still take your order. Send it to us on WhatsApp and we confirm stock, delivery and payment with you.</p><div className="mt-6"><WaLink number={site.whatsapp} message="Hi, I'd like to place an order.">Order on WhatsApp</WaLink></div></div>
      )}</div>
    </>
  );
}
