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
    return <div className="grid aspect-square place-content-center rounded-sm bg-concrete p-8 text-center lg:aspect-[5/4]"><p className="wide-sm text-xl">No photo yet</p><p className="mt-2 max-w-xs text-sm text-steel">We would rather show nothing than the wrong product. Ask on WhatsApp and we&rsquo;ll send you a picture.</p></div>;
  }
  return (
    <div className="min-w-0">
      <div className="relative">
        <ul ref={track} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} aria-label="Product photos" tabIndex={0}
          className="no-scrollbar -mx-gutter flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-concrete sm:mx-0 sm:rounded-sm">
          {images.map((img, i) => (
            <li key={img.src} className="relative aspect-square w-full shrink-0 snap-center lg:aspect-[5/4]">
              <button type="button" className="absolute inset-0 cursor-zoom-in!" onClick={() => { setAt(i); setZoom(true); }} aria-label={`Enlarge photo ${i + 1} of ${images.length}`}>
                {/* Posters and diagrams carry text, so scenes are shown whole here, never cropped. */}
                <Image src={img.src} alt={img.alt} fill preload={i === 0} loading={i === 0 ? undefined : "lazy"} sizes="(min-width:1024px) 54vw, 100vw" className={`object-contain ${img.kind === "cutout" ? "p-[7%] mix-blend-multiply" : ""}`} />
              </button>
            </li>
          ))}
        </ul>
        {images.length > 1 && <p className="num pointer-events-none absolute right-0 bottom-3 rounded-md bg-ink px-2.5 py-1 text-xs font-semibold text-white sm:right-3">{at + 1} / {images.length}</p>}
      </div>
      {images.length > 1 && (
        <ul className="no-scrollbar -mx-1 mt-2 flex gap-1 overflow-x-auto p-1">
          {images.map((img, i) => (
            <li key={img.src}><button type="button" onClick={() => goTo(i)} aria-label={`Photo ${i + 1}: ${img.alt}`} aria-current={i === at} className={`relative block size-16 overflow-hidden rounded-sm bg-concrete sm:size-20 ${i === at ? "outline-2 outline-ink" : "outline-1 outline-transparent hover:outline-steel"}`}><ProductImage image={img} alt="" sizes="96px" inset="p-1.5" /></button></li>
          ))}
        </ul>
      )}
      {illustrative && <p className="mt-3 text-xs text-steel">General photos of film fitting, not our own workshop.</p>}
      <Dialog open={zoom} onClose={() => { setZoom(false); goTo(at); }} label="Photo viewer" bare className="h-dvh w-screen bg-white">
        <div className="flex h-full flex-col" onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
          <div className="flex shrink-0 items-center justify-between gap-4 py-2 pr-2 pl-5"><p className="line-clamp-2 text-sm">{images[at].alt}</p><button autoFocus type="button" className="grid size-12 shrink-0 place-items-center" onClick={() => { setZoom(false); goTo(at); }} aria-label="Close"><CloseIcon /></button></div>
          <div className="relative min-h-0 grow overflow-auto"><Image key={images[at].src} src={images[at].src} alt={images[at].alt} fill sizes="100vw" className="object-contain p-2" /></div>
          {images.length > 1 && <div className="flex shrink-0 items-center justify-center gap-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"><button type="button" className="grid size-12 place-items-center rounded-md hover:bg-concrete" onClick={() => step(-1)} aria-label="Previous photo"><ArrowIcon className="rotate-180" /></button><span className="num text-sm">{at + 1} of {images.length}</span><button type="button" className="grid size-12 place-items-center rounded-md hover:bg-concrete" onClick={() => step(1)} aria-label="Next photo"><ArrowIcon /></button></div>}
        </div>
      </Dialog>
    </div>
  );
}
