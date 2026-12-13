// /admin/users (super admin; docs/02 → "Other admin screens"). The team from the staff table
// (RLS), their email addresses and authenticator state from Supabase Auth (the secret key).
import { Suspense } from "react";

import { NoPermission } from "@/components/admin/no-permission";
import { type Member, UsersScreen } from "@/components/admin/users-screen";
import { Skeleton } from "@/components/ui/skeleton";
import { fieldWords } from "@/lib/admin/field-words";
import { requireStaff } from "@/lib/admin/guard";
import { can, type Role } from "@/lib/admin/permissions";
import { admin, messages } from "@/lib/content";
import { secretClient } from "@/lib/supabase/secret";

export const metadata = { title: admin.users.title };

async function Users() {
  const ctx = await requireStaff();
  if (!can(ctx.role, "users")) return <NoPermission />;
  const { data: staff } = await ctx.supabase.from("staff").select("user_id, full_name, role, is_active").order("created_at");
  const auth = new Map<string, { email: string; mfa: boolean }>();
  const secret = secretClient();
  if (secret) {
    const { data } = await secret.auth.admin.listUsers({ perPage: 1000 });
    for (const u of data?.users ?? []) {
      auth.set(u.id, { email: u.email ?? "", mfa: (u.factors ?? []).some((f) => f.status === "verified") });
    }
  }
  const members: Member[] = (staff ?? []).map((s) => ({
    id: s.user_id,
    name: s.full_name,
    role: s.role as Role,
    active: s.is_active,
    email: auth.get(s.user_id)?.email ?? "",
    mfa: auth.get(s.user_id)?.mfa ?? false,
    self: s.user_id === ctx.userId,
  }));
  const w = admin.users;
  return (
    <>
      {/* The top bar shows the title; the heading is for screen readers and the outline. */}
      <h1 className="sr-only">{w.title}</h1>
      <p className="text-md text-muted">{w.intro}</p>
      <UsersScreen
        members={members}
        field={fieldWords}
        w={{
          ...w,
          roles: messages.role_labels as Record<Role, string>,
          role_help: w.role_help as Record<Role, string>,
          mfa_on: admin.account.authenticator_on,
          cancel: admin.common.cancel,
          close: admin.common.close,
        }}
      />
    </>
  );
}

export default function UsersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Users />
    </Suspense>
  );
}
