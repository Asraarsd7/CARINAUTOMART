"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/admin", "Overview"], ["/admin/orders", "Orders"], ["/admin/enquiries", "Enquiries"], ["/admin/products", "Products"], ["/admin/categories", "Categories"], ["/admin/brands", "Brands"], ["/admin/content", "Shop details"]] as const;
export function AdminNav({ counts }: { counts: Record<string, number> }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="no-scrollbar overflow-x-auto lg:overflow-visible"><ul className="flex gap-1 lg:flex-col">{LINKS.map(([href, label]) => {
      const on = href === "/admin" ? path === href : path.startsWith(href);
      return <li key={href}><Link href={href} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-2 rounded-md px-3.5 text-sm font-semibold whitespace-nowrap ${on ? "bg-signal text-ink" : "text-white hover:bg-graphite"}`}>{label}{counts[href] > 0 && <span className={`num rounded-sm px-1.5 text-xs ${on ? "bg-ink text-white" : "bg-signal text-ink"}`}>{counts[href]}</span>}</Link></li>;
    })}</ul></nav>
  );
}
