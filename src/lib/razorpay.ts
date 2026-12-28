import "server-only";
import { timingSafeEqual } from "node:crypto";
import { env } from "./env";
import { hmac } from "./session";

const API = "https://api.razorpay.com/v1";

async function call<T>(path: string, init?: { method: string; body: unknown }): Promise<T> {
  const keys = env.razorpay;
  if (!keys) throw new Error("Razorpay is not configured");
  const res = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString("base64")}`, "Content-Type": "application/json" },
    body: init ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Razorpay ${path} failed with ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json() as Promise<T>;
}

export type RazorpayPayment = { id: string; order_id: string; amount: number; currency: string; status: "created" | "authorized" | "captured" | "refunded" | "failed" };

export const createRazorpayOrder = (rupees: number, receipt: string) =>
  call<{ id: string; amount: number }>("/orders", { method: "POST", body: { amount: rupees * 100, currency: "INR", receipt } });

export const fetchPayment = (id: string) => call<RazorpayPayment>(`/payments/${encodeURIComponent(id)}`);
export const fetchOrderPayments = (orderId: string) => call<{ items: RazorpayPayment[] }>(`/orders/${encodeURIComponent(orderId)}/payments`);
export const capturePayment = (id: string, amount: number) => call<RazorpayPayment>(`/payments/${encodeURIComponent(id)}/capture`, { method: "POST", body: { amount, currency: "INR" } });

export function validSignature(secret: string, payload: string, signature: string): boolean {
  const expected = Buffer.from(hmac(secret, payload).toString("hex")), given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
