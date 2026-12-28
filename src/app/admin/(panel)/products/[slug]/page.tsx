import { notFound } from "next/navigation";
import { AdminHead } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/product-form";
import { readCatalogue } from "@/lib/catalogue";

export const metadata = { title: "Edit product" };
export default async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[slug]">) {
  const [{ slug }, { created }, cat] = await Promise.all([params, searchParams, readCatalogue()]);
  const product = cat.products.find((p) => p.slug === slug);
  if (!product) notFound();
  return (
    <>
      <AdminHead title={product.name} back={{ href: "/admin/products", label: "Products" }} />
      {created && <p role="status" className="mb-5 font-semibold text-green">Added.</p>}
      {product.notes.length > 0 && <div className="mb-5 border-l-4 border-signal bg-white p-5 text-sm"><p className="font-bold">To confirm</p><ul className="mt-1 list-disc pl-5">{product.notes.map((n) => <li key={n}>{n}</li>)}</ul></div>}
      <ProductForm cat={cat} product={product} />
    </>
  );
}
