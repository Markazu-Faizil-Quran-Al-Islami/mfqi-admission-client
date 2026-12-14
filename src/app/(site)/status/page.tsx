import { PhoneList } from "@/components/apply/apply-intro";
import { container } from "@/components/home/parts";
import { subPageMetadata, SubPageFrame } from "@/components/legal/sub-page";
import { StatusChecker } from "@/components/status/status-checker";
import { form, statusPage, ui } from "@/lib/content";
import { getPublicConfig } from "@/lib/public-config";
import { cn } from "@/lib/utils";

const p = statusPage;

export const metadata = { ...subPageMetadata(p.title, "/status"), robots: { index: false, follow: true } };

/**
 * /status (docs/02-SITE-STRUCTURE.md → "Status"): static. The heading, a line of help and the
 * form are part of the static page; the checker asks the server (checkStatus) only when sent.
 * The office phones come from getPublicConfig() (cached), like the success page's.
 */
export default async function StatusPage() {
  const config = await getPublicConfig();
  const help = (
    <>
      <p className="text-md text-body">{p.help}</p>
      <PhoneList phones={config.contact_phones} />
    </>
  );
  return (
    <SubPageFrame>
      <div className={cn(container, "flex max-w-reading flex-col gap-8 py-12 md:gap-10 md:py-16")}>
        <header className="flex flex-col gap-3">
          <h1 className="text-7xl">{p.title}</h1>
          <p className="text-lg text-body">{p.intro}</p>
        </header>
        <StatusChecker
          words={{
            reg_no: p.reg_no,
            mobile: p.mobile,
            submit: p.submit,
            pending: p.pending,
            result: p.result,
            steps: p.steps,
            notes: p.notes,
            required: form.messages.required,
            turnstile: form.messages.turnstile,
            failed: p.failed,
            pdf_application: form.success.download_button,
          }}
          field={{ required: ui.required, optional: ui.optional, errorPrefix: ui.error_prefix }}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
          help={help}
        />
      </div>
    </SubPageFrame>
  );
}
