import { AdminHead } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/product-form";
import { readCatalogue } from "@/lib/catalogue";

export const metadata = { title: "Add a product" };
export default async function NewProduct() {
  return <><AdminHead title="Add a product" back={{ href: "/admin/products", label: "Products" }} /><ProductForm cat={await readCatalogue()} /></>;
}
