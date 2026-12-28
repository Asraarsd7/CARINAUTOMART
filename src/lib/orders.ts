import "server-only";
import { randomInt } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CATALOGUE_TAG } from "./catalogue";
import { db } from "./db";
import { sendOrderEmails } from "./email";
import type { Order, OrderItem, OrderStatus } from "./types";
import type { CheckoutInput } from "./validation";

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
export const rowToOrder = (r: any): Order => ({
  id: r.id, number: r.number, status: r.status, paymentStatus: r.payment_status, items: r.items, total: r.total, customerName: r.customer_name, phone: r.phone,
  email: r.email, address: r.address, vehicle: r.vehicle, razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, courier: r.courier,
  trackingNumber: r.tracking_number, trackingUrl: r.tracking_url, adminNote: r.admin_note, createdAt: r.created_at, paidAt: r.paid_at,
});

// No 0/O, 1/I/L: people read these out over the phone.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const newOrderNumber = () => `CIA-${Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

export async function createPendingOrder(input: CheckoutInput, items: OrderItem[], total: number, number: string, razorpayOrderId: string) {
  const sql = db();
  await sql`insert into orders ${sql({
    number, items: sql.json(items), total, customer_name: input.name, phone: input.phone, email: input.email,
    address: sql.json({ line1: input.line1, ...(input.line2 && { line2: input.line2 }), city: input.city, state: input.state, pincode: input.pincode }),
    vehicle: input.vehicle ?? null, razorpay_order_id: razorpayOrderId,
  })}`;
}

export async function findByRazorpayOrder(id: string): Promise<Order | null> {
  const [row] = await db()`select * from orders where razorpay_order_id = ${id}`;
  return row ? rowToOrder(row) : null;
}

/**
 * Called by both the browser return and the webhook, in either order and possibly
 * twice. Only the call that moves the order out of "pending" counts stock and emails.
 */
export async function markPaid(razorpayOrderId: string, paymentId: string): Promise<Order | null> {
  const order = await db().begin(async (tx) => {
    const [row] = await tx`
      update orders set payment_status = 'paid', razorpay_payment_id = ${paymentId}, paid_at = now(), updated_at = now()
      where razorpay_order_id = ${razorpayOrderId} and payment_status in ('pending','failed') returning *`;
    if (!row) return null;
    for (const i of row.items as OrderItem[]) {
      await tx`update products set stock = greatest(stock - ${i.quantity}, 0), updated_at = now() where slug = ${i.slug} and stock is not null`;
    }
    return rowToOrder(row);
  });
  if (order) {
    revalidateTag(CATALOGUE_TAG, { expire: 0 });
    await sendOrderEmails(order);
  }
  return order ?? findByRazorpayOrder(razorpayOrderId);
}

export async function markPaymentFailed(razorpayOrderId: string) {
  await db()`update orders set payment_status = 'failed', updated_at = now() where razorpay_order_id = ${razorpayOrderId} and payment_status = 'pending'`;
}
export async function markRefunded(paymentId: string) {
  await db()`update orders set payment_status = 'refunded', updated_at = now() where razorpay_payment_id = ${paymentId}`;
}

export type TrackedOrder = {
  number: string; status: OrderStatus; paymentStatus: Order["paymentStatus"]; items: OrderItem[]; total: number; placedOn: string;
  city: string; courier: string | null; trackingNumber: string | null; trackingUrl: string | null;
};
/** Needs both the number and the phone, and returns nothing that identifies the customer. */
export async function trackOrder(number: string, phone: string): Promise<TrackedOrder | null> {
  const [row] = await db()`select * from orders where number = ${number.trim().toUpperCase()} and phone = ${phone}`;
  if (!row) return null;
  const o = rowToOrder(row);
  return { number: o.number, status: o.status, paymentStatus: o.paymentStatus, items: o.items, total: o.total, placedOn: o.createdAt.toISOString(), city: o.address.city, courier: o.courier, trackingNumber: o.trackingNumber, trackingUrl: o.trackingUrl };
}
