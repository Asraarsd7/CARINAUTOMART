import { expect, test } from "@playwright/test";

const WIDTHS = [320, 375, 390, 768, 820, 1024, 1280, 1440];
for (const width of WIDTHS) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 800 }, hasTouch: true });
    const wide = width >= 1024;

    test("every way in works by touch", async ({ page }) => {
      await page.goto("/");
      const banner = page.getByRole("banner");
      // Exactly one of the two navigations is offered.
      await expect(banner.getByRole("button", { name: "Menu", exact: true })).toBeVisible({ visible: !wide });
      await expect(banner.getByRole("button", { name: "Shop", exact: true })).toBeVisible({ visible: wide });
      const openNav = async () => {
        await banner.getByRole("button", { name: wide ? "Shop" : "Menu", exact: true }).tap();
        const nav = wide ? page.locator("#shop-panel") : page.getByRole("dialog", { name: "Menu" });
        await expect(nav).toBeVisible();
        return nav;
      };
      let nav = await openNav();
      for (const link of await nav.getByRole("link").all()) {
        await link.scrollIntoViewIfNeeded();
        const b = (await link.boundingBox())!;
        expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(width + 1);
      }
      await nav.getByRole("link", { name: /^Lighting/ }).tap();
      await expect(page).toHaveURL(/\/category\/lighting$/); await expect(nav).toBeHidden();
      await expect(page.getByRole("heading", { level: 1, name: "Lighting" })).toBeVisible();
      if (wide) await banner.getByRole("link", { name: "Workshop" }).tap();
      else { nav = await openNav(); await nav.getByRole("link", { name: "Workshop" }).tap(); }
      await expect(page).toHaveURL(/\/services$/);
      await banner.getByRole("link", { name: "Cart" }).tap(); await expect(page).toHaveURL(/\/cart$/);
      await banner.getByRole("link", { name: "Car In Automart, home" }).tap(); await expect(page).toHaveURL(/\/$/);
    });
  });
}

test.describe("shop panel", () => {
  test.use({ viewport: { width: 1180, height: 746 } });
  test("Escape, a press outside and tabbing past the end all close it", async ({ page }) => {
    await page.goto("/");
    const button = page.getByRole("button", { name: "Shop", exact: true }), panel = page.locator("#shop-panel");
    await button.click(); await expect(button).toHaveAttribute("aria-expanded", "true"); await expect(panel).toBeVisible();
    await page.keyboard.press("Escape"); await expect(panel).toBeHidden(); await expect(button).toBeFocused();
    await button.click(); await page.mouse.click(600, 700); await expect(panel).toBeHidden();
    await button.click(); await panel.getByRole("link").last().focus(); await page.keyboard.press("Tab"); await expect(panel).toBeHidden();
  });
});
