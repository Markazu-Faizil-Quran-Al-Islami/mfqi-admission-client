"use server";

// My account: one's own name and password (docs/02 → "Other admin screens"). The authenticator
// is replaced through startEnrollment / confirmEnrollment (./auth.ts).
import { requireStaff } from "@/lib/admin/guard";
import { type FormState, str, strongPassword } from "@/lib/admin/forms";
import { admin as words } from "@/lib/content";

const w = words;

export async function renameMe(_prev: FormState, data: FormData): Promise<FormState> {
  const ctx = await requireStaff();
  const name = str(data, "full_name").trim();
  if (name.length < 2 || name.length > 100) return { message: w.account.name_invalid, field: "full_name" };
  const { error } = await ctx.supabase.rpc("update_my_name", { p_name: name });
  if (error) return { message: w.common.failed };
  return { ok: true, message: w.common.saved };
}

export async function changePassword(_prev: FormState, data: FormData): Promise<FormState> {
  const ctx = await requireStaff();
  const password = str(data, "password");
  if (password !== str(data, "confirm")) return { message: w.set_password.mismatch, field: "confirm" };
  if (!strongPassword(password)) return { message: w.set_password.weak, field: "password" };
  const { error } = await ctx.supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { message: w.set_password.same, field: "password" };
    if (error.code === "weak_password") return { message: w.set_password.weak, field: "password" };
    return { message: w.common.failed };
  }
  await ctx.supabase.rpc("log_event", { p_action: "password_changed" });
  return { ok: true, message: w.account.password_changed };
}
