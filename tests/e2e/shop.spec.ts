import { expect, test } from "@playwright/test";

test("search suggests, then lists results", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("searchbox").fill("pioneer dash cam");
  const panel = page.getByRole("dialog", { name: "Search" });
  await expect(panel.getByRole("link", { name: /VREC-Z820DC/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/shop\?q=pioneer/);
  await expect(page.getByRole("status").filter({ hasText: "for “pioneer dash cam”" })).toBeVisible();
  await page.goto("/shop?q=zzzz");
  await expect(page.getByRole("heading", { name: "Nothing matches “zzzz”" })).toBeVisible();
});

test("search panel says when nothing matches, and Escape closes it", async ({ page }) => {
  await page.goto("/shop");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("searchbox").fill("qqqqq");
  await expect(page.getByText("Nothing matches “qqqqq”")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Search" })).toBeHidden();
});

test("filters, sorting and paging change the list and the address", async ({ page }) => {
  await page.goto("/category/dash-cams");
  await expect(page.getByText("31 products")).toBeVisible();
  await page.getByRole("complementary").getByRole("checkbox", { name: /^Pioneer/ }).check();
  await expect(page).toHaveURL(/brand=Pioneer/);
  const cards = page.locator(".products article");
  await expect(page.getByRole("button", { name: "Pioneer Remove" })).toBeVisible();
  for (const t of await cards.locator("p").first().allTextContents()) expect(t).toBe("Pioneer");
  await page.getByLabel("Sort").selectOption("price-asc");
  await expect(page).toHaveURL(/sort=price-asc/);
  await expect.poll(async () => { const p = (await cards.locator("p.num").allTextContents()).map((t) => Number(t.replace(/\D/g, ""))).filter(Boolean); return p.length > 1 && p.every((x, i) => !i || x >= p[i - 1]); }).toBe(true);
  await page.getByRole("button", { name: "Pioneer Remove" }).click();
  await expect(page).not.toHaveURL(/brand=/);
  await page.getByLabel("From ₹").fill("5000"); await page.getByLabel("To ₹").fill("9000"); await page.getByRole("button", { name: "Go", exact: true }).click();
  await expect(page).toHaveURL(/min=5000&max=9000/);
  await expect.poll(async () => (await cards.locator("p.num").allTextContents()).every((t) => { const n = Number(t.replace(/\D/g, "")); return n >= 5000 && n <= 9000; })).toBe(true);
  await page.goto("/shop"); await page.getByRole("link", { name: "Next" }).click();
  await expect(page).toHaveURL(/page=2/); await expect(page.getByText(/Page 2 of/)).toBeVisible();
});

test("vehicle finder shows only listed products and remembers the car", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await main.getByLabel("Make", { exact: true }).selectOption("Hyundai"); await main.getByLabel("Model", { exact: true }).selectOption("Creta");
  await main.getByRole("button", { name: "Show what fits" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hyundai Creta" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /products? listed for this car/ })).toBeVisible();
  await page.locator(".products article a").first().click();
  await expect(page.getByText(/Listed for your Hyundai Creta|Check the year/)).toBeVisible();
  await page.goto("/range/carmore-titan-shield");
  await expect(page.getByRole("button", { name: /Your car: Hyundai Creta/ })).toBeVisible();
});

test("product page: photos, quantity and cart", async ({ page }) => {
  await page.goto("/shop/70mai-a510-dual-channel");
  await page.getByRole("button", { name: /^Photo 2:/ }).click();
  await expect(page.getByText("2 / 3")).toBeVisible();
  await page.getByRole("button", { name: "Enlarge photo 2 of 3" }).click();
  const viewer = page.getByRole("dialog", { name: "Photo viewer" });
  await page.keyboard.press("ArrowRight"); await expect(viewer.getByText("3 of 3")).toBeVisible();
  await page.keyboard.press("Escape"); await expect(viewer).toBeHidden();
  await page.getByRole("button", { name: "One more" }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("link", { name: "Cart 2 items" })).toBeVisible();
  await page.getByRole("link", { name: "Go to cart" }).click();
  await expect(page.getByRole("complementary", { name: "Order total" }).getByText("₹43,418").first()).toBeVisible();
  await page.getByRole("button", { name: "One fewer" }).click();
  await expect(page.getByRole("complementary", { name: "Order total" }).locator("dd").last()).toHaveText("₹21,709");
  const href = await page.getByRole("link", { name: "Order on WhatsApp" }).getAttribute("href");
  const text = new URL(href!).searchParams.get("text")!;
  expect(href).toContain("wa.me/919381367570"); expect(text).toContain("70mai A510"); expect(text).toContain("₹21,709");
  await page.reload(); await expect(page.getByRole("link", { name: "Cart 1 item" })).toBeVisible();
  await page.getByRole("button", { name: /^Remove/ }).click();
  await expect(page.getByRole("heading", { name: "Nothing in here yet" })).toBeVisible();
});

test("the cart corrects tampered or outdated contents and says so", async ({ page, request, baseURL }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("carin.cart", JSON.stringify([{ slug: "ghost", quantity: 1, price: 1 }, { slug: "70mai-a510-dual-channel", quantity: 1, price: 1 }])));
  await page.goto("/cart");
  await expect(page.getByText("no longer listed")).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Order total" }).locator("dd").last()).toHaveText("₹21,709");
  expect((await request.post("/api/cart/quote", { headers: { origin: baseURL! }, data: { items: [{ slug: "a", quantity: -1 }] } })).status()).toBe(400);
});

test("products without a price ask for an enquiry instead of a sale", async ({ page }) => {
  await page.goto("/category/window-film");
  await page.locator(".products article a").first().click();
  await expect(page.getByRole("button", { name: "Add to cart" })).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("link", { name: "Get the price" })).toHaveAttribute("href", /wa\.me\/919381367570/);
});

test("service booking writes the message it shows", async ({ page }) => {
  await page.goto("/services?service=ppf");
  await expect(page.getByRole("checkbox", { name: "Paint protection film (PPF)" })).toBeChecked();
  await page.getByRole("checkbox", { name: "Foam wash" }).check();
  await page.getByLabel("Your car").last().fill("Kia Seltos 2023"); await page.getByLabel("Where").selectOption({ index: 1 });
  const text = new URL((await page.getByRole("link", { name: "Open in WhatsApp" }).getAttribute("href"))!).searchParams.get("text")!;
  for (const s of ["Paint protection film (PPF), Foam wash", "Kia Seltos 2023", "Banjara Hills"]) expect(text).toContain(s);
});

test("the shop works by keyboard", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter"); await expect(page.locator("#main")).toBeFocused();
});
