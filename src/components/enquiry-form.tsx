"use client";
import { useRef, useState } from "react";
import { useMounted, useVehicle, vehicleLabel } from "@/lib/client-store";
import type { EnquiryKind } from "@/lib/types";
import { Dialog } from "./dialog";
import { Area, Field } from "./form-field";

type Props = { kind: EnquiryKind; subject?: string; subjects?: string[]; submitLabel?: string; messageLabel?: string; messageRequired?: boolean; orderNumber?: boolean; onSent?: React.ReactNode };

export function EnquiryForm({ kind, subject, subjects, submitLabel = "Send", messageLabel = "Anything we should know?", messageRequired, orderNumber, onSent }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const form = useRef<HTMLFormElement>(null);
  const { vehicle } = useVehicle();
  const mounted = useMounted();

  if (state === "sent") return <div role="status" className="rounded-md bg-signal p-6"><p className="wide-sm text-lg">We have your message.</p><p className="mt-2 text-sm">{onSent ?? "We call or message you on the number you gave. For a faster answer, send us a WhatsApp too."}</p></div>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setState("sending"); setError(null); setFields({});
    const about = [d.order && `Order ${d.order}`, d.subject ?? subject].filter(Boolean).join(": ");
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, name: d.name, phone: d.phone, email: d.email ?? "", vehicle: d.vehicle ?? "", subject: about, message: d.message, website: d.website }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) return setState("sent");
      setError(data.error ?? "Something went wrong. Please try WhatsApp or call us.");
      setFields(data.fields ?? {});
      setTimeout(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
    } catch {
      setError("You seem to be offline. Check your connection and try again.");
    }
    setState("idle");
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-5">
      {subject && !subjects && <p className="border-l-4 border-signal pl-4 text-sm font-semibold">{subject}</p>}
      {orderNumber && <Field label="Order number" name="order" required placeholder="CIA-" autoCapitalize="characters" />}
      {subjects && <Field label={kind === "return" ? "What happened?" : "What is it about?"} name="subject" required defaultValue={subjects[0]}>{subjects.map((s) => <option key={s}>{s}</option>)}</Field>}
      <Field label="Your name" name="name" required autoComplete="name" error={fields.name} />
      <Field label="Mobile number" name="phone" type="tel" inputMode="tel" required autoComplete="tel" error={fields.phone} />
      {kind !== "return" && <Field key={mounted && vehicle ? "saved" : "blank"} label="Your car" name="vehicle" placeholder="Make, model and year" defaultValue={mounted && vehicle ? vehicleLabel(vehicle) : ""} error={fields.vehicle} />}
      <Area label={messageLabel} name="message" required={messageRequired} error={fields.message} />
      <div className="hidden" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {error && <p role="alert" className="text-sm font-semibold text-red">{error}</p>}
      <button className="btn btn-signal" disabled={state === "sending"}>{state === "sending" ? "Sending…" : submitLabel}</button>
      <p className="text-xs text-steel">Only the shop sees your number, and we use it only to answer you.</p>
    </form>
  );
}

export function EnquiryDialog({ label, ...props }: { label: string } & Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-line" onClick={() => setOpen(true)}>{label}</button>
      <Dialog open={open} onClose={() => setOpen(false)} label={label} className="drawer ml-auto h-dvh w-[min(28rem,100vw)] bg-white"><div className="overflow-y-auto overscroll-contain p-5 sm:p-7"><EnquiryForm {...props} submitLabel="Ask for a call back" /></div></Dialog>
    </>
  );
}
