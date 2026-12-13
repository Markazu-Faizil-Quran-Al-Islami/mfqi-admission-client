import { container } from "@/components/home/parts";
import { subPageMetadata, SubPageFrame } from "@/components/legal/sub-page";
import { SuccessCard } from "@/components/apply/success-card";
import { form, ui } from "@/lib/content";
import { cn } from "@/lib/utils";

const s = form.success;

export const metadata = { ...subPageMetadata(s.title, "/apply/success"), robots: { index: false, follow: false } };

/** /apply/success: static; the card reads the token in the browser (docs/02-SITE-STRUCTURE.md). */
export default function ApplySuccessPage() {
  return (
    <SubPageFrame>
      <div className={cn(container, "max-w-reading py-12 md:py-20")}>
        <SuccessCard
          words={{
            title: s.title,
            reg_no_label: s.reg_no_label,
            copy: s.copy,
            copied: s.copied,
            body: { save: s.body.save, exam_date: s.body.exam_date },
            not_found: s.not_found,
            loading: ui.loading,
          }}
        />
      </div>
    </SubPageFrame>
  );
}
