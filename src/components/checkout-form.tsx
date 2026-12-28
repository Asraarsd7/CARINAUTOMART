"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart, useMounted, useVehicle, vehicleLabel } from "@/lib/client-store";
import { formatPhone, inr } from "@/lib/format";
import { canDeliver, DELIVERY_STATES, deliveryEstimate, isPincode, stateForPincode, type DeliveryState } from "@/lib/pincode";
import { useFocusError } from "@/lib/use-focus-error";
import { useQuote } from "@/lib/use-quote";
import { waLink } from "@/lib/whatsapp";
import { Field } from "./form-field";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => { open(): void; on(event: string, cb: (r: { error?: { description?: string } }) => void): void } } }

const loadRazorpay = () => new Promise<void>((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => resolve();
  s.onerror = () => { s.remove(); reject(new Error("The payment window did not load. Check your connection and try again.")); };
  document.head.append(s);
});

type Result = { number: string; confirmed: boolean };

export function CheckoutForm({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const { lines, quote, stale, notices } = useQuote();
  const { replace } = useCart();
  const { vehicle } = useVehicle();
  const mounted = useMounted();
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"" | "starting" | "paying" | "verifying">("");
  const [pin, setPin] = useState("");
  const [state, setState] = useState<string>("");
  const [result, setResult] = useState<Result | null>(null);
  useFocusError(form, fields);
  useEffect(() => { if (result) { done.current?.focus(); window.scrollTo({ top: 0 }); } }, [result]);

  if (!mounted) return <div className="min-h-96" />;
  if (result) return (
    <div ref={done} tabIndex={-1} className="rounded-sm bg-concrete p-7 focus:outline-none sm:p-12">
      <h2 className="wide text-2xl">{result.confirmed ? "Paid. We have your order." : "We are checking your payment."}</h2>
      <p className="mt-5">Your order number is <b className="plate plate-signal plate-text ml-1 inline-block px-3 py-1">{result.number}</b></p>
      <p className="mt-5 max-w-prose">{result.confirmed ? "It leaves within 1 working day. Please record a video while you open the parcel; we need it for any claim about damage or a missing item." : "Your bank has not confirmed the payment to us yet. Do not pay again. Check the order in a few minutes, or message us with the number above."}</p>
      <div className="mt-7 flex flex-wrap gap-3"><Link className="btn btn-ink" href={`/track-order?order=${result.number}`}>Track this order</Link><a className="btn btn-line" href={waLink(whatsapp, `Hi, about my order ${result.number}: `)} target="_blank" rel="noopener">Message us</a></div>
    </div>
  );
  if (!lines.length) return <div className="rounded-sm bg-concrete p-8"><p className="wide-sm text-xl">Your cart is empty</p><Link href="/shop?buyable=1" className="btn btn-signal mt-6">Go to the shop</Link></div>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!quote || busy) return;
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy("starting"); setError(null); setFields({});
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, items: lines, expectedTotal: quote.total }) });
      const data = await res.json();
      if (!res.ok) {
        if (data.fields) setFields(data.fields);
        if (data.quote) replace(data.quote.lines.map((l: { slug: string; quantity: number }) => ({ slug: l.slug, quantity: l.quantity })));
        throw new Error(data.error);
      }
      await loadRazorpay();
      const rzp = new window.Razorpay!({
        key: data.keyId, order_id: data.razorpayOrderId, amount: data.amount, currency: "INR", name: "Car In Automart", description: `Order ${data.number}`,
        prefill: { name: d.name, email: d.email, contact: `+91${d.phone.replace(/\D/g, "").slice(-10)}` }, theme: { color: "#16181a" },
        modal: { ondismiss: () => { setBusy(""); setError("Payment was not completed, and nothing has been charged. You can try again."); } },
        handler: async (r: RazorpayResponse) => {
          setBusy("verifying");
          let confirmed = false;
          try {
            const v = await fetch("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
            confirmed = v.status === 200;
          } catch { /* shown as "checking"; the webhook settles it */ }
          replace([]);
          setResult({ number: data.number, confirmed });
        },
      });
      rzp.on("payment.failed", (r) => setError(r.error?.description ?? "The payment failed. You can try another method."));
      setBusy("paying");
      rzp.open();
    } catch (err) {
      setError((err instanceof Error && err.message) || "Something went wrong. Nothing has been charged.");
      setBusy("");
    }
  }

  // Once the PIN is complete it is judged here, so an older server message never lingers.
  const pinError = isPincode(pin) ? (canDeliver(pin) ? undefined : "We do not deliver to this PIN code. We cover the southern states only.") : fields.pincode;
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
      <div className="grid gap-10">
        <fieldset className="grid gap-5 sm:grid-cols-2"><legend className="wide-sm mb-5 text-xl">You</legend>
          <Field className="sm:col-span-2" label="Full name" name="name" required autoComplete="name" error={fields.name} />
          <Field label="Mobile number" name="phone" type="tel" inputMode="tel" required autoComplete="tel" error={fields.phone} hint="For the courier, and to track your order" />
          <Field label="Email" name="email" type="email" inputMode="email" required autoComplete="email" error={fields.email} hint="For your order confirmation" />
        </fieldset>
        <fieldset className="grid gap-5 sm:grid-cols-2"><legend className="wide-sm mb-5 text-xl">Delivery address</legend>
          <Field label="PIN code" name="pincode" inputMode="numeric" maxLength={6} required autoComplete="postal-code" error={pinError} value={pin}
            hint={canDeliver(pin) && state ? `Free delivery, usually ${deliveryEstimate(state as DeliveryState)} after dispatch` : "We deliver to the southern states"}
            onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); setPin(v); const s = stateForPincode(v); if (s) setState(s); }} />
          <Field label="State" name="state" required autoComplete="address-level1" error={fields.state} value={state} onChange={(e) => setState(e.target.value)}><option value="">Choose</option>{DELIVERY_STATES.map((s) => <option key={s}>{s}</option>)}</Field>
          <Field className="sm:col-span-2" label="House number and street" name="line1" required autoComplete="address-line1" error={fields.line1} />
          <Field className="sm:col-span-2" label="Area or landmark" name="line2" autoComplete="address-line2" error={fields.line2} />
          <Field label="Town or city" name="city" required autoComplete="address-level2" error={fields.city} />
          <Field label="Your car" name="vehicle" placeholder="So we can check it fits" defaultValue={vehicle ? vehicleLabel(vehicle) : ""} error={fields.vehicle} />
        </fieldset>
      </div>
      <aside className="self-start rounded-sm bg-concrete p-6 sm:p-8 lg:sticky lg:top-28" aria-label="Your order">
        <h2 className="wide-sm text-lg">Your order</h2>
        {notices.length > 0 && <ul role="status" className="mt-4 space-y-1 bg-signal p-3 text-sm font-semibold">{notices.map((n) => <li key={n}>{n}</li>)}</ul>}
        {quote ? <div className={`num ${stale ? "opacity-50" : ""}`}>
          <ul className="mt-4 border-t border-ink/20 text-sm">{quote.lines.map((l) => <li key={l.slug} className="flex justify-between gap-4 border-b border-ink/20 py-3"><span className="min-w-0">{l.quantity} × {l.name}{l.variant && <span className="block text-steel">For {l.variant}</span>}</span><b>{inr(l.lineTotal)}</b></li>)}</ul>
          <div className="mt-3 flex justify-between text-sm"><span>Delivery</span><span>Free</span></div>
          <div className="mt-3 flex items-baseline justify-between"><span className="font-semibold">Total</span><span className="wide-sm text-xl">{inr(quote.total)}</span></div>
        </div> : <p className="mt-4 text-sm">Checking prices…</p>}
        {error && <p role="alert" className="mt-5 text-sm font-semibold text-red">{error}</p>}
        <button className="btn btn-signal mt-6 w-full" disabled={!quote || stale || Boolean(busy)}>{busy === "starting" ? "Opening payment…" : busy === "paying" ? "Finish in the payment window" : busy === "verifying" ? "Confirming payment…" : `Pay ${quote ? inr(quote.total) : ""}`}</button>
        <p className="mt-4 text-xs text-steel">You pay through Razorpay by UPI, card or net banking. By paying you accept our <Link className="link" href="/policies/terms">terms</Link> and <Link className="link" href="/policies/returns">returns policy</Link>. Trouble paying? Call {formatPhone(phone)}.</p>
      </aside>
    </form>
  );
}
