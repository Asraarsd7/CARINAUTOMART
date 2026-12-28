/**
 * TEST ONLY. Loaded with `node --import` by playwright.config.ts, never by the app.
 * Answers for Razorpay and Resend so the payment and email code can be exercised
 * without real accounts. Payment ids spell out how the gateway should respond:
 * pay_<status>_<amount>_<order id>
 */
import fs from "node:fs";

const real = globalThis.fetch;
const log = process.env.MOCK_MAIL_LOG;
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
let n = 0;
const orders = new Map();

const payment = (id) => {
  const [, status, amount, ...order] = id.split("_");
  return { id, status, amount: Number(amount), currency: "INR", order_id: order.join("_") };
};

globalThis.fetch = async function mocked(input, init) {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  if (url.host === "api.resend.com") {
    fs.appendFileSync(log, `${init.body}\n`);
    return reply({ id: "mail" });
  }
  if (url.host !== "api.razorpay.com") return real(input, init);
  const auth = Buffer.from(new Headers(init.headers).get("authorization")?.replace("Basic ", "") ?? "", "base64").toString();
  if (auth !== `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`) return reply({ error: "bad key" }, 401);
  const path = url.pathname.replace("/v1", "");
  if (path === "/orders") {
    const { amount } = JSON.parse(init.body), id = `order_T${Date.now()}${n++}`;
    orders.set(id, amount);
    return reply({ id, amount });
  }
  const list = path.match(/^\/orders\/([^/]+)\/payments$/);
  if (list) return reply({ items: orders.has(list[1]) ? [payment(`pay_failed_${orders.get(list[1])}_${list[1]}`), payment(`pay_captured_${orders.get(list[1])}_${list[1]}`)] : [] });
  const [, id, capture] = path.match(/^\/payments\/([^/]+)(\/capture)?$/) ?? [];
  if (!id) return reply({ error: "not found" }, 404);
  return reply({ ...payment(id), ...(capture && { status: "captured" }) });
};
