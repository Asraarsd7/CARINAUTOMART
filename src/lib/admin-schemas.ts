import { z } from "zod";
import { normalisePhone, slugify } from "./format";

const required = (max: number, what: string) => z.string().trim().min(1, `Enter ${what}`).max(max, `Keep this under ${max} characters`);
const optional = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`).optional().transform((v) => v || null);
const checkbox = z.string().optional().transform((v) => v === "on");
const wholeNumber = (min: number, message: string) => z.string().trim().optional().transform((v, ctx) => {
  if (!v) return null;
  const n = Number(v.replace(/[,₹\s]/g, ""));
  if (!Number.isInteger(n) || n < min || n > 100_000_000) { ctx.addIssue({ code: "custom", message }); return z.NEVER; }
  return n;
});
const price = wholeNumber(1, "Enter a whole number of rupees, or leave it blank");
const stock = wholeNumber(0, "Enter a whole number, or leave it blank");

/** Lists arrive from the row editors as JSON in one hidden field. */
const rows = <T extends z.ZodType>(row: T) => z.string().optional().transform((v, ctx) => {
  try { return JSON.parse(v || "[]") as unknown; } catch { ctx.addIssue({ code: "custom", message: "This list could not be read" }); return z.NEVER; }
}).pipe(z.array(row).max(200));

const year = z.string().trim().optional().transform((v, ctx) => {
  if (!v) return undefined;
  if (!/^(19|20)\d\d$/.test(v)) { ctx.addIssue({ code: "custom", message: "Enter years as four digits, like 2021" }); return z.NEVER; }
  return Number(v);
});

const fitment = z.object({ make: required(60, "the make for every car"), model: required(80, "the model for every car"), listedAs: z.string().trim().max(120).optional(), yearFrom: year, yearTo: year })
  .refine((f) => !f.yearTo || (f.yearFrom && f.yearTo >= f.yearFrom), "The last year must not be before the first")
  .transform(({ listedAs, yearFrom, yearTo, ...f }) => ({ ...f, listedAs: listedAs || f.model, ...(yearFrom && { yearFrom }), ...(yearTo && { yearTo }) }));

export const imageSchema = z.object({
  src: z.string().regex(/^\/(media\/[\w./-]+|api\/media\/[0-9a-f-]{36})$/, "Unknown photo"), width: z.number().int().positive(), height: z.number().int().positive(),
  kind: z.enum(["cutout", "scene"]), alt: required(300, "a description for every photo"),
});

const availability = z.enum(["in_stock", "out_of_stock", "enquire", "in_store"]);
const status = z.enum(["published", "draft"]);

type Priced = { price: number | null; mrp?: number | null; availability: string };
const checkPrices = (p: Priced, ctx: z.RefinementCtx) => {
  if (p.availability === "in_stock" && p.price === null) ctx.addIssue({ code: "custom", path: ["price"], message: "Give it a price, or set it to “Price on enquiry”" });
  if (p.mrp && p.price && p.mrp < p.price) ctx.addIssue({ code: "custom", path: ["mrp"], message: "The MRP cannot be lower than the price" });
};

export const productSchema = z.object({
  name: required(200, "a name"), title: optional(200), variant: optional(120), brand: optional(80), category: required(80, "a category"), type: optional(80), sku: optional(80), group: optional(80),
  description: z.string().trim().max(4000, "Keep this under 4,000 characters").default(""),
  price, mrp: price, mrpVerified: checkbox, availability, stock, featured: wholeNumber(1, "Enter 1 or higher, or leave it blank"), status,
  highlights: rows(z.object({ text: required(120, "text for every highlight") })).transform((r) => r.map((x) => x.text)),
  specs: rows(z.object({ label: required(80, "a label for every row"), value: required(400, "a value for every row") })).transform((r) => r.map((x): [string, string] => [x.label, x.value])),
  facets: rows(z.object({ name: required(60, "a filter name"), values: required(400, "filter values") })).transform((r) => Object.fromEntries(r.map((x) => [x.name, [...new Set(x.values.split(",").map((v) => v.trim()).filter(Boolean))]]))),
  fitments: rows(fitment), fitmentNote: optional(500), images: rows(imageSchema),
  countryOfOrigin: optional(80), manufacturer: optional(400), warranty: optional(200),
  notes: z.string().max(4000).optional().transform((v) => (v ?? "").split("\n").map((l) => l.trim()).filter(Boolean)),
}).superRefine(checkPrices);
export type ProductInput = z.infer<typeof productSchema>;

export const quickEditSchema = z.object({ slug: z.string().max(200), price, availability, stock, status }).superRefine(checkPrices);

export const newSlug = (name: string, variant: string | null) => slugify([name, variant].filter(Boolean).join(" ")).slice(0, 120).replace(/-$/, "");

export const categorySchema = z.object({ slug: z.string().max(120).optional(), name: required(60, "a name"), blurb: z.string().trim().max(300, "Keep this under 300 characters").default(""), position: wholeNumber(0, "Enter a whole number").transform((n) => n ?? 0) });
export const brandSchema = z.object({ slug: z.string().max(120).optional(), name: required(60, "a name"), authorisedDealer: checkbox, logo: z.string().optional().transform((v) => { try { return JSON.parse(v || "[]")[0] ?? null; } catch { return null; } }).pipe(imageSchema.pick({ src: true, width: true, height: true }).nullable()) });

const httpsUrl = z.string().trim().max(500).optional().transform((v) => v || null).refine((v) => !v || /^https:\/\/[^\s"'<>]+$/.test(v), "Enter a full link that starts with https://");
export const orderSchema = z.object({
  id: z.uuid(), status: z.enum(["received", "confirmed", "shipped", "delivered", "cancelled"]), courier: optional(80), trackingNumber: optional(80), trackingUrl: httpsUrl, adminNote: optional(2000),
}).superRefine((o, ctx) => { if (o.status === "shipped" && !o.trackingNumber) ctx.addIssue({ code: "custom", path: ["trackingNumber"], message: "Add the tracking number before marking it shipped" }); });
export const enquiryUpdateSchema = z.object({ id: z.uuid(), status: z.enum(["new", "in_progress", "closed"]), adminNote: optional(2000) });

const phone = z.string().transform((v, ctx) => { const p = normalisePhone(v); if (!p) { ctx.addIssue({ code: "custom", message: "Enter a 10-digit mobile number" }); return z.NEVER; } return p; });
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a time");
const requiredUrl = z.string().trim().regex(/^https:\/\/[^\s"'<>]+$/, "Every branch needs a map link that starts with https://");
const listSlug = <T extends { slug?: string; name: string }>(x: T) => ({ ...x, slug: x.slug || slugify(x.name) });

/** One schema per section of the "Shop details" screen, so each saves on its own. */
export const siteSections = {
  contact: z.object({ announcement: z.string().trim().max(120, "Keep this under 120 characters"), phone, whatsapp: phone, email: z.email("Enter an email address") }),
  hours: z.object({ weekdayOpen: time, weekdayClose: time, sundayOpen: time, sundayClose: time, note: z.string().trim().max(200) })
    .refine((h) => h.weekdayOpen < h.weekdayClose, { path: ["weekdayClose"], message: "Closing time must be after opening time" })
    .refine((h) => h.sundayOpen < h.sundayClose, { path: ["sundayClose"], message: "Closing time must be after opening time" })
    .transform((h) => ({ hours: { weekday: { open: h.weekdayOpen, close: h.weekdayClose }, sunday: { open: h.sundayOpen, close: h.sundayClose }, note: h.note } })),
  rating: z.object({ score: z.string().regex(/^[1-5](\.\d)?$/, "Enter a score like 4.4"), count: z.string().trim().regex(/^[\d,]+$/, "Enter a number"), checkedOn: required(40, "the date you checked") }).transform((rating) => ({ rating })),
  branches: z.object({ branches: rows(z.object({ id: z.string().optional(), name: required(80, "a name for every branch"), city: required(80, "a city for every branch"), kind: z.enum(["Showroom", "Fitting point"]), host: optional(120), address: required(400, "an address for every branch"), mapUrl: requiredUrl }))
    .transform((r) => r.map((b) => ({ ...b, id: b.id || slugify(b.name) }))) }).refine((v) => v.branches.some((b) => b.kind === "Showroom"), { path: ["branches"], message: "Keep at least one showroom" }),
  services: z.object({ services: rows(z.object({ slug: z.string().optional(), name: required(100, "a name for every service"), summary: required(300, "a summary for every service"), group: z.enum(["Protect", "Clean", "Repair"]) })).transform((r) => r.map(listSlug)) }),
  faqs: z.object({ faqs: rows(z.object({ topic: required(60, "a topic for every question"), q: required(300, "every question"), a: required(3000, "an answer to every question") })) }),
  reviews: z.object({ reviews: rows(z.object({ name: required(80, "a name for every review"), date: required(40, "a date for every review"), about: required(120, "what every review is about"), text: required(2000, "the text of every review") })) }),
} as const;
export type SiteSection = keyof typeof siteSections;
