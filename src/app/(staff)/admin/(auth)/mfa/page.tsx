import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { signOut } from "@/actions/admin/auth";
import { CodeForm } from "@/components/admin/auth-forms";
import { AuthFrame } from "@/components/admin/auth-frame";
import { Spinner } from "@/components/ui/spinner";
import { fieldWords } from "@/lib/admin/field-words";
import { leave, signedIn } from "@/lib/admin/guard";
import { admin } from "@/lib/content";

export const metadata = { title: admin.mfa.title };

async function Gate({ searchParams }: { searchParams: Promise<{ then?: string }> }) {
  const then = (await searchParams).then === "password" ? "password" : undefined;
  const s = await signedIn();
  if (!s) redirect("/admin/login");
  if (!s.access?.is_active) await leave(s.supabase, "no-access");
  if (then && s.claims.aal === "aal2") redirect("/admin/set-password");
  if (!then && (s.claims.aal === "aal2" || !s.access?.mfa_required)) redirect("/admin");
  const { data } = await s.supabase.auth.mfa.listFactors();
  if (!data?.all.some((f) => f.factor_type === "totp" && f.status === "verified")) redirect("/admin/mfa/setup");
  return <CodeForm words={admin.mfa} field={fieldWords} then={then} />;
}

/** /admin/mfa: the authenticator's code after the password (aal1 → aal2). */
export default function MfaPage({ searchParams }: { searchParams: Promise<{ then?: string }> }) {
  const w = admin.mfa;
  return (
    <AuthFrame title={w.title} intro={w.intro}>
      <Suspense fallback={<Spinner />}>
        <Gate searchParams={searchParams} />
      </Suspense>
      <form action={signOut} className="self-center">
        <button type="submit" className="min-h-11 text-sm text-muted underline underline-offset-4">
          {w.other_account}
        </button>
      </form>
      <Link href="/" className="sr-only">
        {admin.login.back_home}
      </Link>
    </AuthFrame>
  );
}
