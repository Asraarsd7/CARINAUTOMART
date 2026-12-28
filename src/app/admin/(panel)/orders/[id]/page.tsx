import { notFound } from "next/navigation";
import { AArea, AField, ActionForm, SaveBar } from "@/components/admin/form";
import { OrderTags } from "@/components/admin/order-tags";
import { AdminHead, Panel } from "@/components/admin/parts";
import { getOrder } from "@/lib/admin-data";
import { formatDateTime, formatPhone, inr } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { checkPayment, updateOrder } from "../../../actions";

export const metadata = { title: "Order" };
export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const o = await getOrder((await params).id);
  if (!o) notFound();
  const unpaid = o.paymentStatus === "pending" || o.paymentStatus === "failed";
  return (
    <>
      <AdminHead title={o.number} back={{ href: "/admin/orders", label: "Orders" }}><OrderTags order={o} /></AdminHead>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="grid gap-5">
          <Panel title="Items"><ul className="num border-t border-line">{o.items.map((i) => <li key={i.slug} className="flex justify-between gap-4 border-b border-line py-3 text-sm"><span>{i.quantity} × {i.name}{i.variant && <span className="block text-steel">For {i.variant}</span>}</span><b>{inr(i.price * i.quantity)}</b></li>)}</ul><p className="num mt-4 flex justify-between font-bold"><span>Total, GST included</span><span>{inr(o.total)}</span></p></Panel>
          <Panel title="Progress">
            {unpaid && <div className="mb-6 rounded-sm bg-concrete p-4 text-sm"><p className="mb-3">This order has not been paid for. If the customer says they have paid, check with Razorpay.</p><ActionForm action={checkPayment}><input type="hidden" name="id" value={o.id} /><SaveBar label="Check payment" tone="btn-solid" /></ActionForm></div>}
            <ActionForm key={o.status} action={updateOrder} className="grid gap-5 sm:grid-cols-2">
              <input type="hidden" name="id" value={o.id} />
              <AField label="Status" name="status" required defaultValue={o.status}><option value="received">Received</option><option value="confirmed">Confirmed</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></AField>
              <AField label="Courier" name="courier" defaultValue={o.courier ?? ""} />
              <AField label="Tracking number" name="trackingNumber" defaultValue={o.trackingNumber ?? ""} /><AField label="Tracking link" name="trackingUrl" type="url" defaultValue={o.trackingUrl ?? ""} placeholder="https://" />
              <div className="sm:col-span-2"><AArea label="Private note" name="adminNote" defaultValue={o.adminNote ?? ""} /></div>
              <SaveBar label="Save order" className="sm:col-span-2" />
            </ActionForm>
            <p className="mt-5 text-xs text-steel">To refund, open the payment in your Razorpay dashboard. A full refund shows here once Razorpay reports it. Cancelling does not put counted stock back, so update the product too.</p>
          </Panel>
        </div>
        <Panel title="Customer">
          <div className="space-y-4 text-sm">
            <p><b>{o.customerName}</b><br /><a className="link num" href={`tel:+91${o.phone}`}>{formatPhone(o.phone)}</a><br /><a className="link [overflow-wrap:anywhere]" href={`mailto:${o.email}`}>{o.email}</a></p>
            <address className="not-italic">{o.address.line1}<br />{o.address.line2 && <>{o.address.line2}<br /></>}{o.address.city}<br />{o.address.state} <span className="num">{o.address.pincode}</span></address>
            {o.vehicle && <p>Car: <b>{o.vehicle}</b></p>}
            <p className="text-steel">Ordered {formatDateTime(o.createdAt)}{o.paidAt && <><br />Paid {formatDateTime(o.paidAt)}</>}{o.razorpayPaymentId && <><br /><span className="[overflow-wrap:anywhere]">Razorpay {o.razorpayPaymentId}</span></>}</p>
            <a className="btn btn-line w-full" href={waLink(o.phone, `Hello ${o.customerName}, this is Car In Automart about your order ${o.number}. `)} target="_blank" rel="noopener">WhatsApp the customer</a>
          </div>
        </Panel>
      </div>
    </>
  );
}
