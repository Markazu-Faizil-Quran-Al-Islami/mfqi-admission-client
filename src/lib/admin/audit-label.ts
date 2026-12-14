// One audit row as Bengali words (content/admin.json → audit_actions), for the dashboard's
// recent activity, the audit log screen and the profile's history.
import "server-only";

import { toBn } from "@/lib/bn";
import { admin, messages } from "@/lib/content";

const statusLabel = (s: string) => messages.status_labels[s as keyof typeof messages.status_labels] ?? s;

export function auditLabel(action: string, detail: Record<string, unknown> | null): string {
  const base = admin.audit_actions[action as keyof typeof admin.audit_actions] ?? action;
  const d = (detail ?? {}) as { from?: unknown; to?: unknown };
  return base.replace("{from}", statusLabel(String(d.from ?? ""))).replace("{to}", statusLabel(String(d.to ?? "")));
}

const num = (v: unknown) => (typeof v === "number" ? toBn(v) : String(v ?? ""));
const role = (r: unknown) => messages.role_labels[String(r) as keyof typeof messages.role_labels] ?? String(r ?? "");

/** The readable part of a row's detail, in Bengali; never raw ids or keys. */
export function auditDetail(action: string, detail: Record<string, unknown> | null): string {
  const d = detail ?? {};
  const t = admin.audit.detail;
  switch (action) {
    case "result_saved":
      return t.marks.replace("{marks}", num(d.marks)).replace("{total}", num(d.total));
    case "role_changed":
      return t.role.replace("{name}", String(d.name ?? "")).replace("{from}", role(d.from)).replace("{to}", role(d.to));
    case "member_added":
    case "member_removed":
    case "member_renamed":
    case "member_enabled":
    case "member_disabled":
      return typeof d.name === "string" ? t.member.replace("{name}", d.name) : "";
    case "email_sent":
      return t.email
        .replace("{kind}", admin.email_kinds[String(d.kind) as keyof typeof admin.email_kinds] ?? String(d.kind ?? ""))
        .replace("{status}", admin.email_status[String(d.status) as keyof typeof admin.email_status] ?? String(d.status ?? ""));
    case "export":
      return typeof d.count === "number" ? t.count.replace("{count}", num(d.count)) : "";
    case "view_list":
    case "view_audit":
      return typeof d.total === "number" ? t.count.replace("{count}", num(d.total)) : "";
    default:
      return "";
  }
}
