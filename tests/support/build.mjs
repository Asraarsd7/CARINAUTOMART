// Builds the two copies the end-to-end tests run against, in .e2e/. The app's own config stays untouched.
import { execSync } from "node:child_process";
import fs from "node:fs";

function build(name, env) {
  execSync("npx next build", { stdio: ["ignore", process.env.CI ? "inherit" : "ignore", "inherit"], env: { ...process.env, ...env } });
  const dir = `.e2e/${name}`;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(`${dir}/src/data`, { recursive: true });
  for (const f of ["package.json", "next.config.ts", "src/data/catalogue.json"]) fs.copyFileSync(f, `${dir}/${f}`);
  fs.cpSync("public", `${dir}/public`, { recursive: true });
  fs.symlinkSync("../../node_modules", `${dir}/node_modules`); // .next links to packages two levels up
  fs.renameSync(".next", `${dir}/.next`);
}
build("plain", { DATABASE_URL: "", SITE_URL: "http://localhost:3101" });
if (process.env.TEST_DATABASE_URL) build("full", { DATABASE_URL: process.env.TEST_DATABASE_URL, SITE_URL: "http://localhost:3102" });
console.log("Built.");
