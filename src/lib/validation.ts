import { z } from "zod";
import { normalisePhone } from "./format";
import { canDeliver, DELIVERY_STATES, isPincode } from "./pincode";
import { MAX_QTY } from "./pricing";
import { ENQUIRY_KINDS } from "./types";

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const optional = (max: number) => text(max).optional().transform((v) => v || undefined);

export const phoneSchema = z.string().transform((v, ctx) => {
  const phone = normalisePhone(v);
  if (!phone) { ctx.addIssue({ code: "custom", message: "Enter a 10-digit Indian mobile number" }); return z.NEVER; }
  return phone;
});

export const cartSchema = z.array(z.object({ slug: z.string().max(200), quantity: z.number().int().min(1).max(MAX_QTY) })).max(50);

export const checkoutSchema = z.object({
  items: cartSchema.min(1, "Your cart is empty"),
  /** What the customer saw. If the server gets a different total, they are asked again. */
  expectedTotal: z.number().int(),
  name: text(100).min(2, "Enter your full name"),
  phone: phoneSchema,
  email: z.email("Enter an email address, like name@example.com").max(200),
  line1: text(200).min(5, "Enter your house number and street"),
  line2: optional(200),
  city: text(100).min(2, "Enter your town or city"),
  state: z.enum(DELIVERY_STATES, "Choose your state"),
  pincode: z.string().trim().refine(isPincode, "Enter a 6-digit PIN code").refine((p) => !isPincode(p) || canDeliver(p), "We do not deliver to this PIN code. We cover the southern states only."),
  vehicle: optional(100),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const enquirySchema = z.object({
  kind: z.enum(ENQUIRY_KINDS),
  name: text(100).min(2, "Enter your name"),
  phone: phoneSchema,
  email: z.union([z.literal(""), z.email("Enter an email address, like name@example.com").max(200)]).optional().transform((v) => v || undefined),
  vehicle: optional(100),
  subject: optional(200),
  message: optional(2000),
  /** Hidden from people; bots fill it in. */
  website: z.string().max(200).optional(),
});

/** First message per field, for showing next to inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0] ?? "form")] ??= issue.message;
  return out;
}
