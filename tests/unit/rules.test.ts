import { describe, expect, it } from "vitest";
import { defaultSite } from "@/data/site";
import { inr, normalisePhone, slugify } from "@/lib/format";
import { clock, openState } from "@/lib/hours";
import { canDeliver, stateForPincode } from "@/lib/pincode";
import { validSignature } from "@/lib/razorpay";
import { createSession, hmac, readSession, verifyPassword } from "@/lib/session";
import { checkoutSchema, enquirySchema, fieldErrors } from "@/lib/validation";
import { cartMessage, waLink } from "@/lib/whatsapp";
import { scryptSync } from "node:crypto";

describe("delivery area", () => {
  it.each([["507002", "Telangana"], ["520001", "Andhra Pradesh"], ["560001", "Karnataka"], ["600001", "Tamil Nadu"], ["682001", "Kerala"], ["605001", "Puducherry"], ["533464", "Puducherry"], ["673310", "Puducherry"]])("%s is %s", (pin, state) => { expect(canDeliver(pin)).toBe(true); expect(stateForPincode(pin)).toBe(state); });
  it.each(["110001", "400001", "700001", "682555", "000000", "50700", "5070022", "abcdef", ""])("%s is refused", (pin) => expect(canDeliver(pin)).toBe(false));
});

describe("formatting", () => {
  it("writes rupees the Indian way", () => { expect(inr(111109)).toBe("₹1,11,109"); expect(inr(669)).toBe("₹669"); });
  it.each([["96768 67570", "9676867570"], ["+91 96768-67570", "9676867570"], ["09676867570", "9676867570"], ["919676867570", "9676867570"], ["12345", null], ["5676867570", null], ["96768675701", null]])("phone %s", (i, o) => expect(normalisePhone(i)).toBe(o));
  it("makes slugs", () => expect(slugify("Citroën C3 / Aircross")).toBe("citroen-c3-aircross"));
});

describe("opening hours, in Indian time", () => {
  const at = (iso: string) => openState(defaultSite.hours, new Date(iso));
  it("follows the clock", () => {
    expect(at("2026-12-28T09:59:00+05:30")).toEqual({ open: false, label: "Opens at 10 am" });
    expect(at("2026-12-28T10:00:00+05:30")).toEqual({ open: true, label: "Open until 9 pm" });
    expect(at("2026-12-28T21:00:00+05:30").open).toBe(false);
    expect(at("2026-12-27T14:59:00+05:30")).toEqual({ open: true, label: "Open until 3 pm" });
    expect(at("2026-12-27T15:00:00+05:30").open).toBe(false);
    expect(at("2026-12-28T00:10:00+05:30").label).toBe("Opens at 10 am");
  });
  it("writes times", () => { expect(clock("00:00")).toBe("12 am"); expect(clock("12:30")).toBe("12:30 pm"); });
});

describe("admin session", () => {
  const admin = { email: "owner@example.com", passwordHash: `scrypt:${Buffer.from("salt").toString("base64url")}:${scryptSync("correct horse battery", Buffer.from("salt"), 64).toString("base64url")}`, secret: "s".repeat(32) };
  it("checks passwords", () => { expect(verifyPassword("correct horse battery", admin.passwordHash)).toBe(true); expect(verifyPassword("wrong", admin.passwordHash)).toBe(false); expect(verifyPassword("x", "garbage")).toBe(false); });
  it("accepts its own token and nothing else", () => {
    const token = createSession(admin), [payload, sig] = token.split(".");
    expect(readSession(token, admin)).toEqual({ email: admin.email });
    const forged = Buffer.from(JSON.stringify({ e: admin.email, x: Date.now() * 2 })).toString("base64url");
    for (const bad of [undefined, "", "a.b", `${forged}.${sig}`, `${payload}.${sig}x`, `${payload}.`]) expect(readSession(bad, admin)).toBeNull();
  });
  it("expires, and ends when the password changes", () => {
    const token = createSession(admin);
    expect(readSession(token, admin, Date.now() + 13 * 3600_000)).toBeNull();
    expect(readSession(token, { ...admin, passwordHash: "scrypt:new:hash" })).toBeNull();
  });
});

describe("Razorpay signature", () => {
  const sig = hmac("secret", "order_1|pay_1").toString("hex");
  it("accepts only the exact signature", () => { expect(validSignature("secret", "order_1|pay_1", sig)).toBe(true); expect(validSignature("secret", "order_1|pay_2", sig)).toBe(false); expect(validSignature("other", "order_1|pay_1", sig)).toBe(false); expect(validSignature("secret", "order_1|pay_1", "")).toBe(false); });
});

describe("form rules", () => {
  const good = { items: [{ slug: "a", quantity: 1 }], expectedTotal: 100, name: "Test Buyer", phone: "96768 67570", email: "a@example.com", line1: "1 Test Street", city: "Khammam", state: "Telangana", pincode: "507002" };
  it("accepts a good order and tidies the phone", () => expect(checkoutSchema.parse(good).phone).toBe("9676867570"));
  it.each([["pincode", "110001"], ["phone", "123"], ["email", "nope"], ["state", "Delhi"], ["name", " "], ["line1", ""]])("rejects a bad %s", (field, value) => {
    const r = checkoutSchema.safeParse({ ...good, [field]: value });
    expect(r.success).toBe(false); if (!r.success) expect(Object.keys(fieldErrors(r.error))).toEqual([field]);
  });
  it("rejects silly quantities", () => { for (const quantity of [0, -1, 11, 1.5]) expect(checkoutSchema.safeParse({ ...good, items: [{ slug: "a", quantity }] }).success).toBe(false); });
  it("limits enquiry length and kind", () => { expect(enquirySchema.safeParse({ kind: "spam", name: "Ab", phone: "9676867570" }).success).toBe(false); expect(enquirySchema.safeParse({ kind: "general", name: "Ab", phone: "9676867570", message: "x".repeat(2001) }).success).toBe(false); });
});

describe("WhatsApp links", () => {
  it("encodes the message", () => {
    const url = new URL(waLink("9381367570", cartMessage([{ name: "A & B", variant: "Creta", quantity: 2, price: 5, lineTotal: 10, available: 10, slug: "a", image: null }], "₹10")));
    expect(url.origin + url.pathname).toBe("https://wa.me/919381367570");
    expect(url.searchParams.get("text")).toContain("A & B"); expect(url.searchParams.get("text")).toContain("₹10");
  });
});
