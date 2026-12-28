"use client";
import { createContext, startTransition, useActionState, useContext, useId, useRef } from "react";
import type { ActionState } from "@/app/admin/actions";
import { useFocusError } from "@/lib/use-focus-error";
import { Area, Field } from "../form-field";

type Ctx = { state: ActionState; pending: boolean };
const FormState = createContext<Ctx>({ state: null, pending: false });

/** Submits to a server action without React's automatic reset, so a rejected form keeps what was typed. */
export function ActionForm({ action, children, className, confirm }: { action: (prev: ActionState, form: FormData) => Promise<ActionState>; children: React.ReactNode; className?: string; confirm?: string }) {
  const [state, dispatch, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);
  useFocusError(form, state?.fields);
  return (
    <FormState value={{ state, pending }}>
      <form ref={form} className={className} noValidate onSubmit={(e) => {
        e.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const data = new FormData(e.currentTarget);
        startTransition(() => dispatch(data));
      }}>{children}</form>
    </FormState>
  );
}

export function SaveBar({ label = "Save", tone = "btn-signal", className = "" }: { label?: string; tone?: string; className?: string }) {
  const { state, pending } = useContext(FormState);
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}>
      <button className={`btn ${tone}`} disabled={pending}>{pending ? "Saving…" : label}</button>
      <p role="status" className={`text-sm font-semibold ${state?.error ? "text-red" : "text-green"}`}>{pending ? "" : (state?.error ?? state?.ok)}</p>
    </div>
  );
}

export const AField = (p: React.ComponentProps<typeof Field>) => <Field {...p} error={useContext(FormState).state?.fields?.[p.name ?? ""]} />;
export const AArea = (p: React.ComponentProps<typeof Area>) => <Area {...p} error={useContext(FormState).state?.fields?.[p.name ?? ""]} />;
export const FieldError = ({ name }: { name: string }) => { const e = useContext(FormState).state?.fields?.[name]; return e ? <p role="alert" className="mt-2 text-sm font-semibold text-red">{e}</p> : null; };

export function Check({ label, hint, ...p }: { label: string; hint?: string } & React.ComponentProps<"input">) {
  const id = useId();
  return (
    <div className="flex gap-3">
      <input id={id} type="checkbox" className="mt-0.5 size-6 shrink-0 accent-ink" {...p} />
      <div><label htmlFor={id} className="text-sm font-semibold">{label}</label>{hint && <p className="text-xs text-steel">{hint}</p>}</div>
    </div>
  );
}
