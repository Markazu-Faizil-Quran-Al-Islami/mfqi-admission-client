// The start of every admin Server Action after sign-in: requireStaff() (session, active member,
// aal2, time limits), then the role's permission. Answers a message instead of throwing when the
// role is not allowed, so the screen can say so.
import "server-only";

import { admin as words } from "@/lib/content";

import { requireStaff, type StaffContext } from "./guard";
import { can, type Permission } from "./permissions";

export async function staffFor(permission: Permission): Promise<{ ctx: StaffContext } | { denied: string }> {
  const ctx = await requireStaff();
  if (!can(ctx.role, permission)) return { denied: words.common.no_permission_body };
  return { ctx };
}
