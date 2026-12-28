import { Breadcrumbs } from "./breadcrumbs";

export function PageHead({ trail, title, children }: { trail: { name: string; href: string }[]; title: string; children?: React.ReactNode }) {
  return (
    <div className="wrap pt-5 pb-8 lg:pt-7 lg:pb-12">
      <Breadcrumbs trail={[{ name: "Home", href: "/" }, ...trail]} />
      <h1 className="wide mt-4 text-3xl lg:mt-6">{title}</h1>
      {children && <div className="mt-4 max-w-[44rem] text-lg text-graphite">{children}</div>}
    </div>
  );
}
