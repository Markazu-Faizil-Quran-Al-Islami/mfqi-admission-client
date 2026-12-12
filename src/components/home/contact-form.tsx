"use client";

import { useState, type ReactNode } from "react";

import { fieldControl } from "@/components/ui/field-control";

/**
 * The contact form (docs/11-HOMEPAGE.md §3 row 17), as the old script: it sends nothing to this
 * site. It opens WhatsApp in a new tab with the message "আসসালামু আলাইকুম।", the name, the mobile
 * number, a blank line and the message, then shows the thank-you line and empties the form. The old
 * placeholders are visible labels above the fields (owner, 2026-12-12).
 */
export function ContactForm({
  labels,
  placeholders,
  submit,
  sent,
  whatsapp,
  icon,
  buttonClass,
}: {
  labels: string[];
  /** Shown in the empty fields; the labels above stay (owner, 2026-12-12) */
  placeholders: string[];
  submit: string;
  sent: string;
  whatsapp: { to: string; greeting: string; name: string; phone: string };
  icon: ReactNode;
  buttonClass: string;
}) {
  const [done, setDone] = useState(false);
  const label = "font-semibold text-heading";
  // The required mark of DESIGN.md §7 (Form fields); the field's own `required` tells screen readers.
  const mark = <span aria-hidden className="ms-1 text-error">*</span>;
  return (
    // Without JavaScript the form still goes to WhatsApp with the message (`text`), never to
    // this site, so no visitor's details land in its address or its logs.
    <form
      action={whatsapp.to}
      method="get"
      target="_blank"
      rel="noopener"
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        // A field of spaces only is empty: trimmed, the browser's own check refuses it.
        for (const field of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")) {
          field.value = field.value.trim();
        }
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        const text = `${whatsapp.greeting}\n${whatsapp.name} ${data.get("name")}\n${whatsapp.phone} ${data.get("phone")}\n\n${data.get("text")}`;
        const url = `${whatsapp.to}?text=${encodeURIComponent(text)}`;
        // Opened without "noopener" so the result tells whether a tab opened; the new tab's link
        // back to this page is cut at once. Where no tab opens (a blocked pop-up, an in-app
        // browser), this page goes to WhatsApp itself, and nothing is erased.
        const tab = window.open(url, "_blank");
        if (tab) {
          tab.opener = null;
          setDone(true);
          form.reset();
        } else {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- wa.me, not a page of this site
          window.location.assign(url);
        }
      }}
      onInput={() => setDone(false)}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="contact-name" className={label}>
            {labels[0]}
            {mark}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            placeholder={placeholders[0]}
            className={`${fieldControl} h-12`}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="contact-phone" className={label}>
            {labels[1]}
            {mark}
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={20}
            // Digits (Latin or Bengali), +, - and spaces; otherwise the browser's own message.
            pattern="[0-9০-৯+\-\s]{6,20}"
            placeholder={placeholders[1]}
            dir="ltr"
            className={`${fieldControl} h-12 rtl:text-right`}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-message" className={label}>
          {labels[2]}
          {mark}
        </label>
        <textarea
          id="contact-message"
          name="text"
          rows={4}
          required
          maxLength={1000}
          placeholder={placeholders[2]} className={`${fieldControl} min-h-28 py-3`} />
      </div>
      <button type="submit" className={buttonClass}>
        {icon}
        {submit}
      </button>
      <p role="status" className="min-h-6 font-semibold text-success">
        {done ? sent : ""}
      </p>
    </form>
  );
}
