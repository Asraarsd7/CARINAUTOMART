import { db, hasDb } from "@/lib/db";
import { notifyShop } from "@/lib/email";
import { enquiriesReady } from "@/lib/env";
import { body, json, sameOrigin } from "@/lib/http";
import { allow } from "@/lib/rate-limit";
import { enquirySchema, fieldErrors } from "@/lib/validation";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Please use the form on our website." }, 403);
  if (!enquiriesReady()) return json({ error: "Please send this on WhatsApp instead." }, 503);
  if (!(await allow("enquiry", 5, 600))) return json({ error: "You have sent several messages already. Call us, or try again in a few minutes." }, 429);
  const parsed = enquirySchema.safeParse(await body(req));
  if (!parsed.success) return json({ error: "Check the highlighted details.", fields: fieldErrors(parsed.error) }, 422);
  const e = parsed.data;
  if (e.website) return json({ ok: true }); // Bot. Say nothing.

  let saved = false;
  if (hasDb()) {
    try {
      const sql = db();
      await sql`insert into enquiries ${sql({ kind: e.kind, name: e.name, phone: e.phone, email: e.email ?? null, vehicle: e.vehicle ?? null, subject: e.subject ?? null, message: e.message ?? "" })}`;
      saved = true;
    } catch (err) { console.error("[enquiry]", err); }
  }
  const emailed = await notifyShop(`Website enquiry: ${e.subject ?? e.kind}`, [["Name", e.name], ["Phone", e.phone], ["Email", e.email], ["Car", e.vehicle], ["About", e.subject], ["Message", e.message]], e.email);
  // Only claim success if a person at the shop will actually see it.
  return saved || emailed ? json({ ok: true }) : json({ error: "We could not save your message. Please send it on WhatsApp or call us." }, 502);
}
