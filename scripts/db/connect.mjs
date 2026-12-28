import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";

const root = path.resolve(import.meta.dirname, "../..");
for (const f of [".env.local", ".env"]) if (fs.existsSync(path.join(root, f))) process.loadEnvFile(path.join(root, f));
if (!process.env.DATABASE_URL) { console.error("Set DATABASE_URL first (see .env.example)."); process.exit(1); }
export const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1, onnotice: () => {} });
export { root };
