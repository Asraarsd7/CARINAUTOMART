"use client";
import { fitmentYears, fitStatus } from "@/lib/catalogue-query";
import { useMounted, useVehicle, vehicleLabel } from "@/lib/client-store";
import type { Fitment } from "@/lib/types";
import { CheckIcon } from "./icons";

/** Compares the saved car with the listing. It reports what is listed, and never guesses. */
export function FitCheck({ fitments }: { fitments: Fitment[] }) {
  const { vehicle } = useVehicle();
  if (!useMounted() || !vehicle) return null;
  const { fit, fitment } = fitStatus({ fitments }, vehicle);
  return (
    <p role="status" className={`mt-5 flex items-start gap-3 border-l-2 py-1 pl-4 text-sm ${fit === "yes" ? "border-green" : "border-ink"}`}>
      {fit === "yes" && <CheckIcon className="mt-0.5 shrink-0" width={20} height={20} />}
      <span>
        {fit === "yes" && <><b>Listed for your {vehicleLabel(vehicle)}.</b></>}
        {fit === "check-year" && <><b>Check the year.</b> This is listed for the {fitment!.listedAs}{fitmentYears(fitment!) && !fitment!.listedAs.includes(String(fitment!.yearFrom)) ? ` (${fitmentYears(fitment!)})` : ""} only.</>}
        {fit === "no" && <><b>Not listed for your {vehicleLabel(vehicle)}.</b> Ask us before you order.</>}
      </span>
    </p>
  );
}
