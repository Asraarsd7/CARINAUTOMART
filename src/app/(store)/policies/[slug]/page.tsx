import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { POLICIES } from "@/data/policies";
import { getSite } from "@/lib/site";

export const generateStaticParams = () => Object.keys(POLICIES).map((slug) => ({ slug }));
export const dynamicParams = false;
export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const { slug } = await params, p = POLICIES[slug];
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/policies/${slug}` } } : {};
}
export default async function Policy({ params }: PageProps<"/policies/[slug]">) {
  const { slug } = await params, policy = POLICIES[slug];
  if (!policy) notFound();
  return (
    <>
      <PageHead trail={[{ name: policy.title, href: `/policies/${slug}` }]} title={policy.title}><p className="text-base text-steel">Updated 28 December 2026</p></PageHead>
      <div className="wrap grid gap-12 pb-section lg:grid-cols-[1fr_16rem]">
        <div className="prose-car"><policy.Body site={await getSite()} /></div>
        <nav aria-label="Policies" className="self-start border-t-2 border-ink pt-3 text-sm lg:sticky lg:top-28"><ul>{Object.entries(POLICIES).map(([s, p]) => <li key={s}><Link className={`flex min-h-11 items-center underline-offset-4 hover:underline ${s === slug ? "font-bold" : ""}`} aria-current={s === slug ? "page" : undefined} href={`/policies/${s}`}>{p.title}</Link></li>)}</ul></nav>
      </div>
    </>
  );
}
