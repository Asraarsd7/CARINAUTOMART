"use client";
import { useCallback, useSyncExternalStore } from "react";
import { MAX_QTY, type CartLine } from "./pricing";
import type { Vehicle } from "./types";

/** A value kept in localStorage and shared across components and tabs. */
function createStore<T>(key: string, empty: T, valid: (v: unknown) => T | null) {
  const listeners = new Set<() => void>();
  let raw: string | null | undefined, value = empty;
  const read = (): T => {
    let next: string | null = null;
    try { next = localStorage.getItem(key); } catch { /* storage is blocked: behave as empty */ return value; }
    if (next !== raw) {
      raw = next;
      try { value = next ? (valid(JSON.parse(next)) ?? empty) : empty; } catch { value = empty; }
    }
    return value;
  };
  const write = (next: T) => {
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { value = next; }
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    window.addEventListener("storage", l);
    return () => { listeners.delete(l); window.removeEventListener("storage", l); };
  };
  return { read, write, use: () => useSyncExternalStore(subscribe, read, () => empty) };
}

const EMPTY_CART: CartLine[] = [];
const cart = createStore<CartLine[]>("carin.cart", EMPTY_CART, (v) =>
  Array.isArray(v) ? v.filter((l) => typeof l?.slug === "string" && Number.isInteger(l?.quantity) && l.quantity > 0).map((l) => ({ slug: l.slug, quantity: Math.min(l.quantity, MAX_QTY) })) : null);

const vehicle = createStore<Vehicle | null>("carin.vehicle", null, (v) => {
  const x = v as Vehicle | null;
  return x && typeof x.make === "string" && typeof x.model === "string" ? { make: x.make, model: x.model, year: Number.isInteger(x.year) ? x.year : null } : null;
});

export function useCart() {
  const lines = cart.use();
  const add = useCallback((slug: string, quantity = 1) => {
    const now = cart.read(), hit = now.find((l) => l.slug === slug);
    cart.write(hit ? now.map((l) => (l === hit ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + quantity) } : l)) : [...now, { slug, quantity }]);
  }, []);
  const set = useCallback((slug: string, quantity: number) => cart.write(cart.read().flatMap((l) => (l.slug !== slug ? [l] : quantity > 0 ? [{ slug, quantity: Math.min(MAX_QTY, quantity) }] : []))), []);
  const replace = useCallback((next: CartLine[]) => cart.write(next), []);
  return { lines, count: lines.reduce((n, l) => n + l.quantity, 0), add, set, replace };
}

export function useVehicle() {
  return { vehicle: vehicle.use(), setVehicle: vehicle.write };
}
export const vehicleLabel = (v: Vehicle) => `${v.make} ${v.model}${v.year ? ` ${v.year}` : ""}`;

/** False during server render and the first paint, so stored values never cause a mismatch. */
const noop = () => () => {};
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false);
