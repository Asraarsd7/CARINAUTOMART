import { z } from "zod";
import { checkoutReady, env } from "@/lib/env";
import { body, json, sameOrigin } from "@/lib/http";
import { findByRazorpayOrder, markPaid } from "@/lib/orders";
import { capturePayment, fetchPayment, validSignature } from "@/lib/razorpay";

const schema = z.object({ razorpay_order_id: z.string().max(100), razorpay_payment_id: z.string().max(100), razorpay_signature: z.string().max(200) });

/** The browser says "paid". Nothing is recorded until the signature, amount and status all check out. */
export async function POST(req: Request) {
  if (!sameOrigin(req) || !checkoutReady()) return json({ error: "Not available." }, 403);
  const parsed = schema.safeParse(await body(req));
  if (!parsed.success) return json({ error: "Incomplete payment details." }, 400);
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = parsed.data;
  if (!validSignature(env.razorpay!.keySecret, `${orderId}|${paymentId}`, signature)) return json({ error: "We could not verify this payment." }, 400);

  try {
    const order = await findByRazorpayOrder(orderId);
    if (!order) return json({ error: "We could not find this order." }, 404);
    let payment = await fetchPayment(paymentId);
    if (payment.order_id !== orderId || payment.amount !== order.total * 100 || payment.currency !== "INR") return json({ error: "The payment does not match the order." }, 400);
    if (payment.status === "authorized") payment = await capturePayment(paymentId, payment.amount);
    if (payment.status !== "captured") return json({ pending: true, number: order.number }, 202);
    await markPaid(orderId, paymentId);
    return json({ number: order.number });
  } catch (e) {
    console.error("[verify]", e);
    // The webhook will settle it if the bank did take the money.
    return json({ pending: true }, 202);
  }
}
