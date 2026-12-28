import { readCatalogue } from "@/lib/catalogue";
import { checkoutReady, env } from "@/lib/env";
import { body, json, sameOrigin } from "@/lib/http";
import { createPendingOrder, newOrderNumber } from "@/lib/orders";
import { quoteCart } from "@/lib/pricing";
import { allow } from "@/lib/rate-limit";
import { createRazorpayOrder } from "@/lib/razorpay";
import { checkoutSchema, fieldErrors } from "@/lib/validation";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Please order from our website." }, 403);
  if (!checkoutReady()) return json({ error: "Online payment is not available right now. Please order on WhatsApp." }, 503);
  if (!(await allow("checkout", 10, 600))) return json({ error: "Too many attempts. Wait a few minutes and try again." }, 429);

  const parsed = checkoutSchema.safeParse(await body(req));
  if (!parsed.success) return json({ error: "Check the highlighted details.", fields: fieldErrors(parsed.error) }, 422);
  const input = parsed.data;

  try {
    const { products } = await readCatalogue();
    const quote = quoteCart(input.items, products);
    if (!quote.lines.length || quote.issues.length || quote.total !== input.expectedTotal) {
      return json({ error: "Something in your cart has changed. Check it and try again.", quote }, 409);
    }
    const number = newOrderNumber();
    const rzp = await createRazorpayOrder(quote.total, number);
    const items = quote.lines.map(({ slug, name, variant, price, quantity, image }) => ({ slug, name, variant, price, quantity, image }));
    await createPendingOrder(input, items, quote.total, number, rzp.id);
    return json({ keyId: env.razorpay!.keyId, razorpayOrderId: rzp.id, amount: quote.total * 100, number });
  } catch (e) {
    console.error("[checkout]", e);
    return json({ error: "We could not start the payment. Nothing has been charged. Try again, or order on WhatsApp." }, 502);
  }
}
