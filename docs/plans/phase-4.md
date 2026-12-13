# Phase 4 plan · Email and PDF (overnight queue, item 2)

Written without the owner (2026-12-13); checked against CLAUDE.md, DESIGN.md, docs/02, docs/03 ("Emails", "PDFs"), docs/04 ("A family applies", "PDFs"), docs/05 and docs/06 before building. Choices the documents leave open are in `docs/review/DECISIONS.md` (D2-…); new words in `docs/review/STRINGS.md`.

## What is built

| Part | Files | Notes |
|---|---|---|
| Colors for email and PDF | `src/lib/print-colors.ts` | Email clients and pdfkit cannot read CSS variables. One file holds the DESIGN.md light values they need; a test checks every value equals its token in `globals.css` (the same pattern as the theme-color exception). |
| Mail transport | `src/lib/mail/transport.ts` (server-only) | Nodemailer over `SMTP_HOST/PORT/USER/PASSWORD`, `SMTP_FROM`, `SMTP_REPLY_TO`. Without `SMTP_HOST`: no transport → the email is logged `skipped`. `MAIL_CAPTURE_DIR` (never honoured on Vercel Production): a stream transport that writes each message as `.eml` plus its HTML to that folder, for local tests. |
| Template | `src/lib/mail/template.ts` | One HTML layout with inline styles (docs/03): the dark band with the Arabic and Bengali names, white body, greeting, heading, body, a table of label/value rows, a notice box, one button, the signature, footer with phones and the status link; and the plain-text version. Every word from `content/messages.json`; placeholders filled and HTML-escaped. |
| The seven emails | `src/lib/mail/emails.ts` | `buildEmail(kind, application, extras)` → subject, html, text, attachment kind. Subjects start with the matter and end with the registration number (content already does). |
| Sending + log | `src/lib/mail/send.ts` (server-only) | `sendEmail()` sends with the transport, then writes `email_log` (`sent` / `failed` with a short error, never the address in a log line / `skipped`) through the secret client. Never throws to the caller. `MAIL_MAX_PER_MINUTE` read here for Phase 6. |
| PDFs | `src/lib/pdf/fonts.ts`, `application.ts`, `result.ts` (server-only) | pdfkit, A4, fonts from `assets/fonts` by absolute path; one script per run (Bengali Noto, Latin Helvetica, Arabic Amiri with `rtla`); heights measured before drawing; collected into a Buffer. Layout per docs/03 → "PDFs". The words from `content/pdf.json` and the field labels from `content/form.json`. |
| Data for both | `src/lib/application-data.ts` (server-only) | `applicationByToken(token)` (rpc `application_by_token`), `photoFor(path)` (Storage download), Bengali formatting of dates and numbers (`bn-BD`, `Asia/Dhaka`). |
| PDF routes | `src/app/api/pdf/application/[token]/route.ts`, `…/result/[token]/route.ts` | Node.js runtime, `Cache-Control: private, no-store`, `Content-Disposition: inline`, `X-Robots-Tag: noindex`. 64-character token only; 404 otherwise. The result sheet is refused (404) until `result_published_at` is set; the staff-session exception is added in Phase 5 with `requireStaff`. |
| After submit | `src/actions/submit-application.ts` | `after()` builds the application PDF and sends the `registration` email; the family does not wait; a failure is logged, the application stays saved. |
| Success page | `success-card.tsx`, `apply/success/page.tsx` | Shows again the "আবেদনপত্র ডাউনলোড করুন" button (to the PDF route by token) and the `copy_sent` sentence (owner, 2026-12-13). |
| Stand-in | `tests/e2e/supabase-stand-in.ts` | Adds the Storage download and the `email_log` insert the server now makes; still test-only. |

## States

- Email: sent, failed (wrong SMTP password, unreachable host), skipped (no SMTP), captured (local test only).
- PDF route: found → PDF; wrong or short token → 404; result not yet published → 404; storage photo missing → PDF without the photo (the empty photo box).
- Success page: number from the session or by token, the download button only when the token is known.

## Tests

- Unit: every one of the seven emails renders (subject ends with the number, no `{placeholder}` left, HTML escapes a `<` in a name, text version present); `print-colors` equal `globals.css`; the application and result PDFs are valid PDFs (`%PDF`, one A4 page, fonts embedded) for a full and a minimal application, and with a very long address (no overflow off the page).
- Unit: `sendEmail` with a transport that fails (wrong password simulated by an SMTP server stub that refuses auth) logs `failed` and returns without throwing; without `SMTP_HOST` logs `skipped`.
- E2E (stand-in): submit → the captured registration email exists with the PDF attached; the PDF route answers `application/pdf`, `private, no-store`; a bad token → 404; the success page shows the download button and the sentence.

## Not in this phase

Staff access to an unpublished result sheet (Phase 5, `requireStaff`); the exam, result and admission emails are built and tested here but sent by the admin actions of Phases 6 and 7.
