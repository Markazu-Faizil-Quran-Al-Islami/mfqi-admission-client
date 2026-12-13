"use client";

// The admin's form and confirm patterns. A form posts to its Server Action, shows a field's
// error under the field and any other error above the button, and confirms success with a toast.
// A confirm button asks first in a dialog, then runs the action with a spinner (DESIGN.md §7).
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { FormState } from "@/lib/admin/form-state";

import { FormMessage } from "./auth-forms";

type Action = (prev: FormState, data: FormData) => Promise<FormState>;

export function ActionForm({
  action,
  submit,
  children,
  onDone,
  className = "flex flex-col gap-5",
}: {
  action: Action;
  submit: string;
  children: (state: FormState) => React.ReactNode;
  onDone?: () => void;
  className?: string;
}) {
  const router = useRouter();
  // The toast is shown as the answer arrives, not in the effect: when the action refreshes the
  // session cookie, Next.js re-renders the page with the same answer, and a form the new page no
  // longer has (the cancel form of a now cancelled application) unmounts before its effect runs.
  const [state, run, pending] = useActionState(async (prev: FormState, data: FormData) => {
    const r = await action(prev, data);
    if (r?.ok && r.message) toast.success(r.message);
    return r;
  }, null);
  // Each answer is handled once, even when the effect runs again for a new onDone.
  const handled = useRef<FormState>(null);
  useEffect(() => {
    if (state?.ok && handled.current !== state) {
      handled.current = state;
      router.refresh();
      onDone?.();
    }
  }, [state, router, onDone]);
  return (
    <form action={run} className={className} noValidate>
      {children(state)}
      {!state?.ok && !state?.field && <FormMessage state={state} />}
      <div>
        <Button type="submit" loading={pending}>
          {submit}
        </Button>
      </div>
    </form>
  );
}

/** Runs a Server Action from a button, with the toast and a refresh. */
export function useRunAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<FormState>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (r?.ok) {
        if (r.message) toast.success(r.message);
        router.refresh();
        after?.();
      } else if (r?.message) {
        toast.error(r.message, { duration: Infinity });
      }
    });
  return { pending, run };
}

export function ConfirmDialog({
  trigger,
  title,
  body,
  confirm,
  cancel,
  close,
  danger = false,
  onConfirm,
}: {
  /** The button that opens the dialog: its look and its words. */
  trigger: { label: React.ReactNode; variant?: "primary" | "outline" | "ghost" | "danger"; size?: "sm" | "icon"; ariaLabel?: string; disabled?: boolean };
  title: string;
  body: string;
  confirm: string;
  cancel: string;
  close: string;
  danger?: boolean;
  onConfirm: () => Promise<FormState>;
}) {
  const [open, setOpen] = useState(false);
  const { pending, run } = useRunAction();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        disabled={trigger.disabled}
        render={<Button variant={trigger.variant ?? "outline"} size={trigger.size ?? "sm"} aria-label={trigger.ariaLabel} />}
      >
        {trigger.label}
      </DialogTrigger>
      <DialogContent closeLabel={close}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{body}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{cancel}</DialogClose>
          <Button
            variant={danger ? "danger-filled" : "primary"}
            loading={pending}
            onClick={() => run(onConfirm, () => setOpen(false))}
          >
            {confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
