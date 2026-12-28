import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import photos from "@/data/site-photos.json";

export const metadata: Metadata = { title: "Guides", description: "Buying guides from the Car In Automart showroom.", alternates: { canonical: "/guides" } };

export default function Guides() {
  return (
    <>
      <PageHead trail={[{ name: "Guides", href: "/guides" }]} title="Guides"><p>What we tell customers at the counter, written down.</p></PageHead>
      <div className="wrap pb-section"><Link href="/guides/choosing-a-car-cover" className="group grid gap-6 border-t-2 border-ink pt-6 sm:grid-cols-[1fr_1.2fr] sm:items-center lg:gap-14">
        <span className="relative block aspect-[4/3] overflow-hidden rounded-sm"><Image src={photos["gkg-cover-1"].src} alt="A silver cover on a car in our Khammam bay" fill sizes="(min-width:640px) 45vw, 100vw" className="object-cover object-[50%_70%] transition-transform duration-500 group-hover:scale-[1.03]" /></span>
        <span><span className="wide block text-2xl group-hover:underline underline-offset-8 decoration-2">Choosing a car cover</span><span className="mt-4 block max-w-prose">Size, fabric, straps and how to put it on without marking the paint.</span><span className="mt-3 block text-sm text-steel">3 minute read, 20 December 2026</span></span>
      </Link></div>
    </>
  );
}
