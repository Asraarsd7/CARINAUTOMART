import "server-only";
import { cache } from "react";
import { db, hasDb, isMissingTable } from "./db";
import { rowToOrder } from "./orders";
import type { Enquiry } from "./types";

const EMPTY = { toSend: 0, shipped: 0, delivered: 0, cancelled: 0, unpaid: 0, newEnquiries: 0, openEnquiries: 0, closedEnquiries: 0 };
export const adminCounts = cache(async (): Promise<typeof EMPTY> => {
  if (!hasDb()) return EMPTY;
  try {
    const [o] = await db()`select
      count(*) filter (where payment_status = 'paid' and status in ('received','confirmed'))::int as "toSend",
      count(*) filter (where status = 'shipped')::int as shipped, count(*) filter (where status = 'delivered')::int as delivered,
      count(*) filter (where status = 'cancelled' or payment_status = 'refunded')::int as cancelled,
      count(*) filter (where payment_status in ('pending','failed') and status <> 'cancelled')::int as unpaid from orders`;
    const [e] = await db()`select count(*) filter (where status = 'new')::int as "newEnquiries", count(*) filter (where status = 'in_progress')::int as "openEnquiries", count(*) filter (where status = 'closed')::int as "closedEnquiries" from enquiries`;
    return { ...EMPTY, ...o, ...e };
  } catch (err) {
    if (isMissingTable(err)) return EMPTY;
    throw err;
  }
});

export const PAGE = 40;
export const ORDER_VIEWS = { "to-send": "To send", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled or refunded", unpaid: "Not paid" } as const;
export type OrderView = keyof typeof ORDER_VIEWS;

export async function listOrders(view: OrderView, q: string, page: number) {
  if (!hasDb()) return { orders: [], total: 0 };
  const sql = db();
  const where = q
    ? sql`(number ilike ${`%${q}%`} or customer_name ilike ${`%${q}%`} or phone like ${`%${q.replace(/\D/g, "") || "none"}%`})`
    : view === "to-send" ? sql`payment_status = 'paid' and status in ('received','confirmed')`
    : view === "unpaid" ? sql`payment_status in ('pending','failed') and status <> 'cancelled'`
    : view === "cancelled" ? sql`(status = 'cancelled' or payment_status = 'refunded')` : sql`status = ${view}`;
  // Oldest first when sending, so nobody is forgotten; newest first everywhere else.
  const order = view === "to-send" && !q ? sql`created_at asc` : sql`created_at desc`;
  const [rows, [{ n }]] = await Promise.all([sql`select * from orders where ${where} order by ${order} limit ${PAGE} offset ${(page - 1) * PAGE}`, sql`select count(*)::int as n from orders where ${where}`]);
  return { orders: rows.map(rowToOrder), total: n as number };
}
export async function getOrder(id: string) {
  if (!hasDb() || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const [row] = await db()`select * from orders where id = ${id}`;
  return row ? rowToOrder(row) : null;
}
export async function listEnquiries(status: Enquiry["status"], page: number): Promise<Enquiry[]> {
  if (!hasDb()) return [];
  const rows = await db()`select * from enquiries where status = ${status} order by created_at desc limit ${PAGE} offset ${(page - 1) * PAGE}`;
  return rows.map((r) => ({ id: r.id, kind: r.kind, name: r.name, phone: r.phone, email: r.email, vehicle: r.vehicle, subject: r.subject, message: r.message, status: r.status, adminNote: r.admin_note, createdAt: r.created_at }));
}
