"use client";
import type { SiteContent } from "@/data/site";
import { useMounted } from "@/lib/client-store";
import { openState } from "@/lib/hours";

export function OpenNow({ hours }: { hours: SiteContent["hours"] }) {
  const state = useMounted() ? openState(hours) : null;
  if (!state) return <span className="inline-block w-32" />;
  return <span className="inline-flex items-center gap-2"><span className={`size-2 rounded-full ${state.open ? "bg-signal" : "border border-current"}`} />{state.label}</span>;
}
