import Image from "next/image";
import Link from "next/link";
import photos from "@/data/site-photos.json";
import { getCatalogue } from "@/lib/catalogue";
import { vehicleIndex } from "@/lib/catalogue-query";
import { getSite } from "@/lib/site";
import { CarButton, HeaderActions, Menu, NavLink, ShopPanel } from "./header-client";

/** Logo in the middle, ways in on the left, tools on the right. The full navigation starts at 1024px. */
export async function Header() {
  const [cat, site] = await Promise.all([getCatalogue(), getSite()]);
  const counts = new Map<string, number>();
  for (const p of cat.products) if (p.status === "published") counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const categories = cat.categories.map((c) => ({ name: c.name, slug: c.slug, count: counts.get(c.slug) ?? 0 })).filter((c) => c.count);
  const dealers = cat.brands.filter((b) => b.authorisedDealer).map((b) => ({ name: b.name, slug: b.slug }));
  const index = vehicleIndex(cat.products);
  return (
    <header className="sticky top-0 z-40 bg-ink text-ivory">
      <div className="wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 lg:h-19">
        <div className="flex items-center">
          <Menu categories={categories} index={index} phone={site.phone} whatsapp={site.whatsapp} hours={site.hours} announcement={site.announcement} />
          <nav aria-label="Main" className="hidden items-center gap-7 text-sm lg:flex xl:gap-9">
            <ShopPanel categories={categories} dealers={dealers} announcement={site.announcement} />
            <CarButton index={index} />
            <NavLink href="/services">Workshop</NavLink>
            <NavLink href="/contact">Visit</NavLink>
          </nav>
        </div>
        <Link href="/" aria-label="Car In Automart, home" className="on-dark">
          <Image src={photos.logo.src} width={photos.logo.width} height={photos.logo.height} alt="Car In Automart" sizes="190px" preload className="h-8 w-auto min-[350px]:h-9 lg:h-11" />
        </Link>
        <HeaderActions categories={categories} />
      </div>
    </header>
  );
}
