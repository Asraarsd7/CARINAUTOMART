"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { formatDate, inr } from "@/lib/format";
import type { TrackedOrder } from "@/lib/orders";
import { useFocusError } from "@/lib/use-focus-error";
import { waLink } from "@/lib/whatsapp";
import { Field } from "./form-field";

const STEPS = [["received", "Received"], ["confirmed", "Confirmed"], ["shipped", "Shipped"], ["delivered", "Delivered"]] as const;

export function TrackOrder({ initial, whatsapp }: { initial: string; whatsapp: string }) {
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  useFocusError(form, fields);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setError(null); setFields({}); setOrder(null);
    try {
      const res = await fetch("/api/orders/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      const data = await res.json();
      if (res.ok) setOrder(data.order); else { setError(data.error); setFields(data.fields ?? {}); }
    } catch { setError("You seem to be offline. Try again in a moment."); }
    setBusy(false);
  }
  const at = order ? STEPS.findIndex(([s]) => s === order.status) : -1;
  return (
    <div className="grid gap-12 lg:grid-cols-[24rem_1fr] lg:gap-20">
      <form ref={form} onSubmit={submit} noValidate className="grid content-start gap-5">
        <Field label="Order number" name="number" required defaultValue={initial} placeholder="CIA-" autoCapitalize="characters" error={fields.number} />
        <Field label="Mobile number" name="phone" type="tel" inputMode="tel" required autoComplete="tel" error={fields.phone} />
        {error && <p role="alert" className="text-sm font-semibold text-red">{error}</p>}
        <button className="btn btn-signal" disabled={busy}>{busy ? "Looking…" : "Show my order"}</button>
      </form>
      <div aria-live="polite">{order && (
        <section className="rounded-sm bg-concrete p-6 sm:p-9">
          <p className="plate plate-text inline-block px-3 py-1">{order.number}</p>
          <h2 className="wide-sm mt-5 text-xl">{order.status === "cancelled" ? "This order was cancelled" : order.paymentStatus !== "paid" && order.paymentStatus !== "refunded" ? "We have not received payment for this order" : STEPS[at][1]}</h2>
          <p className="mt-1 text-sm text-steel">Placed on {formatDate(order.placedOn)}, going to {order.city}.{order.paymentStatus === "refunded" && " Your payment has been refunded."}</p>
          {order.status !== "cancelled" && order.paymentStatus === "paid" && <ol className="mt-7 grid grid-cols-4 gap-1.5">{STEPS.map(([s, label], i) => <li key={s} aria-current={i === at ? "step" : undefined} className={`border-t-4 pt-2 text-xs sm:text-sm ${i <= at ? "border-ink font-semibold" : "border-ink/20 text-steel"}`}>{label}</li>)}</ol>}
          {order.trackingNumber && <p className="mt-6 text-sm">{order.courier ?? "Courier"}, tracking number <b className="num">{order.trackingNumber}</b>. {order.trackingUrl && <a className="link font-semibold" href={order.trackingUrl} target="_blank" rel="noopener">Track the parcel</a>}</p>}
          <ul className="num mt-6 border-t border-ink/20 text-sm">{order.items.map((i) => <li key={i.slug} className="flex justify-between gap-4 border-b border-ink/20 py-3"><span>{i.quantity} × {i.name}{i.variant && <span className="block text-steel">For {i.variant}</span>}</span><b>{inr(i.price * i.quantity)}</b></li>)}</ul>
          <p className="num mt-4 flex justify-between font-bold"><span>Total</span><span>{inr(order.total)}</span></p>
          <p className="mt-6 flex flex-wrap gap-x-6 text-sm font-semibold"><a className="link inline-flex min-h-11 items-center" href={waLink(whatsapp, `Hi, about my order ${order.number}: `)} target="_blank" rel="noopener">Message us about it</a><Link className="link inline-flex min-h-11 items-center" href="/returns">Report a problem</Link></p>
        </section>
      )}</div>
    </div>
  );
}
