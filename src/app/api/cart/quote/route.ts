import { getCatalogue } from "@/lib/catalogue";
import { checkoutReady } from "@/lib/env";
import { body, json } from "@/lib/http";
import { quoteCart } from "@/lib/pricing";
import { cartSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = cartSchema.safeParse(((await body(req)) as { items?: unknown } | null)?.items);
  if (!parsed.success) return json({ error: "That cart could not be read." }, 400);
  const { products } = await getCatalogue();
  return json({ ...quoteCart(parsed.data, products), canPayOnline: checkoutReady() });
}
