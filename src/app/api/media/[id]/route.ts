import { db, hasDb } from "@/lib/db";

/** Photos uploaded in the admin. Ids are never reused, so the cache can be permanent. */
export async function GET(_req: Request, { params }: RouteContext<"/api/media/[id]">) {
  const { id } = await params;
  if (!hasDb() || !/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const [row] = await db()`select mime, bytes from media where id = ${id}`;
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(row.bytes), { headers: { "Content-Type": row.mime, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
