import Link from "next/link";
import { AdminHead, Panel, Tag } from "@/components/admin/parts";
import { adminCounts } from "@/lib/admin-data";
import { readCatalogue } from "@/lib/catalogue";
import { env } from "@/lib/env";
import { hasDb } from "@/lib/db";

export default async function Overview() {
  const [counts, { products }] = await Promise.all([adminCounts(), readCatalogue()]);
  const live = products.filter((p) => p.status === "published");
  const low = live.filter((p) => p.availability === "in_stock" && p.stock !== null && p.stock <= 2);
  const setup: [string, boolean, string][] = [
    ["Database", hasDb(), "Holds products, orders and enquiries. Without it, nothing in this admin can be saved."],
    ["Online payment", Boolean(env.razorpay && hasDb()), "Razorpay keys. Until they are set, carts are sent to WhatsApp instead."],
    ["Payment webhook", Boolean(env.razorpayWebhookSecret), "Records a payment even if the customer closes the page too soon."],
    ["Order and enquiry emails", Boolean(env.email?.notify), "Resend key, sender address and the shop's inbox. Orders and enquiries still appear here without it."],
  ];
  const checks: [string, number, string][] = [
    ["Counted stock at 2 or fewer", low.length, "low-stock"], ["Products with something to confirm", products.filter((p) => p.notes.length).length, "to-confirm"],
    ["Without a photo", live.filter((p) => !p.images.length).length, "no-photo"], ["Price on enquiry", live.filter((p) => p.price === null).length, "no-price"], ["Drafts, hidden from the shop", products.length - live.length, "draft"],
  ];
  return (
    <>
      <AdminHead title="Overview" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Link href="/admin/orders" className="border border-line bg-white p-6 sm:p-8"><span className="display num block text-3xl">{counts.toSend}</span><span className="mt-2 block font-semibold">{counts.toSend === 1 ? "order to send" : "orders to send"}</span></Link>
        <Link href="/admin/enquiries" className="rounded-sm bg-ink p-6 text-white sm:p-8"><span className="display num block text-3xl">{counts.newEnquiries}</span><span className="mt-2 block font-semibold">{counts.newEnquiries === 1 ? "new enquiry" : "new enquiries"}</span></Link>
      </div>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
        <Panel title="Products to look at"><ul className="border-t border-line">{checks.map(([label, n, view]) => <li key={view} className="border-b border-line"><Link href={`/admin/products?view=${view}`} className="flex min-h-12 items-center justify-between gap-4 text-sm hover:underline underline-offset-4"><span>{label}</span><b className="num">{n}</b></Link></li>)}</ul></Panel>
        <Panel title="Setup"><ul className="border-t border-line">{setup.map(([name, on, why]) => <li key={name} className="flex items-start justify-between gap-4 border-b border-line py-3 text-sm"><div><b>{name}</b><p className="text-steel">{why}</p></div><Tag tone={on ? "good" : "wait"}>{on ? "Connected" : "Not set up"}</Tag></li>)}</ul></Panel>
      </div>
    </>
  );
}
