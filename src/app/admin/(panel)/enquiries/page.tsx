import { AArea, AField, ActionForm, SaveBar } from "@/components/admin/form";
import { AdminHead, Pager, Tabs } from "@/components/admin/parts";
import { adminCounts, listEnquiries, PAGE } from "@/lib/admin-data";
import { formatDateTime, formatPhone } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import type { Enquiry } from "@/lib/types";
import { updateEnquiry } from "../../actions";

export const metadata = { title: "Enquiries" };
const KIND: Record<Enquiry["kind"], string> = { product: "Product question", service: "Service booking", callback: "Call back", return: "Return or problem", general: "Message" };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export default async function Enquiries({ searchParams }: PageProps<"/admin/enquiries">) {
  const sp = await searchParams, view = (["new", "in_progress", "closed"].includes(one(sp.view)) ? one(sp.view) : "new") as Enquiry["status"], page = Math.max(1, Math.floor(Number(one(sp.page))) || 1);
  const [list, n] = await Promise.all([listEnquiries(view, page), adminCounts()]);
  const totals = { new: n.newEnquiries, in_progress: n.openEnquiries, closed: n.closedEnquiries };
  return (
    <>
      <AdminHead title="Enquiries" />
      <Tabs base="/admin/enquiries" param="view" current={view} options={[["new", "New", totals.new], ["in_progress", "In progress", totals.in_progress], ["closed", "Closed", totals.closed]]} />
      <ul className="grid gap-4">
        {list.map((e) => (
          <li key={e.id} className="grid gap-6 rounded-sm border border-line bg-white p-5 lg:grid-cols-[1fr_20rem] lg:p-7">
            <div className="min-w-0 text-sm">
              <p className="text-steel">{KIND[e.kind]}, {formatDateTime(e.createdAt)}</p>
              <h2 className="wide-sm mt-1 text-lg">{e.name}</h2>
              {e.subject && <p className="mt-2 font-semibold">{e.subject}</p>}{e.vehicle && <p>Car: {e.vehicle}</p>}
              {e.message && <p className="mt-3 max-w-prose text-base whitespace-pre-line [overflow-wrap:anywhere]">{e.message}</p>}
              <div className="mt-5 flex flex-wrap gap-3"><a className="btn btn-ink" href={`tel:+91${e.phone}`}>Call {formatPhone(e.phone)}</a><a className="btn btn-line" href={waLink(e.phone, `Hello ${e.name}, this is Car In Automart. `)} target="_blank" rel="noopener">WhatsApp</a>{e.email && <a className="btn btn-line" href={`mailto:${e.email}`}>Email</a>}</div>
            </div>
            <ActionForm action={updateEnquiry} className="grid content-start gap-4"><input type="hidden" name="id" value={e.id} />
              <AField label="Status" name="status" required defaultValue={e.status}><option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option></AField>
              <AArea label="Private note" name="adminNote" rows={2} defaultValue={e.adminNote ?? ""} /><SaveBar tone="btn-line" /></ActionForm>
          </li>
        ))}
        {!list.length && <li className="rounded-sm border border-line bg-white p-8 text-sm">{view === "new" ? "No new enquiries. Messages from the website appear here." : "None."}</li>}
      </ul>
      <Pager page={page} pages={Math.ceil(totals[view] / PAGE)} href={(p) => `/admin/enquiries?view=${view}&page=${p}`} />
    </>
  );
}
