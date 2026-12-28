import "server-only";
import { headers } from "next/headers";
import { db, hasDb } from "./db";

const memory = new Map<string, { count: number; resetsAt: number }>();

/** True when the caller is within the limit. Shared across instances when a database is connected. */
export async function allow(bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const key = `${bucket}:${ip}`;
  if (hasDb()) {
    try {
      const [row] = await db()<{ count: number }[]>`
        insert into rate_limits (key, count, resets_at) values (${key}, 1, now() + ${windowSeconds} * interval '1 second')
        on conflict (key) do update set
          count = case when rate_limits.resets_at < now() then 1 else rate_limits.count + 1 end,
          resets_at = case when rate_limits.resets_at < now() then excluded.resets_at else rate_limits.resets_at end
        returning count`;
      if (Math.random() < 0.01) await db()`delete from rate_limits where resets_at < now()`;
      return row.count <= limit;
    } catch (e) {
      console.error("[rate-limit] falling back to memory", e);
    }
  }
  const now = Date.now(), hit = memory.get(key);
  if (!hit || hit.resetsAt < now) {
    if (memory.size > 5000) memory.clear();
    memory.set(key, { count: 1, resetsAt: now + windowSeconds * 1000 });
    return true;
  }
  return ++hit.count <= limit;
}
