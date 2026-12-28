import type { Order } from "@/lib/types";
import { Tag } from "./parts";

const STATUS = { received: ["Received", "wait"], confirmed: ["Confirmed", "wait"], shipped: ["Shipped", "good"], delivered: ["Delivered", "good"], cancelled: ["Cancelled", "quiet"] } as const;
const PAYMENT = { pending: ["Not paid", "quiet"], paid: ["Paid", "good"], failed: ["Payment failed", "bad"], refunded: ["Refunded", "quiet"] } as const;
export const OrderTags = ({ order }: { order: Order }) => <span className="inline-flex flex-wrap gap-1.5"><Tag tone={PAYMENT[order.paymentStatus][1]}>{PAYMENT[order.paymentStatus][0]}</Tag><Tag tone={STATUS[order.status][1]}>{STATUS[order.status][0]}</Tag></span>;
