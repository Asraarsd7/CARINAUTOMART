import Image from "next/image";
import type { ProductImage as Img } from "@/lib/types";

/**
 * Cut-outs (white background) are inset and blended into whatever sits behind
 * them; scenes fill the frame.
 */
export function ProductImage({ image, sizes, priority, className = "", alt, inset = "p-[11%]" }: { image?: Img | null; sizes: string; priority?: boolean; className?: string; alt?: string; inset?: string }) {
  if (!image) {
    return (
      <div className={`absolute inset-0 grid place-content-center bg-concrete p-5 text-center text-xs text-steel ${className}`}>
        No photo yet.<br />Ask us to send one.
      </div>
    );
  }
  return (
    <Image src={image.src} alt={alt ?? image.alt} fill sizes={sizes} preload={priority}
      className={`${image.kind === "cutout" ? `object-contain ${inset} mix-blend-multiply` : "object-cover"} ${className}`} />
  );
}
