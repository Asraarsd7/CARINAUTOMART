import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-section"><h1 className="display text-3xl">This page has moved or never was.</h1><p className="mt-5 max-w-prose">Search from the top of the page, or start from one of these.</p><div className="mt-8 flex flex-wrap gap-3"><Link className="btn btn-solid" href="/shop">The whole shop</Link><Link className="btn btn-line" href="/fit">Shop by car</Link><Link className="btn btn-line" href="/contact">Contact us</Link></div></div>;
}
