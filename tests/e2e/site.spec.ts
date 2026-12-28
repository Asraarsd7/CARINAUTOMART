import { expect, test, type APIRequestContext } from "@playwright/test";
import data from "../../src/data/catalogue.json" with { type: "json" };

const attr = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => m[1].replaceAll("&amp;", "&"));
async function each<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(Array.from({ length: n }, async () => { while (queue.length) await fn(queue.shift()!); }));
}
const sitemap = async (request: APIRequestContext) => attr(await (await request.get("/sitemap.xml")).text(), /<loc>([^<]+)<\/loc>/g).map((u) => new URL(u).pathname);

test("every page in the sitemap works, with no broken links or images, and complete metadata", async ({ request, baseURL }) => {
  test.setTimeout(120_000);
  const pages = await sitemap(request);
  expect(pages.length).toBeGreaterThan(210);
  for (const p of data.products.filter((x) => x.status === "published")) expect(pages).toContain(`/shop/${p.slug}`);
  const links = new Set<string>(), images = new Set<string>(), problems: string[] = [], titles = new Map<string, string>();
  await each(pages, 8, async (p) => {
    const res = await request.get(p), html = await res.text();
    if (res.status() !== 200) return void problems.push(`${p}: ${res.status()}`);
    attr(html, /<a [^>]*href="([^"]+)"/g).filter((h) => h.startsWith("/")).forEach((h) => links.add(h.split("#")[0]));
    attr(html, /<img [^>]*src="([^"]+)"/g).forEach((s) => images.add(s));
    if (attr(html, /(<h1)[ >]/g).length !== 1) problems.push(`${p}: ${attr(html, /(<h1)[ >]/g).length} h1`);
    if (/<img (?![^>]*alt=)/.test(html)) problems.push(`${p}: image without alt`);
    const title = attr(html, /<title>([^<]+)<\/title>/g)[0], description = attr(html, /<meta name="description" content="([^"]+)"/g)[0], canonical = attr(html, /<link rel="canonical" href="([^"]+)"/g)[0];
    if (!title || !description || !canonical) problems.push(`${p}: title=${title} description=${description} canonical=${canonical}`);
    else if (new URL(canonical).pathname !== p) problems.push(`${p}: canonical ${canonical}`);
    if (titles.has(title)) problems.push(`${p}: same title as ${titles.get(title)}`);
    titles.set(title, p);
    for (const ld of html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) { try { JSON.parse(ld[1]); } catch { problems.push(`${p}: broken JSON-LD`); } }
  });
  await each([...links].filter((l) => l && !pages.includes(l)), 8, async (l) => { const s = (await request.get(l)).status(); if (s !== 200) problems.push(`link ${l}: ${s}`); });
  await each([...images], 6, async (s) => { const r = await request.get(new URL(s, baseURL).href, { headers: { accept: "image/webp" } }); if (r.status() !== 200 || !r.headers()["content-type"]?.startsWith("image/")) problems.push(`image ${s}: ${r.status()}`); });
  console.log(`checked ${pages.length} pages, ${links.size} links, ${images.size} images`);
  expect(problems).toEqual([]);
});

const PAGES = ["/", "/shop", "/shop?sort=price-asc&page=2", "/shop/70mai-a510-dual-channel", "/category/car-covers", "/category/lighting", "/brands", "/brands/osram", "/range/gkg-velvet", "/range/carmore-titan-shield", "/fit", "/fit?make=Hyundai&model=Creta", "/services", "/about", "/contact", "/faqs", "/guides", "/guides/choosing-a-car-cover", "/policies/privacy", "/cart", "/checkout", "/track-order", "/returns", "/admin/login"];
const PARTS = 4;
for (let part = 0; part < PARTS; part++) {
  test(`pages load without console errors or failed requests (${part + 1}/${PARTS})`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errors.push(`${page.url()} ${m.text()}`); });
    page.on("pageerror", (e) => errors.push(`${page.url()} ${e.message}`));
    page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    for (const p of PAGES.filter((_, i) => i % PARTS === part)) { await page.goto(p, { waitUntil: "networkidle" }); await expect(page.locator("h1")).toHaveCount(1); }
    expect(errors).toEqual([]);
  });
}

test("unknown addresses give a real 404 inside the shop", async ({ page }) => {
  for (const p of ["/nope", "/shop/nope", "/category/nope", "/brands/nope", "/range/nope", "/policies/nope", "/shop/dachi-881-halogen-bulb-12v-27w"]) {
    expect((await page.goto(p))!.status(), p).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page has moved or never was.");
    await expect(page.getByRole("banner")).toBeVisible();
  }
});

test("addresses from the previous site still lead somewhere", async ({ request }) => {
  const old: [string, string][] = [["/dash-cams", "/category/dash-cams"], ["/detailing", "/services"], ["/privacy", "/policies/privacy"], ["/blog/choosing-a-car-cover", "/guides/choosing-a-car-cover"],
    ...(data.products as { slug: string; legacySlug?: string | null }[]).filter((p) => p.legacySlug).map((p): [string, string] => [`/shop/${p.legacySlug}`, `/shop/${p.slug}`])];
  expect(old.length).toBe(8);
  for (const [from, to] of old) { const r = await request.get(from, { maxRedirects: 0 }); expect(r.status()).toBe(308); expect(r.headers().location).toBe(to); expect((await request.get(to)).status()).toBe(200); }
});

test("security headers, robots and private pages", async ({ request }) => {
  const h = (await request.get("/")).headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-powered-by"]).toBeUndefined();
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
  expect(await (await request.get("/admin/login")).text()).toContain("noindex");
  for (const p of ["/admin", "/admin/orders", "/admin/products/new", "/admin/content"]) { const r = await request.get(p, { maxRedirects: 0 }); expect(r.status(), p).toBe(307); expect(r.headers().location).toBe("/admin/login"); }
});

test("without a database or keys, nothing pretends to work", async ({ page, request, baseURL }) => {
  const headers = { origin: baseURL! };
  expect((await request.post("/api/checkout", { headers, data: {} })).status()).toBe(503);
  expect((await request.post("/api/checkout/verify", { headers, data: {} })).status()).toBe(403);
  expect((await request.post("/api/webhooks/razorpay", { data: {} })).status()).toBe(503);
  expect((await request.post("/api/enquiries", { headers, data: { kind: "general", name: "Test", phone: "9676867570" } })).status()).toBe(503);
  expect((await request.post("/api/orders/track", { headers, data: { number: "CIA-1234", phone: "9676867570" } })).status()).toBe(503);
  await page.goto("/checkout"); await expect(page.getByRole("heading", { name: "Online payment is not open yet" })).toBeVisible();
  await page.goto("/admin/login"); await expect(page.getByText("Sign-in is not set up yet")).toBeVisible();
});
