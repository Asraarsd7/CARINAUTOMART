"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/data/site";
import type { VehicleIndex } from "@/lib/catalogue-query";
import { useCart, useMounted, useVehicle, vehicleLabel } from "@/lib/client-store";
import { formatPhone } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { Dialog } from "./dialog";
import { CartIcon, ChevronIcon, MenuIcon, SearchIcon } from "./icons";
import { OpenNow } from "./open-now";
import { SearchPanel } from "./search-panel";
import { fitHref, VehiclePicker } from "./vehicle-picker";

export type MenuCategory = { name: string; slug: string; count: number };
const navItem = "on-dark inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap decoration-signal decoration-2 underline-offset-8 hover:underline";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname();
  const active = path === href || path.startsWith(`${href}/`);
  return <Link href={href} aria-current={active ? "page" : undefined} className={`${navItem} ${active ? "underline" : ""}`}>{children}</Link>;
}

/** Opens on a press, never on hover alone, so it works the same with a finger, a mouse or a keyboard. */
export function ShopPanel({ categories, dealers, announcement }: { categories: MenuCategory[]; dealers: { name: string; slug: string }[]; announcement: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const active = ["/shop", "/category", "/range", "/brands"].some((m) => path === m || path.startsWith(`${m}/`));
  const close = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); document.removeEventListener("keydown", escape); };
  }, [open]);
  return (
    <div ref={root}>
      <button ref={trigger} type="button" aria-expanded={open} aria-controls="shop-panel" onClick={() => setOpen(!open)} className={`${navItem} ${active ? "underline" : ""}`}>Shop<ChevronIcon className={open ? "rotate-180" : ""} /></button>
      <div id="shop-panel" hidden={!open} className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-b border-line bg-ivory text-ink shadow-[0_24px_40px_-24px_rgb(30_33_35/0.5)]">
        <div className="wrap grid grid-cols-[1fr_17rem] gap-16 pt-9 pb-10">
          <ul className="grid grid-cols-2 gap-x-12">{categories.map((c) => (
            <li key={c.slug} className="border-b border-line"><Link onClick={close} href={`/category/${c.slug}`} className="display flex min-h-16 items-center justify-between gap-4 text-xl underline-offset-4 hover:underline">{c.name}<span className="num font-sans text-sm tracking-normal text-steel">{c.count}</span></Link></li>
          ))}</ul>
          <div className="text-sm">
            <ul>{[["/shop", "Everything in the shop"], ["/shop?buyable=1", "What you can buy online"], ["/fit", "Shop by car"], ["/brands", "All brands"]].map(([href, label]) => <li key={href}><Link onClick={close} href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link></li>)}</ul>
            <p className="mt-5 text-steel">Authorised dealer for {dealers.map((d, i) => <span key={d.slug}>{i > 0 && (i === dealers.length - 1 ? " and " : ", ")}<Link onClick={close} className="link text-ink" href={`/brands/${d.slug}`}>{d.name}</Link></span>)}.</p>
            {announcement && <p className="mt-3 text-steel">{announcement}.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeaderActions({ categories }: { categories: MenuCategory[] }) {
  const [searching, setSearching] = useState(false);
  const mounted = useMounted();
  const { count } = useCart();
  const n = mounted ? count : 0;
  const tool = "on-dark inline-flex min-h-12 min-w-11 items-center justify-center gap-2 text-sm underline-offset-8 decoration-signal decoration-2 hover:underline";
  return (
    <div className="flex items-center justify-end gap-1 sm:gap-5 lg:gap-7">
      <button type="button" className={tool} onClick={() => setSearching(true)} aria-haspopup="dialog"><SearchIcon /><span className="max-sm:sr-only">Search</span></button>
      <Link href="/cart" className={`${tool} -mr-2 sm:mr-0`}>
        <CartIcon className="sm:hidden" /><span className="max-sm:sr-only">Cart</span>{" "}
        {n > 0 && <span className="num grid h-5 min-w-5 place-items-center bg-signal px-1 text-xs font-medium text-ink max-sm:-ml-3 max-sm:-translate-y-2">{n}</span>}
        {n > 0 && <span className="sr-only"> {n === 1 ? "item" : "items"}</span>}
      </Link>
      <Dialog open={searching} onClose={() => setSearching(false)} label="Search" kind="full" bare>
        <SearchPanel onClose={() => setSearching(false)} categories={categories} />
      </Dialog>
    </div>
  );
}

export function CarButton({ index }: { index: VehicleIndex }) {
  const [open, setOpen] = useState(false);
  const saved = useVehicle();
  const vehicle = useMounted() ? saved.vehicle : null;
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={navItem} aria-label={vehicle ? `Your car: ${vehicleLabel(vehicle)}. Change` : "Your car"}>
        <span className="max-w-44 truncate">{vehicle ? vehicleLabel(vehicle) : "Your car"}</span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} label="Your car" kind="panel">
        <div className="min-h-0 overflow-y-auto p-5 sm:p-7">
          <p className="mb-7 max-w-prose text-sm text-graphite">We remember your car on this device and tell you which products are listed for it.</p>
          <VehiclePicker index={index} initial={vehicle} submitLabel="Save my car" onDone={() => setOpen(false)} />
          <p className="mt-6 flex flex-wrap gap-x-6 text-sm">
            <Link className="link inline-flex min-h-11 items-center" href={vehicle ? fitHref(vehicle) : "/fit"} onClick={() => setOpen(false)}>{vehicle ? "See what fits" : "See every car we list for"}</Link>
            {vehicle && <button type="button" className="link min-h-11" onClick={() => { saved.setVehicle(null); setOpen(false); }}>Remove this car</button>}
          </p>
        </div>
      </Dialog>
    </>
  );
}

export function Menu({ categories, index, phone, whatsapp, hours, announcement }: { categories: MenuCategory[]; index: VehicleIndex; phone: string; whatsapp: string; hours: SiteContent["hours"]; announcement: string }) {
  const [open, setOpen] = useState(false);
  const saved = useVehicle();
  const vehicle = useMounted() ? saved.vehicle : null;
  const close = () => setOpen(false);
  const more = [["/services", "Workshop"], ["/contact", "Visit us"], ["/brands", "Brands"], ["/about", "About"], ["/guides", "Guides"], ["/faqs", "Questions"], ["/track-order", "Track an order"], ["/shop", "Everything in the shop"]];
  return (
    <div className="lg:hidden">
      <button type="button" className="on-dark -ml-2 inline-flex min-h-12 min-w-11 items-center justify-center gap-2.5 text-sm" onClick={() => setOpen(true)} aria-haspopup="dialog"><MenuIcon /><span className="max-sm:sr-only">Menu</span></button>
      <Dialog open={open} onClose={close} label="Menu" kind="full">
        <nav aria-label="Menu" className="min-h-0 grow overflow-y-auto overscroll-contain">
          <div className="px-5 pb-10 sm:grid sm:grid-cols-[1.4fr_1fr] sm:gap-12 sm:px-7 sm:pt-4">
            <ul>{categories.map((c) => <li key={c.slug} className="border-b border-line"><Link onClick={close} href={`/category/${c.slug}`} className="display flex min-h-15 items-center justify-between text-xl"><span>{c.name}</span><span className="num font-sans text-sm tracking-normal text-steel">{c.count}</span></Link></li>)}</ul>
            <div className="pt-7 sm:pt-4">
              <Link href={vehicle ? fitHref(vehicle) : "/fit"} onClick={close} className="btn btn-line w-full">{vehicle ? `What fits my ${vehicleLabel(vehicle)}` : `Choose your car, ${index.length} makes`}</Link>
              <ul className="mt-5 grid grid-cols-2 gap-x-5 text-sm sm:grid-cols-1">{more.map(([href, label]) => <li key={href}><Link onClick={close} href={href} className="flex min-h-12 items-center">{label}</Link></li>)}</ul>
              {announcement && <p className="mt-5 text-sm text-steel">{announcement}.</p>}
            </div>
          </div>
        </nav>
        <div className="on-dark shrink-0 bg-ink px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-sm text-ivory sm:flex sm:items-center sm:justify-between sm:px-7">
          <p className="max-sm:hidden"><OpenNow hours={hours} /></p>
          <div className="grid grid-cols-2 gap-3 sm:w-80">
            <a className="btn btn-line" href={`tel:+91${phone}`} aria-label={`Call ${formatPhone(phone)}`}>Call</a>
            <a className="btn btn-line" href={waLink(whatsapp, "Hi, I have a question. My car is: ")} target="_blank" rel="noopener">WhatsApp</a>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
