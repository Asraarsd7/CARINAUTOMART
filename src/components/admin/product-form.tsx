import Link from "next/link";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { RANGES } from "@/lib/catalogue-query";
import type { Catalogue, Product } from "@/lib/types";
import { AArea, AField, ActionForm, Check, SaveBar } from "./form";
import { ImagesField } from "./images";
import { Panel } from "./parts";
import { Rows } from "./rows";

export const AvailabilityOptions = () => <><option value="in_stock">In stock</option><option value="enquire">Price on enquiry</option><option value="out_of_stock">Out of stock</option><option value="in_store">In store only</option></>;
export const StatusOptions = () => <><option value="published">In the shop</option><option value="draft">Draft</option></>;

export function ProductForm({ cat, product: p }: { cat: Catalogue; product?: Product }) {
  return (
    <>
      <ActionForm action={saveProduct} className="grid gap-5">
        {p && <input type="hidden" name="slug" value={p.slug} />}
        <Panel title="The product">
          <div className="grid gap-5 sm:grid-cols-2">
            <AField className="sm:col-span-2" label="Full name" name="name" required defaultValue={p?.name} hint={p ? `Its address stays carinautomart.com/shop/${p.slug}, so old links keep working.` : "Used in search and on the product page. The page address is made from it."} />
            <AField label="Short name" name="title" defaultValue={p && p.title !== p.name ? p.title : ""} hint="Shown on product cards. Uses the full name if blank." />
            <AField label="Made for, or size" name="variant" defaultValue={p?.variant ?? ""} hint="For products sold one per car, like “Hyundai Creta”" />
            <AField label="Category" name="category" required defaultValue={p?.category ?? ""}><option value="">Choose</option>{cat.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</AField>
            <AField label="Brand" name="brand" defaultValue={p?.brand ?? ""}><option value="">No brand</option>{cat.brands.map((b) => <option key={b.slug}>{b.name}</option>)}</AField>
            <AField label="Type" name="type" defaultValue={p?.type} placeholder="Dual-channel dash cam" />
            <AField label="SKU or model number" name="sku" defaultValue={p?.sku ?? ""} />
            <AField className="sm:col-span-2" label="Part of a range" name="group" defaultValue={p?.group ?? ""} hint="Products in a range show as one card when several are listed together."><option value="">No</option>{Object.entries(RANGES).map(([k, r]) => <option key={k} value={k}>{r.name}</option>)}</AField>
            <div className="sm:col-span-2"><AArea label="Description" name="description" defaultValue={p?.description} rows={5} /></div>
          </div>
        </Panel>
        <Panel title="Price and stock">
          <div className="grid gap-5 sm:grid-cols-2">
            <AField label="Price in rupees, with GST" name="price" inputMode="numeric" defaultValue={p?.price ?? ""} hint="Leave blank for “price on enquiry”" />
            <AField label="Availability" name="availability" required defaultValue={p?.availability ?? "in_stock"}><AvailabilityOptions /></AField>
            <AField label="MRP in rupees" name="mrp" inputMode="numeric" defaultValue={p?.mrp ?? ""} />
            <AField label="Number in stock" name="stock" inputMode="numeric" defaultValue={p?.stock ?? ""} hint="Leave blank if you do not count it. Counted stock goes down with each paid order." />
            <Check label="This MRP is printed on the pack" name="mrpVerified" defaultChecked={p?.mrpVerified} hint="Shoppers see the MRP and saving only when this is ticked." />
            <AField label="Place on the home page shelf" name="featured" inputMode="numeric" defaultValue={p?.featured ?? ""} hint="1 comes first. Leave blank to keep it off the shelf." />
          </div>
        </Panel>
        <Panel title="Photos" hint="The first photo is the main one. Describe each one for people who cannot see it."><ImagesField name="images" initial={p?.images ?? []} /></Panel>
        <Panel title="Details">
          <h3 className="mb-2 text-sm font-semibold">Highlights</h3>
          <Rows name="highlights" grid="" addLabel="Add a highlight" columns={[{ key: "text", label: "Highlight", placeholder: "4K front camera" }]} initial={(p?.highlights ?? []).map((text) => ({ text }))} />
          <h3 className="mt-8 mb-2 text-sm font-semibold">Specification</h3>
          <Rows name="specs" grid="sm:grid-cols-[1fr_2fr]" addLabel="Add a row" columns={[{ key: "label", label: "Label", placeholder: "Recording" }, { key: "value", label: "Value", placeholder: "4K front, 1080p rear" }]} initial={(p?.specs ?? []).map(([label, value]) => ({ label, value }))} />
          <h3 className="mt-8 text-sm font-semibold">Shop filters</h3><p className="mb-2 text-xs text-steel">Separate several values with commas. Use the same words on similar products so they filter together.</p>
          <Rows name="facets" grid="sm:grid-cols-[1fr_2fr]" addLabel="Add a filter" columns={[{ key: "name", label: "Filter", placeholder: "Features" }, { key: "values", label: "Values", placeholder: "Wi-Fi, GPS" }]} initial={Object.entries(p?.facets ?? {}).map(([name, v]) => ({ name, values: v.join(", ") }))} />
        </Panel>
        <Panel title="Cars it fits" hint="Shoppers are told “this fits” from this list alone, so add only cars you have confirmed. Leave the years blank only if it fits every year of that model.">
          <Rows name="fitments" grid="grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_6rem_6rem]" addLabel="Add a car" columns={[{ key: "make", label: "Make", placeholder: "Hyundai" }, { key: "model", label: "Model", placeholder: "Creta" }, { key: "listedAs", label: "Name on the pack", className: "max-lg:col-span-2" }, { key: "yearFrom", label: "From year", placeholder: "2020" }, { key: "yearTo", label: "To year", placeholder: "2024" }]}
            initial={(p?.fitments ?? []).map((f) => ({ make: f.make, model: f.model, listedAs: f.listedAs, yearFrom: f.yearFrom?.toString() ?? "", yearTo: f.yearTo?.toString() ?? "" }))} />
          <div className="mt-6"><AField label="Note about fit" name="fitmentNote" defaultValue={p?.fitmentNote ?? ""} /></div>
        </Panel>
        <Panel title="Required on every online listing in India" hint="Consumer law asks online shops to show these. Copy them from the pack.">
          <div className="grid gap-5 sm:grid-cols-2">
            <AField label="Country of origin" name="countryOfOrigin" defaultValue={p?.countryOfOrigin ?? ""} /><AField label="Warranty" name="warranty" defaultValue={p?.warranty ?? ""} placeholder="1 year, manufacturer" />
            <AField className="sm:col-span-2" label="Manufacturer, packer or importer, with address" name="manufacturer" defaultValue={p?.manufacturer ?? ""} />
          </div>
        </Panel>
        <Panel title="Visibility">
          <div className="grid gap-5 sm:grid-cols-2">
            <AField label="Status" name="status" required defaultValue={p?.status ?? "draft"}><StatusOptions /></AField>
            <div className="sm:col-span-2"><AArea label="Things to confirm" name="notes" defaultValue={p?.notes.join("\n")} placeholder="Private. One per line." /></div>
          </div>
        </Panel>
        <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-white px-4 py-3 sm:mx-0 sm:rounded-sm sm:border sm:px-7"><SaveBar label={p ? "Save product" : "Add product"} /></div>
      </ActionForm>
      {p && <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
        {p.status === "published" ? <Link className="link font-semibold" href={`/shop/${p.slug}`}>See it in the shop</Link> : <span>Draft. Shoppers cannot see it.</span>}
        <ActionForm action={deleteProduct} confirm={`Delete ${p.name} for good? To hide it instead, set its status to Draft.`}><input type="hidden" name="slug" value={p.slug} /><SaveBar label="Delete product" tone="btn-line" /></ActionForm>
      </div>}
    </>
  );
}
