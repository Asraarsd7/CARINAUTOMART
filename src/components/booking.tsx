"use client";
import { useState } from "react";
import type { Branch, Service } from "@/data/site";
import { useMounted, useVehicle, vehicleLabel } from "@/lib/client-store";
import { waLink } from "@/lib/whatsapp";
import { Field } from "./form-field";
import { WhatsAppIcon } from "./icons";

/** Writes the WhatsApp message. Nothing is sent, or promised, until the customer presses send there. */
export function Booking({ services, branches, whatsapp, initialService }: { services: Service[]; branches: Branch[]; whatsapp: string; initialService?: string }) {
  const { vehicle } = useVehicle();
  const saved = useMounted() && vehicle ? vehicleLabel(vehicle) : "";
  const [picked, setPicked] = useState<string[]>(services.filter((s) => s.slug === initialService).map((s) => s.name));
  const [branch, setBranch] = useState(branches[0]?.name ?? "");
  const [typed, setTyped] = useState<string | null>(null);
  const car = typed ?? saved;
  const message = `Hi, I would like to book: ${picked.join(", ") || "(choose a service)"}.\nMy car is: ${car}\nBranch: ${branch}\nPlease send me the price and a time.`;
  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
      <div className="grid gap-8">
        <fieldset>
          <legend className="mb-3 text-sm font-medium">What does the car need?</legend>
          <ul className="grid gap-x-10 border-t border-ink sm:grid-cols-2">{services.map((s) => {
            const on = picked.includes(s.name);
            return <li key={s.slug} className="border-b border-ink/20"><label className={`flex min-h-13 cursor-pointer items-center gap-3 underline-offset-4 hover:underline ${on ? "font-medium" : ""}`}><input type="checkbox" className="size-5 accent-ink" checked={on} onChange={() => setPicked(on ? picked.filter((x) => x !== s.name) : [...picked, s.name])} />{s.name}</label></li>;
          })}</ul>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your car" required name="car" value={car} placeholder="Make, model and year" onChange={(e) => setTyped(e.target.value)} />
          <Field label="Where" required name="branch" value={branch} onChange={(e) => setBranch(e.target.value)}>{branches.map((b) => <option key={b.id} value={b.name}>{b.name}, {b.kind.toLowerCase()}</option>)}</Field>
        </div>
      </div>
      <div className="self-start lg:sticky lg:top-28">
        <p className="mb-3 text-sm font-medium">Your message</p>
        <p className="border-l-2 border-ink bg-ivory p-5 text-sm whitespace-pre-line" aria-live="polite">{message}</p>
        {picked.length ? <a className="btn btn-solid mt-4 w-full" href={waLink(whatsapp, message)} target="_blank" rel="noopener"><WhatsAppIcon />Open in WhatsApp</a>
          : <button type="button" className="btn btn-solid mt-4 w-full" disabled>Choose a service first</button>}
        <p className="mt-3 text-xs text-steel">Nothing is sent until you press send in WhatsApp. We reply with the price and a time.</p>
      </div>
    </div>
  );
}
