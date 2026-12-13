"use client";

// The applications list's rows (docs/02 → "Applications list"): a table from tablets up, one
// card per application on phones; a checkbox per row, "select all on this page" and "select all
// N matching the filter"; a bar that stays at the bottom with the count and the bulk actions;
// per row ইমেইল, মেসেজ (WhatsApp) and the details link. Staff who may not contact families see
// the rows without checkboxes or actions.
import { DownloadIcon, EyeIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { exportCsv, idsMatching } from "@/actions/admin/applications";
import type { FieldWords } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { StatusBadge, type DisplayStatus } from "@/components/ui/status-badge";
import { toBn } from "@/lib/digits";
import type { AdminWords } from "@/lib/admin/words";
import { cn } from "@/lib/utils";
import type { WhatsAppVars, WhatsAppWords } from "@/lib/whatsapp";

import { Avatar } from "./avatar";
import { EmailDialog, type EmailDialogWords } from "./email-dialog";
import { ScheduleDialog } from "./schedule-dialog";
import { WhatsAppButton } from "./whatsapp-button";

export type TableRow = {
  id: string;
  reg_no: string;
  student_name: string;
  photo: string | null;
  department: string;
  mobile: string;
  whatsapp: string;
  email: string;
  applied: string;
  exam: string | null;
  status: DisplayStatus;
  status_label: string;
  email_kinds: string[];
  wa: WhatsAppVars;
};

type Words = AdminWords["applications"];

export function ApplicationsTable({
  rows,
  total,
  filter,
  canContact,
  canExport,
  words,
  scheduleWords,
  emailWords,
  whatsapp,
  schedule,
  field,
  empty,
}: {
  rows: TableRow[];
  /** How many applications match the filter and tab (all pages). */
  total: number;
  /** The filter as URL params, for "select all matching" and the CSV. */
  filter: Record<string, string>;
  canContact: boolean;
  canExport: boolean;
  words: Words;
  scheduleWords: AdminWords["schedule"] & { cancel: string; close: string };
  emailWords: EmailDialogWords;
  whatsapp: { words: WhatsAppWords; phones: string };
  schedule: { venue: string; time: string; maxPerMinute: number };
  field: FieldWords;
  empty: string;
}) {
  const selectable = canContact || canExport;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [allMatching, setAllMatching] = useState(false);
  const [busy, start] = useTransition();

  const pageIds = rows.map((r) => r.id);
  const onPage = pageIds.filter((id) => selected.has(id)).length;
  const pageState = onPage === 0 ? false : onPage === pageIds.length ? true : "some";

  const toggle = (id: string, on: boolean) => {
    setAllMatching(false);
    setSelected((s) => {
      const next = new Set(s);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  };
  const togglePage = (on: boolean) => {
    setAllMatching(false);
    setSelected((s) => {
      const next = new Set(s);
      for (const id of pageIds) {
        if (on) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  };
  const clear = () => {
    setSelected(new Set());
    setAllMatching(false);
  };
  const selectMatching = () =>
    start(async () => {
      const ids = await idsMatching(filter);
      if (!ids) {
        toast.error(scheduleWords.stopped);
        return;
      }
      setSelected(new Set(ids));
      setAllMatching(true);
    });
  const download = (input: { ids?: string[]; filter?: Record<string, string> }) =>
    start(async () => {
      const r = await exportCsv(input);
      if (!r.ok || !r.csv || !r.filename) {
        toast.error(r.message, { duration: Infinity });
        return;
      }
      const url = URL.createObjectURL(new Blob([r.csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = r.filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(r.message);
    });

  if (!rows.length) {
    return <p className="rounded-lg bg-surface p-8 text-center text-md text-muted ring-1 ring-line">{empty}</p>;
  }

  const ids = [...selected];
  // compact: icon-only buttons with full accessible names, for the table's one-line rows.
  const actions = (r: TableRow, compact = false) =>
    canContact ? (
      <div className={cn("flex items-center gap-2", compact ? "flex-nowrap" : "flex-wrap")}>
        <EmailDialog id={r.id} email={r.email} kinds={r.email_kinds} words={emailWords} iconLabel={compact ? `${words.action_email}: ${r.student_name}` : undefined} />
        <WhatsAppButton
          id={r.id}
          number={r.whatsapp}
          status={r.status}
          vars={r.wa}
          words={whatsapp.words}
          phones={whatsapp.phones}
          label={words.action_message}
          otherLabel={`${words.action_message}: ${r.student_name}`}
          iconLabel={compact ? `${words.action_message}: ${r.student_name}` : undefined}
        />
        <Link
          href={`/admin/applications/${r.id}`}
          aria-label={words.details_of.replace("{name}", r.student_name)}
          title={compact ? words.details_of.replace("{name}", r.student_name) : undefined}
          className={buttonVariants({ variant: "ghost", size: compact ? "icon" : "sm" })}
        >
          <EyeIcon aria-hidden />
          {!compact && words.action_details}
        </Link>
      </div>
    ) : (
      <Link href={`/admin/applications/${r.id}`} aria-label={words.details_of.replace("{name}", r.student_name)} className={buttonVariants({ variant: "ghost", size: "sm" })}>
        <EyeIcon aria-hidden />
        {words.action_details}
      </Link>
    );

  const rowBox = (r: TableRow) =>
    selectable && (
      <Checkbox
        checked={selected.has(r.id)}
        onCheckedChange={(on) => toggle(r.id, on === true)}
        aria-label={words.select_row.replace("{name}", r.student_name)}
      />
    );

  return (
    <div className="flex flex-col gap-3">
      {selectable && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-md">
          <label className="flex min-h-11 items-center gap-3">
            <Checkbox checked={pageState === true} indeterminate={pageState === "some"} onCheckedChange={(on) => togglePage(on === true)} />
            <span className="text-heading">{words.select_page}</span>
          </label>
          {pageState === true && total > rows.length && !allMatching && (
            <Button variant="ghost" size="sm" loading={busy} onClick={selectMatching}>
              {words.select_all_matching.replace("{count}", toBn(total))}
            </Button>
          )}
          {allMatching && <p className="text-muted">{words.all_matching_selected.replace("{count}", toBn(selected.size))}</p>}
          {canExport && (
            <Button variant="outline" size="sm" loading={busy} onClick={() => download({ filter })} className="ms-auto">
              <DownloadIcon aria-hidden />
              {words.export_filter.replace("{count}", toBn(total))}
            </Button>
          )}
        </div>
      )}

      {/* Phones: one card per application */}
      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((r) => (
          <li key={r.id} className={cn("flex flex-col gap-3 rounded-lg bg-surface p-4 ring-1 ring-line", selected.has(r.id) && "ring-2 ring-selected")}>
            <div className="flex items-start gap-3">
              {selectable && <div className="pt-2.5">{rowBox(r)}</div>}
              <Avatar url={r.photo} name={r.student_name} />
              <div className="min-w-0 flex-1">
                <Link href={`/admin/applications/${r.id}`} className="font-semibold text-heading underline-offset-4 hover:underline">
                  {r.student_name}
                </Link>
                <p dir="ltr" className="text-start text-sm whitespace-nowrap text-muted tabular-nums">{r.reg_no}</p>
                {/* Under the name, so a long name and the badge never squeeze each other. */}
                <StatusBadge status={r.status} label={r.status_label} className="mt-2" />
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
              <dt className="text-muted">{words.columns.department}</dt>
              <dd className="text-body">{r.department}</dd>
              <dt className="text-muted">{words.columns.mobile}</dt>
              <dd className="text-body tabular-nums">{r.mobile}</dd>
              <dt className="text-muted">{words.columns.applied}</dt>
              <dd className="text-body">{r.applied}</dd>
              <dt className="text-muted">{words.columns.exam}</dt>
              <dd className="text-body">{r.exam ?? words.none}</dd>
            </dl>
            {actions(r)}
          </li>
        ))}
      </ul>

      {/* Tablets and up: the table */}
      <div className="hidden overflow-x-auto rounded-lg bg-surface ring-1 ring-line md:block">
        <table className="w-full text-md">
          <thead className="bg-surface-muted text-sm font-semibold text-heading">
            <tr>
              {selectable && (
                <th scope="col" className="w-12 ps-4 pe-2 py-3">
                  <span className="sr-only">{words.select_page}</span>
                </th>
              )}
              <th scope="col" className="px-2 py-3 text-start whitespace-nowrap">{words.columns.reg_no}</th>
              <th scope="col" className="px-2 py-3 text-start">{words.columns.student}</th>
              <th scope="col" className="px-2 py-3 text-start">{words.columns.department}</th>
              <th scope="col" className="px-2 py-3 text-start">{words.columns.mobile}</th>
              <th scope="col" className="px-2 py-3 text-start whitespace-nowrap">{words.columns.applied}</th>
              <th scope="col" className="px-2 py-3 text-start whitespace-nowrap">{words.columns.exam}</th>
              <th scope="col" className="px-2 py-3 text-start">{words.columns.status}</th>
              <th scope="col" className="px-2 py-3 text-start">{words.columns.actions}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={cn("border-t border-line align-middle", selected.has(r.id) && "bg-surface-muted")}>
                {selectable && <td className="ps-4 pe-2 py-3">{rowBox(r)}</td>}
                <td dir="ltr" className="px-2 py-3 text-start text-sm whitespace-nowrap tabular-nums">{r.reg_no}</td>
                <td className="px-2 py-3">
                  <Link href={`/admin/applications/${r.id}`} className="flex min-w-36 items-center gap-2.5 font-semibold text-heading underline-offset-4 hover:underline">
                    <Avatar url={r.photo} name={r.student_name} />
                    {r.student_name}
                  </Link>
                </td>
                <td className="min-w-28 px-2 py-3 text-body">{r.department}</td>
                <td className="px-2 py-3 whitespace-nowrap text-body tabular-nums">{r.mobile}</td>
                <td className="px-2 py-3 whitespace-nowrap text-body">{r.applied}</td>
                <td className="px-2 py-3 whitespace-nowrap text-body">{r.exam ?? words.none}</td>
                <td className="px-2 py-3">
                  <StatusBadge status={r.status} label={r.status_label} className="h-auto min-h-6 max-w-32 py-0.5 text-start whitespace-normal" />
                </td>
                <td className="px-2 py-2">{actions(r, true)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectable && selected.size > 0 && (
        <div className="sticky bottom-3 z-20 flex flex-wrap items-center gap-3 rounded-lg bg-band px-4 py-3 text-inverse shadow-lg band">
          <p className="text-md font-semibold" aria-live="polite">
            {words.selected.replace("{count}", toBn(selected.size))}
          </p>
          <Button variant="ghost" size="sm" onClick={clear} className="text-inverse hover:bg-hover-on-dark">
            <XIcon aria-hidden />
            {words.clear_selection}
          </Button>
          <div className="ms-auto flex flex-wrap items-center gap-2">
            {canContact && (
              <ScheduleDialog
                ids={ids}
                defaults={{ venue: schedule.venue, time: schedule.time }}
                maxPerMinute={schedule.maxPerMinute}
                words={scheduleWords}
                field={field}
                trigger={words.bulk_schedule}
                onFinished={clear}
              />
            )}
            {canExport && (
              <DropdownMenu>
                <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline", size: "sm" }), "bg-surface")} disabled={busy}>
                  <DownloadIcon aria-hidden />
                  {words.bulk_export}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-auto min-w-64">
                  <DropdownMenuItem onClick={() => download({ ids })}>{words.export_selected.replace("{count}", toBn(selected.size))}</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => download({ filter })}>{words.export_filter.replace("{count}", toBn(total))}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
