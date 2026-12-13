import { CircleAlertIcon } from "lucide-react"
import { useId } from "react"

import { amiri } from "@/fonts/amiri"
import { cn } from "@/lib/utils"

/** The attributes Field gives its control: spread them onto the input, select or textarea. */
export type ControlProps = {
  id: string
  // No native `required`: the browser's own validation bubbles are in the browser's language,
  // often English. The form is checked on the server (Zod) and errors are shown in Bengali.
  "aria-required"?: true
  "aria-invalid"?: true
  "aria-describedby"?: string
}

export type FieldWords = {
  /** content/ui.json → required: read by screen readers after the label */
  required: string
  /** content/ui.json → optional: shown after the label of an optional field */
  optional: string
  /** content/ui.json → error_prefix: read by screen readers before the error */
  errorPrefix: string
}

type Props = {
  label: string
  /** content/form.json → label_ar: shown small and muted at the end of the line in Amiri, hidden from screen readers */
  labelAr?: string
  hint?: string
  /** The message to show; its presence is the error state. */
  error?: string
  required?: boolean
  words: FieldWords
  /** Pass to use a known id (for example the form column); otherwise one is made. */
  id?: string
  className?: string
  children: (control: ControlProps) => React.ReactNode
}

/**
 * A form field as DESIGN.md §7 describes it: label above (15px/500) with the Arabic word at the
 * end of the line, the control, a hint below in muted text, and an error with an icon. The hint and the
 * error are tied to the control with aria-describedby; aria-invalid turns its border red.
 *
 * Works in Server and Client Components (no state, no effects).
 */
export function Field({ label, labelAr, hint, error, required = false, words, id, className, children }: Props) {
  const made = useId()
  const controlId = id ?? made
  const hintId = `${controlId}-hint`
  const errorId = `${controlId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined

  return (
    <div data-slot="field" data-invalid={error ? "" : undefined} className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <label htmlFor={controlId} className="text-md font-medium text-heading">
          {label}
          {" "}
          {required ? (
            <>
              <span aria-hidden className="text-error">
                *
              </span>
              <span className="sr-only">({words.required})</span>
            </>
          ) : (
            <span className="text-sm font-normal text-muted">({words.optional})</span>
          )}
        </label>
        {labelAr && (
          <span aria-hidden className="ms-auto shrink-0 text-sm text-muted">
            <span lang="ar" dir="rtl" className={cn(amiri.variable, "font-arabic-heading text-lg")}>
              {labelAr}
            </span>
          </span>
        )}
      </div>
      {children({
        id: controlId,
        "aria-required": required ? true : undefined,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })}
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-start gap-2 text-sm font-medium text-error">
          <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            <span className="sr-only">{words.errorPrefix}:</span> {error}
          </span>
        </p>
      )}
    </div>
  )
}

type ChoiceProps = {
  /** The group's question, as a legend */
  legend: string
  legendAr?: string
  hint?: string
  error?: string
  required?: boolean
  words: FieldWords
  id?: string
  className?: string
  /** Radio buttons or checkboxes, each with its own label */
  children: (group: { "aria-describedby"?: string; "aria-invalid"?: true }) => React.ReactNode
}

/** A group of radio buttons or checkboxes: the same parts as Field, in a fieldset. */
export function ChoiceField({ legend, legendAr, hint, error, required = false, words, id, className, children }: ChoiceProps) {
  const made = useId()
  const groupId = id ?? made
  const hintId = `${groupId}-hint`
  const errorId = `${groupId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined
  return (
    <fieldset data-slot="field" data-invalid={error ? "" : undefined} className={cn("flex min-w-0 flex-col gap-3", className)}>
      <legend className="mb-2 flex w-full items-baseline justify-between gap-3">
        <span className="text-md font-medium text-heading">
          {legend}
          {" "}
          {required ? (
            <>
              <span aria-hidden className="text-error">
                *
              </span>
              <span className="sr-only">({words.required})</span>
            </>
          ) : (
            <span className="text-sm font-normal text-muted">({words.optional})</span>
          )}
        </span>
        {legendAr && (
          <span aria-hidden className="shrink-0 text-sm text-muted">
            <span lang="ar" dir="rtl" className={cn(amiri.variable, "font-arabic-heading text-lg")}>
              {legendAr}
            </span>
          </span>
        )}
      </legend>
      {children({ "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-start gap-2 text-sm font-medium text-error">
          <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            <span className="sr-only">{words.errorPrefix}:</span> {error}
          </span>
        </p>
      )}
    </fieldset>
  )
}
