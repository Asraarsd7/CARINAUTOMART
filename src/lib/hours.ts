import type { SiteContent } from "@/data/site";

type Hours = SiteContent["hours"];
const minutes = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };

/** "21:00" → "9 pm" */
export function clock(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

export function openState(hours: Hours, now = new Date()): { open: boolean; label: string } {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now).map((p) => [p.type, p.value]));
  const sunday = parts.weekday === "Sun";
  const today = sunday ? hours.sunday : hours.weekday;
  const at = (Number(parts.hour) % 24) * 60 + Number(parts.minute);
  if (at < minutes(today.open)) return { open: false, label: `Opens at ${clock(today.open)}` };
  if (at < minutes(today.close)) return { open: true, label: `Open until ${clock(today.close)}` };
  const next = parts.weekday === "Sat" ? hours.sunday : hours.weekday;
  return { open: false, label: `Closed. Opens ${clock(next.open)} tomorrow` };
}

export const hoursInWords = (h: Hours) => `Monday to Saturday ${clock(h.weekday.open)} to ${clock(h.weekday.close)}, Sunday ${clock(h.sunday.open)} to ${clock(h.sunday.close)}`;
