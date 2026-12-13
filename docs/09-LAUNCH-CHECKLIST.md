# 09 · Launch checklist

## Before launch

**Information and approval**

- [ ] Every item of `10-OPEN-ITEMS.md` answered; no `{{TODO}}` left (`CONTENT_MODE=production npm run content:check` passes).
- [ ] The madrasa approved in writing: the pledges page against the paper form, the seven emails, the WhatsApp templates, the terms and privacy pages, the Arabic lines. Each approved file set to `"reviewed": true` by the owner.
- [ ] The logo files are in `public/images/brand/`; tab icon and share image made from them.
- [ ] The real departments and classes are entered in `/admin/settings`; the sample ones are gone.
- [ ] The session label and the exam defaults (place, time, total marks, days to enrol) are set.

**Accounts**

- [ ] Supabase, Vercel, Cloudflare and the GitHub repository are owned by the account decided in D-6, with a second owner who can get in if the first cannot.
- [ ] Supabase: sign-up off, MFA on, password rules set, Site URL and Redirect URLs are the production domain, custom SMTP on.
- [ ] Supabase backups: know the plan's backup rule; take a manual dump before opening registration (`npx supabase db dump`).
- [ ] Every staff member invited, signed in once, authenticator set up; each has the right role; at least two super admins.

**Email**

- [ ] SPF, DKIM and DMARC records for the sending domain are in Cloudflare DNS; a test email to Gmail, Yahoo and Outlook lands in the inbox, not spam (check "show original": SPF pass, DKIM pass).
- [ ] The host's hourly sending limit is known and `MAIL_MAX_PER_MINUTE` is set below it.
- [ ] A reply to an admission email reaches a mailbox somebody reads (`MAIL_REPLY_TO`).

**Security and quality**

- [ ] Every row of `06-SECURITY.md` → "Pre-launch checks" passes on the production domain.
- [ ] Turnstile widgets list the production domain; the testing keys are not in Production.
- [ ] The Vercel firewall rule "POST limit per IP" is in 429 mode.
- [ ] Lighthouse mobile meets the budget on all six public pages.
- [ ] `/dev/components` is removed or blocked.
- [ ] The whole workflow was run on production with a test student in each department: apply → email with PDF → schedule → email → absent / result → publish → email with PDF → enrol. Then the test rows were deleted by the super admin.
- [ ] The application PDF and the result sheet were printed on A4 and read by the office.
- [ ] Tried on a low-cost Android phone on mobile data: the form, the photo, the status page, the PDF.

## Launch day

- [ ] `CONTENT_MODE=production` in Vercel Production; redeploy.
- [ ] Domain points to Vercel (Cloudflare record, proxy off); HTTPS works; `www` redirects.
- [ ] The existing website (https://mfqi.netlify.app) links to the admission site.
- [ ] Registration opened from `/admin/settings`; the home page shows "ভর্তি পরীক্ষার নিবন্ধন চলছে".
- [ ] One real application watched from start to email.

## After launch

- [ ] First week: read the email log daily for failed emails; read the Vercel firewall log.
- [ ] After each exam day: results published the same day; absent applicants marked.
- [ ] End of the admission season: close registration; export the final list (super admin); decide what happens to applications that did not end in enrolment (the retention period of the privacy page).
- [ ] Before the next season: new session label, departments and classes checked, last year's numbers still visible under their session in the dashboard.
