"use server";

// Settings (docs/02-SITE-STRUCTURE.md → "Other admin screens"): the registration switch with its
// closed message and phones, the session, exam defaults, departments and classes, the MFA rule.
// Every change the public pages read calls updateTag("public-config"), so /apply follows at once
// (no redeploy). The database checks the role again (RLS) and logs every change (triggers).
import { updateTag } from "next/cache";

import { type FormState, str } from "@/lib/admin/forms";
import { staffFor } from "@/lib/admin/staff-action";
import { normalizeMobile } from "@/lib/bn";
import { toEn } from "@/lib/digits";
import { admin as words } from "@/lib/content";

const w = words;
const fail = (error: { code?: string } | null): FormState =>
  error?.code === "23505" ? { message: w.settings.duplicate } : error?.code === "23503" ? { message: w.settings.in_use } : { message: w.common.failed };
const tooLong = (max: number) => w.common.too_long.replace("{max}", String(max));

export async function setRegistration(open: boolean): Promise<FormState> {
  const r = await staffFor("settings");
  if ("denied" in r) return { message: r.denied };
  const { error } = await r.ctx.supabase.from("settings").update({ registration_open: open }).eq("id", true);
  if (error) return fail(error);
  updateTag("public-config");
  return { ok: true, message: open ? w.settings.opened : w.settings.closed };
}

export async function saveRegistrationText(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("settings");
  if ("denied" in r) return { message: r.denied };
  const message = str(data, "closed_message").trim();
  if (!message) return { message: w.common.required, field: "closed_message" };
  if (message.length > 500) return { message: tooLong(500), field: "closed_message" };
  const lines = str(data, "contact_phones").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const phones = lines.map((l) => normalizeMobile(l));
  if (lines.length === 0 || lines.length > 6 || phones.some((p) => !p)) return { message: w.settings.phone_invalid, field: "contact_phones" };
  const { error } = await r.ctx.supabase
    .from("settings")
    .update({ closed_message: message, contact_phones: phones as string[] })
    .eq("id", true);
  if (error) return fail(error);
  updateTag("public-config");
  return { ok: true, message: w.common.saved };
}

export async function saveSession(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("settings");
  if ("denied" in r) return { message: r.denied };
  const label = str(data, "session_label").trim();
  if (!label) return { message: w.common.required, field: "session_label" };
  if (label.length > 60) return { message: tooLong(60), field: "session_label" };
  const { error } = await r.ctx.supabase.from("settings").update({ session_label: label }).eq("id", true);
  if (error) return fail(error);
  updateTag("public-config");
  return { ok: true, message: w.common.saved };
}

export async function saveExamDefaults(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("settings");
  if ("denied" in r) return { message: r.denied };
  const venue = str(data, "exam_venue").trim();
  const time = str(data, "exam_time").trim();
  const total = Number(toEn(str(data, "total_marks")));
  const days = Number(toEn(str(data, "admission_deadline_days")));
  if (venue.length > 200) return { message: tooLong(200), field: "exam_venue" };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return { message: w.common.required, field: "exam_time" };
  if (!Number.isFinite(total) || total <= 0 || total > 1000) return { message: w.settings.number_invalid.replace("{max}", "১০০০"), field: "total_marks" };
  if (!Number.isInteger(days) || days < 1 || days > 90) return { message: w.settings.number_invalid.replace("{max}", "৯০"), field: "admission_deadline_days" };
  const { error } = await r.ctx.supabase
    .from("settings")
    .update({ exam_venue: venue, exam_time: time, total_marks: total, admission_deadline_days: days })
    .eq("id", true);
  if (error) return fail(error);
  return { ok: true, message: w.common.saved };
}

export async function setMfaRule(required: boolean): Promise<FormState> {
  const r = await staffFor("audit");
  if ("denied" in r) return { message: r.denied };
  const { error } = await r.ctx.supabase.from("settings").update({ mfa_required: required }).eq("id", true);
  if (error) return fail(error);
  return { ok: true, message: required ? w.settings.mfa_on : w.settings.mfa_off };
}

// Departments and classes ---------------------------------------------------------------------

type Table = "departments" | "class_levels";
const tableOf = (kind: string): Table | null => (kind === "department" ? "departments" : kind === "class" ? "class_levels" : null);
const UUID = /^[0-9a-f-]{36}$/;

function nameOf(data: FormData): string | FormState {
  const name = str(data, "name").trim();
  if (!name) return { message: w.common.required, field: "name" };
  if (name.length > 80) return { message: tooLong(80), field: "name" };
  return name;
}

export async function addItem(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("settings");
  if ("denied" in r) return { message: r.denied };
  const table = tableOf(str(data, "kind"));
  const name = nameOf(data);
  if (!table) return { message: w.common.failed };
  if (typeof name !== "string") return name;
  const departmentId = str(data, "department_id");
  if (table === "class_levels" && !UUID.test(departmentId)) return { message: w.common.failed };

  const supabase = r.ctx.supabase;
  const { data: rows } =
    table === "departments"
      ? await supabase.from("departments").select("sort_order").order("sort_order", { ascending: false }).limit(1)
      : await supabase.from("class_levels").select("sort_order").eq("department_id", departmentId).order("sort_order", { ascending: false }).limit(1);
  const sort_order = ((rows?.[0]?.sort_order as number | undefined) ?? 0) + 1;
  const { error } =
    table === "departments"
      ? await supabase.from("departments").insert({ name, sort_order, is_active: true })
      : await supabase.from("class_levels").insert({ name, sort_order, is_active: true, department_id: departmentId });
  if (error) return fail(error);
  updateTag("public-config");
  return { ok: true, message: w.common.saved };
}

export async function renameItem(_prev: FormState, data: FormData): Promise<FormState> {
  const r = await staffFor("settings");
  if ("denied" in r) return { message: r.denied };
  const table = tableOf(str(data, "kind"));
  const id = str(data, "id");
  const name = nameOf(data);
  if (!table || !UUID.test(id)) return { message: w.common.failed };
  if (typeof name !== "string") return name;
  const { error } = await r.ctx.supabase.from(table).update({ name }).eq("id", id);
  if (error) return fail(error);
  updateTag("public-config");
  return { ok: true, message: w.common.saved };
}

export async function setItemActive(kind: string, id: string, active: boolean): Promise<FormState> {
  const r = await staffFor("settings");
  if ("denied" in r) return { message: r.denied };
  const table = tableOf(kind);
  if (!table || !UUID.test(id)) return { message: w.common.failed };
  const { error } = await r.ctx.supabase.from(table).update({ is_active: active }).eq("id", id);
  if (error) return fail(error);
  updateTag("public-config");
  return { ok: true, message: w.common.saved };
}

/** Swaps an item with its neighbour above or below (in its department, for a class). */
export async function moveItem(kind: string, id: string, direction: "up" | "down"): Promise<FormState> {
  const r = await staffFor("settings");
  if ("denied" in r) return { message: r.denied };
  const table = tableOf(kind);
  if (!table || !UUID.test(id)) return { message: w.common.failed };
  const supabase = r.ctx.supabase;
  const { data: me } = await supabase.from(table).select("*").eq("id", id).single();
  if (!me) return { message: w.common.failed };
  const row = me as { sort_order: number; department_id?: string };
  const base =
    table === "class_levels"
      ? supabase.from("class_levels").select("id, sort_order").eq("department_id", row.department_id as string)
      : supabase.from("departments").select("id, sort_order");
  const { data: other } = await (direction === "up"
    ? base.lt("sort_order", row.sort_order).order("sort_order", { ascending: false })
    : base.gt("sort_order", row.sort_order).order("sort_order", { ascending: true })
  ).limit(1);
  const neighbour = other?.[0] as { id: string; sort_order: number } | undefined;
  if (!neighbour) return { ok: true };
  const a = await supabase.from(table).update({ sort_order: neighbour.sort_order }).eq("id", id);
  const b = await supabase.from(table).update({ sort_order: row.sort_order }).eq("id", neighbour.id);
  if (a.error || b.error) return fail(a.error ?? b.error);
  updateTag("public-config");
  return { ok: true };
}

export async function deleteItem(kind: string, id: string): Promise<FormState> {
  const r = await staffFor("settings");
  if ("denied" in r) return { message: r.denied };
  const table = tableOf(kind);
  if (!table || !UUID.test(id)) return { message: w.common.failed };
  const { error } = await r.ctx.supabase.from(table).delete().eq("id", id);
  if (error) return fail(error);
  updateTag("public-config");
  return { ok: true, message: w.common.saved };
}
