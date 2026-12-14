"use client";

// The exam day's two bulk actions for managers (docs/02 → "Exam day"): publish every saved
// result of the date (each family gets the result email with its result sheet), and mark everyone
// still waiting as absent (each gets the cancellation email). Both ask first, with the count, then
// run in batches with the shared progress bar and summary.
import { CircleAlertIcon, MegaphoneIcon, UserXIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  absentPlan,
  markAbsentMany,
  publishPlan,
  publishResults,
} from "@/actions/admin/results";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { AdminWords } from "@/lib/admin/words";
import { toBn } from "@/lib/digits";

import {
  BatchProgress,
  BatchSummary,
  noTotals,
  useBatchRun,
  type BatchWords,
} from "../batch-run";

type Words = AdminWords["exams"];

export function ExamBulkDialog({
  kind,
  date,
  maxPerMinute,
  words,
  batchWords,
  common,
}: {
  kind: "publish" | "absent";
  date: string;
  maxPerMinute: number;
  words: Words;
  batchWords: BatchWords & { retry: string };
  common: { cancel: string; close: string };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [ids, setIds] = useState<string[] | null>(null);
  const [planFailed, setPlanFailed] = useState(false);
  const { phase, setPhase, progress, waiting, stopped, totals, run } =
    useBatchRun(maxPerMinute);
  const publish = kind === "publish";
  const title = publish ? words.publish_all : words.absent_all;
  // A retry resends the email to rows the first pass already changed.
  const callWith = (retry: boolean) => (batch: string[]) =>
    publish
      ? publishResults({ ids: batch, retry })
      : markAbsentMany({ ids: batch, retry });

  async function load() {
    setPhase("form");
    setIds(null);
    setPlanFailed(false);
    const plan = await (publish ? publishPlan(date) : absentPlan(date));
    if (plan === null) setPlanFailed(true);
    else setIds(plan);
  }

  function onOpenChange(next: boolean) {
    if (!next && phase === "running") return; // closes only when the batches are done
    setOpen(next);
    if (next) void load();
    else if (phase === "done") router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant={publish ? "primary" : "outline"}
            size="sm"
            className="w-full py-2 text-center whitespace-normal md:w-auto md:whitespace-nowrap"
          />
        }
      >
        {publish ? <MegaphoneIcon aria-hidden /> : <UserXIcon aria-hidden />}
        {title}
      </DialogTrigger>
      <DialogContent closeLabel={common.close} className="md:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {ids === null && !planFailed ? (
              <span className="inline-flex items-center gap-2">
                <Spinner aria-hidden className="size-4" />
                {batchWords.progress_label}
              </span>
            ) : ids && ids.length > 0 ? (
              (publish ? words.publish_body : words.absent_body).replace(
                "{count}",
                toBn(ids.length),
              )
            ) : null}
          </DialogDescription>
        </DialogHeader>

        {planFailed && (
          <p role="alert" className="text-md text-error">
            {batchWords.stopped}
          </p>
        )}

        {phase === "form" && ids && ids.length === 0 && (
          <p className="flex items-start gap-2 rounded-md bg-warning-bg p-3 text-md text-heading">
            <CircleAlertIcon
              aria-hidden
              className="mt-0.5 size-5 shrink-0 text-warning"
            />
            {publish ? words.nothing_publish : words.nothing_absent}
          </p>
        )}

        {phase === "form" && ids && ids.length > 0 && (
          <>
            <p className="text-sm text-muted">{batchWords.keep_open}</p>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                {common.cancel}
              </Button>
              <Button
                variant={publish ? "primary" : "danger-filled"}
                onClick={() => void run(ids, callWith(false), noTotals())}
              >
                {words.start}
              </Button>
            </DialogFooter>
          </>
        )}

        {phase === "running" && (
          <BatchProgress
            progress={progress}
            waiting={waiting}
            words={batchWords}
          />
        )}

        {phase === "done" && (
          <div className="flex flex-col gap-4">
            <BatchSummary
              totals={totals}
              stopped={stopped}
              words={batchWords}
            />
            <DialogFooter>
              {totals.failed.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() =>
                    void run(totals.failed, callWith(true), totals)
                  }
                >
                  {batchWords.retry}
                </Button>
              )}
              <Button onClick={() => onOpenChange(false)}>
                {common.close}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
