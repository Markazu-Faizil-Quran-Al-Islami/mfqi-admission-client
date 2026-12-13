import { ApplyBeforeYouStart, ApplyHeader, ApplySteps, ClosedNotice } from "@/components/apply/apply-intro";
import { AdmissionForm, type AdmissionFormText } from "@/components/apply/admission-form";
import { container } from "@/components/home/parts";
import { subPageMetadata, SubPageFrame } from "@/components/legal/sub-page";
import { form, locations, pledges, ui } from "@/lib/content";
import { getPublicConfig } from "@/lib/public-config";
import { cn } from "@/lib/utils";

export const metadata = subPageMetadata(form.title, "/apply");

/** One pledge, word for word from content/pledges.json, for the dialog beside its checkbox. */
function PledgeList({ who }: { who: "student" | "guardian" }) {
  return (
    <>
      <h2 id={`pledge-${who}-title`} className="text-4xl">
        {pledges[who].title}
      </h2>
      <ol className="flex list-[bengali] flex-col gap-3 ps-7 marker:font-bold marker:text-primary">
        {pledges[who].points.map((point) => (
          <li key={point} className="ps-1">
            {point}
          </li>
        ))}
      </ol>
    </>
  );
}

/**
 * /apply (docs/02-SITE-STRUCTURE.md → "Admission form"): static. Open: the header block, the five
 * steps and "what to keep ready", then the form. Closed: the header block and the one closed
 * notice, nothing else (owner, 2026-12-13). Whether it is open, the session label and the departments come from getPublicConfig()
 * (cached; every admin change to them calls updateTag("public-config"), so this page follows at once).
 * When the server answers "closed" to a form opened earlier, the form shows the closed notice and
 * the parts marked data-open-only hide, so the page matches the closed page.
 */
export default async function ApplyPage() {
  const config = await getPublicConfig();
  const notice = <ClosedNotice message={config.closed_message} />;
  const text: AdmissionFormText = {
    sections: form.sections as AdmissionFormText["sections"],
    messages: form.messages,
    ui: form.ui,
    submit_button: form.submit_button,
    submit_pending: form.submit_pending,
    error_summary: form.error_summary,
    closed_title: form.closed.title,
  };

  if (!config.registration_open) {
    return (
      <SubPageFrame applyHref="#main">
        <div className={cn(container, "flex flex-col gap-10 py-16 md:gap-14 md:py-24")}>
          <div className="mx-auto w-full max-w-reading">
            <ApplyHeader sessionLabel={config.session_label} open={false} />
          </div>
          <div className="mx-auto w-full max-w-reading">{notice}</div>
        </div>
      </SubPageFrame>
    );
  }

  return (
    <SubPageFrame applyHref="#section-type">
      <div className={cn(container, "flex flex-col gap-12 py-12 md:gap-16 md:py-16")}>
        <div className="mx-auto flex w-full max-w-reading flex-col gap-12">
          <ApplyHeader sessionLabel={config.session_label} open />
          <ApplySteps />
          <ApplyBeforeYouStart />
        </div>
        <AdmissionForm
          text={text}
          fieldWords={{ required: ui.required, optional: ui.optional, errorPrefix: ui.error_prefix }}
          choose={ui.choose}
          close={ui.close}
          departments={config.departments}
          divisions={locations.divisions.map((d) => ({ name: d.name, districts: [...d.districts] }))}
          pledge={{
            link: pledges.read_link_label,
            titles: { student: pledges.student.title, guardian: pledges.guardian.title },
            consent: { student: pledges.student.consent_checkbox, guardian: pledges.guardian.consent_checkbox },
            lists: { student: <PledgeList who="student" />, guardian: <PledgeList who="guardian" /> },
          }}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
          closed={{ message: config.closed_message, notice }}
        />
      </div>
    </SubPageFrame>
  );
}
