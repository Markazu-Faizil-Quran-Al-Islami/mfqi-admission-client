// The applications list's controls (docs/02 → "Applications list"): the status tabs with their
// counts, the search and the filters, the count line and the pages. Plain links and a GET form:
// the filters live in the URL and work without JavaScript. A Server Component.
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon, SlidersHorizontalIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button-variants";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { toBn } from "@/lib/digits";
import { hasFilters, LIST_STATUSES, listHref, PAGE_SIZES, type ListFilter } from "@/lib/admin/list-filter";
import type { AdminWords } from "@/lib/admin/words";
import { cn } from "@/lib/utils";

type Words = AdminWords["applications"];
export type Option = { value: string; label: string };
export type ClassGroup = { label: string; options: Option[] };

export function StatusTabs({ f, all, tabs, words }: { f: ListFilter; all: number; tabs: Record<string, number>; words: Words }) {
  const items = [{ key: undefined, label: words.tabs.all, n: all }, ...LIST_STATUSES.map((s) => ({ key: s, label: words.tabs[s], n: tabs[s] ?? 0 }))];
  return (
    <nav aria-label={words.tabs_label} className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex min-w-max gap-1 border-b border-line">
        {items.map((t) => {
          const current = f.status === t.key;
          return (
            <li key={t.key ?? "all"}>
              <Link
                href={listHref(f, { status: t.key, page: undefined })}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "-mb-px flex min-h-12 items-center gap-2 border-b-2 px-3 text-md whitespace-nowrap",
                  current ? "border-selected font-semibold text-heading" : "border-transparent text-muted hover:text-heading",
                )}
              >
                {t.label}
                <span className={cn("rounded-full px-2 text-sm tabular-nums", current ? "bg-selected text-on-selected" : "bg-surface-muted text-body")}>{toBn(t.n)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function FilterForm({
  f,
  words,
  departments,
  classes,
  typeOptions,
  residencyOptions,
}: {
  f: ListFilter;
  words: Words;
  departments: Option[];
  classes: ClassGroup[];
  typeOptions: Option[];
  residencyOptions: Option[];
}) {
  const label = "text-sm font-medium text-heading";
  const select = (name: keyof ListFilter, title: string, options: Option[], value?: string) => (
    <label className="flex flex-col gap-1.5">
      <span className={label}>{title}</span>
      <NativeSelect name={name} defaultValue={value ?? ""}>
        <option value="">{words.any}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
  const date = (name: keyof ListFilter, title: string, value?: string) => (
    <label className="flex flex-col gap-1.5">
      <span className={label}>{title}</span>
      <Input type="date" name={name} defaultValue={value ?? ""} />
    </label>
  );
  return (
    <form action="/admin/applications" method="get" role="search" className="flex flex-col gap-3 rounded-lg bg-surface p-4 ring-1 ring-line">
      {f.status && <input type="hidden" name="status" value={f.status} />}
      {f.size !== 25 && <input type="hidden" name="size" value={f.size} />}
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <label className="flex flex-1 flex-col gap-1.5">
          <span className={label}>{words.search_label}</span>
          <Input type="search" name="q" defaultValue={f.q ?? ""} placeholder={words.search_placeholder} maxLength={100} enterKeyHint="search" />
        </label>
        <button type="submit" className={buttonVariants({ variant: "primary" })}>
          <SearchIcon aria-hidden />
          {words.apply}
        </button>
      </div>
      <details open={hasFilters({ ...f, q: undefined }) || undefined}>
        <summary className="flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-md text-md font-semibold text-heading">
          <SlidersHorizontalIcon aria-hidden className="size-4" />
          {words.filters_toggle}
        </summary>
        <div className="grid gap-3 pt-3 md:grid-cols-2 lg:grid-cols-4">
          {select("department", words.filter_department, departments, f.department)}
          <label className="flex flex-col gap-1.5">
            <span className={label}>{words.filter_class}</span>
            <NativeSelect name="class" defaultValue={f.class ?? ""}>
              <option value="">{words.any}</option>
              {classes.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </NativeSelect>
          </label>
          {select("type", words.filter_type, typeOptions, f.type)}
          {select("residency", words.filter_residency, residencyOptions, f.residency)}
          {date("from", words.filter_from, f.from)}
          {date("to", words.filter_to, f.to)}
          {date("exam_date", words.filter_exam_date, f.exam_date)}
          {select("published", words.filter_published, [
            { value: "yes", label: words.published_yes },
            { value: "no", label: words.published_no },
          ], f.published)}
        </div>
        <div className="flex flex-wrap gap-3 pt-3">
          <button type="submit" className={buttonVariants({ variant: "outline", size: "sm" })}>
            {words.apply}
          </button>
          {hasFilters(f) && (
            <Link href={listHref({ page: 1, size: f.size, status: f.status })} className={buttonVariants({ variant: "ghost", size: "sm" })}>
              {words.clear}
            </Link>
          )}
        </div>
      </details>
    </form>
  );
}

export function Pager({ f, total, words }: { f: ListFilter; total: number; words: Words }) {
  const pages = Math.max(1, Math.ceil(total / f.size));
  const from = total ? (f.page - 1) * f.size + 1 : 0;
  const to = Math.min(total, f.page * f.size);
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <p className="text-md text-muted">
        {words.count_line.replace("{total}", toBn(total)).replace("{from}", toBn(from)).replace("{to}", toBn(to))}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">{words.per_page}</span>
        {PAGE_SIZES.map((n) => (
          <Link
            key={n}
            href={listHref(f, { size: n, page: undefined })}
            aria-current={f.size === n ? "true" : undefined}
            className={cn(buttonVariants({ variant: f.size === n ? "outline" : "ghost", size: "sm" }), "min-w-12 tabular-nums")}
          >
            {toBn(n)}
          </Link>
        ))}
      </div>
      {pages > 1 && (
        <nav aria-label={words.pagination} className="flex items-center gap-2">
          {f.page > 1 ? (
            <Link href={listHref(f, { page: f.page - 1 })} className={buttonVariants({ variant: "outline", size: "sm" })} rel="prev">
              <ChevronLeftIcon aria-hidden className="rtl:rotate-180" />
              {words.prev}
            </Link>
          ) : null}
          <span className="px-2 text-md text-body tabular-nums">{words.page_of.replace("{page}", toBn(f.page)).replace("{pages}", toBn(pages))}</span>
          {f.page < pages ? (
            <Link href={listHref(f, { page: f.page + 1 })} className={buttonVariants({ variant: "outline", size: "sm" })} rel="next">
              {words.next}
              <ChevronRightIcon aria-hidden className="rtl:rotate-180" />
            </Link>
          ) : null}
        </nav>
      )}
    </div>
  );
}
