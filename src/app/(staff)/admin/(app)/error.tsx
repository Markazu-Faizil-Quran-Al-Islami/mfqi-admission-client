"use client";

// When an admin screen cannot be shown (docs/02 → "States every screen needs"): what happened
// and a way to try again. Nothing about the error itself is shown or logged here.
import { CircleAlertIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";

import admin from "../../../../../content/admin.json";

export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  const w = admin.common;
  return (
    <div role="alert" className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-lg bg-surface p-8 text-center ring-1 ring-line">
      <CircleAlertIcon aria-hidden className="size-10 text-error" strokeWidth={1.75} />
      <h1 className="text-2xl font-bold text-heading">{w.error_title}</h1>
      <p className="text-md text-body">{w.error_body}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={() => retry()}>{w.retry}</Button>
        <Link href="/admin" className={buttonVariants({ variant: "outline" })}>
          {w.back_to_dashboard}
        </Link>
      </div>
    </div>
  );
}
