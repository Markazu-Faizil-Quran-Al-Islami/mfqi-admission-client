"use client";

// The success page's card (docs/02-SITE-STRUCTURE.md → "Success page"). The page is static, so
// the token is read here from the address. The number comes from this browser's session (the
// form put it there); otherwise the server finds it by the token (findApplication). The PDF
// button opens /api/pdf/application/<token>; the status link opens /status with the number filled.
import { CheckIcon, CircleCheckIcon, CopyIcon, DownloadIcon, ListChecksIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { findApplication } from "@/actions/submit-application";
import { buttonVariants } from "@/components/ui/button-variants";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type Words = {
  title: string;
  reg_no_label: string;
  copy: string;
  copied: string;
  body: { save: string; copy_sent: string; exam_date: string };
  download_button: string;
  status_link: string;
  not_found: string;
  loading: string;
};

type State = { status: "loading" } | { status: "found"; regNo: string; token: string } | { status: "missing" };

/** The number: from this browser's session, else from the server by the token. */
async function resolve(): Promise<State> {
  const token = new URLSearchParams(window.location.search).get("token") ?? "";
  if (!token) return { status: "missing" };
  try {
    const saved = sessionStorage.getItem(`mfqi-reg-${token}`);
    if (saved) return { status: "found", regNo: saved, token };
  } catch {
    // No sessionStorage: ask the server.
  }
  try {
    const found = await findApplication(token);
    return found ? { status: "found", regNo: found.regNo, token } : { status: "missing" };
  } catch {
    return { status: "missing" };
  }
}

/** help: shown with the "not found" line — the office phones and a link back to the form. */
export function SuccessCard({ words, help }: { words: Words; help: React.ReactNode }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    resolve().then((s) => {
      if (!cancelled) setState(s);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function copy(regNo: string) {
    try {
      await navigator.clipboard.writeText(regNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard refused: the number stays selectable on the page.
    }
  }

  if (state.status === "loading") {
    return (
      <div className="flex min-h-64 items-center justify-center" role="status">
        <Spinner label={words.loading} />
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <div className="flex flex-col items-center gap-5 rounded-lg bg-surface p-6 text-center ring-1 ring-line md:p-10">
        <h1 className="text-5xl">{words.not_found}</h1>
        {help}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 rounded-lg bg-surface p-6 text-center ring-1 ring-line md:p-10">
      <CircleCheckIcon aria-hidden className="size-14 text-success" strokeWidth={1.75} />
      <h1 className="text-6xl">{words.title}</h1>
      <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-md bg-surface-muted p-5 ring-1 ring-line">
        <p className="text-md font-medium text-muted">{words.reg_no_label}</p>
        <p dir="ltr" className="font-mono text-4xl font-bold tracking-wide text-heading select-all">
          {state.regNo}
        </p>
        <button
          type="button"
          onClick={() => copy(state.regNo)}
          className={cn(buttonVariants({ variant: "outline" }), "min-w-40")}
        >
          {copied ? <CheckIcon aria-hidden className="size-4.5" /> : <CopyIcon aria-hidden className="size-4.5" />}
          {copied ? words.copied : words.copy}
        </button>
        <span role="status" className="sr-only">
          {copied ? words.copied : ""}
        </span>
      </div>
      <a href={`/api/pdf/application/${state.token}`} className={cn(buttonVariants(), "min-w-60")}>
        <DownloadIcon aria-hidden className="size-5" />
        {words.download_button}
      </a>
      <Link href={`/status?reg=${encodeURIComponent(state.regNo)}`} className={cn(buttonVariants({ variant: "outline" }), "min-w-60")}>
        <ListChecksIcon aria-hidden className="size-5" />
        {words.status_link}
      </Link>
      <div className="flex flex-col gap-2 text-lg text-body">
        <p>{words.body.save}</p>
        <p>{words.body.copy_sent}</p>
        <p>{words.body.exam_date}</p>
      </div>
    </div>
  );
}
