// What the applications screens read, as the signed-in member (RLS decides through the
// security-invoker functions of migration 20261215090000). Photos are shown through 60-second
// signed URLs made with the secret key (docs/06 → "Photos"); nothing here is cached or logged.
import "server-only";

import type { ApplicationRecord } from "@/lib/application-data";
import { secretClient } from "@/lib/supabase/secret";

import type { StaffContext } from "./guard";
import { filterArg, type ListFilter, type MatchFilter } from "./list-filter";

export type ListRow = {
  id: string;
  reg_no: string;
  student_name: string;
  photo_path: string | null;
  department: string;
  class_level: string | null;
  guardian_mobile: string;
  whatsapp: string;
  email: string;
  created_at: string;
  status: string;
  exam_at: string | null;
  exam_venue: string | null;
  exam_notified_at: string | null;
  result_published_at: string | null;
  admission_type: "new" | "old";
  residency: "residential" | "non_residential";
  marks_obtained: number | null;
  total_marks: number | null;
  assigned_class: string | null;
  admission_deadline: string | null;
  admission_no: string | null;
};

export type ListPage = { total: number; all: number; tabs: Record<string, number>; rows: ListRow[] };

/** A full row: every column of public.applications plus the names the function joins in. */
export type FullRow = ApplicationRecord & {
  department_id: string;
  class_level_id: string | null;
  assigned_class_id: string | null;
  exam_notified_at: string | null;
  examined_by: string | null;
  examined_by_name: string | null;
  examined_at: string | null;
  admitted_at: string | null;
  receipt_no: string | null;
  staff_note: string | null;
  updated_at: string;
};

export type HistoryItem =
  | { type: "audit"; at: string; actor: string; action: string; detail: Record<string, unknown> | null }
  | { type: "email"; at: string; actor: string | null; kind: string; status: string; error: string | null };

const EMPTY_PAGE: ListPage = { total: 0, all: 0, tabs: {}, rows: [] };
export const MAX_ROWS = 5000;

export async function loadList(ctx: StaffContext, f: ListFilter): Promise<ListPage | null> {
  const { data, error } = await ctx.supabase.rpc("admin_applications", { p: filterArg(f) });
  if (error) return null;
  return (data as unknown as ListPage) ?? EMPTY_PAGE;
}

export async function loadRows(ctx: StaffContext, p: MatchFilter & { ids?: string[] }): Promise<FullRow[] | null> {
  const { data, error } = await ctx.supabase.rpc("admin_application_rows", { p: filterArg(p) });
  if (error) return null;
  return (data as unknown as FullRow[]) ?? [];
}

export async function loadRow(ctx: StaffContext, id: string): Promise<FullRow | null> {
  const rows = await loadRows(ctx, { ids: [id] });
  return rows?.[0] ?? null;
}

export async function loadIds(ctx: StaffContext, f: MatchFilter & { ids?: string[] }): Promise<string[] | null> {
  const { data, error } = await ctx.supabase.rpc("admin_application_ids", { p: filterArg(f) });
  if (error) return null;
  return (data as unknown as string[]) ?? [];
}

export async function loadHistory(ctx: StaffContext, id: string): Promise<HistoryItem[] | null> {
  const { data, error } = await ctx.supabase.rpc("application_history", { p_id: id });
  if (error) return null;
  return (data as unknown as HistoryItem[]) ?? [];
}

/** Signed URLs for the photos (60 seconds), by path. A photo that cannot be signed is left out. */
export async function signedPhotos(paths: (string | null)[]): Promise<Record<string, string>> {
  const list = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  const secret = secretClient();
  if (!list.length || !secret) return {};
  const bucket = process.env.SUPABASE_PHOTO_BUCKET || "applicant-photos";
  const { data, error } = await secret.storage.from(bucket).createSignedUrls(list, 60);
  if (error || !data) return {};
  const out: Record<string, string> = {};
  for (const item of data) if (item.path && item.signedUrl && !item.error) out[item.path] = item.signedUrl;
  return out;
}

