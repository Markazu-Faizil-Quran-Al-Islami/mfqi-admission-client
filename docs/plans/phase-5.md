# Phase 5 plan · Staff sign-in and the admin shell (overnight queue, item 3)

Written without the owner (2026-12-14); checked against CLAUDE.md, DESIGN.md, docs/01 ("Roles"), docs/02 ("Admin layout", "Other admin screens", "States every screen needs"), docs/04 ("Staff sign-in"), docs/05 and docs/06 before building. Choices the documents leave open: `docs/review/DECISIONS.md` (D3-…); new words: `docs/review/STRINGS.md`; owner's dashboard steps: `docs/08-SETUP.md` → Step 17.

## Routes

| Route | Screen | Who |
|---|---|---|
| `/admin/login` | email + password + Turnstile (the admin widget) | anyone |
| `/admin/mfa` | the authenticator's 6-digit code | signed in at aal1 with a factor |
| `/admin/mfa/setup` | first set-up of the authenticator: QR code, the key as text, the code | signed in at aal1 without a factor, while MFA is required |
| `/admin/forgot` | ask for a password reset email (Turnstile) | anyone |
| `/admin/auth/confirm` | route handler: the link in the invitation or reset email (`token_hash`, `type`) → session → `/admin/set-password` | anyone with a valid link |
| `/admin/set-password` | choose a password (invitation and reset) | signed in by the link |
| `/admin` | dashboard: in this phase its first row only (the total and one card per department) | all staff |
| `/admin/users` | list, invite, change role, disable / enable, remove | super admin |
| `/admin/settings` | registration switch with closed message and phones; session; exam defaults; departments and classes; MFA rule | managers (MFA rule: super admin) |
| `/admin/account` | name, password, replace the authenticator | all staff |

The applications list, exam day, email log and audit log screens are Phases 6 and 7; their sidebar links are shown by role already (they lead to a 404 until those phases land on the stacked branches).

## Layers of access (docs/06 → "Staff access")

1. `src/proxy.ts`, matcher `/admin/:path*` only: refreshes the Supabase session cookie, sends a request with no session to `/admin/login` (except the sign-in pages), and keeps a last-activity cookie for the 1-hour idle rule.
2. `requireStaff()` (`src/lib/admin/guard.ts`) in every admin page, layout and Server Action: valid session (`getClaims()`), an active `staff` row, `aal2` while `settings.mfa_required` is on, the 8-hour session limit and the 1-hour idle limit; then `can(role, permission)` for the action, from one table that copies docs/01 → "Roles".
3. The database: RLS and triggers as in docs/05. **New migration** `20261214090000_staff_admin.sql`:
   - the policy helpers count a member as staff only at `aal2` while MFA is required, so an aal1 token used directly against the API sees nothing either (D3-1);
   - `public.my_access()` (security definer, `authenticated`): the caller's own role, state, name and the MFA rule, which `requireStaff` needs before aal2;
   - `public.update_my_name(p_name)` (security definer, `authenticated`, staff only): a member renames themself (the `staff` policies let only the super admin change rows), logged;
   - `public.application_counts()` (security invoker, `authenticated`): totals by department and status for the sidebar and the dashboard, under RLS;
   - `log_event` gains no new action; every new function has `execute` revoked from public and granted on purpose. Database tests for all of it.

## Admin shell

`src/app/(staff)/admin/(app)/layout.tsx`: a static frame with the shell's skeleton, and the session-dependent shell inside `<Suspense>` (Cache Components requires it). Sidebar: dark band, 264px, the items of docs/02 filtered by role, under "আবেদনসমূহ" one link per active department with its count; a sheet on small screens. Top bar: page title, the registration badge (খোলা / বন্ধ, icon + word), the theme switch, the user menu (name, role, আমার অ্যাকাউন্ট, লগআউট). All words in `content/admin.json`.

## `"use client"` and why

Sign-in, code, set-password and reset forms (pending state, Turnstile); the mobile sidebar sheet; the user menu (dropdown); the settings forms, switch and department editor; the users table's dialogs; the account forms. Everything else is a Server Component.

## Settings → public pages

Every action that changes what `getPublicConfig()` returns (registration switch, closed message, phones, session label, departments and classes) calls `updateTag("public-config")`, so `/apply` follows at once; docs/08 Step 15's redeploy note is replaced.

## Queue addition

When the server answers "closed" to a form opened earlier, the parts above the form (the "চলছে" pill and the steps) are hidden too: the form marks the page closed and those parts carry `data-open-only`.

## Testing

- Unit: the permission table equals docs/01's; `requireStaff`'s decisions (no session, inactive, aal1 with MFA on, time limits, permission) with a fake client.
- Database: the new functions, the aal rule, the rename, the counts, as each role.
- End-to-end against the stand-in, which gains a small Auth server (password sign-in, TOTP enrol/verify, invite and recovery links, admin user calls) and table access through PostgREST-style requests as the signed-in user, so the real RLS of the migrations is exercised: sign-in with the authenticator, the invitation → set-password → authenticator path, each role's sidebar, the settings switch changing `/apply` without a rebuild, users screen actions, and the queue addition.
- Not provable locally: Supabase's own Auth (captcha check, password rules, invitation emails, session timeouts on a paid plan); stated in the report.
