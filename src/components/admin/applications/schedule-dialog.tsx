"use client";

// "পরীক্ষার তারিখ দিয়ে ইমেইল পাঠান" (docs/02 → "Applications list", 1; docs/04 → "Bulk exam
// scheduling"): date, time, place (defaults from settings) and an optional note, a preview of the
// email, the number of recipients and how many are skipped; then the ids go to the server ten at
// a time with a progress bar, waiting when the SMTP pace (MAIL_MAX_PER_MINUTE) is reached, and end
// with a summary and "retry the failed ones". Nothing runs after the tab closes.
import { CalendarClockIcon, CircleAlertIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { previewScheduleEmail, scheduleExam, schedulePlan } from "@/actions/admin/applications";
import { Field, type FieldWords } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toBn } from "@/lib/digits";
import type { AdminWords } from "@/lib/admin/words";

import { BatchProgress, BatchSummary, useBatchRun } from "../batch-run";

type Words = AdminWords["schedule"] & { cancel: string; close: string };
const todayDhaka = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const count = (template: string, n: number) => template.replace("{count}", toBn(n));

export function ScheduleDialog({
  ids,
  defaults,
  maxPerMinute,
  words,
  field,
  trigger,
  triggerVariant = "primary",
  onFinished,
}: {
  ids: string[];
  defaults: { venue: string; time: string };
  maxPerMinute: number;
  words: Words;
  field: FieldWords;
  trigger: string;
  triggerVariant?: "primary" | "outline";
  onFinished?: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { phase, setPhase, progress, waiting, stopped, totals, run } = useBatchRun(maxPerMinute);
  const [eligible, setEligible] = useState<string[] | null>(null);
  const [planFailed, setPlanFailed] = useState(false);
  const [values, setValues] = useState({ date: "", time: defaults.time, venue: defaults.venue, note: "" });
  const [errors, setErrors] = useState<Partial<Record<"date" | "time" | "venue" | "note" | "form", string>>>({});
  const [preview, setPreview] = useState<{ subject: string; html: string } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  async function start() {
    setPhase("form");
    setErrors({});
    setPreview(null);
    setPreviewOpen(false);
    setEligible(null);
    setPlanFailed(false);
    const plan = await schedulePlan(ids);
    if (plan === null) setPlanFailed(true);
    else setEligible(plan);
  }

  function onOpenChange(next: boolean) {
    if (!next && phase === "running") return; // closes only when the batches are done
    setOpen(next);
    if (next) void start();
    else if (phase === "done") {
      router.refresh();
      onFinished?.();
    }
  }

  async function loadPreview(first = eligible?.[0]) {
    if (!first) return;
    setPreview(await previewScheduleEmail({ id: first, ...values }));
  }

  function check(): boolean {
    const e: typeof errors = {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) || values.date < todayDhaka()) e.date = words.date_invalid;
    if (!/^\d{2}:\d{2}$/.test(values.time)) e.time = words.time_invalid;
    if (!values.venue.trim()) e.venue = words.venue_required;
    setErrors(e);
    return !Object.keys(e).length;
  }

  const send = (list: string[], keep: Parameters<typeof run>[2]) =>
    run(list, (batch) => scheduleExam({ ids: batch, ...values }), keep, (field, message) => setErrors({ [field]: message }));

  const skippedBefore = eligible ? ids.length - eligible.length : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={<Button variant={triggerVariant} size="sm" />}>
        <CalendarClockIcon aria-hidden />
        {trigger}
      </DialogTrigger>
      <DialogContent closeLabel={words.close} className="max-h-[90dvh] overflow-y-auto md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{words.title}</DialogTitle>
          <DialogDescription>
            {eligible === null && !planFailed ? (
              <span className="inline-flex items-center gap-2">
                <Spinner aria-hidden className="size-4" />
                {words.progress_label}
              </span>
            ) : eligible ? (
              count(words.recipients, eligible.length)
            ) : null}
          </DialogDescription>
        </DialogHeader>

        {planFailed && <p role="alert" className="text-md text-error">{words.stopped}</p>}

        {phase === "form" && eligible && eligible.length === 0 && (
          <p className="flex items-start gap-2 rounded-md bg-warning-bg p-3 text-md text-heading">
            <CircleAlertIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-warning" />
            {words.nothing}
          </p>
        )}

        {phase === "form" && eligible && eligible.length > 0 && (
          <form
            noValidate
            className="flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (check()) void send(eligible, { sent: [], failed: [], notSent: [], skipped: ids.filter((id) => !eligible.includes(id)) });
            }}
          >
            {skippedBefore > 0 && (
              <p className="flex items-start gap-2 rounded-md bg-warning-bg p-3 text-md text-heading">
                <CircleAlertIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-warning" />
                {count(words.skipped_note, skippedBefore)}
              </p>
            )}
            <div className="grid gap-5 md:grid-cols-2">
              <Field label={words.date} required words={field} error={errors.date}>
                {(c) => (
                  <Input
                    {...c}
                    type="date"
                    name="date"
                    min={todayDhaka()}
                    value={values.date}
                    onChange={(e) => setValues((v) => ({ ...v, date: e.target.value }))}
                    onBlur={() => previewOpen && void loadPreview()}
                  />
                )}
              </Field>
              <Field label={words.time} required words={field} error={errors.time}>
                {(c) => (
                  <Input
                    {...c}
                    type="time"
                    name="time"
                    value={values.time}
                    onChange={(e) => setValues((v) => ({ ...v, time: e.target.value }))}
                    onBlur={() => previewOpen && void loadPreview()}
                  />
                )}
              </Field>
            </div>
            <Field label={words.venue} required words={field} error={errors.venue}>
              {(c) => (
                <Input
                  {...c}
                  name="venue"
                  maxLength={200}
                  value={values.venue}
                  onChange={(e) => setValues((v) => ({ ...v, venue: e.target.value }))}
                  onBlur={() => previewOpen && void loadPreview()}
                />
              )}
            </Field>
            <Field label={words.note} hint={words.note_hint} words={field} error={errors.note}>
              {(c) => (
                <Textarea
                  {...c}
                  name="note"
                  maxLength={300}
                  value={values.note}
                  onChange={(e) => setValues((v) => ({ ...v, note: e.target.value }))}
                  onBlur={() => previewOpen && void loadPreview()}
                />
              )}
            </Field>
            <details
              className="rounded-md ring-1 ring-line"
              onToggle={(e) => {
                const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                setPreviewOpen(isOpen);
                if (isOpen) void loadPreview();
              }}
            >
              <summary className="flex min-h-12 cursor-pointer items-center px-4 text-md font-semibold text-heading">{words.preview}</summary>
              <div className="flex flex-col gap-2 border-t border-line p-4">
                <p className="text-sm text-muted">{words.preview_hint}</p>
                {preview ? (
                  <>
                    <p className="text-md font-semibold text-heading">{preview.subject}</p>
                    <iframe title={words.preview} sandbox="" srcDoc={preview.html} className="h-96 w-full rounded-md bg-white ring-1 ring-line" />
                  </>
                ) : (
                  <Spinner aria-hidden className="size-5" />
                )}
              </div>
            </details>
            <p className="text-sm text-muted">{words.keep_open}</p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {words.cancel}
              </Button>
              <Button type="submit">{words.submit}</Button>
            </DialogFooter>
          </form>
        )}

        {phase === "running" && <BatchProgress progress={progress} waiting={waiting} words={words} />}

        {phase === "done" && (
          <div className="flex flex-col gap-4">
            <BatchSummary totals={totals} stopped={stopped} words={words} />
            <DialogFooter>
              {totals.failed.length > 0 && (
                <Button variant="outline" onClick={() => void send(totals.failed, totals)}>
                  {words.retry}
                </Button>
              )}
              <Button onClick={() => onOpenChange(false)}>{words.close}</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
