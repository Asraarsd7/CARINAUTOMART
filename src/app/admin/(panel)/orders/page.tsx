import Link from "next/link";
import { OrderTags } from "@/components/admin/order-tags";
import { AdminHead, Pager, Tabs } from "@/components/admin/parts";
import { adminCounts, listOrders, ORDER_VIEWS, PAGE, type OrderView } from "@/lib/admin-data";
import { formatDateTime, inr } from "@/lib/format";

export const metadata = { title: "Orders" };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export default async function Orders({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams, q = one(sp.q).trim().slice(0, 100), page = Math.max(1, Math.floor(Number(one(sp.page))) || 1);
  const view = (Object.hasOwn(ORDER_VIEWS, one(sp.view)) ? one(sp.view) : "to-send") as OrderView;
  const [{ orders, total }, n] = await Promise.all([listOrders(view, q, page), adminCounts()]);
  const counts: Record<OrderView, number> = { "to-send": n.toSend, shipped: n.shipped, delivered: n.delivered, cancelled: n.cancelled, unpaid: n.unpaid };
  return (
    <>
      <AdminHead title="Orders"><form className="flex w-full gap-2 sm:w-auto"><input className="field sm:w-72" type="search" name="q" defaultValue={q} aria-label="Search orders" placeholder="Order number, name or phone" /><button className="btn btn-solid">Search</button></form></AdminHead>
      {q ? <p className="mb-5 text-sm">{total} found for “{q}”. <Link className="link" href="/admin/orders">Clear</Link></p> : <Tabs base="/admin/orders" param="view" current={view} options={(Object.keys(ORDER_VIEWS) as OrderView[]).map((v) => [v, ORDER_VIEWS[v], counts[v]])} />}
      <ul className="border border-line bg-white">
        {orders.map((o) => (
          <li key={o.id} className="relative grid gap-x-6 gap-y-1 border-b border-line p-4 last:border-b-0 hover:bg-concrete/50 sm:grid-cols-[9rem_1fr_auto] sm:items-center sm:p-5">
            <Link href={`/admin/orders/${o.id}`} className="num font-bold after:absolute after:inset-0">{o.number}</Link>
            <div className="min-w-0 text-sm"><b>{o.customerName}</b>, {o.address.city}, {o.address.state}<p className="truncate text-steel">{o.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}</p></div>
            <div className="flex flex-wrap items-center gap-3 sm:justify-end"><b className="num">{inr(o.total)}</b><OrderTags order={o} /><span className="w-full text-xs text-steel sm:text-right">{formatDateTime(o.createdAt)}</span></div>
          </li>
        ))}
        {!orders.length && <li className="p-8 text-sm">{q ? "Nothing matches." : view === "to-send" ? "Nothing to send. New paid orders appear here." : "None."}</li>}
      </ul>
      <Pager page={page} pages={Math.ceil(total / PAGE)} href={(p) => `/admin/orders?${new URLSearchParams(q ? { q, page: String(p) } : { view, page: String(p) })}`} />
    </>
  );
}
