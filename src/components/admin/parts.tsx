import Link from "next/link";

export function AdminHead({ title, children, back }: { title: string; children?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-8">
      {back && <Link href={back.href} className="link inline-flex min-h-11 items-center text-sm">{back.label}</Link>}
      <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="wide-sm text-2xl">{title}</h1>{children}</div>
    </header>
  );
}
export const Panel = ({ title, hint, children }: { title: string; hint?: React.ReactNode; children: React.ReactNode }) => (
  <section className="rounded-sm border border-line bg-white p-5 sm:p-7"><h2 className="wide-sm text-lg">{title}</h2>{hint && <p className="mt-1 max-w-prose text-sm text-steel">{hint}</p>}<div className="mt-5">{children}</div></section>
);
const TONES = { good: "bg-green text-white", wait: "bg-signal text-ink", bad: "bg-red text-white", quiet: "border border-steel/50 text-steel" };
export const Tag = ({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) => <span className={`inline-block rounded-sm px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}>{children}</span>;

export function Tabs({ base, param, options, current }: { base: string; param: string; options: [string, string, number?][]; current: string }) {
  return <nav aria-label="Show" className="no-scrollbar mb-6 flex gap-6 overflow-x-auto border-b border-line">{options.map(([v, label, n]) => <Link key={v} href={`${base}?${param}=${v}`} aria-current={v === current ? "page" : undefined} className={`flex min-h-11 items-center border-b-3 text-sm whitespace-nowrap ${v === current ? "border-ink font-bold" : "border-transparent text-steel hover:text-ink"}`}>{label}{n !== undefined && <span className="num ml-1.5 text-xs">{n}</span>}</Link>)}</nav>;
}
export function Pager({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages < 2) return null;
  return <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4 text-sm">{page > 1 ? <Link className="btn btn-line" href={href(page - 1)}>Previous</Link> : <span />}<span className="num">Page {page} of {pages}</span>{page < pages ? <Link className="btn btn-line" href={href(page + 1)}>Next</Link> : <span />}</nav>;
}
export const NeedsDb = () => <div className="rounded-sm bg-signal p-5 text-sm"><p className="font-bold">No database is connected, so nothing can be saved here.</p><p className="mt-1">Set DATABASE_URL, then run <code>npm run db:migrate</code> and <code>npm run db:seed</code>. The README has the steps.</p></div>;
