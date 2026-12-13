"use client";

// "পরীক্ষার তারিখ দিয়ে ইমেইল পাঠান" (docs/02 → "Applications list", 1; docs/04 → "Bulk exam
// scheduling"): date, time, place (defaults from settings) and an optional note, a preview of the
// email, the number of recipients and how many are skipped; then the ids go to the server ten at
// a time with a progress bar, waiting when the SMTP pace (MAIL_MAX_PER_MINUTE) is reached, and end
// with a summary and "retry the failed ones". Nothing runs after the tab closes.
import { CalendarClockIcon, CircleAlertIcon, CircleCheckIcon, CircleMinusIcon, MailXIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { previewScheduleEmail, scheduleExam, schedulePlan, type ScheduleResult } from "@/actions/admin/applications";
import { Field, type FieldWords } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toBn } from "@/lib/digits";
import type { AdminWords } from "@/lib/admin/words";

type Words = AdminWords["schedule"] & { cancel: string; close: string };
type Totals = { sent: string[]; failed: string[]; notSent: string[]; skipped: string[] };
type Phase = "form" | "running" | "done";

const BATCH = 10;
const todayDhaka = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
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
  const [phase, setPhase] = useState<Phase>("form");
  const [eligible, setEligible] = useState<string[] | null>(null);
  const [planFailed, setPlanFailed] = useState(false);
  const [values, setValues] = useState({ date: "", time: defaults.time, venue: defaults.venue, note: "" });
  const [errors, setErrors] = useState<Partial<Record<"date" | "time" | "venue" | "note" | "form", string>>>({});
  const [preview, setPreview] = useState<{ subject: string; html: string } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [waiting, setWaiting] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [totals, setTotals] = useState<Totals>({ sent: [], failed: [], notSent: [], skipped: [] });
  const sentTimes = useRef<number[]>([]);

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

  async function run(list: string[], keep: Totals) {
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
      let r: ScheduleResult;
      try {
        r = await scheduleExam({ ids: batch, ...values });
      } catch {
        setStopped(true);
        acc.failed.push(...list.slice(i));
        break;
      }
      if (!r.ok) {
        if (r.field && i === 0) {
          setErrors({ [r.field]: r.message });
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

  const skippedBefore = eligible ? ids.length - eligible.length : 0;
  const percent = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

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
              if (check()) void run(eligible, { sent: [], failed: [], notSent: [], skipped: ids.filter((id) => !eligible.includes(id)) });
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

        {phase === "running" && (
          <div className="flex flex-col gap-4">
            <Progress value={percent}>
              <ProgressLabel>{words.progress_label}</ProgressLabel>
              <ProgressValue>{() => words.progress.replace("{total}", toBn(progress.total)).replace("{done}", toBn(progress.done))}</ProgressValue>
            </Progress>
            <p aria-live="polite" className="min-h-6 text-md text-body">
              {waiting ? words.waiting : words.keep_open}
            </p>
          </div>
        )}

        {phase === "done" && (
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-bold text-heading">{words.summary_title}</h3>
            {stopped && <p role="alert" className="text-md text-error">{words.stopped}</p>}
            <ul aria-live="polite" className="flex flex-col gap-2 text-md">
              <li className="flex items-center gap-2 text-heading">
                <CircleCheckIcon aria-hidden className="size-5 text-success" />
                {count(words.sent, totals.sent.length)}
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
            <DialogFooter>
              {totals.failed.length > 0 && (
                <Button variant="outline" onClick={() => void run(totals.failed, totals)}>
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
