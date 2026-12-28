import "server-only";
import { NextResponse } from "next/server";
import { env } from "./env";

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Rejects cross-site posts. Browsers always send Origin on these requests. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try { return new URL(origin).host === host || origin === env.siteUrl; } catch { return false; }
}

export async function body(req: Request): Promise<unknown> {
  try { return await req.json(); } catch { return null; }
}
