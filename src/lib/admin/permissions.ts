// Who may do what (docs/01-PROJECT.md → "Roles"). One table, used by the sidebar, every admin
// page and every Server Action; the database enforces the same rules through RLS and triggers.
export type Role = "super_admin" | "admin" | "examiner";

export const PERMISSIONS = {
  /** See the dashboard and applications */
  view: ["super_admin", "admin", "examiner"],
  /** Schedule exams, send emails, WhatsApp button, notes */
  contact: ["super_admin", "admin"],
  /** Mark absent, enter marks and result */
  results: ["super_admin", "admin", "examiner"],
  /** Publish results, confirm enrolment, cancel, restore */
  manage: ["super_admin", "admin"],
  /** Open or close registration, settings, departments and classes */
  settings: ["super_admin", "admin"],
  /** Email log */
  email_log: ["super_admin", "admin"],
  /** CSV export */
  export: ["super_admin"],
  /** Delete an application */
  delete: ["super_admin"],
  /** Cancel an already enrolled student */
  cancel_admitted: ["super_admin"],
  /** Add or remove users, change roles */
  users: ["super_admin"],
  /** Audit log, switch the MFA rule */
  audit: ["super_admin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export const can = (role: Role, permission: Permission): boolean =>
  (PERMISSIONS[permission] as readonly Role[]).includes(role);

export const ROLES: Role[] = ["super_admin", "admin", "examiner"];
