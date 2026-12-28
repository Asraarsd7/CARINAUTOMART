import { Breadcrumbs } from "./breadcrumbs";

/** Title on the left, what the page is for on the right, a rule under both. */
export function PageHead({ trail, title, children }: { trail: { name: string; href: string }[]; title: string; children?: React.ReactNode }) {
  return (
    <div className="wrap pt-5 pb-10 lg:pt-8 lg:pb-14">
      <Breadcrumbs trail={[{ name: "Home", href: "/" }, ...trail]} />
      <div className="mt-8 grid gap-x-12 gap-y-5 border-b border-ink pb-8 md:mt-14 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] md:items-end lg:mt-20 lg:pb-10">
        <h1 className="display text-3xl [overflow-wrap:anywhere]">{title}</h1>
        {children && <div className="max-w-[34rem] text-graphite md:pb-1.5">{children}</div>}
      </div>
    </div>
  );
}
