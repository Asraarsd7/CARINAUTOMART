import Link from "next/link";
import { LEGAL, SOCIALS } from "@/data/site";
import { getCatalogue } from "@/lib/catalogue";
import { formatPhone } from "@/lib/format";
import { hoursInWords } from "@/lib/hours";
import { getSite } from "@/lib/site";
import { waLink } from "@/lib/whatsapp";

const Line = ({ title, links }: { title: string; links: [string, string][] }) => (
  <div className="grid border-t border-ink/20 py-3 md:grid-cols-[11rem_1fr] md:py-2">
    <h2 className="pt-2.5 text-sm text-steel">{title}</h2>
    <ul className="flex flex-wrap gap-x-7 text-sm">{links.map(([href, label]) => <li key={href}><Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" href={href}>{label}</Link></li>)}</ul>
  </div>
);

/** An index page, not a sales pitch: how to reach the shop, then every part of the site on ruled lines. */
export async function Footer() {
  const [site, cat] = await Promise.all([getSite(), getCatalogue()]);
  const live = new Set(cat.products.filter((p) => p.status === "published").map((p) => p.category));
  const reach = "display num text-xl underline-offset-[6px] decoration-1 hover:underline";
  return (
    <footer className="bg-concrete">
      <div className="wrap pt-14 pb-8 lg:pt-20">
        <address className="grid gap-x-10 gap-y-7 pb-14 not-italic sm:grid-cols-2 lg:grid-cols-4 lg:pb-20">
          <p><span className="block text-sm text-steel">Call</span><a className={reach} href={`tel:+91${site.phone}`}>{formatPhone(site.phone)}</a></p>
          <p><span className="block text-sm text-steel">WhatsApp</span><a className={reach} href={waLink(site.whatsapp, "Hi, please help me choose something for my car.")} target="_blank" rel="noopener">{formatPhone(site.whatsapp)}</a></p>
          <p className="text-sm"><span className="block text-steel">Showroom</span>{LEGAL.address}</p>
          <p className="text-sm text-balance"><span className="block text-steel">Hours</span>{hoursInWords(site.hours)}<br /><a className="link [overflow-wrap:anywhere]" href={`mailto:${site.email}`}>{site.email}</a></p>
        </address>
        <Line title="Shop" links={[...cat.categories.filter((c) => live.has(c.slug)).map((c) => [`/category/${c.slug}`, c.name] as [string, string]), ["/brands", "Brands"], ["/fit", "Shop by car"]]} />
        <Line title="Orders" links={[["/track-order", "Track an order"], ["/returns", "Return or report a problem"], ["/policies/shipping", "Shipping"], ["/policies/returns", "Returns and refunds"], ["/faqs", "Questions"]]} />
        <Line title="Car In Automart" links={[["/about", "About"], ["/services", "Workshop"], ["/contact", "Showroom and fitting points"], ["/guides", "Guides"], ["/policies/terms", "Terms of sale"], ["/policies/privacy", "Privacy"]]} />
        <div className="grid border-t border-ink/20 py-3 md:grid-cols-[11rem_1fr] md:py-2">
          <h2 className="pt-2.5 text-sm text-steel">Elsewhere</h2>
          <ul className="flex flex-wrap gap-x-7 text-sm">{SOCIALS.map((s) => <li key={s.name}><a className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" href={s.url} target="_blank" rel="noopener">{s.name}</a></li>)}</ul>
        </div>
        <p className="border-t border-ink/20 pt-6 text-xs text-steel">© {new Date().getFullYear()} {LEGAL.entity}, trading as {LEGAL.tradingAs}. GSTIN {LEGAL.gstin}. Brand names and logos belong to their owners.</p>
      </div>
    </footer>
  );
}
