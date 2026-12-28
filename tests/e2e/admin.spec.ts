import { createHmac } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import sharp from "sharp";
import { ADMIN, FULL, TEST_DB } from "../support/env";

test.describe.configure({ mode: "serial" });
const sql = postgres(TEST_DB, { prepare: false, max: 2 });
let page: Page;
test.beforeAll(async ({ browser }) => {
  await sql`delete from products where slug like 'e2e-%'`; await sql`delete from categories where name like 'E2E%'`; await sql`delete from brands where name like 'E2E%'`; await sql`delete from orders where number like 'E2E%'`; await sql`delete from content`;
  await sql`delete from rate_limits where key like 'admin-login%'`;
  page = await browser.newPage({ baseURL: FULL });
});
test.afterAll(async () => { await page.close(); await sql.end(); });
const saved = (text: string | RegExp) => expect(page.getByRole("status").filter({ hasText: text }).first()).toBeVisible();

test("only the owner can sign in", async () => {
  await page.goto("/admin/orders"); await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel("Email").fill(ADMIN.email); await page.getByLabel("Password").fill("wrong-password-1"); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That email and password do not match.")).toBeVisible(); await expect(page.getByLabel("Email")).toHaveValue(ADMIN.email);
  await page.getByLabel("Password").fill(ADMIN.password); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  const cookie = (await page.context().cookies(`${FULL}/admin`)).find((c) => c.name === "carin_admin")!;
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Strict", path: "/admin" });
  expect((await page.context().cookies(FULL)).some((c) => c.name === "carin_admin")).toBe(false);
});

test("a forged session is refused", async ({ request }) => {
  const payload = Buffer.from(JSON.stringify({ e: ADMIN.email, x: Date.now() + 1e9 })).toString("base64url");
  const r = await request.get("/admin", { maxRedirects: 0, headers: { cookie: `carin_admin=${payload}.${createHmac("sha256", "guess").update(payload).digest("base64url")}` } });
  expect(r.status()).toBe(307);
});

test("add a product with a photo, and shoppers can find it", async ({ browser }) => {
  await page.goto("/admin/products/new");
  await page.getByLabel("Full name").fill("E2E Test Lamp"); await page.getByLabel("Category").selectOption("lighting"); await page.getByLabel("Brand", { exact: false }).first().selectOption("Osram");
  await page.getByLabel("Description").fill("A lamp made by the test suite."); await page.getByLabel("Status").selectOption("published");
  await page.getByRole("button", { name: "Add a highlight" }).click(); await page.getByLabel("Highlight, row 1").fill("Bright");
  await page.getByRole("button", { name: "Add a car" }).click(); await page.getByLabel("Make, row 1").fill("Kia"); await page.getByLabel("Model, row 1").fill("Testmobile"); await page.getByLabel("From year, row 1").fill("2020");
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page.getByText("Give it a price")).toBeVisible(); await expect(page.getByLabel("Full name")).toHaveValue("E2E Test Lamp");
  await page.getByLabel("Price in rupees, with GST").fill("1,234"); await page.getByLabel("Number in stock").fill("3");
  const photo = await sharp({ create: { width: 2400, height: 1800, channels: 3, background: "#ffffff" } }).composite([{ input: await sharp({ create: { width: 900, height: 900, channels: 3, background: "#c02020" } }).png().toBuffer(), left: 700, top: 400 }]).jpeg().toBuffer();
  await page.locator("input[type=file]").setInputFiles({ name: "notes.jpg", mimeType: "image/jpeg", buffer: Buffer.from("this is not a photo") });
  await expect(page.getByText("We could not read that photo")).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({ name: "lamp.jpg", mimeType: "image/jpeg", buffer: photo });
  await page.getByLabel("Description of photo 1").fill("Red test lamp");
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page).toHaveURL(/\/admin\/products\/e2e-test-lamp/);
  const shopper = await browser.newPage({ baseURL: FULL });
  await shopper.goto("/shop/e2e-test-lamp");
  await expect(shopper.getByRole("heading", { level: 1 })).toHaveText("E2E Test Lamp"); await expect(shopper.getByText("₹1,234").first()).toBeVisible();
  const img = shopper.getByRole("img", { name: "Red test lamp" }).first();
  await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  await shopper.goto("/shop?q=e2e+lamp"); await expect(shopper.locator(".products article")).toHaveCount(1);
  await shopper.goto("/fit?make=Kia&model=Testmobile&year=2020"); await expect(shopper.getByText("1 product listed for this car")).toBeVisible();
  await shopper.close();
});

test("edit price, stock and visibility from the list and the product page", async ({ request }) => {
  await page.goto("/admin/products?q=e2e+lamp");
  await page.getByLabel("Price of E2E Test Lamp").fill("999"); await page.getByRole("listitem").filter({ hasText: "E2E Test Lamp" }).getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await sql`select price from products where slug = 'e2e-test-lamp'`)[0].price).toBe(999);
  await expect.poll(async () => (await request.get("/shop/e2e-test-lamp")).text()).toContain("₹999");
  await page.goto("/admin/products/e2e-test-lamp");
  await page.getByLabel("MRP in rupees").fill("1500"); await page.getByRole("button", { name: "Save product" }).click(); await saved("Saved");
  expect(await (await request.get("/shop/e2e-test-lamp")).text()).not.toContain("₹1,500");
  await page.getByLabel("This MRP is printed on the pack").check(); await page.getByRole("button", { name: "Save product" }).click();
  await expect.poll(async () => (await request.get("/shop/e2e-test-lamp")).text()).toContain("₹1,500");
  await page.getByLabel("Status").selectOption("draft"); await page.getByRole("button", { name: "Save product" }).click();
  await expect.poll(async () => (await request.get("/shop/e2e-test-lamp")).status()).toBe(404);
  page.once("dialog", (d) => d.accept()); await page.getByRole("button", { name: "Delete product" }).click();
  await expect(page.getByText("The product was deleted.")).toBeVisible();
  expect(await sql`select 1 from products where slug = 'e2e-test-lamp'`).toHaveLength(0);
});

test("categories and brands can be added, renamed and removed, but not while in use", async ({ request }) => {
  await page.goto("/admin/categories");
  await page.getByLabel("Name").last().fill("E2E Category"); await page.getByRole("button", { name: "Add category" }).click();
  await expect(page.getByRole("heading", { name: "E2E Category" })).toBeVisible();
  page.once("dialog", (d) => d.accept()); await page.getByRole("button", { name: "Delete" }).click(); await expect(page.getByRole("heading", { name: "E2E Category" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);
  await page.goto("/admin/brands");
  await page.getByLabel("Name").first().fill("E2E Brand"); await page.getByRole("button", { name: "Add brand" }).click(); await expect(page.getByRole("heading", { name: "E2E Brand" })).toBeVisible();
  const qubo = page.locator("section").filter({ has: page.getByRole("heading", { name: "Qubo", exact: true }) });
  await qubo.getByLabel("Name").fill("E2E Qubo"); await qubo.getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await sql`select count(*)::int as n from products where brand = 'E2E Qubo'`)[0].n).toBe(1);
  await expect.poll(async () => (await request.get("/brands")).text()).toContain("E2E Qubo");
  await sql`update brands set name = 'Qubo' where name = 'E2E Qubo'`;
});

test("work an order from paid to shipped", async ({ request }) => {
  const [o] = await sql`insert into orders ${sql({ number: "E2E-1", items: sql.json([{ slug: "x", name: "Thing", variant: null, price: 500, quantity: 1, image: null }]), total: 500, customer_name: "Asha <b>Test</b>", phone: "9676867570", email: "asha@example.com", address: sql.json({ line1: "1 Road", city: "Khammam", state: "Telangana", pincode: "507002" }), payment_status: "paid", razorpay_order_id: "order_e2e1" })} returning id`;
  await page.goto("/admin/orders"); await expect(page.getByText("Asha <b>Test</b>")).toBeVisible();
  await page.goto("/admin/orders?q=E2E-1"); await page.getByRole("link", { name: "E2E-1" }).click();
  await page.getByLabel("Status").selectOption("shipped"); await page.getByRole("button", { name: "Save order" }).click();
  await expect(page.getByText("Add the tracking number before marking it shipped")).toBeVisible();
  await page.getByLabel("Tracking number").fill("AWB123"); await page.getByLabel("Courier").fill("Test Courier"); await page.getByLabel("Tracking link").fill("https://courier.example/AWB123");
  await page.getByRole("button", { name: "Save order" }).click();
  await expect.poll(async () => (await sql`select status from orders where id = ${o.id}`)[0].status).toBe("shipped");
  const t = await (await request.post("/api/orders/track", { headers: { origin: FULL }, data: { number: "e2e-1", phone: "9676867570" } })).json();
  expect(t.order).toMatchObject({ status: "shipped", courier: "Test Courier", trackingNumber: "AWB123" });
  expect(JSON.stringify(t)).not.toMatch(/asha|1 Road|razorpay/i);
});

test("an unpaid order cannot be shipped, and Razorpay is asked before it counts as paid", async () => {
  const [o] = await sql`insert into orders ${sql({ number: "E2E-2", items: sql.json([]), total: 700, customer_name: "Unpaid", phone: "9676867570", email: "u@example.com", address: sql.json({ line1: "1", city: "K", state: "Kerala", pincode: "682001" }), razorpay_order_id: "order_never_existed" })} returning id`;
  await page.goto(`/admin/orders/${o.id}`);
  await page.getByLabel("Status").selectOption("confirmed"); await page.getByRole("button", { name: "Save order" }).click(); await saved("has not been paid for");
  await page.getByRole("button", { name: "Check payment" }).click(); await saved("Razorpay has no completed payment");
  expect((await sql`select payment_status from orders where id = ${o.id}`)[0].payment_status).toBe("pending");
});

test("enquiries can be read and closed", async () => {
  const [e] = await sql`insert into enquiries (kind, name, phone, message) values ('general', 'E2E Caller', '9676867570', 'Hello') returning id`;
  await page.goto("/admin/enquiries"); const item = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "E2E Caller" }) });
  await item.getByLabel("Status").selectOption("closed"); await item.getByLabel("Private note").fill("Rang back"); await item.getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await sql`select status, admin_note from enquiries where id = ${e.id}`)[0]).toMatchObject({ status: "closed", admin_note: "Rang back" });
  await sql`delete from enquiries where id = ${e.id}`;
});

test("shop details change the shop", async ({ request }) => {
  await page.goto("/admin/content");
  await page.getByLabel("One-line notice, shown in the shop menu").fill("E2E announcement"); await page.getByRole("button", { name: "Save" }).first().click(); await saved("Saved. The shop shows it now.");
  await expect.poll(async () => (await request.get("/about")).text()).toContain("E2E announcement");
  await page.getByLabel("Sunday, closes").fill("09:00"); await page.locator("section").filter({ hasText: "Opening hours" }).getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Closing time must be after opening time")).toBeVisible();
  const faqs = page.locator("section").filter({ has: page.getByRole("heading", { name: "Questions and answers" }) });
  await faqs.getByRole("button", { name: "Add a question" }).click();
  await faqs.getByPlaceholder("Topic").last().fill("Buying"); await faqs.getByPlaceholder("Question").last().fill("E2E question?"); await faqs.getByPlaceholder("Answer").last().fill("E2E answer."); await faqs.getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await request.get("/faqs")).text()).toContain("E2E question?");
  await sql`delete from content`;
});

test("the admin fits a phone, logs no errors, and signs out", async () => {
  const errors: string[] = []; page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); }); page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 760 });
  for (const p of ["/admin", "/admin/products", "/admin/products/new", "/admin/products/70mai-a510-dual-channel", "/admin/categories", "/admin/brands", "/admin/orders", "/admin/enquiries", "/admin/content"]) {
    await page.goto(p); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), p).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
  await page.getByRole("button", { name: "Sign out" }).first().click(); await expect(page).toHaveURL(/login/);
  await page.goto("/admin"); await expect(page).toHaveURL(/login/);
});

test("guessing the password is slowed down", async ({ browser }) => {
  const p = await browser.newPage({ baseURL: FULL }); await p.goto("/admin/login");
  for (let i = 0; i < 9; i++) { await p.getByLabel("Email").fill(ADMIN.email); await p.getByLabel("Password").fill(`guess-number-${i}`); await p.getByRole("button", { name: "Sign in" }).click(); await expect(p.getByRole("button", { name: "Sign in" })).toBeEnabled(); }
  await expect(p.getByText("Too many attempts")).toBeVisible();
  await sql`delete from rate_limits`; await p.close();
});
