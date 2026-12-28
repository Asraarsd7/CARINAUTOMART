import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/enquiry-form";
import { PageHead } from "@/components/page-head";
import { WaLink } from "@/components/wa-link";
import { enquiriesReady } from "@/lib/env";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Return or report a problem", description: "Tell us about a damaged, wrong, missing or faulty item.", alternates: { canonical: "/returns" } };
export const dynamic = "force-dynamic";

export default async function Returns() {
  const site = await getSite();
  const video = <WaLink number={site.whatsapp} askCar={false} message="Hi, I have a problem with my order. My order number is: ">Send it on WhatsApp</WaLink>;
  return (
    <>
      <PageHead trail={[{ name: "Return or report a problem", href: "/returns" }]} title="Return or report a problem"><p>Tell us within 48 hours of delivery if something is damaged, missing or wrong. We reply within one working day.</p></PageHead>
      <div className="wrap grid gap-12 pb-section lg:grid-cols-[minmax(0,32rem)_1fr] lg:gap-20">
        {enquiriesReady() ? <EnquiryForm kind="return" orderNumber subjects={["It arrived damaged", "Something is missing", "It is the wrong item", "It does not work", "It has not arrived"]} messageLabel="Tell us more" submitLabel="Send request" onSent="We reply within one working day. For damage, a missing or a wrong item, please also send your unboxing video on WhatsApp." /> : <div><p className="mb-5">Message us with your order number and what happened.</p>{video}</div>}
        <div className="prose-car self-start rounded-sm bg-concrete p-6 sm:p-9">
          <h2>What happens next</h2>
          <ul><li>For damage, a missing or a wrong item, send your unboxing video on WhatsApp with your order number.</li><li>We reply with how to send the item back.</li><li>We refund after it reaches us and is checked, within 3 to 5 business days.</li></ul>
          <p>The full terms are in our <Link href="/policies/returns">returns policy</Link>.</p>
          {enquiriesReady() && <div className="mt-6">{video}</div>}
        </div>
      </div>
    </>
  );
}
