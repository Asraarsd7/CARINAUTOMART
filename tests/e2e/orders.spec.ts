import { createHmac } from "node:crypto";
import fs from "node:fs";
import { expect, test, type APIRequestContext } from "@playwright/test";
import postgres from "postgres";
import { FULL, MAIL_LOG, SECRETS, TEST_DB } from "../support/env";

test.describe.configure({ mode: "serial" });
const sql = postgres(TEST_DB, { prepare: false, max: 2 });
const SLUG = "pioneer-vrec-z820dc", OTHER = "blaupunkt-tyre-inflator-tif-30-da-12v";
const sign = (secret: string, payload: string) => createHmac("sha256", secret).update(payload).digest("hex");
const headers = { origin: FULL };
const buyer = { name: "Test Buyer", phone: "96768 67570", email: "buyer@example.com", line1: "1 Test Street", line2: "", city: "Khammam", state: "Telangana", pincode: "507002", vehicle: "Kia Seltos" };
const mails = (number: string) => (fs.existsSync(MAIL_LOG) ? fs.readFileSync(MAIL_LOG, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l) as { to: string; subject: string; html: string }).filter((m) => `${m.subject} ${m.html}`.includes(number)) : []);
const row = async (number: string) => (await sql`select * from orders where number = ${number}`)[0];
const setStock = async (stock: number | null) => { await sql`update products set stock = ${stock}, availability = 'in_stock', status = 'published' where slug = ${SLUG}`; };
let price = 0;

test.beforeAll(async () => { await sql`delete from enquiries where name in ('Contact Tester','Return Tester')`; price = (await sql`select price from products where slug = ${SLUG}`)[0].price; });
test.beforeEach(async () => { await sql`delete from rate_limits`; });
test.afterAll(async () => { await setStock(null); await sql.end(); });

async function start(request: APIRequestContext, quantity = 1) {
  const res = await request.post("/api/checkout", { headers, data: { ...buyer, items: [{ slug: SLUG, quantity }], expectedTotal: price * quantity } });
  expect(res.status(), await res.text()).toBe(200);
  return res.json() as Promise<{ number: string; razorpayOrderId: string; amount: number }>;
}
const verify = (request: APIRequestContext, orderId: string, paymentId: string, signature = sign(SECRETS.keySecret, `${orderId}|${paymentId}`)) =>
  request.post("/api/checkout/verify", { headers, data: { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } });
const webhook = (request: APIRequestContext, body: object, secret = SECRETS.webhook) => { const raw = JSON.stringify(body); return request.post("/api/webhooks/razorpay", { headers: { "content-type": "application/json", "x-razorpay-signature": sign(secret, raw) }, data: raw }); };

test("a shopper can pay and then track the order", async ({ page }) => {
  await setStock(5);
  // Stands in for Razorpay's window: "pays" and returns a signature only the server's secret can make.
  await page.exposeFunction("signPayment", (orderId: string, paymentId: string) => sign(SECRETS.keySecret, `${orderId}|${paymentId}`));
  await page.route("https://checkout.razorpay.com/**", (r) => r.fulfill({ contentType: "text/javascript", body: `
    window.Razorpay = class { constructor(o){ this.o = o } on(){} async open(){ window.__rzp = this.o; const id = 'pay_captured_' + this.o.amount + '_' + this.o.order_id;
      this.o.handler({ razorpay_order_id: this.o.order_id, razorpay_payment_id: id, razorpay_signature: await window.signPayment(this.o.order_id, id) }) } }` }));
  await page.goto(`/shop/${SLUG}`);
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.goto("/cart"); await page.getByRole("link", { name: "Check out" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Checkout" })).toBeVisible();
  await page.getByRole("button", { name: /^Pay ₹/ }).click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await page.getByLabel("PIN code").fill("110001"); await expect(page.getByText("We do not deliver to this PIN code")).toBeVisible();
  await page.getByLabel("PIN code").fill(buyer.pincode); await expect(page.getByLabel("State")).toHaveValue("Telangana");
  for (const [label, v] of [["Full name", buyer.name], ["Mobile number", buyer.phone], ["Email", buyer.email], ["House number and street", buyer.line1], ["Town or city", buyer.city]]) await page.getByLabel(label).fill(v);
  await page.getByRole("button", { name: /^Pay ₹/ }).click();
  await expect(page.getByRole("heading", { name: "Paid. We have your order." })).toBeVisible();
  const number = (await page.locator(".plate-signal", { hasText: "CIA-" }).textContent())!;
  expect(await row(number)).toMatchObject({ payment_status: "paid", status: "received", total: price, phone: "9676867570" });
  expect((await sql`select stock from products where slug = ${SLUG}`)[0].stock).toBe(4);
  const sent = mails(number);
  expect(sent.map((m) => m.to).sort()).toEqual(["buyer@example.com", "inbox@example.com"]);

  await page.getByRole("link", { name: "Track this order" }).click();
  await expect(page.getByLabel("Order number")).toHaveValue(number);
  await page.getByLabel("Mobile number").fill("9000000000"); await page.getByRole("button", { name: "Show my order" }).click();
  await expect(page.getByText("No order matches")).toBeVisible();
  await page.getByLabel("Mobile number").fill(buyer.phone); await page.getByRole("button", { name: "Show my order" }).click();
  await expect(page.getByRole("heading", { name: "Received" })).toBeVisible();
  await page.goto("/cart"); await expect(page.getByRole("heading", { name: "Nothing in here yet" })).toBeVisible();
});

test("closing the payment window charges nothing and keeps the cart", async ({ page }) => {
  await setStock(null);
  await page.route("https://checkout.razorpay.com/**", (r) => r.fulfill({ contentType: "text/javascript", body: "window.Razorpay = class { constructor(o){ this.o = o } on(){} open(){ this.o.modal.ondismiss() } }" }));
  await page.addInitScript((slug) => localStorage.setItem("carin.cart", JSON.stringify([{ slug, quantity: 1 }])), SLUG);
  await page.goto("/checkout");
  await page.getByLabel("PIN code").fill(buyer.pincode);
  for (const [label, v] of [["Full name", buyer.name], ["Mobile number", buyer.phone], ["Email", buyer.email], ["House number and street", buyer.line1], ["Town or city", buyer.city]]) await page.getByLabel(label).fill(v);
  await page.getByRole("button", { name: /^Pay ₹/ }).click();
  await expect(page.getByText("Payment was not completed")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Pay ₹/ })).toBeEnabled();
  expect((await sql`select payment_status from orders order by created_at desc limit 1`)[0].payment_status).toBe("pending");
});

test("the server refuses prices, stock and orders it does not recognise", async ({ request }) => {
  await setStock(2);
  const post = (data: object, h: Record<string, string> = headers) => request.post("/api/checkout", { headers: h, data });
  const cheap = await post({ ...buyer, items: [{ slug: SLUG, quantity: 1, price: 1 }], expectedTotal: 1 });
  expect(cheap.status()).toBe(409); expect((await cheap.json()).quote.total).toBe(price);
  expect((await post({ ...buyer, items: [{ slug: SLUG, quantity: 3 }], expectedTotal: price * 3 })).status()).toBe(409);
  expect((await post({ ...buyer, items: [{ slug: "gkg-body-cover-velvet-kiger-punch-baleno-x", quantity: 1 }], expectedTotal: 1 })).status()).toBe(409);
  const bad = await post({ ...buyer, pincode: "110001", items: [{ slug: SLUG, quantity: 1 }], expectedTotal: price });
  expect(bad.status()).toBe(422); expect((await bad.json()).fields.pincode).toContain("do not deliver");
  expect((await post({ ...buyer, items: [{ slug: SLUG, quantity: 1 }], expectedTotal: price }, { origin: "https://evil.example" })).status()).toBe(403);
  expect((await post({ ...buyer, items: [{ slug: SLUG, quantity: 1 }], expectedTotal: price }, {})).status()).toBe(403);
});

test("a payment counts only when signature, amount, order and status all agree", async ({ request }) => {
  await setStock(null);
  const o = await start(request), good = `pay_captured_${o.amount}_${o.razorpayOrderId}`;
  expect((await verify(request, o.razorpayOrderId, good, "0".repeat(64))).status()).toBe(400);
  expect((await verify(request, o.razorpayOrderId, `pay_captured_100_${o.razorpayOrderId}`)).status()).toBe(400);
  expect((await verify(request, o.razorpayOrderId, `pay_captured_${o.amount}_order_other`)).status()).toBe(400);
  expect((await verify(request, "order_unknown", good)).status()).toBe(404);
  expect((await verify(request, o.razorpayOrderId, `pay_failed_${o.amount}_${o.razorpayOrderId}`)).status()).toBe(202);
  expect((await row(o.number)).payment_status).toBe("pending");
  expect((await verify(request, o.razorpayOrderId, `pay_authorized_${o.amount}_${o.razorpayOrderId}`)).status()).toBe(200);
  expect((await row(o.number)).payment_status).toBe("paid");
});

test("webhooks are verified, and paying twice counts once", async ({ request }) => {
  await setStock(5);
  const o = await start(request, 2), id = `pay_captured_${o.amount}_${o.razorpayOrderId}`, entity = { id, order_id: o.razorpayOrderId, amount: o.amount, currency: "INR", status: "captured" };
  const event = { event: "payment.captured", payload: { payment: { entity } } };
  expect((await webhook(request, event, "wrong")).status()).toBe(400);
  expect((await webhook(request, { event: "payment.captured", payload: { payment: { entity: { ...entity, amount: 100 } } } })).status()).toBe(200);
  expect((await row(o.number)).payment_status).toBe("pending");
  await webhook(request, { event: "payment.failed", payload: { payment: { entity } } }); expect((await row(o.number)).payment_status).toBe("failed");
  const all = await Promise.all([webhook(request, event), webhook(request, { ...event, event: "order.paid" }), verify(request, o.razorpayOrderId, id), webhook(request, event)]);
  expect(all.map((r) => r.status())).toEqual([200, 200, 200, 200]);
  expect((await row(o.number)).payment_status).toBe("paid");
  expect((await sql`select stock from products where slug = ${SLUG}`)[0].stock).toBe(3);
  expect(mails(o.number)).toHaveLength(2);
  await webhook(request, { event: "payment.failed", payload: { payment: { entity } } }); expect((await row(o.number)).payment_status).toBe("paid");
  await webhook(request, { event: "payment.refunded", payload: { payment: { entity: { ...entity, status: "refunded" } } } }); expect((await row(o.number)).payment_status).toBe("refunded");
});

test("the shop shows sold-out stock straight away", async ({ request }) => {
  await setStock(1);
  const o = await start(request);
  expect((await verify(request, o.razorpayOrderId, `pay_captured_${o.amount}_${o.razorpayOrderId}`)).status()).toBe(200);
  await expect.poll(async () => (await request.get(`/shop/${SLUG}`)).text()).toContain("Out of stock online");
  const q = await (await request.post("/api/cart/quote", { headers, data: { items: [{ slug: SLUG, quantity: 1 }, { slug: OTHER, quantity: 1 }] } })).json();
  expect(q.lines.map((l: { slug: string }) => l.slug)).toEqual([OTHER]);
});

test("enquiry and return forms reach the shop, and spam does not", async ({ page, request }) => {
  await page.goto("/contact");
  const form = page.locator("form").filter({ has: page.getByLabel("Mobile number") });
  await form.getByLabel("Your name").fill("Contact Tester"); await form.getByLabel("Mobile number").fill("123");
  await form.locator("textarea").fill("Do you fit dash cams?"); await form.locator("button.btn").click();
  await expect(page.getByText("Enter a 10-digit Indian mobile number")).toBeVisible();
  await expect(form.getByLabel("Your name")).toHaveValue("Contact Tester");
  await form.getByLabel("Mobile number").fill("9676867570"); await form.locator("button.btn").click();
  await expect(page.getByText("We have your message.")).toBeVisible();
  await page.goto("/returns");
  await page.getByLabel("Order number").fill("CIA-TEST"); await page.getByLabel("What happened?").selectOption("It arrived damaged");
  await page.getByLabel("Your name").fill("Return Tester"); await page.getByLabel("Mobile number").fill("9676867570"); await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("We have your message.")).toBeVisible();
  expect(await sql`select kind, subject, message from enquiries where name in ('Contact Tester','Return Tester') order by name`).toMatchObject([{ message: "Do you fit dash cams?" }, { kind: "return", subject: "Order CIA-TEST: It arrived damaged" }]);
  const spam = await request.post("/api/enquiries", { headers, data: { kind: "general", name: "Spam Bot", phone: "9676867570", website: "http://x" } });
  expect(spam.status()).toBe(200); expect(await sql`select 1 from enquiries where name = 'Spam Bot'`).toHaveLength(0);
  await sql`delete from rate_limits`;
  const codes: number[] = []; for (let i = 0; i < 7; i++) codes.push((await request.post("/api/enquiries", { headers, data: { kind: "general", name: "Flood", phone: "9676867570" } })).status());
  expect(codes).toEqual([200, 200, 200, 200, 200, 429, 429]);
  await sql`delete from enquiries where name = 'Flood'`;
});
