"use client";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { VehicleIndex } from "@/lib/catalogue-query";
import { useVehicle } from "@/lib/client-store";
import type { Vehicle } from "@/lib/types";
import { ArrowIcon } from "./icons";

const YEARS = Array.from({ length: 17 }, (_, i) => new Date().getFullYear() - i);

export const fitHref = (v: Vehicle) => `/fit?${new URLSearchParams({ make: v.make, model: v.model, ...(v.year && { year: String(v.year) }) })}`;

/** A sentence with blanks: make, model, and the year only where a listing depends on it. */
export function VehiclePicker({ index, initial, onDone, submitLabel = "Show what fits", large }: { index: VehicleIndex; initial?: Partial<Vehicle> | null; onDone?: (v: Vehicle) => void; submitLabel?: string; large?: boolean }) {
  const router = useRouter();
  const { setVehicle } = useVehicle();
  const id = useId();
  const [make, setMake] = useState(initial?.make ?? "");
  const [model, setModel] = useState(initial?.model ?? "");
  const [year, setYear] = useState(initial?.year ? String(initial.year) : "");
  const models = index.find((m) => m.make === make)?.models ?? [];
  const needsYear = models.find((m) => m.model === model)?.hasYears;
  const cell = `blank display ${large ? "h-14 text-xl lg:h-18 lg:text-2xl" : "text-lg"}`;

  return (
    <form className={`flex flex-col gap-x-5 gap-y-4 sm:flex-row sm:items-end ${large ? "lg:gap-x-8" : ""}`} onSubmit={(e) => {
      e.preventDefault();
      if (!make || !model) return;
      const v: Vehicle = { make, model, year: needsYear && year ? Number(year) : null };
      setVehicle(v);
      if (onDone) onDone(v); else router.push(fitHref(v));
    }}>
      <div className="flex min-w-0 grow gap-x-5 lg:gap-x-8">
        <div className="min-w-0 flex-1">
          <label className="sr-only" htmlFor={`${id}-make`}>Make</label>
          <select id={`${id}-make`} className={cell} value={make} required onChange={(e) => { setMake(e.target.value); setModel(""); setYear(""); }}>
            <option value="">Make</option>
            {index.map((m) => <option key={m.make}>{m.make}</option>)}
          </select>
        </div>
        <div className="min-w-0 flex-1">
          <label className="sr-only" htmlFor={`${id}-model`}>Model</label>
          <select id={`${id}-model`} className={cell} value={model} required disabled={!make} onChange={(e) => { setModel(e.target.value); setYear(""); }}>
            <option value="">Model</option>
            {models.map((m) => <option key={m.model}>{m.model}</option>)}
          </select>
        </div>
        {needsYear && (
          <div className="w-32 shrink-0">
            <label className="sr-only" htmlFor={`${id}-year`}>Year</label>
            <select id={`${id}-year`} className={cell} value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">Any year</option>
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
          </div>
        )}
      </div>
      <button className="btn btn-solid shrink-0 whitespace-nowrap" type="submit">{submitLabel}<ArrowIcon width={18} height={18} /></button>
    </form>
  );
}
