// Shared by proxy.ts and requireStaff. No imports: proxy.ts must not pull server-only modules.
export const SESSION_MAX_MS = 8 * 60 * 60 * 1000;
export const IDLE_MAX_MS = 60 * 60 * 1000;
export const SEEN_COOKIE = "mfqi_admin_seen";
