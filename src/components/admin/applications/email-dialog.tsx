"use client";

// "ইমেইল" in a list row and "ইমেইল আবার পাঠান" on the profile (docs/02): choose which email,
// then send it with a spinner; the answer comes back as a toast (DESIGN.md §7).
import { MailIcon } from "lucide-react";
import { useState } from "react";

import { sendEmailAgain } from "@/actions/admin/applications";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { useRunAction } from "../action-form";

export type EmailDialogWords = {
  trigger: string;
  title: string;
  to: string;
  send: string;
  cancel: string;
  close: string;
  kinds: Record<string, string>;
};

export function EmailDialog({ id, email, kinds, words, size = "sm", iconLabel }: { id: string; email: string; kinds: string[]; words: EmailDialogWords; size?: "sm" | "default"; /** Icon-only button with this accessible name (the list's table). */ iconLabel?: string }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState(kinds[0]);
  const { pending, run } = useRunAction();
  const group = `email-kind-${id}`;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size={iconLabel ? "icon" : size} aria-label={iconLabel} title={iconLabel} />}>
        <MailIcon aria-hidden />
        {!iconLabel && words.trigger}
      </DialogTrigger>
      <DialogContent closeLabel={words.close}>
        <DialogHeader>
          <DialogTitle>{words.title}</DialogTitle>
          <DialogDescription>
            {words.to.split("{email}")[0]}
            <span dir="ltr">{email}</span>
            {words.to.split("{email}")[1]}
          </DialogDescription>
        </DialogHeader>
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">{words.title}</legend>
          {kinds.map((k) => (
            <label key={k} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md px-3 ring-1 ring-line has-checked:bg-surface-muted has-checked:ring-2 has-checked:ring-selected">
              <input type="radio" name={group} value={k} checked={kind === k} onChange={() => setKind(k)} className="size-5 accent-selected" />
              <span className="text-md text-heading">{words.kinds[k] ?? k}</span>
            </label>
          ))}
        </fieldset>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{words.cancel}</DialogClose>
          <Button loading={pending} onClick={() => run(() => sendEmailAgain(id, kind), () => setOpen(false))}>
            {words.send}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
