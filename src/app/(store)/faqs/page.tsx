import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageHead } from "@/components/page-head";
import { WaLink } from "@/components/wa-link";
import { getSite } from "@/lib/site";
import { slugify } from "@/lib/format";

export const metadata: Metadata = { title: "Questions", description: "Prices, fitting, delivery, returns and warranty at Car In Automart.", alternates: { canonical: "/faqs" } };

export default async function Faqs() {
  const site = await getSite();
  const topics = [...new Set(site.faqs.map((f) => f.topic))];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: site.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <PageHead trail={[{ name: "Questions", href: "/faqs" }]} title="Questions" />
      <div className="wrap grid gap-12 pb-section lg:gap-16">
        {topics.map((t) => (
          <section key={t} id={slugify(t)} className="grid gap-4 border-t border-ink pt-5 first:border-t-0 first:pt-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
            <h2 className="title text-xl">{t}</h2>
            <div>{site.faqs.filter((f) => f.topic === t).map((f) => (
              <details key={f.q} className="group border-b border-line first:-mt-3"><summary className="flex min-h-14 items-center justify-between gap-6 py-3 text-lg font-medium">{f.q}<span aria-hidden className="text-2xl font-normal transition-transform group-open:rotate-45">+</span></summary><p className="max-w-prose pr-10 pb-6">{f.a}</p></details>
            ))}</div>
          </section>
        ))}
        <div className="flex flex-col items-start gap-5 border-t border-ink pt-7 sm:flex-row sm:items-center sm:justify-between"><p className="title text-lg">Still not sure?</p><WaLink number={site.whatsapp} message="Hi, I have a question.">Ask on WhatsApp</WaLink></div>
      </div>
    </>
  );
}
