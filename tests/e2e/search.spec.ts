import { expect, test, type Page } from "@playwright/test";

/**
 * The search panel once opened as an invisible strip on iPad. Two causes, both guarded here:
 *  - a percentage height inside a dialog of automatic height, which Safari's engine resolves to 0
 *    (Chromium does not, so the guard reads the styles; tests/webkit checks the real engine)
 *  - a panel sized in vh, which ignores the on-screen keyboard, so the last results could not be reached
 */
const SCREENS = [
  { name: "iPad mini portrait", width: 744, height: 1026, keyboard: 320, touch: true },
  { name: "iPad portrait 768", width: 768, height: 954, keyboard: 320, touch: true },
  { name: "iPad Air portrait 820", width: 820, height: 1106, keyboard: 320, touch: true },
  { name: "iPad landscape 1024", width: 1024, height: 698, keyboard: 400, touch: true },
  { name: "iPad Air landscape 1180", width: 1180, height: 746, keyboard: 400, touch: true },
  { name: "phone 390", width: 390, height: 664, keyboard: 300, touch: true },
  { name: "desktop 1440", width: 1440, height: 900, keyboard: 0, touch: false },
];

/** Shrinks the visual viewport and leaves the layout alone, which is what the iPadOS keyboard does. */
const setKeyboard = (page: Page, px: number) => page.evaluate((px) => {
  const height = innerHeight - px;
  Object.defineProperty(visualViewport, "height", { get: () => height, configurable: true });
  visualViewport!.dispatchEvent(new Event("resize"));
}, px);

for (const s of SCREENS) {
  test.describe(s.name, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });
    const press = (page: Page, name: string, exact = true) => { const b = page.getByRole("button", { name, exact }); return s.touch ? b.tap() : b.click(); };
    const open = async (page: Page, path = "/") => {
      await page.goto(path);
      await press(page, "Search");
      const dialog = page.getByRole("dialog", { name: "Search" });
      await expect(dialog).toBeVisible();
      return dialog;
    };

    test("opens over everything with the field focused", async ({ page }) => {
      await page.goto("/shop"); await page.evaluate(() => scrollTo(0, 400));
      await press(page, "Search");
      const dialog = page.getByRole("dialog", { name: "Search" });
      await expect(page.getByRole("searchbox")).toBeFocused();
      const box = (await dialog.boundingBox())!;
      expect([box.x, box.y, box.width, box.height].map(Math.round)).toEqual([0, 0, s.width, s.height]);
      // Nothing, the sticky header included, sits above it anywhere on the screen.
      expect(await page.evaluate(() => {
        const d = document.querySelector("dialog[open]")!, bad: string[] = [];
        for (let x = 5; x < innerWidth; x += 60) for (let y = 5; y < innerHeight; y += 60) if (!d.contains(document.elementFromPoint(x, y))) bad.push(`${x},${y}`);
        return bad;
      })).toEqual([]);
      await expect(dialog.getByRole("link", { name: /Dash cams/ })).toBeVisible();
    });

    test("every result can be reached with the keyboard up, and the screen fills again when it goes", async ({ page }) => {
      const dialog = await open(page);
      await page.getByRole("searchbox").fill("dash cam");
      await setKeyboard(page, s.keyboard);
      const limit = s.height - s.keyboard;
      await expect.poll(async () => Math.round((await dialog.boundingBox())!.height)).toBe(limit);
      const field = (await page.getByRole("searchbox").boundingBox())!;
      const links = dialog.locator("[data-results] a");
      await expect(links).toHaveCount(9);
      for (const link of await links.all()) {
        await link.scrollIntoViewIfNeeded();
        const b = (await link.boundingBox())!;
        expect(b.y, "below the field").toBeGreaterThanOrEqual(field.y + field.height - 1);
        expect(b.y + b.height, "above the keyboard").toBeLessThanOrEqual(limit + 1);
      }
      expect((await page.getByRole("searchbox").boundingBox())!.y).toBe(field.y);
      await setKeyboard(page, 0);
      await expect.poll(async () => Math.round((await dialog.boundingBox())!.height)).toBe(s.height);
    });

    test("a result opens its product and the panel goes away", async ({ page }) => {
      const dialog = await open(page);
      await page.getByRole("searchbox").fill("vrec-z820dc");
      const link = dialog.getByRole("link", { name: /VREC-Z820DC/ });
      await (s.touch ? link.tap() : link.click());
      await expect(page).toHaveURL(/\/shop\/pioneer-vrec-z820dc$/); await expect(dialog).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
    });

    test("the Search button and the keyboard's own key both submit", async ({ page }) => {
      const dialog = await open(page);
      await page.getByRole("searchbox").fill("headlight");
      const submit = dialog.getByRole("button", { name: "Search", exact: true });
      await (s.touch ? submit.tap() : submit.click());
      await expect(page).toHaveURL(/\/shop\?q=headlight/); await expect(dialog).toBeHidden();
      await press(page, "Search");
      await expect(page.getByRole("searchbox")).toHaveValue("");
      await page.getByRole("searchbox").fill("creta"); await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\/shop\?q=creta/); await expect(dialog).toBeHidden();
    });

    test("closes from the cross and from Escape, and gives the page back", async ({ page }) => {
      const dialog = await open(page);
      for (const close of [() => press(page, "Close search"), () => page.keyboard.press("Escape")]) {
        if (!await dialog.isVisible()) await press(page, "Search");
        await expect(page.getByRole("searchbox")).toBeFocused();
        await close();
        await expect(dialog).toBeHidden();
        await expect(page.getByRole("button", { name: "Search", exact: true })).toBeFocused();
      }
      await page.evaluate(() => scrollTo(0, 500));
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(300);
    });
  });
}

test.describe("touch", () => {
  test.use({ viewport: { width: 1024, height: 698 }, hasTouch: true, isMobile: true });

  test("dragging the results scrolls them, not the page, and puts the keyboard away", async ({ page }) => {
    await page.goto("/shop");
    await page.getByRole("button", { name: "Search", exact: true }).tap();
    await page.getByRole("searchbox").fill("dash cam");
    await expect(page.locator("[data-results] li")).toHaveCount(8);
    await setKeyboard(page, 400);
    await expect(page.getByRole("searchbox")).toBeFocused();
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x: 300, y }] });
    await touch("touchStart", 270);
    for (let y = 260; y >= 120; y -= 20) await touch("touchMove", y);
    await touch("touchEnd");
    await expect(page.getByRole("searchbox")).not.toBeFocused();
    expect(await page.locator("[data-results]").evaluate((e) => e.scrollTop)).toBeGreaterThan(40);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test("says so while products load, and when they cannot", async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>((r) => { release = r; });
    await page.route("**/api/search-index", async (r) => { await gate; await r.abort(); });
    await page.goto("/");
    await page.getByRole("button", { name: "Search", exact: true }).tap();
    await page.getByRole("searchbox").fill("pioneer");
    await expect(page.getByText("Loading products…")).toBeVisible();
    release();
    await expect(page.getByText("Suggestions did not load.")).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Search", exact: true }).tap();
    await expect(page).toHaveURL(/\/shop\?q=pioneer/);
  });

  test("no dialog leans on a percentage height, which Safari's engine can resolve to nothing", async ({ page }) => {
    const percent = () => page.evaluate(() => [...document.querySelectorAll("dialog[open] *")].filter((e) => e.tagName !== "IMG" && ["height", "min-height", "max-height"].some((p) => /%/.test(String(e.computedStyleMap().get(p))))).map((e) => `${e.tagName} ${String(e.className).slice(0, 80)}`));
    await page.goto("/");
    for (const name of ["Search", "Your car"]) {
      await page.getByRole("button", { name, exact: true }).tap();
      await expect(page.getByRole("dialog", { name })).toBeVisible(); expect(await percent(), name).toEqual([]);
      await page.keyboard.press("Escape"); await expect(page.getByRole("dialog", { name })).toBeHidden();
    }
    await page.setViewportSize({ width: 820, height: 1106 });
    await page.getByRole("button", { name: "Menu" }).tap(); await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible(); expect(await percent(), "Menu").toEqual([]);
    await page.goto("/category/dash-cams"); await page.getByRole("button", { name: "Filter" }).tap(); await expect(page.getByRole("dialog", { name: "Filter" })).toBeVisible(); expect(await percent(), "Filter").toEqual([]);
    await page.goto("/shop/pioneer-vrec-z820dc"); await page.getByRole("button", { name: "Enlarge photo 1 of 3" }).tap(); await expect(page.getByRole("dialog", { name: "Photo viewer" })).toBeVisible(); expect(await percent(), "Photo viewer").toEqual([]);
  });

  test("the Your car panel shows all of itself on a landscape iPad", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Your car" }).tap();
    const panel = page.getByRole("dialog", { name: "Your car" });
    await panel.getByLabel("Make").selectOption("Hyundai"); await panel.getByLabel("Model").selectOption("Creta");
    await panel.getByRole("button", { name: "Save my car" }).tap();
    await expect(panel).toBeHidden(); await expect(page.getByRole("button", { name: /Your car: Hyundai Creta/ })).toBeVisible();
  });
});
