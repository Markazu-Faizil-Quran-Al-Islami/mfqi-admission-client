"use server";

// Users (super admin only; docs/02 → "Other admin screens"): invite, change role, disable or
// enable, remove. A member cannot change their own role or remove themself. The staff table is
// changed as the super admin (RLS and the staff trigger: at least one active super admin stays,
// every change logged); the Auth account itself (invitation, ban, deletion) needs the secret key.
// A disabled member loses access at once: requireStaff reads is_active on every request, and the
// ban ends their sessions at the next refresh.
import { type FormState, str } from "@/lib/admin/forms";
import { ROLES, type Role } from "@/lib/admin/permissions";
import { staffFor } from "@/lib/admin/staff-action";
import { admin as words } from "@/lib/content";
import { siteUrl } from "@/lib/site-url";
import { secretClient } from "@/lib/supabase/secret";

const w = words;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f-]{36}$/;
const lastSuper = (code?: string) => (code === "23514" ? { message: w.users.last_super } : { message: w.common.failed });

export async function inviteUser(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("users");
  if ("denied" in r) return { message: r.denied };
  const name = str(data, "full_name").trim();
  const email = str(data, "email").trim().toLowerCase();
  const role = str(data, "role") as Role;
  if (name.length < 2 || name.length > 100) return { message: w.account.name_invalid, field: "full_name" };
  if (!EMAIL.test(email) || email.length > 200) return { message: w.users.email_invalid, field: "email" };
  if (!ROLES.includes(role)) return { message: w.common.required, field: "role" };

  const secret = secretClient();
  if (!secret) return { message: w.common.failed };
  const { data: invited, error } = await secret.auth.admin.inviteUserByEmail(email, {
    data: { full_name: name },
    redirectTo: new URL("/admin/auth/confirm", siteUrl).toString(),
  });
  if (error || !invited.user) {
    return error?.code === "email_exists" || error?.status === 422 ? { message: w.users.exists, field: "email" } : { message: w.common.failed };
  }
  const { error: staffError } = await r.ctx.supabase.from("staff").insert({
    user_id: invited.user.id,
    full_name: name,
    role,
    is_active: true,
    added_by: r.ctx.userId,
  });
  if (staffError) {
    // Already on the team: the invitation was only sent again (a member who has not yet
    // followed the first link). Their account and row stay as they are.
    if (staffError.code === "23505") return { ok: true, message: w.users.invited };
    await secret.auth.admin.deleteUser(invited.user.id);
    return { message: w.common.failed };
  }
  await r.ctx.supabase.rpc("log_event", { p_action: "member_invited", p_detail: { member: invited.user.id } });
  return { ok: true, message: w.users.invited };
}

export async function changeRole(userId: string, role: Role): Promise<FormState> {
  const r = await staffFor("users");
  if ("denied" in r) return { message: r.denied };
  if (!UUID.test(userId) || userId === r.ctx.userId || !ROLES.includes(role)) return { message: w.common.failed };
  const { error } = await r.ctx.supabase.from("staff").update({ role }).eq("user_id", userId);
  if (error) return lastSuper(error.code);
  return { ok: true, message: w.common.saved };
}

export async function setUserActive(userId: string, active: boolean): Promise<FormState> {
  const r = await staffFor("users");
  if ("denied" in r) return { message: r.denied };
  if (!UUID.test(userId) || userId === r.ctx.userId) return { message: w.common.failed };
  const { error } = await r.ctx.supabase.from("staff").update({ is_active: active }).eq("user_id", userId);
  if (error) return lastSuper(error.code);
  // About a hundred years: Supabase has no "forever"; enabling lifts it.
  await secretClient()?.auth.admin.updateUserById(userId, { ban_duration: active ? "none" : "876000h" });
  return { ok: true, message: w.common.saved };
}

export async function removeUser(userId: string): Promise<FormState> {
  const r = await staffFor("users");
  if ("denied" in r) return { message: r.denied };
  if (!UUID.test(userId) || userId === r.ctx.userId) return { message: w.common.failed };
  const { error } = await r.ctx.supabase.from("staff").delete().eq("user_id", userId);
  if (error) return lastSuper(error.code);
  await secretClient()?.auth.admin.deleteUser(userId);
  return { ok: true, message: w.common.saved };
}
