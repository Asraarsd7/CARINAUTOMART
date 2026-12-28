/**
 * A few WebDriver calls to WebKitGTK, which shares its layout engine with Safari on iPad.
 * No npm packages: it needs `apt install webkit2gtk-driver xvfb` on a Linux machine.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";

const PORT = 4477, SCREEN = ":77";
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = () => ["webkit2gtk-4.1", "webkitgtk-6.0", "webkit2gtk-4.0"].map((v) => `/usr/lib/x86_64-linux-gnu/${v}/MiniBrowser`).find((p) => fs.existsSync(p));

async function call(method, path, body) {
  const res = await fetch(`http://127.0.0.1:${PORT}${path}`, { method, headers: { "content-type": "application/json" }, ...(body && { body: JSON.stringify(body) }) });
  const { value } = await res.json();
  if (value?.error) throw new Error(`${value.error}: ${value.message}`);
  return value;
}

export async function launch() {
  const binary = browser();
  if (!binary) throw new Error("WebKitGTK is not installed: apt install webkit2gtk-driver xvfb");
  const screen = spawn("Xvfb", [SCREEN, "-screen", "0", "1600x1400x24"], { stdio: "ignore" });
  await wait(700);
  const driver = spawn("WebKitWebDriver", [`--port=${PORT}`], { stdio: "ignore", env: { ...process.env, DISPLAY: SCREEN, WEBKIT_DISABLE_COMPOSITING_MODE: "1", LIBGL_ALWAYS_SOFTWARE: "1", no_proxy: "localhost,127.0.0.1" } });
  await wait(700);
  const stop = () => { driver.kill(); screen.kill(); };
  try {
    const session = await call("POST", "/session", { capabilities: { alwaysMatch: { "webkitgtk:browserOptions": { binary, args: ["--automation"] } } } });
    const at = `/session/${session.sessionId}`;
    const js = (fn, ...args) => call("POST", `${at}/execute/sync`, { script: `return (${fn}).apply(null, arguments)`, args });
    const rect = (r) => call("POST", `${at}/window/rect`, r);
    return {
      version: `${session.capabilities.browserName} ${session.capabilities.browserVersion}`, js, stop,
      go: (url) => call("POST", `${at}/url`, { url }),
      url: () => call("GET", `${at}/url`),
      press: (x, y) => call("POST", `${at}/actions`, { actions: [{ type: "pointer", id: "m", parameters: { pointerType: "mouse" }, actions: [{ type: "pointerMove", x: Math.round(x), y: Math.round(y) }, { type: "pointerDown", button: 0 }, { type: "pointerUp", button: 0 }] }] }),
      type: (text) => call("POST", `${at}/actions`, { actions: [{ type: "key", id: "k", actions: [...text].flatMap((value) => [{ type: "keyDown", value }, { type: "keyUp", value }]) }] }),
      shot: async (file) => fs.writeFileSync(file, Buffer.from(await call("GET", `${at}/screenshot`), "base64")),
      /** Sets the page area, not the window, to this size. */
      async size(width, height) {
        await rect({ x: 0, y: 0, width, height }); await wait(300);
        const [w, h] = await js("() => [innerWidth, innerHeight]");
        await rect({ width: 2 * width - w, height: 2 * height - h }); await wait(300);
        const got = await js("() => [innerWidth, innerHeight]");
        if (got[0] !== width || got[1] !== height) throw new Error(`Wanted ${width}x${height}, got ${got}`);
      },
    };
  } catch (e) { stop(); throw e; }
}
