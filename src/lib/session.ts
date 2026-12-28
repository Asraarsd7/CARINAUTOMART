import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

export const SESSION_HOURS = 12;

const safeEqual = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);
export const hmac = (secret: string, value: string) => createHmac("sha256", secret).update(value).digest();

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  return safeEqual(scryptSync(password, Buffer.from(salt, "base64url"), 64), Buffer.from(hash, "base64url"));
}

type Admin = { email: string; passwordHash: string; secret: string };
/** The password hash is part of the signature, so changing the password signs everyone out. */
const sign = (payload: string, a: Admin) => hmac(a.secret, `admin.${payload}.${a.passwordHash}`).toString("base64url");

export function createSession(admin: Admin, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ e: admin.email, x: now + SESSION_HOURS * 3600_000 })).toString("base64url");
  return `${payload}.${sign(payload, admin)}`;
}

export function readSession(token: string | undefined, admin: Admin, now = Date.now()): { email: string } | null {
  const [payload, signature] = token?.split(".") ?? [];
  if (!payload || !signature || !safeEqual(Buffer.from(signature), Buffer.from(sign(payload, admin)))) return null;
  try {
    const { e, x } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return e === admin.email && typeof x === "number" && x > now ? { email: e } : null;
  } catch {
    return null;
  }
}
