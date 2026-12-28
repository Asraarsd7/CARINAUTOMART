"use client";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { VehicleIndex } from "@/lib/catalogue-query";
import { useVehicle } from "@/lib/client-store";
import type { Vehicle } from "@/lib/types";
import { ArrowIcon } from "./icons";

const YEARS = Array.from({ length: 17 }, (_, i) => new Date().getFullYear() - i);

export const fitHref = (v: Vehicle) => `/fit?${new URLSearchParams({ make: v.make, model: v.model, ...(v.year && { year: String(v.year) }) })}`;

/** Make → model → (year, only where a listing depends on it). */
export function VehiclePicker({ index, initial, onDone, submitLabel = "Show what fits" }: { index: VehicleIndex; initial?: Partial<Vehicle> | null; onDone?: (v: Vehicle) => void; submitLabel?: string }) {
  const router = useRouter();
  const { setVehicle } = useVehicle();
  const id = useId();
  const [make, setMake] = useState(initial?.make ?? "");
  const [model, setModel] = useState(initial?.model ?? "");
  const [year, setYear] = useState(initial?.year ? String(initial.year) : "");
  const models = index.find((m) => m.make === make)?.models ?? [];
  const needsYear = models.find((m) => m.model === model)?.hasYears;
  const cell = "plate-select plate-text h-14 w-full min-w-0 truncate bg-transparent pl-4 text-lg disabled:opacity-45";

  return (
    <form className="plate flex flex-col p-1.5 sm:flex-row" onSubmit={(e) => {
      e.preventDefault();
      if (!make || !model) return;
      const v: Vehicle = { make, model, year: needsYear && year ? Number(year) : null };
      setVehicle(v);
      if (onDone) onDone(v); else router.push(fitHref(v));
    }}>
      <label className="sr-only" htmlFor={`${id}-make`}>Make</label>
      <select id={`${id}-make`} className={cell} value={make} required onChange={(e) => { setMake(e.target.value); setModel(""); setYear(""); }}>
        <option value="">Make</option>
        {index.map((m) => <option key={m.make}>{m.make}</option>)}
      </select>
      <span className="mx-3 h-px shrink-0 bg-ink/20 sm:mx-0 sm:my-3 sm:h-auto sm:w-px" />
      <label className="sr-only" htmlFor={`${id}-model`}>Model</label>
      <select id={`${id}-model`} className={cell} value={model} required disabled={!make} onChange={(e) => { setModel(e.target.value); setYear(""); }}>
        <option value="">Model</option>
        {models.map((m) => <option key={m.model}>{m.model}</option>)}
      </select>
      {needsYear && <>
        <span className="mx-3 h-px shrink-0 bg-ink/20 sm:mx-0 sm:my-3 sm:h-auto sm:w-px" />
        <label className="sr-only" htmlFor={`${id}-year`}>Year</label>
        <select id={`${id}-year`} className={cell} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Any year</option>
          {YEARS.map((y) => <option key={y}>{y}</option>)}
        </select>
      </>}
      <button className="btn btn-signal m-0.5 mt-1.5 shrink-0 whitespace-nowrap sm:mt-0.5" type="submit">{submitLabel}<ArrowIcon width={18} height={18} /></button>
    </form>
  );
}
