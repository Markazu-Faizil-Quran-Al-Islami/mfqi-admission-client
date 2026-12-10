# Project documents

Everything Claude Code and a developer need to build this system. `CLAUDE.md` and `DESIGN.md` sit in the project root because the tools read them from there; everything else is here.

| File | What it holds |
|---|---|
| `00-PERFORMANCE.md` | **Priority 1.** Speed and caching rules, the performance budget, how it is enforced |
| `01-PROJECT.md` | Goal, scope, roles, the admission workflow, confirmed facts with their source, owner decisions |
| `02-SITE-STRUCTURE.md` | Routes, the public pages, the admission form, every admin screen, the dashboard charts |
| `03-CONTENT.md` | How the content files work, the Bengali rules, emails, WhatsApp, PDFs, the launch gate |
| `04-ARCHITECTURE.md` | Stack, folder structure, how each flow runs, environment variables |
| `05-DATABASE.md` | Tables, the status rules, row-level security, how to change the schema |
| `06-SECURITY.md` | Security rules and the pre-launch security checks |
| `07-BUILD-PLAN.md` | Phases 0–9, each with a "done" condition and the prompt to give Claude Code |
| `08-SETUP.md` | One-time setup commands, from an empty folder to a running project |
| `09-LAUNCH-CHECKLIST.md` | Before launch, launch day, after launch |
| `10-OPEN-ITEMS.md` | Information and decisions still missing |
| `database/init_admission.sql` | First database migration (tested, see `05-DATABASE.md`) |
| `setup/` | `install-skills.sh`, `next.config.ts.txt` |
| `reference/pdf-bengali.ts.txt` | A tested example of a Bengali + Arabic PDF with pdfkit |
| `handoff/` | The owner's original material: the paper admission form, his brief, the frontend pipeline pack. Reference only |

Order of authority when two documents disagree: see `CLAUDE.md` §1.
