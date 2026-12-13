// The static parts of /apply (docs/02-SITE-STRUCTURE.md → "Admission form"): the header block,
// the five steps, the "what to keep ready" list, the application statement and the closed notice.
// Server Components: no JavaScript. Every word comes from content/.
import { CheckIcon, PhoneIcon } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { LimeBar } from "@/components/decor/lime-bar";
import { amiri } from "@/fonts/amiri";
import { tel } from "@/components/home/parts";
import { applyPage, form, home, homeData, pledges, site } from "@/lib/content";
import { toBn } from "@/lib/digits";
import { cn } from "@/lib/utils";

/**
 * The header block in the home page's manner: the logo, the madrasa's Arabic name (Amiri: Aref
 * Ruqaa is the /ar page's own face, DESIGN.md §4) and Bengali name, the form's title with the
 * session label from settings ("ভর্তি পরীক্ষার নিবন্ধন ২০২৭"). While registration is open, also the
 * "নিবন্ধন চলছে" pill and the intro sentence; while closed, neither: the closed notice below is
 * the page's only word on it (owner, 2026-12-13).
 */
export function ApplyHeader({ sessionLabel, open }: { sessionLabel: string | null; open: boolean }) {
  const title = sessionLabel ? `${form.title} ${sessionLabel}` : form.title;
  return (
    <header className="flex flex-col items-center gap-4 text-center">
      <Logo alt="" sizes="(max-width: 760px) 72px, 88px" preload className="size-18 md:size-22" />
      <div className="flex flex-col items-center gap-1">
        <p lang="ar" dir="rtl" className={cn(amiri.variable, "font-arabic-heading text-2xl font-bold text-primary md:text-3xl")}>
          {site.institution.name_ar}
        </p>
        <p className="text-lg font-semibold text-heading md:text-xl">{site.institution.name_bn}</p>
      </div>
      {/* The lime bar before the title (the home page's manner); above it on phones, where the
          title takes two lines and a bar beside it would push it off centre. */}
      <div className="flex flex-col items-center gap-3 md:flex-row">
        <LimeBar />
        <h1 className="text-7xl">{title}</h1>
      </div>
      {open && (
        <>
          <p data-open-only className="inline-flex items-center gap-2 rounded-full bg-success-bg px-4 py-1.5 text-md font-semibold text-success">
            <span aria-hidden className="size-2 rounded-full bg-current" />
            {applyPage.registration.open}
          </p>
          <p data-open-only className="max-w-reading text-lg text-muted">{applyPage.intro.text}</p>
        </>
      )}
    </header>
  );
}

/** The five admission steps: a numbered sequence (DESIGN.md §7 → Steps). */
export function ApplySteps() {
  const { heading, items } = applyPage.steps;
  return (
    <section data-open-only aria-labelledby="steps-title" className="flex flex-col gap-5">
      <h2 id="steps-title" className="text-4xl">
        {heading}
      </h2>
      <ol className="grid gap-4 md:gap-5">
        {items.map((step, i) => (
          <li key={step.title} className="flex gap-3 md:gap-4">
            <span
              aria-hidden
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-selected text-md font-bold text-on-selected"
            >
              {toBn(i + 1)}
            </span>
            <span className="flex flex-col gap-1">
              <span className="font-bold text-heading">{step.title}</span>
              <span className="text-md text-muted">{step.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** "আবেদনের আগে যা হাতের কাছে রাখবেন" and the application statement of the paper form. */
export function ApplyBeforeYouStart() {
  return (
    <div data-open-only className="grid gap-6 md:grid-cols-2">
      <section aria-labelledby="bring-title" className="flex flex-col gap-3 rounded-lg bg-surface p-5 ring-1 ring-line md:p-6">
        <h2 id="bring-title" className="text-2xl">
          {applyPage.bring.heading}
        </h2>
        <ul className="flex flex-col gap-2.5">
          {applyPage.bring.items.map((item) => (
            <li key={item} className="flex gap-2.5">
              <CheckIcon aria-hidden className="mt-1 size-4.5 shrink-0 text-primary" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
      {/* The founder quote's manner on the home page (DESIGN.md → Founder): a 4px lime line at the
          start of the text, no box. */}
      <blockquote className="self-center border-s-4 border-lime ps-5 text-lg leading-relaxed font-medium text-heading">
        <p>{pledges.application_statement}</p>
      </blockquote>
    </div>
  );
}

/** The madrasa's phones from settings, as tap-to-call links. */
export function PhoneList({ phones }: { phones: string[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
      {phones.map((phone) => (
        <li key={phone}>
          <a href={`tel:+88${phone}`} className="inline-flex min-h-11 items-center gap-2 font-bold text-primary">
            <PhoneIcon aria-hidden className="size-4.5" />
            <span dir="ltr">{toBn(`${phone.slice(0, 5)}-${phone.slice(5)}`)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Instead of the form while registration is closed, and when the server answers "closed" to a
 * form opened before: the closed title, the message from settings, then the numbers by department
 * (owner, 2026-12-13). The departments and numbers are the home page's "বিভাগভিত্তিক যোগাযোগ"
 * card's own (content/home/bn.json → admission.phones.rows, the links from content/home/data.json),
 * so the two never differ. Desktop: the departments side by side, all numbers on one line; phones:
 * one department under the other, each department's numbers on one line.
 */
export function ClosedNotice({ message }: { message: string }) {
  const rows = home.bn.admission.phones.rows;
  return (
    <section
      aria-labelledby="closed-title"
      className="flex flex-col items-center gap-4 rounded-lg bg-surface p-6 text-center ring-1 ring-line md:p-10"
    >
      <h2 id="closed-title" className="text-4xl">
        {form.closed.title}
      </h2>
      <p className="max-w-reading text-lg text-muted">{message}</p>
      <dl className="flex flex-col items-center gap-4 md:flex-row md:items-start md:justify-center md:gap-12">
        {rows.map((row, i) => (
          <div key={row.label} className="flex flex-col items-center">
            <dt className="font-semibold text-heading">{row.label}</dt>
            <dd className="flex justify-center gap-x-4 whitespace-nowrap">
              {homeData.admission.phones[i].map((phone, j) => (
                <a key={phone} href={tel(phone)} className="inline-flex min-h-11 items-center font-bold text-primary">
                  <span dir="ltr">{row.numbers[j]}</span>
                </a>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
