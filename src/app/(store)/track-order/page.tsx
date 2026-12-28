import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { TrackOrder } from "@/components/track-order";
import { WaLink } from "@/components/wa-link";
import { hasDb } from "@/lib/db";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Track an order", robots: { index: false } };

export default async function Track({ searchParams }: PageProps<"/track-order">) {
  const [{ order }, site] = await Promise.all([searchParams, getSite()]);
  return (
    <>
      <PageHead trail={[{ name: "Track an order", href: "/track-order" }]} title="Track an order"><p>{hasDb() ? "Use your order number and the mobile number you ordered with." : "Send us your order number and we tell you where it is."}</p></PageHead>
      <div className="wrap pb-section">
        {hasDb() ? <TrackOrder initial={(Array.isArray(order) ? order[0] : order) ?? ""} whatsapp={site.whatsapp} /> : <WaLink number={site.whatsapp} askCar={false} message="Hi, where is my order? My order number is: ">Ask on WhatsApp</WaLink>}
      </div>
    </>
  );
}
