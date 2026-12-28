import { LEGAL, SOCIALS, type SiteContent } from "@/data/site";
import { env } from "@/lib/env";
import type { Product } from "@/lib/types";

export const JsonLd = ({ data }: { data: unknown }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;

const abs = (path: string) => (path.startsWith("http") ? path : `${env.siteUrl}${path}`);

export const storeJsonLd = (site: SiteContent) => ({
  "@context": "https://schema.org", "@type": "AutoPartsStore", "@id": abs("/#store"), name: "Car In Automart", legalName: LEGAL.entity, url: env.siteUrl,
  image: abs("/media/site/showroom-front.webp"), logo: abs("/media/site/logo.webp"), telephone: `+91${site.phone}`, email: site.email, foundingDate: String(LEGAL.since),
  address: { "@type": "PostalAddress", streetAddress: "Wyra Road, beside National Mart, near Sri Sri Circle", addressLocality: "Khammam", addressRegion: "Telangana", postalCode: "507002", addressCountry: "IN" },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: site.hours.weekday.open, closes: site.hours.weekday.close },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: site.hours.sunday.open, closes: site.hours.sunday.close },
  ],
  sameAs: SOCIALS.map((s) => s.url),
});

export const breadcrumbJsonLd = (trail: { name: string; href: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(t.href) })),
});

export const productJsonLd = (p: Product) => ({
  "@context": "https://schema.org", "@type": "Product", name: p.name, ...(p.description && { description: p.description }), url: abs(`/shop/${p.slug}`),
  ...(p.images.length && { image: p.images.map((i) => abs(i.src)) }), ...(p.brand && { brand: { "@type": "Brand", name: p.brand } }), ...(p.sku && { sku: p.sku }),
  ...(p.specs.length && { additionalProperty: p.specs.map(([name, value]) => ({ "@type": "PropertyValue", name, value })) }),
  ...(p.price && p.availability !== "enquire" && p.availability !== "in_store" && {
    offers: { "@type": "Offer", url: abs(`/shop/${p.slug}`), price: p.price, priceCurrency: "INR", itemCondition: "https://schema.org/NewCondition", seller: { "@id": abs("/#store") },
      availability: p.availability === "in_stock" && p.stock !== 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  }),
});
