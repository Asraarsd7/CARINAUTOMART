"use client";
import { useMounted, useVehicle, vehicleLabel } from "@/lib/client-store";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";

/** Opens WhatsApp with the message written. Adds the saved car when there is one. */
export function WaLink({ number, message, children, className = "btn btn-solid", askCar = true }: { number: string; message: string; children: React.ReactNode; className?: string; askCar?: boolean }) {
  const { vehicle } = useVehicle();
  const mounted = useMounted();
  const text = askCar ? `${message}\nMy car is: ${mounted && vehicle ? vehicleLabel(vehicle) : ""}` : message;
  return <a className={className} href={waLink(number, text)} target="_blank" rel="noopener"><WhatsAppIcon />{children}</a>;
}
