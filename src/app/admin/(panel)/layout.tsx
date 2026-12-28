import Image from "next/image";
import Link from "next/link";
import { AdminNav } from "@/components/admin/nav";
import { NeedsDb } from "@/components/admin/parts";
import photos from "@/data/site-photos.json";
import { requireAdmin } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { adminCounts } from "@/lib/admin-data";
import { signOut } from "../actions";

export const dynamic = "force-dynamic";
export default async function Panel({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const counts = await adminCounts();
  return (
    <div className="min-h-dvh bg-concrete lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="on-dark bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-4">
        <div className="flex items-center justify-between gap-4 px-4 py-3 lg:px-0 lg:pb-7"><Link href="/admin" className="rounded-sm bg-white px-2 py-1"><Image src={photos.logo.src} width={photos.logo.width} height={photos.logo.height} alt="Shop admin home" className="h-8 w-auto" /></Link>
          <div className="flex gap-4 text-sm lg:hidden"><Link className="inline-flex min-h-11 items-center" href="/">View shop</Link><form action={signOut}><button className="min-h-11">Sign out</button></form></div></div>
        <div className="px-2 pb-2 lg:grow lg:p-0"><AdminNav counts={{ "/admin/orders": counts.toSend, "/admin/enquiries": counts.newEnquiries }} /></div>
        <div className="hidden border-t border-white/20 px-3.5 pt-3 text-sm lg:block"><Link className="flex min-h-11 items-center hover:underline" href="/">View shop</Link><form action={signOut}><button className="min-h-11 hover:underline">Sign out</button></form></div>
      </header>
      <main className="min-w-0 p-4 py-7 sm:p-8 lg:p-10"><div className="mx-auto max-w-6xl">{!hasDb() && <div className="mb-8"><NeedsDb /></div>}{children}</div></main>
    </div>
  );
}
