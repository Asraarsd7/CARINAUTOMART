import Link from "next/link";
import { breadcrumbJsonLd, JsonLd } from "./json-ld";

export function Breadcrumbs({ trail }: { trail: { name: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-steel">
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <ol className="flex flex-wrap items-center gap-x-2">
        {trail.map((t, i) => (
          <li key={t.href} className="flex min-w-0 items-center gap-2">
            {i < trail.length - 1 ? <><Link href={t.href} className="inline-flex min-h-8 items-center hover:text-ink hover:underline">{t.name}</Link><span aria-hidden>/</span></> : <span aria-current="page" className="line-clamp-1">{t.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
