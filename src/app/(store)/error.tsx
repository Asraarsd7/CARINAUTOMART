"use client";
export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap py-section"><h1 className="display text-2xl">Something went wrong on our side.</h1><p className="mt-5 max-w-prose">Try again. If it keeps happening, call the shop on <a className="link num" href="tel:+919676867570">96768 67570</a>.</p><button type="button" className="btn btn-solid mt-8" onClick={reset}>Try again</button></div>;
}
