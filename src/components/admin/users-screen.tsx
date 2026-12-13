"use client";

// Users (super admin): the team in a table (cards on phones), the invitation dialog, and per row
// change role, disable or enable, remove. One's own row has no actions.
import { CircleCheckIcon, CircleSlashIcon, PlusIcon, ShieldCheckIcon } from "lucide-react";
import { useState } from "react";

import { changeRole, inviteUser, removeUser, setUserActive } from "@/actions/admin/users";
import { Field, type FieldWords } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { Role } from "@/lib/admin/permissions";
import { cn } from "@/lib/utils";

import { ActionForm, ConfirmDialog, useRunAction } from "./action-form";

export type Member = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  mfa: boolean;
  self: boolean;
};

type W = {
  add: string;
  name: string;
  email: string;
  role: string;
  state: string;
  actions: string;
  active: string;
  inactive: string;
  you: string;
  invite_title: string;
  invite_intro: string;
  invite_submit: string;
  change_role: string;
  disable: string;
  enable: string;
  remove: string;
  remove_title: string;
  remove_body: string;
  disabled_note: string;
  role_help: Record<Role, string>;
  roles: Record<Role, string>;
  mfa_on: string;
  cancel: string;
  close: string;
};

const ROLES: Role[] = ["super_admin", "admin", "examiner"];

function InviteDialog({ w, field }: { w: W; field: FieldWords }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon aria-hidden />
        {w.add}
      </DialogTrigger>
      <DialogContent closeLabel={w.close}>
        <DialogHeader>
          <DialogTitle>{w.invite_title}</DialogTitle>
          <DialogDescription>{w.invite_intro}</DialogDescription>
        </DialogHeader>
        <ActionForm action={inviteUser} submit={w.invite_submit} onDone={() => setOpen(false)}>
          {(state) => (
            <>
              <Field label={w.name} required words={field} error={state?.field === "full_name" ? state.message : undefined}>
                {(c) => <Input {...c} name="full_name" autoComplete="off" maxLength={100} />}
              </Field>
              <Field label={w.email} required words={field} error={state?.field === "email" ? state.message : undefined}>
                {(c) => <Input {...c} name="email" type="email" inputMode="email" autoComplete="off" dir="ltr" maxLength={200} />}
              </Field>
              <Field label={w.role} required words={field}>
                {(c) => (
                  <NativeSelect {...c} name="role" defaultValue="examiner">
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {w.roles[r]}: {w.role_help[r]}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
            </>
          )}
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}

function StateBadge({ active, w }: { active: boolean; w: W }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold",
        active ? "bg-success-bg text-success" : "bg-surface-muted text-muted",
      )}
    >
      {active ? <CircleCheckIcon aria-hidden className="size-4" /> : <CircleSlashIcon aria-hidden className="size-4" />}
      {active ? w.active : w.inactive}
    </span>
  );
}

function RowActions({ m, w }: { m: Member; w: W }) {
  const { pending, run } = useRunAction();
  if (m.self) return <span className="text-sm text-muted">{w.you}</span>;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`role-${m.id}`}>
        {w.change_role}: {m.name}
      </label>
      <NativeSelect
        id={`role-${m.id}`}
        value={m.role}
        disabled={pending}
        onChange={(e) => run(() => changeRole(m.id, e.target.value as Role))}
        className="min-w-40"
      >
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {w.roles[r]}
          </option>
        ))}
      </NativeSelect>
      <Button variant="outline" size="sm" loading={pending} onClick={() => run(() => setUserActive(m.id, !m.active))}>
        {m.active ? w.disable : w.enable}
      </Button>
      <ConfirmDialog
        trigger={{ label: w.remove, variant: "danger" }}
        title={w.remove_title}
        body={w.remove_body.replace("{name}", m.name)}
        confirm={w.remove}
        cancel={w.cancel}
        close={w.close}
        danger
        onConfirm={() => removeUser(m.id)}
      />
    </div>
  );
}

export function UsersScreen({ members, w, field }: { members: Member[]; w: W; field: FieldWords }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-md text-muted">{w.disabled_note}</p>
        <InviteDialog w={w} field={field} />
      </div>

      {/* Phones: one card per member */}
      <ul className="flex flex-col gap-3 md:hidden">
        {members.map((m) => (
          <li key={m.id} className="flex flex-col gap-3 rounded-lg bg-surface p-4 ring-1 ring-line">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-heading">{m.name}</p>
                <p dir="ltr" className="truncate text-start text-sm text-muted">
                  {m.email}
                </p>
              </div>
              <StateBadge active={m.active} w={w} />
            </div>
            <p className="text-sm text-body">
              {w.roles[m.role]}
              {m.mfa && (
                <span className="ms-2 inline-flex items-center gap-1 text-success">
                  <ShieldCheckIcon aria-hidden className="size-4" />
                  {w.mfa_on}
                </span>
              )}
            </p>
            <RowActions m={m} w={w} />
          </li>
        ))}
      </ul>

      {/* Tablets and up: the table */}
      <div className="hidden overflow-x-auto rounded-lg bg-surface ring-1 ring-line md:block">
        <table className="w-full text-md">
          <thead className="bg-surface-muted text-start text-sm font-semibold text-heading">
            <tr>
              <th scope="col" className="px-4 py-3 text-start">{w.name}</th>
              <th scope="col" className="px-4 py-3 text-start">{w.role}</th>
              <th scope="col" className="px-4 py-3 text-start">{w.state}</th>
              <th scope="col" className="px-4 py-3 text-start">{w.actions}</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id} className="border-t border-line">
                <td className="px-4 py-3">
                  <p className="font-semibold text-heading">{m.name}</p>
                  <p dir="ltr" className="text-start text-sm text-muted">{m.email}</p>
                </td>
                <td className="px-4 py-3">
                  {w.roles[m.role]}
                  {m.mfa && (
                    <span className="mt-1 flex items-center gap-1 text-sm text-success">
                      <ShieldCheckIcon aria-hidden className="size-4" />
                      {w.mfa_on}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StateBadge active={m.active} w={w} />
                </td>
                <td className="px-4 py-3">
                  <RowActions m={m} w={w} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
