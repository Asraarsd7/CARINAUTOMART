"use client";
import { useState } from "react";
import { CloseIcon, PlusIcon } from "../icons";
import { FieldError } from "./form";

type Column = { key: string; label: string; options?: string[]; long?: boolean; className?: string; placeholder?: string };
type Row = Record<string, string>;
let nextId = 0;
const withId = (r: Row) => ({ id: nextId++, r });

/** An editable list. It submits as JSON in one hidden field, which the server validates row by row. */
export function Rows({ name, columns, initial, addLabel, grid }: { name: string; columns: Column[]; initial: Row[]; addLabel: string; grid: string }) {
  const [rows, setRows] = useState(() => initial.map(withId));
  const edit = (id: number, key: string, value: string) => setRows((all) => all.map((x) => (x.id === id ? { ...x, r: { ...x.r, [key]: value } } : x)));
  const move = (i: number, by: number) => setRows((all) => { const next = [...all]; [next[i], next[i + by]] = [next[i + by], next[i]]; return next; });
  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(rows.map((x) => x.r))} />
      <ul className="border-t border-line">
        {rows.map(({ id, r }, i) => (
          <li key={id} className="flex gap-2 border-b border-line py-3">
            <div className={`grid min-w-0 grow gap-2 ${grid}`}>
              {columns.map((c) => {
                const p = { "aria-label": `${c.label}, row ${i + 1}`, placeholder: c.placeholder ?? c.label, value: r[c.key] ?? "", className: `field ${c.className ?? ""}` };
                if (c.options) return <select key={c.key} {...p} onChange={(e) => edit(id, c.key, e.target.value)}>{c.options.map((o) => <option key={o}>{o}</option>)}</select>;
                if (c.long) return <textarea key={c.key} rows={3} {...p} onChange={(e) => edit(id, c.key, e.target.value)} />;
                return <input key={c.key} {...p} onChange={(e) => edit(id, c.key, e.target.value)} />;
              })}
            </div>
            <div className="flex shrink-0 flex-col">
              <button type="button" className="grid size-11 place-items-center" aria-label={`Remove row ${i + 1}`} onClick={() => setRows((all) => all.filter((x) => x.id !== id))}><CloseIcon width={18} /></button>
              {i > 0 && <button type="button" className="grid h-9 w-11 place-items-center text-lg" aria-label={`Move row ${i + 1} up`} onClick={() => move(i, -1)}>↑</button>}
            </div>
          </li>
        ))}
      </ul>
      <FieldError name={name} />
      <button type="button" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold" onClick={() => setRows((all) => [...all, withId(Object.fromEntries(columns.map((c) => [c.key, c.options?.[0] ?? ""])))])}><PlusIcon width={18} />{addLabel}</button>
    </div>
  );
}
