"use client";

// Settings (managers; the MFA rule for the super admin only). Every change that the public pages
// read goes through an action that calls updateTag("public-config").
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, CircleCheckIcon, CircleSlashIcon, EyeIcon, EyeOffIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import {
  addItem,
  deleteItem,
  moveItem,
  renameItem,
  saveExamDefaults,
  saveRegistrationText,
  saveSession,
  setItemActive,
  setMfaRule,
  setRegistration,
} from "@/actions/admin/settings";
import { Field, type FieldWords } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { ActionForm, ConfirmDialog, useRunAction } from "./action-form";

export type SettingsData = {
  registration_open: boolean;
  closed_message: string;
  contact_phones: string[];
  session_label: string;
  exam_venue: string;
  exam_time: string;
  total_marks: number;
  admission_deadline_days: number;
  mfa_required: boolean;
};

export type DepartmentRow = {
  id: string;
  name: string;
  active: boolean;
  count: string;
  classes: { id: string; name: string; active: boolean }[];
};

type W = Record<string, string>;

function Section({ id, title, hint, children }: { id: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 rounded-lg bg-surface p-5 ring-1 ring-line md:p-6">
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-xl font-bold text-heading">{title}</h2>
        {hint && <p className="text-md text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function RegistrationSwitch({ open, w, common }: { open: boolean; w: W; common: W }) {
  const [asking, setAsking] = useState(false);
  const { pending, run } = useRunAction();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <Switch id="registration" checked={open} onCheckedChange={() => setAsking(true)} disabled={pending} aria-describedby="registration-state" />
        <label htmlFor="registration" className="text-md font-semibold text-heading">{w.registration_switch}</label>
      </div>
      <p
        id="registration-state"
        className={cn("flex items-start gap-2 rounded-md px-4 py-3 text-md", open ? "bg-success-bg text-success" : "bg-surface-muted text-body")}
      >
        {open ? <CircleCheckIcon aria-hidden className="mt-0.5 size-5 shrink-0" /> : <CircleSlashIcon aria-hidden className="mt-0.5 size-5 shrink-0" />}
        {open ? w.registration_open_state : w.registration_closed_state}
      </p>
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent closeLabel={common.close}>
          <DialogHeader>
            <DialogTitle>{open ? w.confirm_close_title : w.confirm_open_title}</DialogTitle>
            <p className="text-md text-body">{open ? w.confirm_close_body : w.confirm_open_body}</p>
          </DialogHeader>
          <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
            <Button variant="outline" onClick={() => setAsking(false)}>{common.cancel}</Button>
            <Button
              variant={open ? "danger-filled" : "primary"}
              loading={pending}
              onClick={() => run(() => setRegistration(!open), () => setAsking(false))}
            >
              {open ? w.confirm_close : w.confirm_open}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RenameDialog({ kind, id, name, w, common, field }: { kind: string; id: string; name: string; w: W; common: W; field: FieldWords }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="icon" aria-label={`${w.rename}: ${name}`} />}>
        <PencilIcon aria-hidden />
      </DialogTrigger>
      <DialogContent closeLabel={common.close}>
        <DialogHeader>
          <DialogTitle>{w.rename}</DialogTitle>
        </DialogHeader>
        <ActionForm action={renameItem} submit={common.save} onDone={() => setOpen(false)}>
          {(state) => (
            <>
              <input type="hidden" name="kind" value={kind} />
              <input type="hidden" name="id" value={id} />
              <Field label={w.rename} required words={field} error={state?.field === "name" ? state.message : undefined}>
                {(c) => <Input {...c} name="name" defaultValue={name} maxLength={80} autoComplete="off" />}
              </Field>
            </>
          )}
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}

function ItemRow({
  kind,
  item,
  first,
  last,
  extra,
  w,
  common,
  field,
}: {
  kind: "department" | "class";
  item: { id: string; name: string; active: boolean };
  first: boolean;
  last: boolean;
  extra?: string;
  w: W;
  common: W;
  field: FieldWords;
}) {
  const { pending, run } = useRunAction();
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {/* On phones the name has its own line and the five buttons go under it. */}
      <p className={cn("w-full min-w-0 text-md break-words md:w-auto md:flex-1", kind === "department" ? "font-semibold text-heading" : "text-body", !item.active && "text-muted")}>
        {item.name}
        {!item.active && (
          <span className="ms-2 inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold text-muted">
            <EyeOffIcon aria-hidden className="size-3.5" />
            {w.hidden}
          </span>
        )}
        {extra && <span className="ms-2 text-sm font-normal text-muted">{extra}</span>}
      </p>
      <div className="flex items-center">
        <RenameDialog kind={kind} id={item.id} name={item.name} w={w} common={common} field={field} />
        <Button variant="ghost" size="icon" disabled={first || pending} aria-label={`${w.move_up}: ${item.name}`} onClick={() => run(() => moveItem(kind, item.id, "up"))}>
          <ArrowUpIcon aria-hidden />
        </Button>
        <Button variant="ghost" size="icon" disabled={last || pending} aria-label={`${w.move_down}: ${item.name}`} onClick={() => run(() => moveItem(kind, item.id, "down"))}>
          <ArrowDownIcon aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          disabled={pending}
          aria-label={`${item.active ? w.hide : w.show}: ${item.name}`}
          onClick={() => run(() => setItemActive(kind, item.id, !item.active))}
        >
          {item.active ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
        </Button>
        <ConfirmDialog
          trigger={{ label: <Trash2Icon aria-hidden />, variant: "ghost", size: "icon", ariaLabel: `${w.delete}: ${item.name}` }}
          title={w.delete_title}
          body={w.delete_body.replace("{name}", item.name)}
          confirm={w.delete}
          cancel={common.cancel}
          close={common.close}
          danger
          onConfirm={() => deleteItem(kind, item.id)}
        />
      </div>
    </div>
  );
}

/** A class is added in a dialog, so each department shows one button instead of a form. */
function AddClassDialog({ department, departmentId, w, common, field }: { department: string; departmentId: string; w: W; common: W; field: FieldWords }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" className="self-start" aria-label={`${w.add_class}: ${department}`} />}>
        <PlusIcon aria-hidden />
        {w.add_class}
      </DialogTrigger>
      <DialogContent closeLabel={common.close}>
        <DialogHeader>
          <DialogTitle>{w.add_class}</DialogTitle>
          <DialogDescription>{department}</DialogDescription>
        </DialogHeader>
        <ActionForm action={addItem} submit={w.add_class} onDone={() => setOpen(false)}>
          {(state) => (
            <>
              <input type="hidden" name="kind" value="class" />
              <input type="hidden" name="department_id" value={departmentId} />
              <Field label={w.new_class} required words={field} error={state?.field === "name" ? state.message : undefined}>
                {(c) => <Input {...c} name="name" maxLength={80} autoComplete="off" />}
              </Field>
            </>
          )}
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}

function AddForm({ kind, label, submit, field }: { kind: string; label: string; submit: string; field: FieldWords }) {
  const [key, setKey] = useState(0);
  return (
    <ActionForm key={key} action={addItem} submit={submit} onDone={() => setKey((k) => k + 1)} className="flex flex-col gap-3 md:flex-row md:items-end [&>div:last-child]:shrink-0">
      {(state) => (
        <>
          <input type="hidden" name="kind" value={kind} />
          <Field label={label} words={field} required className="flex-1" error={state?.field === "name" ? state.message : undefined}>
            {(c) => <Input {...c} name="name" maxLength={80} autoComplete="off" />}
          </Field>
        </>
      )}
    </ActionForm>
  );
}

export function SettingsScreen({
  s,
  departments,
  canMfa,
  w,
  common,
  field,
}: {
  s: SettingsData;
  departments: DepartmentRow[];
  canMfa: boolean;
  w: W;
  common: W;
  field: FieldWords;
}) {
  const { pending, run } = useRunAction();
  return (
    <div className="flex flex-col gap-6">
      <Section id="registration-title" title={w.registration_title}>
        <RegistrationSwitch open={s.registration_open} w={w} common={common} />
        <ActionForm action={saveRegistrationText} submit={common.save}>
          {(state) => (
            <>
              <Field label={w.closed_message} required words={field} error={state?.field === "closed_message" ? state.message : undefined}>
                {(c) => <Textarea {...c} name="closed_message" defaultValue={s.closed_message} maxLength={500} rows={4} />}
              </Field>
              <Field label={w.phones} hint={w.phones_hint} required words={field} error={state?.field === "contact_phones" ? state.message : undefined}>
                {(c) => <Textarea {...c} name="contact_phones" defaultValue={s.contact_phones.join("\n")} rows={3} inputMode="tel" dir="ltr" className="max-w-xs" />}
              </Field>
            </>
          )}
        </ActionForm>
      </Section>

      <Section id="session-title" title={w.session_title}>
        <ActionForm action={saveSession} submit={common.save}>
          {(state) => (
            <Field label={w.session_label} hint={w.session_hint} required words={field} error={state?.field === "session_label" ? state.message : undefined}>
              {(c) => <Input {...c} name="session_label" defaultValue={s.session_label} maxLength={60} className="max-w-sm" />}
            </Field>
          )}
        </ActionForm>
      </Section>

      <Section id="exam-title" title={w.exam_title} hint={w.exam_hint}>
        <ActionForm action={saveExamDefaults} submit={common.save}>
          {(state) => {
            const err = (f: string) => (state?.field === f ? state.message : undefined);
            return (
              <div className="grid gap-5 md:grid-cols-2">
                <Field label={w.exam_venue} words={field} error={err("exam_venue")} className="md:col-span-2">
                  {(c) => <Input {...c} name="exam_venue" defaultValue={s.exam_venue} maxLength={200} />}
                </Field>
                <Field label={w.exam_time} required words={field} error={err("exam_time")}>
                  {(c) => <Input {...c} name="exam_time" type="time" defaultValue={s.exam_time.slice(0, 5)} className="max-w-48" />}
                </Field>
                <Field label={w.total_marks} required words={field} error={err("total_marks")}>
                  {(c) => <Input {...c} name="total_marks" inputMode="decimal" defaultValue={String(s.total_marks)} className="max-w-48" />}
                </Field>
                <Field label={w.deadline_days} required words={field} error={err("admission_deadline_days")}>
                  {(c) => <Input {...c} name="admission_deadline_days" inputMode="numeric" defaultValue={String(s.admission_deadline_days)} className="max-w-48" />}
                </Field>
              </div>
            );
          }}
        </ActionForm>
      </Section>

      <Section id="departments-title" title={w.departments_title} hint={w.departments_hint}>
        <ul className="flex flex-col divide-y divide-line">
          {departments.map((d, i) => (
            <li key={d.id} className="flex flex-col gap-3 py-4 first:pt-0">
              <ItemRow kind="department" item={d} first={i === 0} last={i === departments.length - 1} extra={d.count} w={w} common={common} field={field} />
              <div className="ms-4 flex flex-col gap-2 border-s-2 border-line ps-4">
                {d.classes.length === 0 && <p className="text-sm text-muted">{w.no_classes}</p>}
                {d.classes.map((c, j) => (
                  <ItemRow key={c.id} kind="class" item={c} first={j === 0} last={j === d.classes.length - 1} w={w} common={common} field={field} />
                ))}
                <AddClassDialog department={d.name} departmentId={d.id} w={w} common={common} field={field} />
              </div>
            </li>
          ))}
        </ul>
        <AddForm kind="department" label={w.new_department} submit={w.add_department} field={field} />
      </Section>

      {canMfa && (
        <Section id="mfa-title" title={w.mfa_title}>
          <div className="flex items-center gap-4">
            <Switch id="mfa" checked={s.mfa_required} disabled={pending} onCheckedChange={(v) => run(() => setMfaRule(Boolean(v)))} />
            <label htmlFor="mfa" className="text-md font-semibold text-heading">{w.mfa_switch}</label>
          </div>
          {!s.mfa_required && <p role="status" className="rounded-md bg-warning-bg px-4 py-3 text-md text-warning">{w.mfa_off_warning}</p>}
          {s.mfa_required && <p className="text-md text-muted">{w.mfa_off_warning}</p>}
        </Section>
      )}
    </div>
  );
}
