"use client";

// The side panel of one application (docs/02 → "One application"): the next action by status
// (never a free status select), cancel with a reason, delete (super admin, by typing the
// registration number), the office note, the PDF buttons. Phase 7 adds the result, absent,
// publish and enrolment actions here.
import { BadgeCheckIcon, BanIcon, ClipboardCheckIcon, FileTextIcon, RotateCcwIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { toast } from "sonner";

import { cancelApplication, deleteApplication, logPdf, restoreApplication, saveNote } from "@/actions/admin/applications";
import { confirmAdmission } from "@/actions/admin/results";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, type FieldWords } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { AdminWords } from "@/lib/admin/words";
import { cn } from "@/lib/utils";

import { ActionForm, ConfirmDialog } from "../action-form";
import { FormMessage } from "../auth-forms";
import { ScheduleDialog } from "./schedule-dialog";

type Words = AdminWords["application"];
type Common = AdminWords["common"];

export type PanelAccess = { contact: boolean; manage: boolean; results: boolean; cancelAdmitted: boolean; remove: boolean };

const CANCELLABLE = ["pending", "exam_scheduled", "passed", "failed", "admitted"];

function CancelDialog({ id, words, common, field }: { id: string; words: Words; common: Common; field: FieldWords }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="danger" size="sm" />}>
        <BanIcon aria-hidden />
        {words.cancel}
      </DialogTrigger>
      <DialogContent closeLabel={common.close}>
        <DialogHeader>
          <DialogTitle>{words.cancel}</DialogTitle>
          <DialogDescription>{words.cancel_hint}</DialogDescription>
        </DialogHeader>
        <ActionForm action={cancelApplication} submit={words.cancel_submit} onDone={() => setOpen(false)}>
          {(state) => (
            <>
              <input type="hidden" name="id" value={id} />
              <Field label={words.cancel_reason} required words={field} error={state?.field === "reason" ? state.message : undefined}>
                {(c) => <Textarea {...c} name="reason" maxLength={300} />}
              </Field>
            </>
          )}
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}

/** দাখেলা নং and রশিদ নং, then "ভর্তি সম্পন্ন" (docs/01 → step 8); the email is optional. */
function EnrolDialog({ id, hasEmail, words, common, field }: { id: string; hasEmail: boolean; words: AdminWords["enrol"]; common: Common; field: FieldWords }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <BadgeCheckIcon aria-hidden />
        {words.action}
      </DialogTrigger>
      <DialogContent closeLabel={common.close}>
        <DialogHeader>
          <DialogTitle>{words.title}</DialogTitle>
          <DialogDescription>{words.body}</DialogDescription>
        </DialogHeader>
        <ActionForm action={confirmAdmission} submit={words.submit} onDone={() => setOpen(false)}>
          {(state) => (
            <>
              <input type="hidden" name="id" value={id} />
              <Field label={words.admission_no} required words={field} error={state?.field === "admission_no" ? state.message : undefined}>
                {(c) => <Input {...c} name="admission_no" maxLength={40} autoComplete="off" />}
              </Field>
              <Field label={words.receipt_no} words={field} error={state?.field === "receipt_no" ? state.message : undefined}>
                {(c) => <Input {...c} name="receipt_no" maxLength={40} autoComplete="off" />}
              </Field>
              {hasEmail && (
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-md text-heading">
                  <Checkbox name="send_email" defaultChecked />
                  {words.send_email}
                </label>
              )}
            </>
          )}
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ id, regNo, words, common, field }: { id: string; regNo: string; words: Words; common: Common; field: FieldWords }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // Handled as the answer arrives (see ActionForm): the page may re-render without this dialog.
  const [state, run, pending] = useActionState(async (prev: Awaited<ReturnType<typeof deleteApplication>>, data: FormData) => {
    const r = await deleteApplication(prev, data);
    if (r?.ok) {
      if (r.message) toast.success(r.message);
      // The page is gone: back to the list, not a refresh of this one.
      router.replace("/admin/applications");
    }
    return r;
  }, null);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="danger" size="sm" />}>
        <Trash2Icon aria-hidden />
        {words.delete}
      </DialogTrigger>
      <DialogContent closeLabel={common.close}>
        <DialogHeader>
          <DialogTitle>{words.delete_title}</DialogTitle>
          <DialogDescription>
            {words.delete_body.split("{reg_no}")[0]}
            <span dir="ltr" className="font-semibold text-heading">
              {regNo}
            </span>
          </DialogDescription>
        </DialogHeader>
        <form action={run} noValidate className="flex flex-col gap-5">
          <input type="hidden" name="id" value={id} />
          <Field label={words.delete_confirm_label} required words={field} error={state?.field === "confirm" ? state.message : undefined}>
            {(c) => <Input {...c} name="confirm" dir="ltr" autoComplete="off" spellCheck={false} maxLength={40} />}
          </Field>
          {!state?.ok && !state?.field && <FormMessage state={state} />}
          <div>
            <Button type="submit" variant="danger-filled" loading={pending}>
              {words.delete}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function NextAction({
  id,
  regNo,
  status,
  access,
  enrol,
  examHref,
  schedule,
  words,
  scheduleWords,
  common,
  field,
}: {
  id: string;
  regNo: string;
  status: string;
  access: PanelAccess;
  /** Set when the application may be enrolled now (lib/admin/enrol), with the enrol words. */
  enrol: { words: AdminWords["enrol"]; hasEmail: boolean } | null;
  /** The exam-day screen of this application's date, while a result is to be entered. */
  examHref: { href: string; label: string } | null;
  schedule: { venue: string; time: string; maxPerMinute: number };
  words: Words;
  scheduleWords: AdminWords["schedule"] & { cancel: string; close: string };
  common: Common;
  field: FieldWords;
}) {
  const examLink = examHref && access.results && (
    <Link href={examHref.href} className={buttonVariants({ variant: status === "exam_scheduled" && !access.contact ? "primary" : "outline" })}>
      <ClipboardCheckIcon aria-hidden />
      {examHref.label}
    </Link>
  );
  const next =
    enrol && access.manage ? (
      <EnrolDialog id={id} hasEmail={enrol.hasEmail} words={enrol.words} common={common} field={field} />
    ) : status === "pending" && access.contact ? (
      <ScheduleDialog ids={[id]} defaults={schedule} maxPerMinute={schedule.maxPerMinute} words={scheduleWords} field={field} trigger={words.schedule} />
    ) : status === "exam_scheduled" && access.contact ? (
      <ScheduleDialog ids={[id]} defaults={schedule} maxPerMinute={schedule.maxPerMinute} words={scheduleWords} field={field} trigger={words.reschedule} triggerVariant="outline" />
    ) : (status === "absent" || status === "cancelled") && access.manage ? (
      <ConfirmDialog
        trigger={{ label: <><RotateCcwIcon aria-hidden />{words.restore}</>, variant: "primary" }}
        title={words.restore_title}
        body={words.restore_body}
        confirm={words.restore}
        cancel={common.cancel}
        close={common.close}
        onConfirm={() => restoreApplication(id)}
      />
    ) : null;
  const canCancel = CANCELLABLE.includes(status) && (status === "admitted" ? access.cancelAdmitted : access.manage);
  return (
    <div className="flex flex-col gap-3">
      {next}
      {examLink}
      {!next && !examLink && <p className="text-md text-muted">{words.next_none}</p>}
      {(canCancel || access.remove) && (
        <div className="flex flex-wrap gap-2 border-t border-line pt-3">
          {canCancel && <CancelDialog id={id} words={words} common={common} field={field} />}
          {access.remove && <DeleteDialog id={id} regNo={regNo} words={words} common={common} field={field} />}
        </div>
      )}
    </div>
  );
}

export function NoteForm({ id, note, canEdit, words, common, field }: { id: string; note: string | null; canEdit: boolean; words: Words; common: Common; field: FieldWords }) {
  if (!canEdit) return <p className={cn("text-md whitespace-pre-line", note ? "text-body" : "text-muted")}>{note || words.note_empty}</p>;
  return (
    <ActionForm action={saveNote} submit={common.save} className="flex flex-col gap-3">
      {(state) => (
        <>
          <input type="hidden" name="id" value={id} />
          <Field label={words.note_title} hint={words.note_hint} words={field} error={state?.field === "note" ? state.message : undefined} className="[&_label]:sr-only">
            {(c) => <Textarea {...c} name="note" defaultValue={note ?? ""} maxLength={2000} />}
          </Field>
        </>
      )}
    </ActionForm>
  );
}

export function PdfLink({ id, href, kind, label }: { id: string; href: string; kind: "application" | "result"; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => void logPdf(id, kind)} className={buttonVariants({ variant: "outline", size: "sm" })}>
      <FileTextIcon aria-hidden />
      {label}
    </a>
  );
}
