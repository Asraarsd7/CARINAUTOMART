import Link from "next/link";
import { LEGAL, SOCIALS } from "@/data/site";
import { getCatalogue } from "@/lib/catalogue";
import { formatPhone } from "@/lib/format";
import { clock } from "@/lib/hours";
import { getSite } from "@/lib/site";
import { WaLink } from "./wa-link";

const Col = ({ title, links }: { title: string; links: [string, string][] }) => (
  <div>
    <h2 className="text-sm font-semibold text-white">{title}</h2>
    <ul className="mt-3 text-sm">{links.map(([href, label]) => <li key={href}><Link className="inline-flex min-h-10 items-center hover:text-white hover:underline underline-offset-4" href={href}>{label}</Link></li>)}</ul>
  </div>
);

export async function Footer() {
  const [site, cat] = await Promise.all([getSite(), getCatalogue()]);
  const live = new Set(cat.products.filter((p) => p.status === "published").map((p) => p.category));
  return (
    <footer className="on-dark bg-ink text-[#b9c0c5]">
      <div className="wrap pt-14 pb-10 lg:pt-20">
        <div className="flex flex-col gap-8 border-b border-white/15 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="wide max-w-3xl text-2xl text-white">Not sure what suits your car? Send us the model and we&rsquo;ll tell you.</p>
          <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
            <WaLink number={site.whatsapp} message="Hi, please help me choose something for my car." className="btn btn-signal">WhatsApp {formatPhone(site.whatsapp)}</WaLink>
            <a className="btn btn-line num" href={`tel:+91${site.phone}`}>Call {formatPhone(site.phone)}</a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 pt-12 md:grid-cols-4">
          <Col title="Shop" links={[...cat.categories.filter((c) => live.has(c.slug)).map((c) => [`/category/${c.slug}`, c.name] as [string, string]), ["/brands", "All brands"]]} />
          <Col title="Help" links={[["/track-order", "Track an order"], ["/returns", "Return or report a problem"], ["/faqs", "Questions"], ["/guides", "Guides"], ["/policies/shipping", "Shipping"], ["/policies/returns", "Returns and refunds"]]} />
          <Col title="Car In Automart" links={[["/about", "About us"], ["/services", "Detailing and service"], ["/contact", "Showroom and fitting points"], ["/policies/terms", "Terms of sale"], ["/policies/privacy", "Privacy"]]} />
          <div className="text-sm">
            <h2 className="font-semibold text-white">Khammam showroom</h2>
            <address className="mt-4 leading-relaxed not-italic">{LEGAL.address}</address>
            <p className="mt-3">Every day {clock(site.hours.weekday.open)} to {clock(site.hours.weekday.close)}, Sundays until {clock(site.hours.sunday.close)}</p>
            <p className="mt-3"><a className="break-all underline underline-offset-4 hover:text-white" href={`mailto:${site.email}`}>{site.email}</a></p>
            <ul className="mt-3 flex flex-wrap gap-x-4">{SOCIALS.map((s) => <li key={s.name}><a className="inline-flex min-h-10 items-center hover:text-white hover:underline" href={s.url} target="_blank" rel="noopener">{s.name}</a></li>)}</ul>
          </div>
        </div>
        <p className="mt-12 border-t border-white/15 pt-6 text-xs">© {new Date().getFullYear()} {LEGAL.entity}, trading as {LEGAL.tradingAs}. GSTIN {LEGAL.gstin}. Brand names and logos belong to their owners.</p>
      </div>
    </footer>
  );
}
