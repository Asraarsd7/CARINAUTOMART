/** Delivery area: Andhra Pradesh, Telangana, Karnataka, Tamil Nadu, Kerala and Puducherry. */
export const DELIVERY_STATES = ["Andhra Pradesh", "Telangana", "Karnataka", "Kerala", "Puducherry", "Tamil Nadu"] as const;
export type DeliveryState = (typeof DELIVERY_STATES)[number];

const PUDUCHERRY = /^(605|607402|607403|6096|533464|673310)/;
/** PIN regions by first two digits. India Post allots these to postal circles. */
const PREFIXES: Record<Exclude<DeliveryState, "Puducherry">, string[]> = {
  Telangana: ["50"],
  "Andhra Pradesh": ["51", "52", "53"],
  Karnataka: ["56", "57", "58", "59"],
  "Tamil Nadu": ["60", "61", "62", "63", "64"],
  Kerala: ["67", "68", "69"],
};
/** Lakshadweep shares Kerala's 682 range but is not in the delivery area. */
const LAKSHADWEEP = /^68255\d$/;

export const isPincode = (pin: string) => /^[1-9]\d{5}$/.test(pin);

export function canDeliver(pin: string): boolean {
  if (!isPincode(pin) || LAKSHADWEEP.test(pin)) return false;
  return Object.values(PREFIXES).flat().includes(pin.slice(0, 2));
}

/** Best guess, used to pre-fill the state. The customer can change it. */
export function stateForPincode(pin: string): DeliveryState | null {
  if (!canDeliver(pin)) return null;
  if (PUDUCHERRY.test(pin)) return "Puducherry";
  return (Object.entries(PREFIXES).find(([, p]) => p.includes(pin.slice(0, 2)))?.[0] as DeliveryState) ?? null;
}

/** Published delivery estimates, in days after dispatch. */
export const deliveryEstimate = (state: DeliveryState) =>
  state === "Telangana" || state === "Andhra Pradesh" ? "1 to 3 days" : "7 to 8 days";
