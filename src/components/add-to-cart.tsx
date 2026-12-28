"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart, useMounted } from "@/lib/client-store";
import { MAX_QTY } from "@/lib/pricing";
import { CheckIcon, MinusIcon, PlusIcon } from "./icons";

function useJustAdded() {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [added, () => { setAdded(true); clearTimeout(timer.current); timer.current = setTimeout(() => setAdded(false), 1800); }] as const;
}

export function AddIconButton({ slug, name }: { slug: string; name: string }) {
  const { add } = useCart();
  const [added, flash] = useJustAdded();
  return (
    <button type="button" onClick={() => { add(slug); flash(); }} aria-label={added ? `${name} added to cart` : `Add ${name} to cart`}
      className={`relative z-10 -mr-1 -mb-1 grid size-11 shrink-0 place-items-center rounded-md transition-colors ${added ? "bg-ink text-white" : "bg-signal text-ink hover:bg-signal-deep"}`}>
      {added ? <CheckIcon /> : <PlusIcon />}
    </button>
  );
}

export function Stepper({ value, max = MAX_QTY, onChange, label }: { value: number; max?: number; onChange: (n: number) => void; label: string }) {
  const btn = "grid size-12 place-items-center hover:bg-concrete disabled:opacity-35 disabled:hover:bg-transparent";
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-md border border-steel/60 bg-white">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="One fewer"><MinusIcon width={18} height={18} /></button>
      <span className="num w-8 text-center font-semibold" aria-live="polite">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more"><PlusIcon width={18} height={18} /></button>
    </div>
  );
}

export function BuyBox({ slug, name, max }: { slug: string; name: string; max: number }) {
  const { add, lines } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, flash] = useJustAdded();
  const inCart = useMounted() && lines.some((l) => l.slug === slug);
  return (
    <div>
      <div className="flex gap-3">
        <Stepper value={quantity} max={max} onChange={setQuantity} label={name} />
        <button type="button" className="btn btn-signal grow" onClick={() => { add(slug, quantity); setQuantity(1); flash(); }}>
          {added ? <><CheckIcon /> Added to cart</> : "Add to cart"}
        </button>
      </div>
      <p className="mt-3 min-h-6 text-sm" role="status">{inCart && <>This is in your cart. <Link className="link font-semibold" href="/cart">Go to cart</Link></>}</p>
    </div>
  );
}
