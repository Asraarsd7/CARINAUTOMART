import { expect, test } from "@playwright/test";

const PAGES = ["/", "/shop", "/category/car-covers", "/shop/70mai-a510-dual-channel", "/shop/gkg-body-cover-velvet-kiger-punch-baleno", "/brands", "/range/carmore-titan-shield", "/fit", "/fit?make=Mercedes-Benz", "/services", "/about", "/contact", "/faqs", "/guides/choosing-a-car-cover", "/policies/shipping", "/cart", "/returns", "/track-order", "/nope", "/admin/login"];
for (const width of [320, 375, 390, 768, 820, 1024, 1280, 1440]) {
  test(`nothing spills sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.addInitScript(() => localStorage.setItem("carin.cart", JSON.stringify([{ slug: "70mai-a510-dual-channel", quantity: 1 }, { slug: "blaupunkt-tyre-inflator-tif-30-da-12v", quantity: 2 }])));
    const wide: string[] = [];
    for (const p of PAGES) {
      await page.goto(p);
      const over = await page.evaluate(() => {
        const w = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth <= w) return null;
        return [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > w + 1).slice(0, 3).map((e) => `${e.tagName}.${String(e.className).slice(0, 60)}`).join(" | ") || "unknown";
      });
      if (over) wide.push(`${p}: ${over}`);
    }
    expect(wide).toEqual([]);
  });
}

test("controls are big enough to tap", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const small: string[] = [];
  for (const p of ["/", "/shop", "/shop/70mai-a510-dual-channel", "/cart", "/contact"]) {
    await page.goto(p);
    small.push(...await page.evaluate((path) => [...document.querySelectorAll<HTMLElement>("button, select, input:not([type=hidden]):not([type=checkbox]), a.btn")].filter((e) => e.checkVisibility() && !e.closest(".sr-only")).flatMap((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 40 || r.width < 40) ? [`${path} ${e.getAttribute("aria-label") ?? e.textContent} ${Math.round(r.width)}x${Math.round(r.height)}`] : []; }), p));
  }
  expect(small).toEqual([]);
});

test("menu, filter drawer and sticky buy bar", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).tap();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await menu.getByRole("link", { name: /Dash cams/ }).tap();
  await expect(page).toHaveURL(/category\/dash-cams/); await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Filter" }).tap();
  const drawer = page.getByRole("dialog", { name: "Filter" });
  await drawer.getByRole("checkbox", { name: /^4K/ }).check();
  await expect(page).toHaveURL(/f\.Resolution=4K/);
  await drawer.getByRole("button", { name: /^Show \d+ products?$/ }).tap(); await expect(drawer).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
  await page.locator(".products article a").first().tap();
  await expect(page.getByRole("heading", { name: "Specification" })).toBeAttached();
  const bar = page.locator(".fixed").getByRole("button", { name: "Add to cart" });
  await expect(async () => { await page.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.6)); await expect(bar).toBeVisible({ timeout: 500 }); }).toPass({ timeout: 8000 });
  await bar.tap(); await expect(page.getByRole("link", { name: "Cart 1 item" })).toBeAttached();
});

test("no text is cut off at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const clipped: string[] = [];
  for (const path of ["/", "/shop", "/category/infotainment", "/category/car-covers", "/shop/70mai-a510-dual-channel", "/fit", "/brands", "/services", "/contact", "/about", "/faqs", "/cart", "/returns", "/policies/terms"]) {
    await page.goto(path);
    clipped.push(...await page.evaluate((path) => {
      const out: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>("main :is(h1,h2,h3,h4,p,a,button,dt,dd,label), footer :is(h2,p,a)")) {
        if (!el.textContent?.trim() || !el.checkVisibility() || el.closest(".sr-only") || getComputedStyle(el).textOverflow === "ellipsis") continue;
        const range = document.createRange(); range.selectNodeContents(el);
        const right = range.getBoundingClientRect().right;
        for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
          const x = getComputedStyle(box).overflowX;
          if (x === "auto" || x === "scroll") break;
          if ((x === "hidden" || x === "clip") && right > box.getBoundingClientRect().right) { out.push(`${path}: ${el.textContent.trim().slice(0, 50)}`); break; }
        }
      }
      return out;
    }, path));
  }
  expect(clipped).toEqual([]);
});
