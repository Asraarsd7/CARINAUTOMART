import { z } from "zod";
import { hasDb } from "@/lib/db";
import { body, json, sameOrigin } from "@/lib/http";
import { trackOrder } from "@/lib/orders";
import { allow } from "@/lib/rate-limit";
import { fieldErrors, phoneSchema } from "@/lib/validation";

const schema = z.object({ number: z.string().trim().min(4, "Enter your order number").max(40), phone: phoneSchema });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Please use our website." }, 403);
  if (!hasDb()) return json({ error: "Order tracking is not available here yet. Message us on WhatsApp with your order number." }, 503);
  if (!(await allow("track", 15, 600))) return json({ error: "Too many tries. Wait a few minutes, or message us on WhatsApp." }, 429);
  const parsed = schema.safeParse(await body(req));
  if (!parsed.success) return json({ error: "Check the highlighted details.", fields: fieldErrors(parsed.error) }, 422);
  const order = await trackOrder(parsed.data.number, parsed.data.phone);
  return order ? json({ order }) : json({ error: "No order matches that number and mobile. Check both, or message us on WhatsApp." }, 404);
}
