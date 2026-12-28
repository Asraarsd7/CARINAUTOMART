import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["/", "/category/dash-cams", "/shop/70mai-a510-dual-channel", "/shop/gkg-body-cover-velvet-kiger-punch-baleno", "/fit?make=Hyundai&model=Creta", "/services", "/contact", "/faqs", "/brands", "/cart", "/policies/returns", "/admin/login"]) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.addInitScript(() => { localStorage.setItem("carin.cart", JSON.stringify([{ slug: "70mai-a510-dual-channel", quantity: 1 }])); localStorage.setItem("carin.vehicle", JSON.stringify({ make: "Hyundai", model: "Creta" })); });
    await page.goto(path, { waitUntil: "networkidle" });
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.help} (${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")})`)).toEqual([]);
  });
}
