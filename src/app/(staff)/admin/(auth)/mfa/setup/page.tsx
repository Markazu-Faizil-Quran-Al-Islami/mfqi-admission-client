import { redirect } from "next/navigation";
import { Suspense } from "react";

import { signOut } from "@/actions/admin/auth";
import { EnrollForm } from "@/components/admin/auth-forms";
import { AuthFrame } from "@/components/admin/auth-frame";
import { Spinner } from "@/components/ui/spinner";
import { fieldWords } from "@/lib/admin/field-words";
import { leave, signedIn } from "@/lib/admin/guard";
import { admin } from "@/lib/content";

export const metadata = { title: admin.mfa_setup.title };

async function Gate() {
  const s = await signedIn();
  if (!s) redirect("/admin/login");
  if (!s.access?.is_active) await leave(s.supabase, "no-access");
  const { data } = await s.supabase.auth.mfa.listFactors();
  if (data?.all.some((f) => f.factor_type === "totp" && f.status === "verified")) redirect(s.claims.aal === "aal2" ? "/admin/account" : "/admin/mfa");
  return <EnrollForm words={admin.mfa_setup} codeLabel={admin.mfa.code} field={fieldWords} />;
}

/** /admin/mfa/setup: the first authenticator, while MFA is required (docs/06 → "Staff access"). */
export default function MfaSetupPage() {
  const w = admin.mfa_setup;
  return (
    <AuthFrame title={w.title} intro={w.required_note}>
      <Suspense fallback={<Spinner />}>
        <Gate />
      </Suspense>
      <form action={signOut} className="self-center">
        <button type="submit" className="min-h-11 text-sm text-muted underline underline-offset-4">
          {admin.mfa.other_account}
        </button>
      </form>
    </AuthFrame>
  );
}
