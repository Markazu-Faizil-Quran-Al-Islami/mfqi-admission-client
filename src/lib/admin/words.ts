// The admin's words as types, for the props of Client Components: the strings themselves come
// from content/admin.json through a Server Component (src/lib/content is server-only).
import type adminJson from "../../../content/admin.json";

export type AdminWords = typeof adminJson;
