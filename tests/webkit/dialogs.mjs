/**
 * Opens every dialog in WebKit at iPad and phone sizes and checks that its contents are really on the screen.
 *   BASE_URL=http://localhost:3101 npm run test:webkit [folder for screenshots]
 */
import { launch, wait } from "./driver.mjs";

const base = process.env.BASE_URL ?? "http://localhost:3101", shots = process.argv[2];
// WebKitGTK windows stop at 447px, so the phone layout is checked at 460.
const SIZES = [["iPad 768 portrait", 768, 954, 320], ["iPad 820 portrait", 820, 1106, 320], ["iPad 1024 landscape", 1024, 698, 400], ["iPad 1180 landscape", 1180, 746, 400], ["phone layout 460", 460, 664, 300], ["desktop 1440", 1440, 900, 0]];
const failures = [];
const check = (ok, what) => { console.log(`  ${ok ? "ok  " : "FAIL"} ${what}`); if (!ok) failures.push(what); };

const wk = await launch();
try {
  console.log(wk.version);
  const until = async (fn, ...args) => { for (let i = 0; i < 40; i++) { const v = await wk.js(fn, ...args); if (v) return v; await wait(100); } return null; };
  /** Presses a visible button by its name, where it is painted, so anything covering it would be hit instead. */
  const press = async (name, within = "body") => {
    const p = await until(`(name, within) => { const b = [...document.querySelectorAll(within + " button")].find((b) => (b.getAttribute("aria-label") ?? b.textContent).trim() === name && b.checkVisibility() && b.getBoundingClientRect().width); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }`, name, within);
    if (!p) throw new Error(`No button "${name}"`);
    await wk.press(...p); await wait(350);
  };
  const dialog = () => wk.js(`() => { const d = document.querySelector("dialog[open]"); if (!d) return null; const r = d.getBoundingClientRect(); return { top: Math.round(r.top), height: Math.round(r.height), width: Math.round(r.width) }; }`);
  const open = async (path) => { await wk.go(base + path); await until(`() => document.readyState === "complete"`); await wait(500); };

  for (const [name, width, height, keyboard] of SIZES) {
    console.log(name);
    await wk.size(width, height);
    await open("/");
    await press("Search");
    let d = await dialog();
    check(d?.height === height && d.width === width, `${name}: search fills the screen (${d?.width}x${d?.height})`);
    check(await wk.js(`() => document.activeElement?.type === "search"`), `${name}: the field has the focus`);
    await wk.type("dash cam");
    await until(`() => document.querySelectorAll("[data-results] li").length === 8 && document.querySelector("[data-results] li a[href^='/shop/']")`);
    if (shots) await wk.shot(`${shots}/${width}-search.png`);
    // The keyboard takes its share of the visual viewport and leaves the layout viewport alone.
    const reach = await wk.js(`(kb) => {
      const limit = innerHeight - kb;
      Object.defineProperty(visualViewport, "height", { get: () => limit, configurable: true });
      visualViewport.dispatchEvent(new Event("resize"));
      const d = document.querySelector("dialog[open]"), top = d.querySelector("form").getBoundingClientRect().bottom;
      const links = [...d.querySelectorAll("[data-results] a")];
      const lost = links.filter((a) => { a.scrollIntoView({ block: "nearest" }); const r = a.getBoundingClientRect(); return !r.height || r.top < top - 1 || r.bottom > limit + 1 || !a.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
      return { links: links.length, lost: lost.length, height: Math.round(d.getBoundingClientRect().height), limit };
    }`, keyboard);
    check(reach.links === 9 && !reach.lost && reach.height === reach.limit, `${name}: with the keyboard up, ${reach.links - reach.lost} of ${reach.links} links can be reached`);
    if (shots) await wk.shot(`${shots}/${width}-search-keyboard.png`);
    await wk.type("\uE007");
    check(Boolean(await until(`() => location.pathname === "/shop" && location.search === "?q=dash+cam" || location.search === "?q=dash%20cam"`)) && !await dialog(), `${name}: Return shows the results page`);

    const others = [["/", width >= 1024 ? "Your car" : "Menu"], ["/shop/pioneer-vrec-z820dc", "Enlarge photo 1 of 3"], ...(width < 1024 ? [["/category/dash-cams", "Filter"]] : [])];
    for (const [path, button] of others) {
      await open(path); await press(button);
      d = await dialog();
      const inside = await wk.js(`() => { const d = document.querySelector("dialog[open]").getBoundingClientRect(); const seen = [...document.querySelectorAll("dialog[open] :is(a, button, select, input)")].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.top >= d.top - 1 && r.bottom <= d.bottom + 1; }); return seen.length; }`);
      check(d && d.height > 150 && inside >= 3, `${name}: "${button}" shows its contents (${d?.height}px tall, ${inside} controls in view)`);
      if (shots) await wk.shot(`${shots}/${width}-${button.replace(/\W+/g, "-").toLowerCase()}.png`);
    }
    if (width >= 1024) {
      await open("/"); await press("Shop");
      check(await wk.js(`() => { const r = document.getElementById("shop-panel").getBoundingClientRect(); return r.height > 200 && document.getElementById("shop-panel").contains(document.elementFromPoint(r.x + 200, r.y + r.height / 2)); }`), `${name}: the Shop panel opens on a press`);
      if (shots) await wk.shot(`${shots}/${width}-shop.png`);
    }
  }
} finally { wk.stop(); }
console.log(failures.length ? `\n${failures.length} failed` : "\nAll passed");
process.exit(failures.length ? 1 : 0);
