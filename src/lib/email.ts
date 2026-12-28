import "server-only";
import { env } from "./env";
import { inr } from "./format";
import { deliveryEstimate, type DeliveryState } from "./pincode";
import type { Order } from "./types";

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Email is a courtesy copy: a failure is logged and never blocks an order or enquiry. */
export async function sendEmail(to: string, subject: string, html: string, replyTo?: string): Promise<boolean> {
  const cfg = env.email;
  if (!cfg) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${cfg.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: cfg.from, to, subject, html, ...(replyTo && { reply_to: replyTo }) }), signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`[email] ${res.status} ${(await res.text()).slice(0, 200)}`);
    return res.ok;
  } catch (e) {
    console.error("[email]", e);
    return false;
  }
}

export async function notifyShop(subject: string, rows: [string, string | null | undefined][], replyTo?: string): Promise<boolean> {
  const to = env.email?.notify;
  if (!to) return false;
  return sendEmail(to, subject, `<table cellpadding="6">${rows.filter(([, v]) => v).map(([k, v]) => `<tr><td valign="top"><b>${escape(k)}</b></td><td>${escape(v!).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`, replyTo);
}

export async function sendOrderEmails(order: Order) {
  const lines = order.items.map((i) => `${i.quantity} x ${i.name}${i.variant ? ` (${i.variant})` : ""}: ${inr(i.price * i.quantity)}`);
  const address = [order.address.line1, order.address.line2, order.address.city, `${order.address.state} ${order.address.pincode}`].filter(Boolean).join(", ");
  await Promise.all([
    sendEmail(order.email, `Your Car In Automart order ${order.number}`,
      `<p>Hello ${escape(order.customerName)},</p><p>We have your order and your payment of <b>${inr(order.total)}</b>.</p>
       <p>Order number: <b>${order.number}</b></p><ul>${lines.map((l) => `<li>${escape(l)}</li>`).join("")}</ul>
       <p>Delivering to: ${escape(address)}</p>
       <p>We dispatch within 1 working day. Delivery to ${escape(order.address.state)} usually takes ${deliveryEstimate(order.address.state as DeliveryState)} after that.</p>
       <p><b>Please record a video while you open the parcel.</b> We need it for any claim that something is damaged, missing or wrong.</p>
       <p><a href="${env.siteUrl}/track-order?order=${order.number}">Track your order</a></p>`),
    notifyShop(`New order ${order.number}, ${inr(order.total)}`, [["Items", lines.join("\n")], ["Customer", order.customerName], ["Phone", order.phone], ["Email", order.email], ["Address", address], ["Car", order.vehicle]], order.email),
  ]);
}

export const sendShippedEmail = (order: Order) =>
  sendEmail(order.email, `Your order ${order.number} is on its way`,
    `<p>Hello ${escape(order.customerName)},</p><p>Your order <b>${order.number}</b> has left our shop${order.courier ? ` with ${escape(order.courier)}` : ""}.</p>
     ${order.trackingNumber ? `<p>Tracking number: <b>${escape(order.trackingNumber)}</b></p>` : ""}
     <p><a href="${escape(order.trackingUrl ?? `${env.siteUrl}/track-order?order=${order.number}`)}">Track your parcel</a></p>
     <p><b>Please record a video while you open the parcel.</b> We need it for any claim that something is damaged, missing or wrong, and you have 48 hours from delivery to tell us.</p>`);
