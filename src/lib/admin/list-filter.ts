// The applications list's filter (docs/02 → "Applications list": filters live in the URL).
// Pure: parses the URL's search params into a checked filter, gives the database function its
// argument, and builds the links of the tabs and pages. Anything that does not parse is dropped,
// so a hand-edited URL shows the list without that filter instead of an error.
import { toEn } from "@/lib/digits";

export const LIST_STATUSES = ["pending", "exam_scheduled", "passed", "failed", "absent", "admitted", "cancelled"] as const;
export type ListStatus = (typeof LIST_STATUSES)[number];
export const PAGE_SIZES = [25, 50, 100] as const;

export type ListFilter = {
  status?: ListStatus;
  q?: string;
  department?: string;
  class?: string;
  type?: "new" | "old";
  residency?: "residential" | "non_residential";
  from?: string;
  to?: string;
  exam_date?: string;
  published?: "yes" | "no";
  page: number;
  size: (typeof PAGE_SIZES)[number];
};

/** The filter without its page: what "select all matching" and the CSV act on. */
export type MatchFilter = Omit<ListFilter, "page" | "size">;

type Params = Record<string, string | string[] | undefined>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const pick = <T extends string>(v: string | undefined, allowed: readonly T[]) =>
  v && (allowed as readonly string[]).includes(v) ? (v as T) : undefined;
const validDate = (v: string | undefined) => {
  const d = v && toEn(v);
  return d && DATE.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) ? d : undefined;
};

export function parseFilter(sp: Params): ListFilter {
  const page = Number(toEn(one(sp.page) ?? "1"));
  const size = Number(one(sp.size));
  const department = one(sp.department);
  const cls = one(sp.class);
  return {
    status: pick(one(sp.status), LIST_STATUSES),
    q: one(sp.q)?.slice(0, 100),
    department: department && UUID.test(department) ? department.toLowerCase() : undefined,
    class: cls && UUID.test(cls) ? cls.toLowerCase() : undefined,
    type: pick(one(sp.type), ["new", "old"] as const),
    residency: pick(one(sp.residency), ["residential", "non_residential"] as const),
    from: validDate(one(sp.from)),
    to: validDate(one(sp.to)),
    exam_date: validDate(one(sp.exam_date)),
    published: pick(one(sp.published), ["yes", "no"] as const),
    page: Number.isInteger(page) && page >= 1 && page <= 10000 ? page : 1,
    size: (PAGE_SIZES as readonly number[]).includes(size) ? (size as ListFilter["size"]) : 25,
  };
}

/** For ilike: a backslash, % and _ are matched as themselves. */
const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/** The argument of admin_applications() and friends: only the keys that are set. */
export function filterArg(f: Partial<ListFilter> & { ids?: string[] }): { [key: string]: string | number | string[] } {
  const out: { [key: string]: string | number | string[] } = {};
  for (const key of ["status", "department", "class", "type", "residency", "from", "to", "exam_date", "published", "page", "size"] as const) {
    const v = f[key];
    if (v !== undefined) out[key] = v;
  }
  if (f.q) {
    const q = toEn(f.q);
    out.q = escapeLike(q);
    const digits = q.replace(/\D/g, "");
    if (digits.length >= 3) out.q_digits = digits;
  }
  if (f.ids) out.ids = f.ids.filter((id) => UUID.test(id));
  return out;
}

/** The filter without page and size. */
export function matchOf(f: ListFilter): MatchFilter {
  const rest: Partial<ListFilter> = { ...f };
  delete rest.page;
  delete rest.size;
  return rest as MatchFilter;
}

/** A link to the list with this filter, changed by `change` (undefined removes a key). */
export function listHref(f: ListFilter, change: Partial<Record<keyof ListFilter, string | number | undefined>> = {}): string {
  const merged: Record<string, string | number | undefined> = { ...f, ...change };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value === undefined || value === "") continue;
    if (key === "page" && Number(value) === 1) continue;
    if (key === "size" && Number(value) === 25) continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `/admin/applications?${qs}` : "/admin/applications";
}

/** Whether any filter but the tab is set (for the "clear" link and the empty state). */
export const hasFilters = (f: ListFilter) =>
  Boolean(f.q || f.department || f.class || f.type || f.residency || f.from || f.to || f.exam_date || f.published);
