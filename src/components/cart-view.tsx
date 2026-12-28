"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart, useMounted } from "@/lib/client-store";
import { inr, plural } from "@/lib/format";
import { useQuote } from "@/lib/use-quote";
import { cartMessage, waLink } from "@/lib/whatsapp";
import { Stepper } from "./add-to-cart";
import { WhatsAppIcon } from "./icons";

export function CartView({ whatsapp }: { whatsapp: string }) {
  const { set } = useCart();
  const { lines, quote, stale, failed, notices, retry } = useQuote();
  const Notices = notices.length ? <ul role="status" className="mb-6 space-y-2 rounded-md bg-signal p-4 text-sm font-semibold">{notices.map((n) => <li key={n}>{n}</li>)}</ul> : null;
  if (!useMounted()) return <div className="min-h-72" />;
  if (!lines.length) return <>{Notices}<div className="rounded-sm bg-concrete p-8 sm:p-12"><h2 className="wide-sm text-xl">Nothing in here yet</h2><p className="mt-3">Add something from the shop and it waits for you here.</p><div className="mt-6 flex flex-wrap gap-3"><Link className="btn btn-signal" href="/shop?buyable=1">See what you can buy online</Link><Link className="btn btn-line" href="/fit">Shop by car</Link></div></div></>;
  if (failed && !quote) return <div role="alert" className="rounded-sm bg-concrete p-8"><p className="font-semibold">We could not load your cart&rsquo;s prices.</p><button type="button" className="btn btn-ink mt-5" onClick={retry}>Try again</button></div>;
  if (!quote) return <p role="status" className="min-h-72">Checking prices…</p>;
  return (
    <>
      {Notices}
      <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <ul className="border-t border-ink">{quote.lines.map((l) => {
          const quantity = lines.find((x) => x.slug === l.slug)?.quantity ?? l.quantity;
          return (
            <li key={l.slug} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
              <Link href={`/shop/${l.slug}`} tabIndex={-1} aria-hidden className="relative block aspect-square bg-white">{l.image && <Image src={l.image} alt="" fill sizes="128px" className="object-contain" />}</Link>
              <div className="flex min-w-0 flex-col">
                <div className="flex justify-between gap-4"><div className="min-w-0"><Link href={`/shop/${l.slug}`} className="font-semibold hover:underline underline-offset-4">{l.name}</Link>{l.variant && <p className="text-sm text-steel">For {l.variant}</p>}<p className="num mt-0.5 text-sm text-steel">{inr(l.price)} each</p></div><p className="num shrink-0 font-bold">{inr(l.price * quantity)}</p></div>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2"><Stepper value={quantity} max={l.available} onChange={(n) => set(l.slug, n)} label={l.name} /><button type="button" className="link min-h-11 text-sm" onClick={() => set(l.slug, 0)}>Remove<span className="sr-only"> {l.name}</span></button></div>
              </div>
            </li>
          );
        })}</ul>
        <aside className="self-start rounded-sm bg-concrete p-6 sm:p-8 lg:sticky lg:top-28" aria-label="Order total">
          <dl className={`num transition-opacity ${stale ? "opacity-50" : ""}`}>
            <div className="flex justify-between py-1.5"><dt>{plural(quote.itemCount, "item")}</dt><dd>{inr(quote.subtotal)}</dd></div>
            <div className="flex justify-between py-1.5"><dt>Delivery</dt><dd>Free</dd></div>
            <div className="mt-3 flex items-baseline justify-between border-t border-ink pt-4"><dt className="font-semibold">Total</dt><dd className="wide-sm text-xl">{inr(quote.total)}</dd></div>
          </dl>
          <p className="mt-1 text-xs text-steel">GST included.</p>
          <div className="mt-6 grid gap-3">
            {quote.canPayOnline && (stale ? <button type="button" className="btn btn-signal" disabled>Check out</button> : <Link href="/checkout" className="btn btn-signal">Check out</Link>)}
            <a className={`btn ${quote.canPayOnline ? "btn-line" : "btn-signal"}`} href={waLink(whatsapp, cartMessage(quote.lines, inr(quote.total)))} target="_blank" rel="noopener"><WhatsAppIcon />Order on WhatsApp</a>
          </div>
          {!quote.canPayOnline && <p className="mt-4 text-sm">Online payment is not open yet. Send us this cart on WhatsApp and we confirm stock and payment with you there.</p>}
        </aside>
      </div>
    </>
  );
}
