import { NextResponse } from "next/server";
import { getCatalogue } from "@/lib/catalogue";
import { toSearchEntry } from "@/lib/search";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const { products, categories } = await getCatalogue();
  const names = new Map(categories.map((c) => [c.slug, c.name]));
  return NextResponse.json(products.filter((p) => p.status === "published").map((p) => toSearchEntry(p, names.get(p.category) ?? "")));
}
