"use client";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/client-store";
import { inr } from "@/lib/format";

/** On phones, keeps the price and button in reach once the main ones scroll away. */
export function StickyBuy({ slug, name, price }: { slug: string; name: string; price: number }) {
  const [show, setShow] = useState(false);
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  useEffect(() => {
    const target = document.getElementById("buy");
    if (!target) return;
    const seen = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    seen.observe(target);
    return () => seen.disconnect();
  }, []);
  if (!show) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-gutter py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0"><p className="truncate text-xs text-steel">{name}</p><p className="num text-lg leading-tight font-bold">{inr(price)}</p></div>
        <button type="button" className="btn btn-signal shrink-0" onClick={() => { add(slug); setAdded(true); setTimeout(() => setAdded(false), 1800); }}>{added ? "Added" : "Add to cart"}</button>
      </div>
    </div>
  );
}
