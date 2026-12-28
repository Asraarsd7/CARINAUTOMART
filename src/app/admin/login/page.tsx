import Image from "next/image";
import { redirect } from "next/navigation";
import { AField, ActionForm, SaveBar } from "@/components/admin/form";
import photos from "@/data/site-photos.json";
import { currentAdmin } from "@/lib/auth";
import { env } from "@/lib/env";
import { signIn } from "../actions";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";
export default async function Login() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-concrete p-5">
      <div className="w-full max-w-sm rounded-sm bg-white p-7 sm:p-9">
        <Image src={photos.logo.src} width={photos.logo.width} height={photos.logo.height} alt="Car In Automart" className="h-12 w-auto" preload />
        <h1 className="wide-sm mt-7 text-xl">Sign in to the shop</h1>
        {env.admin ? (
          <ActionForm action={signIn} className="mt-6 grid gap-5">
            <AField label="Email" name="email" type="email" required autoComplete="username" />
            <AField label="Password" name="password" type="password" required autoComplete="current-password" />
            <SaveBar label="Sign in" />
          </ActionForm>
        ) : <p className="mt-4 text-sm">Sign-in is not set up yet. Add ADMIN_EMAIL, ADMIN_PASSWORD_HASH and SESSION_SECRET to the server&rsquo;s environment. The README has the steps.</p>}
      </div>
    </main>
  );
}
