import Image from "next/image";
import Link from "next/link";
import photos from "@/data/site-photos.json";
import { getCatalogue } from "@/lib/catalogue";
import { vehicleIndex } from "@/lib/catalogue-query";
import { formatPhone } from "@/lib/format";
import { getSite } from "@/lib/site";
import { HeaderActions, MobileMenu, NavLink } from "./header-client";
import { PhoneIcon } from "./icons";
import { OpenNow } from "./open-now";

export async function Header() {
  const [cat, site] = await Promise.all([getCatalogue(), getSite()]);
  const counts = new Map<string, number>();
  for (const p of cat.products) if (p.status === "published") counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const categories = cat.categories.map((c) => ({ ...c, count: counts.get(c.slug) ?? 0 })).filter((c) => c.count);
  const index = vehicleIndex(cat.products);
  return (
    <>
      <aside aria-label="Shop notice" className="on-dark bg-ink text-white">
        <div className="wrap flex min-h-10 items-center justify-between gap-6 py-1.5 text-xs">
          <p className="truncate">{site.announcement}</p>
          <p className="hidden shrink-0 items-center gap-5 md:flex">
            <OpenNow hours={site.hours} />
            <a className="num inline-flex items-center gap-1.5 font-semibold hover:underline" href={`tel:+91${site.phone}`}><PhoneIcon width={15} height={15} />{formatPhone(site.phone)}</a>
          </p>
        </div>
      </aside>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="wrap flex h-[4.25rem] items-center gap-2 min-[350px]:gap-3 lg:h-20 lg:gap-8">
          <Link href="/" className="-ml-1 shrink-0" aria-label="Car In Automart, home">
            <Image src={photos.logo.src} width={photos.logo.width} height={photos.logo.height} alt="Car In Automart" sizes="190px" preload className="h-9 w-auto min-[350px]:h-11 lg:h-[3.25rem]" />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-semibold lg:flex xl:gap-8">
            <div className="group relative">
              <NavLink href="/shop" match={["/shop", "/category", "/range"]}>Shop</NavLink>
              <div className="invisible absolute top-full -left-5 w-72 border border-line bg-white py-2 opacity-0 transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <ul>{categories.map((c) => (
                  <li key={c.slug}><Link href={`/category/${c.slug}`} className="flex items-center justify-between px-5 py-2.5 hover:bg-concrete"><span>{c.name}</span><span className="num text-xs font-normal text-steel">{c.count}</span></Link></li>
                ))}</ul>
              </div>
            </div>
            <NavLink href="/brands">Brands</NavLink>
            <NavLink href="/fit">Shop by car</NavLink>
            <NavLink href="/services">Detailing and service</NavLink>
            <NavLink href="/contact">Visit us</NavLink>
          </nav>
          <div className="ml-auto flex items-center"><HeaderActions index={index} popular={categories.slice(0, 5).map((c) => ({ name: c.name, slug: c.slug }))} />
            <MobileMenu categories={categories.map(({ name, slug, count }) => ({ name, slug, count }))} phone={site.phone} whatsapp={site.whatsapp} hours={site.hours} />
          </div>
        </div>
      </header>
    </>
  );
}
