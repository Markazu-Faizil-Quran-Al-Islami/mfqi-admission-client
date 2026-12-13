"use client";

// The sign-in screens' forms (docs/02 → routes /admin/login …): each posts to its Server Action
// and shows that action's answer. Client components for the pending state and Turnstile.
import Link from "next/link";
import { useActionState, useCallback, useEffect, useRef, useState } from "react";

import {
  confirmEnrollment,
  type Enrollment,
  requestReset,
  setPassword,
  signIn,
  startEnrollment,
  verifyCode,
} from "@/actions/admin/auth";
import { TurnstileBox, type TurnstileHandle } from "@/components/apply/turnstile-box";
import { Field, type FieldWords } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { FormState } from "@/lib/admin/form-state";

type W = Record<string, string>;

export function FormMessage({ state }: { state: FormState }) {
  if (!state?.message) return <div role="status" aria-live="polite" className="sr-only" />;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={
        state.ok
          ? "rounded-md bg-success-bg px-4 py-3 text-md text-success"
          : "rounded-md bg-error-bg px-4 py-3 text-md text-error"
      }
    >
      {state.message}
    </p>
  );
}

function useTurnstile() {
  const [token, setToken] = useState<string | null>(null);
  const ref = useRef<TurnstileHandle>(null);
  const onToken = useCallback((t: string | null) => setToken(t), []);
  return { token, ref, onToken };
}

export function LoginForm({ words, field, siteKey, forgotHref }: { words: W; field: FieldWords; siteKey: string; forgotHref: string }) {
  const [state, action, pending] = useActionState(signIn, null);
  const { token, ref, onToken } = useTurnstile();
  useEffect(() => {
    if (state?.message) ref.current?.reset();
  }, [state, ref]);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <Field label={words.email} required words={field}>
        {(c) => <Input {...c} name="email" type="email" autoComplete="username" inputMode="email" dir="ltr" maxLength={200} />}
      </Field>
      <Field label={words.password_label} required words={field}>
        {(c) => <Input {...c} name="password" type="password" autoComplete="current-password" maxLength={72} />}
      </Field>
      {siteKey && <TurnstileBox ref={ref} siteKey={siteKey} action="admin" onToken={onToken} />}
      <FormMessage state={state} />
      <Button type="submit" loading={pending} disabled={Boolean(siteKey) && !token} className="w-full">
        {words.submit}
      </Button>
      <Link href={forgotHref} className="self-center text-md font-semibold text-primary underline underline-offset-4">
        {words.forgot}
      </Link>
    </form>
  );
}

function CodeInput({ label, field, autoFocus = true }: { label: string; field: FieldWords; autoFocus?: boolean }) {
  return (
    <Field label={label} required words={field}>
      {(c) => (
        <Input
          {...c}
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9০-৯ ]*"
          maxLength={7}
          autoFocus={autoFocus}
          dir="ltr"
          className="text-center font-mono text-3xl tracking-[0.4em]"
        />
      )}
    </Field>
  );
}

export function CodeForm({ words, field, then }: { words: W; field: FieldWords; then?: "password" }) {
  const [state, action, pending] = useActionState(verifyCode, null);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {then && <input type="hidden" name="then" value={then} />}
      <CodeInput label={words.code} field={field} />
      <FormMessage state={state} />
      <Button type="submit" loading={pending} className="w-full">
        {words.submit}
      </Button>
    </form>
  );
}

export function ForgotForm({ words, emailLabel, field, siteKey }: { words: W; emailLabel: string; field: FieldWords; siteKey: string }) {
  const [state, action, pending] = useActionState(requestReset, null);
  const { token, ref, onToken } = useTurnstile();
  if (state?.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <Field label={emailLabel} required words={field}>
        {(c) => <Input {...c} name="email" type="email" autoComplete="username" inputMode="email" dir="ltr" maxLength={200} />}
      </Field>
      {siteKey && <TurnstileBox ref={ref} siteKey={siteKey} action="admin" onToken={onToken} />}
      <FormMessage state={state} />
      <Button type="submit" loading={pending} disabled={Boolean(siteKey) && !token} className="w-full">
        {words.submit}
      </Button>
    </form>
  );
}

export function PasswordFields({ words, field, state }: { words: W; field: FieldWords; state: FormState }) {
  return (
    <>
      <Field label={words.password} hint={words.rules} required words={field} error={state?.field === "password" ? state.message : undefined}>
        {(c) => <Input {...c} name="password" type="password" autoComplete="new-password" maxLength={72} />}
      </Field>
      <Field label={words.confirm} required words={field} error={state?.field === "confirm" ? state.message : undefined}>
        {(c) => <Input {...c} name="confirm" type="password" autoComplete="new-password" maxLength={72} />}
      </Field>
    </>
  );
}

export function SetPasswordForm({ words, field }: { words: W; field: FieldWords }) {
  const [state, action, pending] = useActionState(setPassword, null);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <PasswordFields words={words} field={field} state={state} />
      {!state?.field && <FormMessage state={state} />}
      <Button type="submit" loading={pending} className="w-full">
        {words.submit}
      </Button>
    </form>
  );
}

/**
 * Adding an authenticator: asks the server for a new secret when it appears, shows the QR code
 * and the key, then checks the first code. `replace` keeps the person on My account afterwards.
 */
export function EnrollForm({
  words,
  codeLabel,
  field,
  replace = false,
  onDone,
}: {
  words: { steps: string[]; qr_alt: string; key_label: string; submit: string };
  codeLabel: string;
  field: FieldWords;
  replace?: boolean;
  onDone?: () => void;
}) {
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [state, action, pending] = useActionState(confirmEnrollment, null);
  useEffect(() => {
    let live = true;
    startEnrollment().then((e) => {
      if (live) setEnrollment(e);
    });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (state?.ok) onDone?.();
  }, [state, onDone]);

  if (!enrollment) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if ("error" in enrollment) return <FormMessage state={{ message: enrollment.error }} />;
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <ol className="flex list-decimal flex-col gap-2 ps-5 text-md text-body">
        {words.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <div className="flex flex-col items-center gap-3">
        {/* The QR code is an SVG data address from Supabase; next/image does not take those. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={enrollment.qr} alt={words.qr_alt} width={192} height={192} className="size-48 rounded-md bg-surface p-2 ring-1 ring-line" />
        <div className="text-center">
          <p className="text-sm text-muted">{words.key_label}</p>
          <p dir="ltr" className="font-mono text-md break-all text-heading select-all">
            {enrollment.secret}
          </p>
        </div>
      </div>
      <input type="hidden" name="factor_id" value={enrollment.factorId} />
      {replace && <input type="hidden" name="replace" value="1" />}
      <CodeInput label={codeLabel} field={field} autoFocus={false} />
      <FormMessage state={state} />
      <Button type="submit" loading={pending} className="w-full">
        {words.submit}
      </Button>
    </form>
  );
}
