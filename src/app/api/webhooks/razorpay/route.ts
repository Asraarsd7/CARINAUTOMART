import { env } from "@/lib/env";
import { hasDb } from "@/lib/db";
import { json } from "@/lib/http";
import { findByRazorpayOrder, markPaid, markPaymentFailed, markRefunded } from "@/lib/orders";
import { validSignature, type RazorpayPayment } from "@/lib/razorpay";

export async function POST(req: Request) {
  const secret = env.razorpayWebhookSecret;
  if (!secret || !hasDb()) return json({ error: "Not configured" }, 503);
  const raw = await req.text();
  if (!validSignature(secret, raw, req.headers.get("x-razorpay-signature") ?? "")) return json({ error: "Bad signature" }, 400);

  const event = JSON.parse(raw) as { event: string; payload?: { payment?: { entity: RazorpayPayment }; refund?: { entity: { payment_id: string } } } };
  const payment = event.payload?.payment?.entity;
  // An error here returns 500 on purpose: Razorpay retries.
  if ((event.event === "payment.captured" || event.event === "order.paid") && payment) {
    const order = await findByRazorpayOrder(payment.order_id);
    if (order && payment.amount === order.total * 100) await markPaid(payment.order_id, payment.id);
    else console.error(`[webhook] ${event.event} for ${payment.order_id}: ${order ? "amount mismatch" : "unknown order"}`);
  } else if (event.event === "payment.failed" && payment) {
    await markPaymentFailed(payment.order_id);
  } else if (event.event === "payment.refunded" || event.event === "refund.processed") {
    // Partial refunds keep the order "paid"; only a full one flips it.
    if (payment?.status === "refunded") await markRefunded(payment.id);
  }
  return json({ ok: true });
}
