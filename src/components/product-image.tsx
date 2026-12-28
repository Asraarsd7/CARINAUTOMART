import Image from "next/image";
import type { ProductImage as Img } from "@/lib/types";

/**
 * Cut-outs (white background) are inset and blended into whatever sits behind
 * them. Upright scenes fill the frame; square and wide ones are often posters
 * that name the car, so they are shown whole.
 */
export function ProductImage({ image, sizes, priority, className = "", alt, inset = "p-[11%]" }: { image?: Img | null; sizes: string; priority?: boolean; className?: string; alt?: string; inset?: string }) {
  if (!image) {
    return (
      <div className={`absolute inset-0 grid place-content-center bg-concrete p-5 text-center text-xs text-steel ${className}`}>
        No photo yet.<br />Ask us to send one.
      </div>
    );
  }
  const whole = image.width / image.height > 0.9;
  return (
    <Image src={image.src} alt={alt ?? image.alt} fill sizes={sizes} preload={priority}
      className={`${image.kind === "cutout" ? `object-contain ${inset} mix-blend-multiply` : whole ? "object-contain" : "object-cover"} ${className}`} />
  );
}
