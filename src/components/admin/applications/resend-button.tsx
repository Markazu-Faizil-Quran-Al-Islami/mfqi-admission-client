"use client";

// "আবার পাঠান" on a failed row of the email log (docs/02 → "Other admin screens").
import { RotateCwIcon } from "lucide-react";

import { sendEmailAgain } from "@/actions/admin/applications";
import { Button } from "@/components/ui/button";

import { useRunAction } from "../action-form";

export function ResendButton({ applicationId, kind, label, ariaLabel }: { applicationId: string; kind: string; label: string; ariaLabel: string }) {
  const { pending, run } = useRunAction();
  return (
    <Button variant="outline" size="sm" loading={pending} aria-label={ariaLabel} onClick={() => run(() => sendEmailAgain(applicationId, kind))}>
      <RotateCwIcon aria-hidden />
      {label}
    </Button>
  );
}
