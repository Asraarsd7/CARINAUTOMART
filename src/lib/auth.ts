import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "./env";
import { createSession, readSession, SESSION_HOURS } from "./session";

const COOKIE = "carin_admin";

export async function currentAdmin() {
  const admin = env.admin;
  return admin ? readSession((await cookies()).get(COOKIE)?.value, admin) : null;
}

/** Every admin page and every admin action calls this first. */
export async function requireAdmin() {
  const session = await currentAdmin();
  if (!session) redirect("/admin/login");
  return session;
}

export async function startSession() {
  (await cookies()).set(COOKIE, createSession(env.admin!), {
    httpOnly: true, secure: process.env.NODE_ENV === "production" && env.siteUrl.startsWith("https://"), sameSite: "strict", path: "/admin", maxAge: SESSION_HOURS * 3600,
  });
}
export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}
