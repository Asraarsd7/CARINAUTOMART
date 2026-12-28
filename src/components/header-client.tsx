"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { SiteContent } from "@/data/site";
import type { VehicleIndex } from "@/lib/catalogue-query";
import { useCart, useMounted, useVehicle, vehicleLabel } from "@/lib/client-store";
import { formatPhone } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { Dialog } from "./dialog";
import { CartIcon, MenuIcon, PhoneIcon, SearchIcon, WhatsAppIcon } from "./icons";
import { OpenNow } from "./open-now";
import { SearchPanel } from "./search-panel";
import { fitHref, VehiclePicker } from "./vehicle-picker";

export function NavLink({ href, match, children }: { href: string; match?: string[]; children: React.ReactNode }) {
  const path = usePathname();
  const active = (match ?? [href]).some((m) => path === m || path.startsWith(`${m}/`));
  return <Link href={href} aria-current={active ? "page" : undefined} className={`inline-flex h-20 items-center border-b-[3px] pt-[3px] whitespace-nowrap ${active ? "border-signal" : "border-transparent hover:border-ink"}`}>{children}</Link>;
}

const iconBtn = "relative grid size-12 place-items-center rounded-md hover:bg-concrete";

export function HeaderActions({ index, popular }: { index: VehicleIndex; popular: { name: string; slug: string }[] }) {
  const [searching, setSearching] = useState(false);
  const mounted = useMounted();
  const { count } = useCart();
  return (
    <>
      <VehiclePlate index={index} />
      <button type="button" className={iconBtn} onClick={() => setSearching(true)} aria-label="Search"><SearchIcon /></button>
      <Link href="/cart" className={iconBtn} aria-label={mounted && count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}>
        <CartIcon />
        {mounted && count > 0 && <span className="num absolute top-1 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[0.6875rem] font-bold text-white">{count}</span>}
      </Link>
      <Dialog open={searching} onClose={() => setSearching(false)} label="Search" bare className="rise w-full bg-white max-sm:h-dvh sm:mx-auto sm:mt-[8vh] sm:max-h-[80vh] sm:w-[min(44rem,92vw)] sm:rounded-md">
        <SearchPanel onClose={() => setSearching(false)} popular={popular} />
      </Dialog>
    </>
  );
}

function VehiclePlate({ index }: { index: VehicleIndex }) {
  const [open, setOpen] = useState(false);
  const { vehicle, setVehicle } = useVehicle();
  if (!useMounted()) return <span className="hidden w-36 sm:block" />;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`plate plate-text mr-2 hidden h-10 max-w-52 items-center truncate px-3.5 text-sm sm:flex ${vehicle ? "plate-signal" : ""}`} aria-label={vehicle ? `Your car: ${vehicleLabel(vehicle)}. Change` : "Choose your car"}>
        <span className="truncate">{vehicle ? vehicleLabel(vehicle) : "Your car"}</span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} label="Your car" className="rise mx-auto mt-[12vh] w-[min(44rem,94vw)] rounded-md bg-white">
        <div className="p-5 sm:p-7">
          <p className="mb-5 max-w-prose text-sm">We remember your car on this device and tell you which products are listed for it.</p>
          <VehiclePicker index={index} initial={vehicle} submitLabel="Save my car" onDone={() => setOpen(false)} />
          {vehicle && <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold"><Link className="link" href={fitHref(vehicle)} onClick={() => setOpen(false)}>See what fits</Link><button type="button" className="link" onClick={() => { setVehicle(null); setOpen(false); }}>Remove this car</button></p>}
        </div>
      </Dialog>
    </>
  );
}

export function MobileMenu({ categories, phone, whatsapp, hours }: { categories: { name: string; slug: string; count: number }[]; phone: string; whatsapp: string; hours: SiteContent["hours"] }) {
  const [open, setOpen] = useState(false);
  const { vehicle } = useVehicle();
  const close = () => setOpen(false);
  const more = [["/brands", "Brands"], ["/services", "Detailing and service"], ["/contact", "Visit us"], ["/about", "About"], ["/guides", "Guides"], ["/faqs", "Questions"], ["/track-order", "Track an order"]];
  return (
    <>
      <button type="button" className={`${iconBtn} -mr-3 lg:hidden`} onClick={() => setOpen(true)} aria-label="Menu"><MenuIcon /></button>
      <Dialog open={open} onClose={close} label="Menu" className="drawer ml-auto h-dvh w-[min(25rem,100vw)] bg-white">
        <nav aria-label="Menu" className="grow overflow-y-auto overscroll-contain">
          <div className="p-5 pb-2">
            <Link href={vehicle ? fitHref(vehicle) : "/fit"} onClick={close} className={`plate plate-text flex h-14 items-center justify-center px-4 text-lg ${vehicle ? "plate-signal" : ""}`}>{vehicle ? vehicleLabel(vehicle) : "Choose your car"}</Link>
          </div>
          <ul className="px-5">
            {categories.map((c) => <li key={c.slug} className="border-b border-line"><Link onClick={close} href={`/category/${c.slug}`} className="wide-sm flex min-h-14 items-center justify-between text-lg"><span>{c.name}</span><span className="num text-sm font-normal text-steel">{c.count}</span></Link></li>)}
            <li><Link onClick={close} href="/shop" className="flex min-h-14 items-center font-semibold underline underline-offset-4">Everything in the shop</Link></li>
          </ul>
          <ul className="grid grid-cols-2 gap-x-5 bg-concrete px-5 py-4 text-sm">
            {more.map(([href, label]) => <li key={href}><Link onClick={close} href={href} className="flex min-h-12 items-center">{label}</Link></li>)}
          </ul>
        </nav>
        <div className="shrink-0 border-t border-line p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <p className="mb-3 text-sm"><OpenNow hours={hours} /></p>
          <div className="grid grid-cols-2 gap-3">
            <a className="btn btn-line num" href={`tel:+91${phone}`} aria-label={`Call ${formatPhone(phone)}`}><PhoneIcon width={18} height={18} />Call</a>
            <a className="btn btn-ink" href={waLink(whatsapp, "Hi, I have a question. My car is: ")} target="_blank" rel="noopener"><WhatsAppIcon />WhatsApp</a>
          </div>
        </div>
      </Dialog>
    </>
  );
}
