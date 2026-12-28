import { AArea, AField, ActionForm, SaveBar } from "@/components/admin/form";
import { AdminHead, Panel } from "@/components/admin/parts";
import { Rows } from "@/components/admin/rows";
import type { SiteSection } from "@/lib/admin-schemas";
import { readSite } from "@/lib/site";
import { saveSite } from "../../actions";

export const metadata = { title: "Shop details" };
const Section = ({ id, title, hint, children, cols }: { id: SiteSection; title: string; hint?: string; children: React.ReactNode; cols?: boolean }) => (
  <Panel title={title} hint={hint}><ActionForm action={saveSite} className={cols ? "grid gap-5 sm:grid-cols-2" : "grid gap-5"}><input type="hidden" name="section" value={id} />{children}<SaveBar className={cols ? "sm:col-span-2" : ""} /></ActionForm></Panel>
);
export default async function Content() {
  const s = await readSite();
  const strings = (rows: object[]) => rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v === null ? "" : String(v)])));
  return (
    <>
      <AdminHead title="Shop details" />
      <div className="grid gap-5">
        <Section id="contact" title="Contact" cols>
          <AField className="sm:col-span-2" label="One-line notice, shown in the shop menu" name="announcement" defaultValue={s.announcement} />
          <AField label="Phone" name="phone" required defaultValue={s.phone} /><AField label="WhatsApp" name="whatsapp" required defaultValue={s.whatsapp} /><AField label="Email" name="email" type="email" required defaultValue={s.email} />
        </Section>
        <Section id="hours" title="Opening hours" hint="The “open now” line follows these, in Indian time." cols>
          <AField label="Monday to Saturday, opens" name="weekdayOpen" type="time" required defaultValue={s.hours.weekday.open} /><AField label="Monday to Saturday, closes" name="weekdayClose" type="time" required defaultValue={s.hours.weekday.close} />
          <AField label="Sunday, opens" name="sundayOpen" type="time" required defaultValue={s.hours.sunday.open} /><AField label="Sunday, closes" name="sundayClose" type="time" required defaultValue={s.hours.sunday.close} />
          <div className="sm:col-span-2"><AArea label="Note" name="note" rows={2} defaultValue={s.hours.note} /></div>
        </Section>
        <Section id="rating" title="Google rating" hint="Copy these from your Google listing, and set the date each time." cols>
          <AField label="Score out of 5" name="score" required defaultValue={s.rating.score} /><AField label="Number of reviews" name="count" required defaultValue={s.rating.count} /><AField label="Checked on" name="checkedOn" required defaultValue={s.rating.checkedOn} />
        </Section>
        <Section id="reviews" title="Reviews on the site" hint="Copy them word for word from Google. Do not write or tidy them yourself.">
          <Rows name="reviews" grid="sm:grid-cols-3" addLabel="Add a review" initial={strings(s.reviews)} columns={[{ key: "name", label: "Name" }, { key: "date", label: "Date", placeholder: "March 2026" }, { key: "about", label: "About" }, { key: "text", label: "Review", long: true, className: "sm:col-span-3" }]} />
        </Section>
        <Section id="branches" title="Showroom and fitting points">
          <Rows name="branches" grid="sm:grid-cols-2" addLabel="Add a branch" initial={strings(s.branches)} columns={[{ key: "name", label: "Name" }, { key: "city", label: "City" }, { key: "kind", label: "Kind", options: ["Showroom", "Fitting point"] }, { key: "host", label: "Hosted by, if not us" }, { key: "address", label: "Address", long: true, className: "sm:col-span-2" }, { key: "mapUrl", label: "Google Maps link", className: "sm:col-span-2" }]} />
        </Section>
        <Section id="services" title="Services">
          <Rows name="services" grid="sm:grid-cols-[2fr_1fr]" addLabel="Add a service" initial={strings(s.services)} columns={[{ key: "name", label: "Name" }, { key: "group", label: "Group", options: ["Protect", "Clean", "Repair"] }, { key: "summary", label: "Summary", className: "sm:col-span-2" }]} />
        </Section>
        <Section id="faqs" title="Questions and answers">
          <Rows name="faqs" grid="sm:grid-cols-[1fr_3fr]" addLabel="Add a question" initial={strings(s.faqs)} columns={[{ key: "topic", label: "Topic" }, { key: "q", label: "Question" }, { key: "a", label: "Answer", long: true, className: "sm:col-span-2" }]} />
        </Section>
      </div>
    </>
  );
}
