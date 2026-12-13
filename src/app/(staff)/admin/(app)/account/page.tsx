// /admin/account: every member's own name, password and authenticator.
import { Suspense } from "react";

import { AccountScreen } from "@/components/admin/account-screen";
import { Skeleton } from "@/components/ui/skeleton";
import { roleLabel } from "@/lib/admin/data";
import { fieldWords } from "@/lib/admin/field-words";
import { requireStaff } from "@/lib/admin/guard";
import { admin } from "@/lib/content";

export const metadata = { title: admin.account.title };

async function Account() {
  const ctx = await requireStaff();
  const { data } = await ctx.supabase.auth.mfa.listFactors();
  const has = Boolean(data?.all.some((f) => f.factor_type === "totp" && f.status === "verified"));
  return (
    <>
      {/* The top bar shows the title; the heading is for screen readers and the outline. */}
      <h1 className="sr-only">{admin.account.title}</h1>
      <AccountScreen
        me={{ name: ctx.fullName, email: ctx.email, role: roleLabel(ctx.role) }}
        hasAuthenticator={has}
        w={admin.account}
        pw={admin.set_password}
        enroll={admin.mfa_setup}
        codeLabel={admin.mfa.code}
        common={admin.common}
        field={fieldWords}
      />
    </>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Account />
    </Suspense>
  );
}
