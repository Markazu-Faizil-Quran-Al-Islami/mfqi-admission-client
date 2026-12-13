"use client";

// The admission form's own controls (docs/02-SITE-STRUCTURE.md → "Admission form"): native
// inputs styled to DESIGN.md, so the page stays light. Every word arrives as a prop from content/.
import { CircleAlertIcon, ImageIcon, XIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { fieldControl } from "@/components/ui/field-control";
import { NativeSelect } from "@/components/ui/native-select";
import { toBn } from "@/lib/digits";
import { mobileCounter, typeMobile } from "@/lib/forms/mobile";
import { ageOn, AGE, dateFromParts, dhakaToday } from "@/lib/forms/schema";
import { cn } from "@/lib/utils";

/** Radio choices as large cards: a native radio inside a label, the whole card its tap area. */
export function RadioCards({
  name,
  legend,
  options,
  required,
  error,
  words,
  onBlur,
}: {
  name: string;
  legend: string;
  options: { value: string; label: string }[];
  required: boolean;
  error?: string;
  words: { required: string; optional: string; errorPrefix: string };
  onBlur: () => void;
}) {
  return (
    <fieldset
      id={name}
      tabIndex={-1}
      role="radiogroup"
      aria-labelledby={`${name}-legend`}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${name}-error` : undefined}
      className="flex flex-col gap-2"
    >
      <legend id={`${name}-legend`} className="mb-2 text-md font-medium text-heading">
        {legend}{" "}
        {required ? (
          <>
            <span aria-hidden className="text-error">*</span>
            <span className="sr-only">({words.required})</span>
          </>
        ) : (
          <span className="text-sm font-normal text-muted">({words.optional})</span>
        )}
      </legend>
      <div className="grid grid-cols-2 gap-3">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-md bg-surface px-3.5 font-medium text-body ring-1 ring-field transition-shadow",
              "hover:ring-body has-checked:ring-2 has-checked:ring-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2",
              error && "ring-error",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              onBlur={onBlur}
              className="size-5 shrink-0 accent-(--color-primary) focus-visible:outline-none" />
            {o.label}
          </label>
        ))}
      </div>
      {error && <FieldError id={`${name}-error`} message={error} prefix={words.errorPrefix} />}
    </fieldset>
  );
}

export function FieldError({ id, message, prefix }: { id: string; message: string; prefix: string }) {
  return (
    <p id={id} className="flex items-start gap-2 text-sm font-medium text-error">
      <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>
        <span className="sr-only">{prefix}:</span> {message}
      </span>
    </p>
  );
}

/**
 * The mobile field of the present online form: Bengali digits become Latin, everything but
 * digits is dropped, a leading 88 is cut, at most 11 digits, and a counter ০/১১ at the end.
 */
export function MobileInput({
  name,
  value,
  placeholder,
  onChange,
  onBlur,
  control,
}: {
  name: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  control: { id: string; "aria-invalid"?: true; "aria-describedby"?: string; "aria-required"?: true };
}) {
  const counterId = `${name}-count`;
  return (
    <span className="relative block">
      <input
        {...control}
        aria-describedby={[control["aria-describedby"], counterId].filter(Boolean).join(" ")}
        name={name}
        type="tel"
        inputMode="numeric"
        autoComplete={name === "guardian_mobile_confirm" ? "off" : "tel-national"}
        dir="ltr"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(typeMobile(e.target.value))}
        onBlur={onBlur}
        className={cn(fieldControl, "h-12 pe-16 text-start tabular-nums")}
      />
      <span id={counterId} aria-hidden className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-sm text-muted tabular-nums">
        {mobileCounter(value)}
      </span>
    </span>
  );
}

const noSubscription = () => () => {};
const noDate = () => null;

/** Date of birth as three selects (day, month in Bengali, year), with the age beside it. */
export function DateOfBirth({
  parts,
  onChange,
  onBlur,
  labels,
  ageWord,
  invalid,
  describedBy,
}: {
  parts: { day: string; month: string; year: string };
  onChange: (p: { day: string; month: string; year: string }) => void;
  onBlur: () => void;
  labels: { day: string; month: string; year: string };
  /** "বয়স: {years} বছর" */
  ageWord: string;
  invalid: boolean;
  describedBy?: string;
}) {
  // Today exists only in the browser: the page is prerendered, so the server has no date and the
  // year list fills in after hydration (the selects keep their size).
  const today = useSyncExternalStore(noSubscription, dhakaToday, noDate);
  const thisYear = today ? Number(today.slice(0, 4)) : 0;
  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) =>
        new Intl.DateTimeFormat("bn-BD", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2000, i, 1))),
      ),
    [],
  );
  const years = thisYear ? Array.from({ length: AGE.max - AGE.min + 2 }, (_, i) => thisYear - AGE.min - i + 1) : [];
  const date = dateFromParts(parts.day, parts.month, parts.year);
  const age = date && today ? ageOn(date, today) : null;
  const select = (key: "day" | "month" | "year", items: { value: string; label: string }[], first?: boolean) => (
    <label className="flex flex-col">
      <span className="sr-only">{labels[key]}</span>
      <NativeSelect
        id={first ? "dob_day" : `dob_${key}`}
        name={`dob_${key}`}
        value={parts[key]}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        // Narrower padding than other selects (the chevron takes 12–32px from the end), so
        // "দিন" is not cut on a 360px phone.
        className="ps-3 pe-9"
        onChange={(e) => onChange({ ...parts, [key]: e.target.value })}
        onBlur={onBlur}
      >
        {/* The part's own word, not "বেছে নিন": three selects share one row, even on a phone. */}
        <option value="">{labels[key]}</option>
        {items.map((it) => (
          <option key={it.value} value={it.value}>
            {it.label}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[1fr_1.25fr_1.1fr] gap-2">
        {select("day", Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: toBn(i + 1) })), true)}
        {select("month", months.map((m, i) => ({ value: String(i + 1), label: m })))}
        {select("year", years.map((y) => ({ value: String(y), label: toBn(y) })))}
      </div>
      {age !== null && age >= 0 && (
        <p className="text-sm font-medium text-primary" aria-live="polite">
          {ageWord.replace("{years}", toBn(age))}
        </p>
      )}
    </div>
  );
}

/** The longest side the photo may have after resizing, and its size limit (content/form.json). */
const PHOTO = { maxWidth: 600, maxHeight: 750, maxBytes: 300 * 1024 };

/** Resizes a JPEG or PNG in the browser to fit 600x750 and at most 300 KB, as a JPEG. */
async function resizePhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, PHOTO.maxWidth / bitmap.width, PHOTO.maxHeight / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  // A passport photo's matte: a transparent PNG becomes a JPEG on white, in either theme. A value
  // of the image, not of the interface, so it is not a DESIGN.md token.
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.88, 0.8, 0.7, 0.6, 0.5]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (blob && blob.size <= PHOTO.maxBytes) return blob;
  }
  throw new Error("too large");
}

/** The photo: optional, chosen from the gallery or the camera, resized, previewed, removable. */
export function PhotoPicker({
  photo,
  onPhoto,
  words,
  error,
  onError,
  control,
}: {
  photo: Blob | null;
  onPhoto: (blob: Blob | null) => void;
  words: { choose: string; replace: string; remove: string; photo_type: string; photo_unreadable: string };
  error?: string;
  onError: (message: string | null) => void;
  control: { id: string; "aria-invalid"?: true; "aria-describedby"?: string };
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const url = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  async function choose(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      onError(words.photo_type);
      return;
    }
    setBusy(true);
    try {
      onPhoto(await resizePhoto(file));
      onError(null);
    } catch {
      onError(words.photo_unreadable);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex h-30 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-muted ring-1 ring-line">
        {url ? (
          // A local preview of the resized photo (a blob URL): next/image does not apply.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="size-full object-cover" />
        ) : (
          <ImageIcon aria-hidden className="size-8 text-muted" />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <label
          className={cn(
            "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 font-bold text-primary shadow-[inset_0_0_0_1.5px_var(--color-primary)] transition-colors hover:bg-surface-muted has-focus-visible:outline-3 has-focus-visible:outline-offset-2",
            error && "shadow-[inset_0_0_0_1.5px_var(--error)]",
            busy && "pointer-events-none opacity-50",
          )}
        >
          <input
            ref={input}
            id={control.id}
            aria-invalid={control["aria-invalid"]}
            aria-describedby={control["aria-describedby"]}
            type="file"
            accept="image/jpeg,image/png"
            className="sr-only"
            onChange={(e) => choose(e.target.files?.[0])}
          />
          {photo ? words.replace : words.choose}
        </label>
        {photo && (
          <button
            type="button"
            onClick={() => onPhoto(null)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-semibold text-muted transition-colors hover:bg-surface-muted hover:text-heading"
          >
            <XIcon aria-hidden className="size-4" />
            {words.remove}
          </button>
        )}
      </div>
    </div>
  );
}
