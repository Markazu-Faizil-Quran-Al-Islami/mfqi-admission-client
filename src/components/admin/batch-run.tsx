"use client";

// The bulk email run shared by the exam date (Phase 6), the result publication and "mark
// everyone absent" (Phase 7): ids go to the server BATCH at a time, waiting when the SMTP pace
// (MAIL_MAX_PER_MINUTE) is reached, with a progress bar and a summary that offers to retry the
// failed ones. Nothing runs after the tab closes (docs/04).
import { CircleAlertIcon, CircleCheckIcon, CircleMinusIcon, MailXIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { BATCH, type BatchResult } from "@/lib/admin/batch";
import type { AdminWords } from "@/lib/admin/words";
import { toBn } from "@/lib/digits";

export type BatchWords = Pick<
  AdminWords["schedule"],
  "progress_label" | "progress" | "waiting" | "keep_open" | "summary_title" | "stopped" | "sent" | "failed" | "not_sent" | "skipped"
>;
export type Totals = Pick<BatchResult, "sent" | "failed" | "notSent" | "skipped">;
export type RunPhase = "form" | "running" | "done";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const count = (template: string, n: number) => template.replace("{count}", toBn(n));
export const noTotals = (): Totals => ({ sent: [], failed: [], notSent: [], skipped: [] });

export function useBatchRun(maxPerMinute: number) {
  const [phase, setPhase] = useState<RunPhase>("form");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [waiting, setWaiting] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [totals, setTotals] = useState<Totals>(noTotals);
  const sentTimes = useRef<number[]>([]);

  /** Waits until another `n` emails fit in the last minute's allowance. */
  async function pace(n: number) {
    for (;;) {
      const now = Date.now();
      sentTimes.current = sentTimes.current.filter((t) => now - t < 60_000);
      if (sentTimes.current.length + n <= maxPerMinute) return;
      setWaiting(true);
      await sleep(Math.max(1000, 60_000 - (now - sentTimes.current[0]) + 250));
    }
  }

  /**
   * Runs `call` over `list` in batches. `keep` holds what an earlier run already counted (a retry
   * adds to it). `onFieldError` gets a field the server refused on the first batch: the run stops
   * and goes back to the form.
   */
  async function run(list: string[], call: (ids: string[]) => Promise<BatchResult>, keep: Totals, onFieldError?: (field: string, message: string) => void) {
    setPhase("running");
    setStopped(false);
    setProgress({ done: 0, total: list.length });
    // Copies: the earlier totals are React state and stay untouched.
    const acc: Totals = { sent: [...keep.sent], skipped: [...keep.skipped], notSent: [...keep.notSent], failed: [] };
    const size = Math.max(1, Math.min(BATCH, maxPerMinute));
    for (let i = 0; i < list.length; i += size) {
      const batch = list.slice(i, i + size);
      await pace(batch.length);
      setWaiting(false);
      let r: BatchResult;
      try {
        r = await call(batch);
      } catch {
        setStopped(true);
        acc.failed.push(...list.slice(i));
        break;
      }
      if (!r.ok) {
        if (r.field && i === 0 && onFieldError) {
          onFieldError(r.field, r.message ?? "");
          setPhase("form");
          return;
        }
        setStopped(true);
        acc.failed.push(...list.slice(i));
        break;
      }
      const now = Date.now();
      for (let k = 0; k < r.sent.length + r.failed.length; k++) sentTimes.current.push(now);
      acc.sent.push(...r.sent);
      acc.failed.push(...r.failed);
      acc.notSent.push(...r.notSent);
      acc.skipped.push(...r.skipped);
      setProgress({ done: Math.min(list.length, i + batch.length), total: list.length });
    }
    setTotals(acc);
    setWaiting(false);
    setPhase("done");
  }

  return { phase, setPhase, progress, waiting, stopped, totals, run };
}

export function BatchProgress({ progress, waiting, words }: { progress: { done: number; total: number }; waiting: boolean; words: BatchWords }) {
  const percent = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
  return (
    <div className="flex flex-col gap-4">
      <Progress value={percent}>
        <ProgressLabel>{words.progress_label}</ProgressLabel>
        <ProgressValue>{() => words.progress.replace("{total}", toBn(progress.total)).replace("{done}", toBn(progress.done))}</ProgressValue>
      </Progress>
      <p aria-live="polite" className="min-h-6 text-md text-body">
        {waiting ? words.waiting : words.keep_open}
      </p>
    </div>
  );
}

/** The summary: what was sent, failed, not sent (email off) and skipped, each with an icon. */
export function BatchSummary({ totals, stopped, words, sentLabel }: { totals: Totals; stopped: boolean; words: BatchWords; sentLabel?: string }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-xl font-bold text-heading">{words.summary_title}</h3>
      {stopped && <p role="alert" className="text-md text-error">{words.stopped}</p>}
      <ul aria-live="polite" className="flex flex-col gap-2 text-md">
        <li className="flex items-center gap-2 text-heading">
          <CircleCheckIcon aria-hidden className="size-5 text-success" />
          {count(sentLabel ?? words.sent, totals.sent.length)}
        </li>
        {totals.failed.length > 0 && (
          <li className="flex items-center gap-2 text-heading">
            <MailXIcon aria-hidden className="size-5 text-error" />
            {count(words.failed, totals.failed.length)}
          </li>
        )}
        {totals.notSent.length > 0 && (
          <li className="flex items-center gap-2 text-heading">
            <CircleAlertIcon aria-hidden className="size-5 text-warning" />
            {count(words.not_sent, totals.notSent.length)}
          </li>
        )}
        {totals.skipped.length > 0 && (
          <li className="flex items-center gap-2 text-heading">
            <CircleMinusIcon aria-hidden className="size-5 text-muted" />
            {count(words.skipped, totals.skipped.length)}
          </li>
        )}
      </ul>
    </div>
  );
}
