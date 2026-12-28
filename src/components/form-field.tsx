import { useId } from "react";

type Props = { label: string; error?: string; hint?: string; children?: React.ReactNode } & Omit<React.ComponentProps<"input">, "children">;

/** Label, control, hint and error, wired together for screen readers. */
export function Field({ label, error, hint, required, children, className = "", ...input }: Props) {
  const id = useId();
  const described = [error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined;
  const shared = { id, required, "aria-invalid": error ? true : undefined, "aria-describedby": described, className: "field" } as const;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}{!required && <span className="font-normal text-steel"> (optional)</span>}</label>
      {children ? <select {...shared} name={input.name} {...(input.value !== undefined ? { value: input.value as string } : { defaultValue: input.defaultValue as string })} onChange={input.onChange as unknown as React.ChangeEventHandler<HTMLSelectElement>}>{children}</select> : <input {...shared} {...input} />}
      {hint && <p id={`${id}-h`} className="mt-1.5 text-xs text-steel">{hint}</p>}
      {error && <p id={`${id}-e`} className="mt-1.5 text-sm font-semibold text-red">{error}</p>}
    </div>
  );
}

export function Area({ label, error, required, ...rest }: { label: string; error?: string } & React.ComponentProps<"textarea">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}{!required && <span className="font-normal text-steel"> (optional)</span>}</label>
      <textarea id={id} rows={4} className="field" required={required} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined} {...rest} />
      {error && <p id={`${id}-e`} className="mt-1.5 text-sm font-semibold text-red">{error}</p>}
    </div>
  );
}
