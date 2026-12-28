import { GOOGLE_REVIEWS_URL, type SiteContent } from "@/data/site";

/** Customers' own words, set as reading matter. The first one the shop picks leads. */
export function Reviews({ site }: { site: SiteContent }) {
  if (!site.reviews.length) return null;
  const [first, ...rest] = site.reviews;
  const by = (r: SiteContent["reviews"][number]) => <figcaption className="mt-4 text-sm text-steel">{r.name}, {r.date}. {r.about}.</figcaption>;
  return (
    <section className="wrap py-section" aria-labelledby="reviews">
      <h2 id="reviews" className="text-sm text-steel">In customers&rsquo; words</h2>
      <figure className="mt-6 max-w-[52rem] lg:mt-8"><blockquote className="display text-[clamp(1.5rem,1.2rem+1.4vw,2.5rem)] leading-[1.2]"><p>{first.text}</p></blockquote>{by(first)}</figure>
      <div className="mt-14 grid gap-x-12 gap-y-10 border-t border-ink pt-7 md:grid-cols-3 lg:mt-20">
        {rest.map((r) => <figure key={r.name + r.date}><blockquote><p>{r.text}</p></blockquote>{by(r)}</figure>)}
        <p className="text-sm text-steel md:col-start-3">Shown as written, from our Google listing, which stood at {site.rating.score} out of 5 from {site.rating.count} reviews on {site.rating.checkedOn}. <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener" className="link text-ink">Read them all</a></p>
      </div>
    </section>
  );
}
