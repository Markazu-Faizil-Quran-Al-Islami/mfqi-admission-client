"use client";

// My account: name, email and role; a new password; the authenticator, added or moved to a new
// phone (the old one stops working once the new code is confirmed).
import { ShieldAlertIcon, ShieldCheckIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { changePassword, renameMe } from "@/actions/admin/account";
import { Field, type FieldWords } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

import { ActionForm } from "./action-form";
import { EnrollForm, PasswordFields } from "./auth-forms";

type W = Record<string, string>;

function Card({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 rounded-lg bg-surface p-5 ring-1 ring-line md:p-6">
      <h2 id={id} className="text-xl font-bold text-heading">{title}</h2>
      {children}
    </section>
  );
}

export function AccountScreen({
  me,
  hasAuthenticator,
  w,
  pw,
  enroll,
  codeLabel,
  common,
  field,
}: {
  me: { name: string; email: string; role: string };
  hasAuthenticator: boolean;
  w: W;
  pw: W;
  enroll: { steps: string[]; qr_alt: string; key_label: string; submit: string };
  codeLabel: string;
  common: W;
  field: FieldWords;
}) {
  const [open, setOpen] = useState(false);
  const [pwKey, setPwKey] = useState(0);
  const done = useCallback(() => setOpen(false), []);
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card id="profile-title" title={w.profile_title}>
        <dl className="grid gap-x-6 gap-y-2 text-md md:grid-cols-[max-content_1fr]">
          <dt className="text-muted">{w.email}</dt>
          <dd dir="ltr" className="text-start break-all text-heading">{me.email}</dd>
          <dt className="text-muted">{w.role}</dt>
          <dd className="text-heading">{me.role}</dd>
        </dl>
        <ActionForm action={renameMe} submit={common.save}>
          {(state) => (
            <Field label={w.name} required words={field} error={state?.field === "full_name" ? state.message : undefined}>
              {(c) => <Input {...c} name="full_name" defaultValue={me.name} maxLength={100} autoComplete="name" className="max-w-sm" />}
            </Field>
          )}
        </ActionForm>
      </Card>

      <Card id="password-title" title={w.password_title}>
        <ActionForm key={pwKey} action={changePassword} submit={pw.submit} onDone={() => setPwKey((k) => k + 1)}>
          {(state) => (
            <div className="flex max-w-sm flex-col gap-5">
              <PasswordFields words={pw} field={field} state={state} />
            </div>
          )}
        </ActionForm>
      </Card>

      <Card id="authenticator-title" title={w.authenticator_title}>
        <p className="flex items-center gap-2 text-md font-semibold">
          {hasAuthenticator ? (
            <>
              <ShieldCheckIcon aria-hidden className="size-5 text-success" />
              <span className="text-success">{w.authenticator_on}</span>
            </>
          ) : (
            <>
              <ShieldAlertIcon aria-hidden className="size-5 text-warning" />
              <span className="text-warning">{w.authenticator_off}</span>
            </>
          )}
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button variant="outline" className="self-start" />}>
            {hasAuthenticator ? w.authenticator_replace : w.authenticator_add}
          </DialogTrigger>
          <DialogContent closeLabel={common.close} className="max-h-[90dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{hasAuthenticator ? w.authenticator_replace : w.authenticator_add}</DialogTitle>
              <DialogDescription>{w.authenticator_replace_intro}</DialogDescription>
            </DialogHeader>
            {open && <EnrollForm words={enroll} codeLabel={codeLabel} field={field} replace onDone={done} />}
          </DialogContent>
        </Dialog>
      </Card>
    </div>
  );
}
