"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { ProductImage as Img } from "@/lib/types";
import { Dialog } from "./dialog";
import { ArrowIcon, CloseIcon } from "./icons";
import { ProductImage } from "./product-image";

export function Gallery({ images, illustrative }: { images: Img[]; illustrative?: boolean }) {
  const [at, setAt] = useState(0);
  const [zoom, setZoom] = useState(false);
  const track = useRef<HTMLUListElement>(null);
  const goTo = (i: number) => { const t = track.current; if (t) t.scrollTo({ left: i * t.clientWidth, behavior: "instant" }); setAt(i); };
  const step = (d: number) => setAt((i) => (i + d + images.length) % images.length);
  if (!images.length) {
    return <div className="grid aspect-square place-content-center bg-concrete p-8 text-center md:-ml-gutter md:aspect-[4/5] lg:aspect-[5/4]"><p className="title text-xl">No photo yet</p><p className="mt-2 max-w-xs text-sm text-steel">We would rather show nothing than the wrong product. Ask on WhatsApp and we&rsquo;ll send you a picture.</p></div>;
  }
  return (
    <div className="min-w-0 md:-ml-gutter">
      <div className="relative">
        <ul ref={track} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} aria-label="Product photos" tabIndex={0}
          className="no-scrollbar -mx-gutter flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-concrete md:mx-0">
          {images.map((img, i) => (
            <li key={img.src} className="relative aspect-square w-full shrink-0 snap-center md:aspect-[4/5] lg:aspect-auto lg:h-[clamp(32rem,calc(100dvh-11rem),52rem)]">
              <button type="button" className="absolute inset-0 cursor-zoom-in!" onClick={() => { setAt(i); setZoom(true); }} aria-label={`Enlarge photo ${i + 1} of ${images.length}`}>
                {/* Posters and diagrams carry text, so scenes are shown whole here, never cropped. */}
                <Image src={img.src} alt={img.alt} fill preload={i === 0} loading={i === 0 ? undefined : "lazy"} sizes="(min-width:1024px) 54vw, 100vw" className={`object-contain ${img.kind === "cutout" ? "p-[7%] mix-blend-multiply" : ""}`} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex items-start justify-between gap-4"><ul className="no-scrollbar -mx-1 flex min-w-0 gap-1 overflow-x-auto p-1 md:pl-gutter">
          {images.map((img, i) => (
            <li key={img.src}><button type="button" onClick={() => goTo(i)} aria-label={`Photo ${i + 1}: ${img.alt}`} aria-current={i === at} className={`relative block size-16 overflow-hidden bg-concrete sm:size-20 ${i === at ? "outline-2 outline-ink" : "outline-1 outline-transparent hover:outline-steel"}`}><ProductImage image={img} alt="" sizes="96px" inset="p-1.5" /></button></li>
          ))}
        </ul><p className="num shrink-0 pt-1 text-sm text-steel">{at + 1} / {images.length}</p></div>
      )}
      {illustrative && <p className="mt-3 text-xs text-steel md:pl-gutter">General photos of film fitting, not our own workshop.</p>}
      <Dialog open={zoom} onClose={() => { setZoom(false); goTo(at); }} label="Photo viewer" kind="full" bare>
        <div className="flex min-h-0 grow flex-col" onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
          <div className="flex shrink-0 items-center justify-between gap-4 py-2 pr-2 pl-5"><p className="line-clamp-2 text-sm">{images[at].alt}</p><button data-autofocus type="button" className="grid size-12 shrink-0 place-items-center" onClick={() => { setZoom(false); goTo(at); }} aria-label="Close"><CloseIcon /></button></div>
          <div className="relative min-h-0 grow overflow-auto"><Image key={images[at].src} src={images[at].src} alt={images[at].alt} fill sizes="100vw" className={`object-contain p-2 ${images[at].kind === "cutout" ? "mix-blend-multiply" : ""}`} /></div>
          {images.length > 1 && <div className="flex shrink-0 items-center justify-center gap-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"><button type="button" className="grid size-12 place-items-center rounded-md hover:bg-concrete" onClick={() => step(-1)} aria-label="Previous photo"><ArrowIcon className="rotate-180" /></button><span className="num text-sm">{at + 1} of {images.length}</span><button type="button" className="grid size-12 place-items-center rounded-md hover:bg-concrete" onClick={() => step(1)} aria-label="Next photo"><ArrowIcon /></button></div>}
        </div>
      </Dialog>
    </div>
  );
}
