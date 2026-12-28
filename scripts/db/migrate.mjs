#!/usr/bin/env node
// Applies db/*.sql in order, once each. Safe to run again.
import fs from "node:fs";
import path from "node:path";
import { root, sql } from "./connect.mjs";

await sql`create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
const done = new Set((await sql`select name from schema_migrations`).map((r) => r.name));
for (const file of fs.readdirSync(path.join(root, "db")).filter((f) => f.endsWith(".sql")).sort()) {
  if (done.has(file)) continue;
  await sql.begin(async (tx) => {
    await tx.unsafe(fs.readFileSync(path.join(root, "db", file), "utf8"));
    await tx`insert into schema_migrations (name) values (${file})`;
  });
  console.log(`Applied ${file}`);
}
console.log("Database is up to date.");
await sql.end();
