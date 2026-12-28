"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { brandSchema, categorySchema, enquiryUpdateSchema, newSlug, orderSchema, productSchema, quickEditSchema, siteSections, type SiteSection } from "@/lib/admin-schemas";
import { endSession, requireAdmin, startSession } from "@/lib/auth";
import { CATALOGUE_TAG } from "@/lib/catalogue";
import { db, hasDb } from "@/lib/db";
import { sendShippedEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { slugify } from "@/lib/format";
import { markPaid, rowToOrder } from "@/lib/orders";
import { allow } from "@/lib/rate-limit";
import { capturePayment, fetchOrderPayments } from "@/lib/razorpay";
import { verifyPassword } from "@/lib/session";
import { SITE_TAG } from "@/lib/site";
import type { ProductImage } from "@/lib/types";
import { fieldErrors } from "@/lib/validation";

export type ActionState = { ok?: string; error?: string; fields?: Record<string, string> } | null;
type Action = (prev: ActionState, form: FormData) => Promise<ActionState>;

const NO_DB = { error: "Connect a database first. The setup steps are in the README." };
const entries = (form: FormData) => Object.fromEntries([...form].filter(([k]) => !k.startsWith("$")));
const invalid = (e: z.ZodError) => ({ error: "Check the highlighted details.", fields: fieldErrors(e) });
const code = (e: unknown) => (e as { code?: string })?.code;

// ── Signing in ──────────────────────────────────────────────────────────────

export const signIn: Action = async (_prev, form) => {
  const admin = env.admin;
  if (!admin) return { error: "Admin sign-in has not been set up on this server." };
  if (!(await allow("admin-login", 8, 900))) return { error: "Too many attempts. Wait 15 minutes and try again." };
  const email = String(form.get("email") ?? "").trim().toLowerCase(), password = String(form.get("password") ?? "").slice(0, 200);
  // The password is always checked, so timing does not reveal whether the email was right.
  const passwordOk = verifyPassword(password, admin.passwordHash);
  if (!passwordOk || email !== admin.email) return { error: "That email and password do not match." };
  await startSession();
  redirect("/admin");
};

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

// ── Products ────────────────────────────────────────────────────────────────

export const saveProduct: Action = async (_prev, form) => {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  const parsed = productSchema.safeParse(entries(form));
  if (!parsed.success) return invalid(parsed.error);
  const p = parsed.data, sql = db(), existing = String(form.get("slug") ?? "");
  const row = {
    name: p.name, title: p.title ?? p.name, variant: p.variant, brand: p.brand, category: p.category, type: p.type ?? "", sku: p.sku, group_key: p.group, description: p.description, price: p.price, mrp: p.mrp,
    mrp_verified: p.mrpVerified, availability: p.availability, stock: p.stock, featured: p.featured, status: p.status, highlights: sql.json(p.highlights), specs: sql.json(p.specs), facets: sql.json(p.facets),
    fitments: sql.json(p.fitments), fitment_note: p.fitmentNote, images: sql.json(p.images), country_of_origin: p.countryOfOrigin, manufacturer: p.manufacturer, warranty: p.warranty, notes: sql.json(p.notes),
  };
  let created: string | null = null;
  try {
    if (existing) {
      const done = await sql`update products set ${sql(row)}, updated_at = now() where slug = ${existing}`;
      if (!done.count) return { error: "This product no longer exists." };
    } else {
      created = newSlug(p.name, p.variant);
      if (!created) return { error: "Check the highlighted details.", fields: { name: "Use some letters or numbers in the name" } };
      await sql`insert into products ${sql({ slug: created, ...row })}`;
      await sql`update products set position = (select coalesce(max(position), 0) + 1 from products) where slug = ${created}`;
    }
  } catch (e) {
    if (code(e) === "23505") return { error: "Check the highlighted details.", fields: { name: "Another product already has this name" } };
    if (code(e) === "23503") return { error: "That brand or category no longer exists. Reload the page and choose again." };
    throw e;
  }
  updateTag(CATALOGUE_TAG);
  if (created) redirect(`/admin/products/${created}?created=1`);
  return { ok: "Saved. The shop shows it now." };
};

export const quickEdit: Action = async (_prev, form) => {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  const parsed = quickEditSchema.safeParse(entries(form));
  if (!parsed.success) return { error: Object.values(fieldErrors(parsed.error))[0] };
  const { slug, ...p } = parsed.data;
  const [mrp] = await db()`select mrp from products where slug = ${slug}`;
  if (p.price && mrp?.mrp && p.price > mrp.mrp) return { error: `The price is above the MRP of ₹${mrp.mrp.toLocaleString("en-IN")}. Open the product to change both.` };
  await db()`update products set ${db()(p)}, updated_at = now() where slug = ${slug}`;
  updateTag(CATALOGUE_TAG);
  return { ok: "Saved" };
};

export const deleteProduct: Action = async (_prev, form) => {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  await db()`delete from products where slug = ${String(form.get("slug"))}`;
  updateTag(CATALOGUE_TAG);
  redirect("/admin/products?deleted=1");
};

/** Every upload is decoded and re-encoded, so only real pictures are stored and location data is dropped. */
export async function uploadImage(form: FormData): Promise<{ image: ProductImage } | { error: string }> {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Choose a photo." };
  if (file.size > 4_000_000) return { error: "That photo is larger than 4 MB." };
  try {
    const sharp = (await import("sharp")).default;
    const input = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format } = await input.metadata();
    if (!format || !["jpeg", "png", "webp", "heif", "avif"].includes(format)) return { error: "Use a JPG, PNG or WebP photo." };
    const flat = await input.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" }).webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
    const { data: px, info } = await sharp(flat.data).raw().toBuffer({ resolveWithObject: true });
    const white = ([x, y]: number[]) => { const i = (y * info.width + x) * info.channels; return Math.min(px[i], px[i + 1], px[i + 2]) >= 238; };
    const w = info.width, h = info.height;
    const cutout = [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]].every(white);
    const [{ id }] = await db()`insert into media ${db()({ mime: "image/webp", bytes: flat.data, width: w, height: h })} returning id`;
    return { image: { src: `/api/media/${id}`, width: w, height: h, kind: cutout ? "cutout" : "scene", alt: "" } };
  } catch (e) {
    console.error("[upload]", e);
    return { error: "We could not read that photo. Try saving it as a JPG." };
  }
}

// ── Categories and brands ───────────────────────────────────────────────────

export const saveCategory: Action = async (_prev, form) => {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  const parsed = categorySchema.safeParse(entries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { slug, ...c } = parsed.data;
  try {
    if (slug) await db()`update categories set ${db()(c)} where slug = ${slug}`;
    else await db()`insert into categories ${db()({ slug: slugify(c.name), ...c })}`;
  } catch (e) {
    if (code(e) === "23505") return { error: "There is already a category with this name.", fields: { name: "Already in use" } };
    throw e;
  }
  updateTag(CATALOGUE_TAG);
  return { ok: slug ? "Saved" : "Added" };
};

export const saveBrand: Action = async (_prev, form) => {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  const parsed = brandSchema.safeParse(entries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { slug, name, authorisedDealer, logo } = parsed.data, sql = db();
  const row = { name, authorised_dealer: authorisedDealer, logo: logo && sql.json(logo) };
  try {
    // Renaming a brand renames it on its products too (on update cascade).
    if (slug) await sql`update brands set ${sql(row)} where slug = ${slug}`;
    else await sql`insert into brands ${sql({ slug: slugify(name), ...row })}`;
  } catch (e) {
    if (code(e) === "23505") return { error: "There is already a brand with this name.", fields: { name: "Already in use" } };
    throw e;
  }
  updateTag(CATALOGUE_TAG);
  return { ok: slug ? "Saved" : "Added" };
};

const remove = (table: "categories" | "brands"): Action => async (_prev, form) => {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  try {
    await db()`delete from ${db()(table)} where slug = ${String(form.get("slug"))}`;
  } catch (e) {
    if (code(e) === "23503") return { error: "Products still use this. Move them first." };
    throw e;
  }
  updateTag(CATALOGUE_TAG);
  return { ok: "Deleted" };
};
export async function deleteCategory(prev: ActionState, form: FormData) { return remove("categories")(prev, form); }
export async function deleteBrand(prev: ActionState, form: FormData) { return remove("brands")(prev, form); }

// ── Orders ──────────────────────────────────────────────────────────────────

export const updateOrder: Action = async (_prev, form) => {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  const parsed = orderSchema.safeParse(entries(form));
  if (!parsed.success) return invalid(parsed.error);
  const o = parsed.data, sql = db();
  const [before] = await sql`select status, payment_status from orders where id = ${o.id}`;
  if (!before) return { error: "This order no longer exists." };
  if (before.payment_status !== "paid" && ["confirmed", "shipped", "delivered"].includes(o.status) && before.status !== o.status) return { error: "This order has not been paid for, so it cannot be sent." };
  const [row] = await sql`update orders set ${sql({ status: o.status, courier: o.courier, tracking_number: o.trackingNumber, tracking_url: o.trackingUrl, admin_note: o.adminNote })}, updated_at = now() where id = ${o.id} returning *`;
  if (o.status !== "shipped" || before.status === "shipped") return { ok: "Saved" };
  return { ok: (await sendShippedEmail(rowToOrder(row))) ? "Saved, and the customer has been emailed the tracking details" : "Saved. No email was sent, so message the customer the tracking details" };
};

/** For when a customer says they paid but the order still shows as unpaid. Asks Razorpay; never assumes. */
export const checkPayment: Action = async (_prev, form) => {
  await requireAdmin();
  if (!hasDb() || !env.razorpay) return { error: "Razorpay is not connected." };
  const [row] = await db()`select * from orders where id = ${String(form.get("id"))}`;
  if (!row?.razorpay_order_id) return { error: "This order has no Razorpay reference." };
  try {
    const { items } = await fetchOrderPayments(row.razorpay_order_id);
    let paid = items.find((p) => (p.status === "captured" || p.status === "authorized") && p.amount === row.total * 100 && p.currency === "INR");
    if (paid?.status === "authorized") paid = await capturePayment(paid.id, paid.amount);
    if (paid?.status !== "captured") return { error: "Razorpay has no completed payment for this order." };
    await markPaid(row.razorpay_order_id, paid.id);
    return { ok: "Razorpay confirms the payment. The order is marked as paid." };
  } catch (e) {
    console.error("[check payment]", e);
    return { error: "Razorpay did not answer. Try again in a minute." };
  }
};

// ── Enquiries and shop details ──────────────────────────────────────────────

export const updateEnquiry: Action = async (_prev, form) => {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  const parsed = enquiryUpdateSchema.safeParse(entries(form));
  if (!parsed.success) return invalid(parsed.error);
  await db()`update enquiries set status = ${parsed.data.status}, admin_note = ${parsed.data.adminNote} where id = ${parsed.data.id}`;
  return { ok: "Saved" };
};

export const saveSite: Action = async (_prev, form) => {
  await requireAdmin();
  if (!hasDb()) return NO_DB;
  const section = String(form.get("section"));
  if (!Object.hasOwn(siteSections, section)) return { error: "Unknown section." };
  const parsed = siteSections[section as SiteSection].safeParse(entries(form));
  if (!parsed.success) return invalid(parsed.error);
  const sql = db(), value = sql.json(parsed.data as never);
  await sql`insert into content (key, value) values ('site', ${value}) on conflict (key) do update set value = content.value || excluded.value, updated_at = now()`;
  updateTag(SITE_TAG);
  return { ok: "Saved. The shop shows it now." };
};
