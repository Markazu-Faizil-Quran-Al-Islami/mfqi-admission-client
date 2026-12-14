"use client";

// One applicant on the exam-day screen (docs/02 → "Exam day"): present or absent; for present,
// marks, total (default from settings), passed or failed, the class (default: the class applied
// for), the last date to enrol (default: today + the days in settings) and a remark. Each row
// saves on its own, with a spinner and then a saved mark. Absent opens a confirmation, because it
// sends the family the cancellation email. A published result, an absent, admitted or cancelled
// application is shown, not edited.
import { CircleCheckIcon, UserXIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { markAbsent, saveResult } from "@/actions/admin/results";
import { ConfirmDialog } from "@/components/admin/action-form";
import { Field, type FieldWords } from "@/components/forms/field";
import { FormMessage } from "@/components/admin/auth-forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { StatusBadge, type DisplayStatus } from "@/components/ui/status-badge";
import type { FormState } from "@/lib/admin/form-state";
import type { AdminWords } from "@/lib/admin/words";
import { toBn } from "@/lib/digits";

export type ExamRowData = {
  id: string;
  name: string;
  reg_no: string;
  status: DisplayStatus;
  status_label: string;
  published: boolean;
  marks: number | null;
  total: number | null;
  assigned_class_id: string | null;
  deadline: string | null;
  remark: string | null;
  classes: { id: string; name: string }[];
  defaults: { total: number; deadline: string; class_id: string | null };
};

type Words = AdminWords["exams"];
type Common = AdminWords["common"];

const EDITABLE = ["exam_scheduled", "passed", "failed"];
const num = (n: number | null) => (n === null ? "" : String(Number(n)));

export function ExamRow({ row, words, common, field, minDeadline }: { row: ExamRowData; words: Words; common: Common; field: FieldWords; minDeadline: string }) {
  const editable = EDITABLE.includes(row.status) && !row.published;
  const [attendance, setAttendance] = useState<"present" | "absent">("present");
  const [outcome, setOutcome] = useState<string>(row.status === "passed" || row.status === "failed" ? row.status : "");
  const router = useRouter();
  const [state, run, pending] = useActionState(async (prev: FormState, data: FormData) => {
    const r = await saveResult(prev, data);
    if (r?.ok && r.message) toast.success(r.message);
    return r;
  }, null);
  const handled = useRef<FormState>(null);
  useEffect(() => {
    if (state?.ok && handled.current !== state) {
      handled.current = state;
      router.refresh();
    }
  }, [state, router]);

  const label = (f: string) => words.field_of.replace("{field}", f).replace("{name}", row.name);
  const err = (f: string) => (state?.field === f ? state.message : undefined);

  return (
    <li className="flex flex-col gap-4 rounded-lg bg-surface p-4 ring-1 ring-line md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <a href={`/admin/applications/${row.id}`} className="text-lg font-semibold text-heading underline-offset-4 hover:underline">
            {row.name}
          </a>
          <p dir="ltr" className="text-start text-sm whitespace-nowrap text-muted tabular-nums">{row.reg_no}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={row.status} label={row.status_label} />
          {row.published && <span className="text-sm font-medium text-muted">{words.published_mark}</span>}
        </div>
      </div>

      {!editable ? (
        row.marks !== null && (
          <p className="text-md text-body">
            {words.columns.marks}: <span className="font-semibold text-heading tabular-nums">{toBn(num(row.marks))} / {toBn(num(row.total))}</span>
          </p>
        )
      ) : (
        <>
          {row.status === "exam_scheduled" && (
            <fieldset className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <legend className="sr-only">{label(words.columns.attendance)}</legend>
              {(["present", "absent"] as const).map((v) => (
                <label key={v} className="flex min-h-11 cursor-pointer items-center gap-2 text-md text-heading">
                  <input type="radio" name={`attendance-${row.id}`} value={v} checked={attendance === v} onChange={() => setAttendance(v)} className="size-5 accent-selected" />
                  {words[v]}
                </label>
              ))}
            </fieldset>
          )}

          {attendance === "absent" ? (
            <div>
              <ConfirmDialog
                trigger={{ label: <><UserXIcon aria-hidden />{words.mark_absent}</>, variant: "danger" }}
                title={words.mark_absent_title.replace("{name}", row.name)}
                body={words.mark_absent_body}
                confirm={words.mark_absent}
                cancel={common.cancel}
                close={common.close}
                danger
                onConfirm={() => markAbsent(row.id)}
              />
            </div>
          ) : (
            <form
              noValidate
              className="flex flex-col gap-4"
              // Sent from a transition, not as the form's action: React resets a form after its
              // action, and a refused save must keep what the examiner typed.
              onSubmit={(ev) => {
                ev.preventDefault();
                const data = new FormData(ev.currentTarget);
                startTransition(() => run(data));
              }}
            >
              <input type="hidden" name="id" value={row.id} />
              {/* Phones: marks and total side by side, the rest full width. */}
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                <Field label={words.columns.marks} required words={field} error={err("marks_obtained")}>
                  {(c) => <Input {...c} aria-label={label(words.columns.marks)} name="marks_obtained" inputMode="decimal" autoComplete="off" defaultValue={num(row.marks)} />}
                </Field>
                <Field label={words.columns.total} required words={field} error={err("total_marks")}>
                  {(c) => <Input {...c} aria-label={label(words.columns.total)} name="total_marks" inputMode="decimal" autoComplete="off" defaultValue={num(row.total ?? row.defaults.total)} />}
                </Field>
                <Field label={words.columns.outcome} required words={field} error={err("outcome")} className="col-span-2 md:col-span-1">
                  {(c) => (
                    <NativeSelect {...c} aria-label={label(words.columns.outcome)} name="outcome" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
                      <option value="">{words.choose}</option>
                      <option value="passed">{words.passed}</option>
                      <option value="failed">{words.failed}</option>
                    </NativeSelect>
                  )}
                </Field>
                {outcome !== "failed" && (
                  <>
                    <Field label={words.columns.class} words={field} className="col-span-2 md:col-span-1">
                      {(c) => (
                        <NativeSelect {...c} aria-label={label(words.columns.class)} name="assigned_class" defaultValue={row.assigned_class_id ?? row.defaults.class_id ?? ""}>
                          {row.classes.length === 0 && <option value="">{words.no_class}</option>}
                          {row.classes.map((k) => (
                            <option key={k.id} value={k.id}>
                              {k.name}
                            </option>
                          ))}
                        </NativeSelect>
                      )}
                    </Field>
                    <Field label={words.columns.deadline} required words={field} error={err("admission_deadline")} className="col-span-2 md:col-span-1">
                      {(c) => <Input {...c} aria-label={label(words.columns.deadline)} type="date" name="admission_deadline" min={minDeadline} defaultValue={row.deadline ?? row.defaults.deadline} />}
                    </Field>
                  </>
                )}
                <Field label={words.columns.remark} words={field} error={err("remark")} className={outcome === "failed" ? "col-span-2 md:col-span-1 lg:col-span-3" : "col-span-2 md:col-span-1"}>
                  {(c) => <Input {...c} aria-label={label(words.columns.remark)} name="remark" maxLength={500} autoComplete="off" defaultValue={row.remark ?? ""} />}
                </Field>
              </div>
              {!state?.ok && !state?.field && <FormMessage state={state} />}
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" loading={pending} aria-label={label(words.save)}>
                  {words.save}
                </Button>
                {state?.ok && !pending && (
                  <span role="status" className="inline-flex items-center gap-1.5 text-md font-medium text-success">
                    <CircleCheckIcon aria-hidden className="size-5" />
                    {words.saved_mark}
                  </span>
                )}
              </div>
            </form>
          )}
        </>
      )}
    </li>
  );
}
