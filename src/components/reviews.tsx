import Image from "next/image";
import { GOOGLE_REVIEWS_URL, type SiteContent } from "@/data/site";
import photos from "@/data/site-photos.json";

/** A photo belongs to the review it was posted with, whatever order the admin puts them in. */
const PHOTOS: Record<string, { src: string; width: number; height: number; alt: string }> = { "Kamal, August 2026": { ...photos["review-kamal-1"], alt: "Kamal's photo of the headlight box" } };

export function Reviews({ site }: { site: SiteContent }) {
  if (!site.reviews.length) return null;
  const [first, ...rest] = site.reviews, photo = PHOTOS[`${first.name}, ${first.date}`];
  return (
    <section className="wrap py-section" aria-labelledby="reviews">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-4">
          <h2 id="reviews" className="wide-sm text-xl">What customers wrote on Google</h2>
          <p className="mt-4 text-graphite"><b className="num">{site.rating.score} out of 5</b> across {site.rating.count} reviews when we last checked, on {site.rating.checkedOn}.</p>
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener" className="link mt-3 inline-flex min-h-11 items-center text-sm font-semibold">Read them all on Google</a>
        </div>
        <div className="lg:col-span-8">
          <figure className={`grid gap-6 ${photo ? "sm:grid-cols-[1fr_11rem]" : ""}`}>
            <div>
              <blockquote className="wide-sm text-xl leading-snug"><p>{first.text}</p></blockquote>
              <figcaption className="mt-4 text-sm text-steel">{first.name}, {first.date}. {first.about}.</figcaption>
            </div>
            {photo && <Image {...photo} alt={photo.alt} sizes="(min-width:640px) 176px, 50vw" className="aspect-[4/5] w-40 rounded-sm object-cover sm:w-full" />}
          </figure>
          {rest.length > 0 && <div className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2">
            {rest.map((r) => <figure key={r.name + r.date}><blockquote><p>{r.text}</p></blockquote><figcaption className="mt-3 text-sm text-steel">{r.name}, {r.date}. {r.about}.</figcaption></figure>)}
          </div>}
          <p className="mt-8 text-xs text-steel">Shown as written. Each is a five-star review from our Google listing.</p>
        </div>
      </div>
    </section>
  );
}
