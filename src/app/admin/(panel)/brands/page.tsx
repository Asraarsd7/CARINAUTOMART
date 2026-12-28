import { AField, ActionForm, Check, SaveBar } from "@/components/admin/form";
import { ImagesField } from "@/components/admin/images";
import { AdminHead, Panel } from "@/components/admin/parts";
import { readCatalogue } from "@/lib/catalogue";
import { plural } from "@/lib/format";
import type { Brand } from "@/lib/types";
import { deleteBrand, saveBrand } from "../../actions";

export const metadata = { title: "Brands" };
const Fields = ({ b }: { b?: Brand }) => (
  <><AField label="Name" name="name" required defaultValue={b?.name} />
    <Check label="We are an authorised dealer" name="authorisedDealer" defaultChecked={b?.authorisedDealer} hint="Tick only if you hold the brand's letter. Shoppers see this claim." />
    <ImagesField name="logo" single initial={b?.logo ? [{ ...b.logo, kind: "cutout", alt: b.name }] : []} /></>
);
export default async function Brands() {
  const { brands, products } = await readCatalogue();
  return (
    <>
      <AdminHead title="Brands" />
      <div className="grid items-start gap-5 md:grid-cols-2">
        <Panel title="Add a brand"><ActionForm key={brands.length} action={saveBrand} className="grid gap-4"><Fields /><SaveBar label="Add brand" /></ActionForm></Panel>
        {brands.map((b) => {
          const n = products.filter((p) => p.brand === b.name).length;
          return (
            <Panel key={b.slug} title={b.name} hint={plural(n, "product")}>
              <ActionForm action={saveBrand} className="grid gap-4"><input type="hidden" name="slug" value={b.slug} /><Fields b={b} /><SaveBar /></ActionForm>
              {!n && <ActionForm action={deleteBrand} confirm={`Delete the brand ${b.name}?`} className="mt-3"><input type="hidden" name="slug" value={b.slug} /><SaveBar label="Delete" tone="btn-line" /></ActionForm>}
            </Panel>
          );
        })}
      </div>
    </>
  );
}
