import { AField, ActionForm, SaveBar } from "@/components/admin/form";
import { AdminHead, Panel } from "@/components/admin/parts";
import { readCatalogue } from "@/lib/catalogue";
import { plural } from "@/lib/format";
import { deleteCategory, saveCategory } from "../../actions";

export const metadata = { title: "Categories" };
export default async function Categories() {
  const { categories, products } = await readCatalogue();
  return (
    <>
      <AdminHead title="Categories" />
      <div className="grid gap-5">
        {categories.map((c) => {
          const n = products.filter((p) => p.category === c.slug).length;
          return (
            <Panel key={c.slug} title={c.name} hint={plural(n, "product")}>
              <ActionForm action={saveCategory} className="grid gap-4 sm:grid-cols-[1fr_8rem]">
                <input type="hidden" name="slug" value={c.slug} />
                <AField label="Name" name="name" required defaultValue={c.name} /><AField label="Order" name="position" required inputMode="numeric" defaultValue={c.position} />
                <AField className="sm:col-span-2" label="Introduction" name="blurb" defaultValue={c.blurb} /><SaveBar />
              </ActionForm>
              {!n && <ActionForm action={deleteCategory} confirm={`Delete the category ${c.name}?`} className="mt-3"><input type="hidden" name="slug" value={c.slug} /><SaveBar label="Delete" tone="btn-line" /></ActionForm>}
            </Panel>
          );
        })}
        <Panel title="Add a category" hint="It appears in the shop once it has a product.">
          <ActionForm key={categories.length} action={saveCategory} className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <AField label="Name" name="name" required /><AField label="Order" name="position" required inputMode="numeric" defaultValue={categories.length + 1} />
            <AField className="sm:col-span-2" label="Introduction" name="blurb" /><SaveBar label="Add category" />
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
