// "No permission" (docs/02 → "States every screen needs"): what happened and the way back.
import { LockIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button-variants";
import { admin } from "@/lib/content";

export function NoPermission() {
  const w = admin.common;
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-lg bg-surface p-8 text-center ring-1 ring-line">
      <LockIcon aria-hidden className="size-10 text-muted" strokeWidth={1.75} />
      <h1 className="text-2xl font-bold text-heading">{w.no_permission_title}</h1>
      <p className="text-md text-body">{w.no_permission_body}</p>
      <Link href="/admin" className={buttonVariants({ variant: "outline" })}>
        {w.back_to_dashboard}
      </Link>
    </div>
  );
}
