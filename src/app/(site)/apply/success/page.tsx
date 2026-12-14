import Link from "next/link";

import { PhoneList } from "@/components/apply/apply-intro";
import { SuccessCard } from "@/components/apply/success-card";
import { container } from "@/components/home/parts";
import { subPageMetadata, SubPageFrame } from "@/components/legal/sub-page";
import { buttonVariants } from "@/components/ui/button-variants";
import { form, ui } from "@/lib/content";
import { getPublicConfig } from "@/lib/public-config";
import { cn } from "@/lib/utils";

const s = form.success;

export const metadata = { ...subPageMetadata(s.title, "/apply/success"), robots: { index: false, follow: false } };

/** /apply/success: static; the card reads the token in the browser (docs/02-SITE-STRUCTURE.md).
 * When no application is found, the office phones (settings) and a link back to the form, named
 * by the form's own title, so the page is never a dead end. */
export default async function ApplySuccessPage() {
  const config = await getPublicConfig();
  return (
    <SubPageFrame>
      <div className={cn(container, "max-w-reading py-12 md:py-20")}>
        <SuccessCard
          words={{
            title: s.title,
            reg_no_label: s.reg_no_label,
            copy: s.copy,
            copied: s.copied,
            body: s.body,
            download_button: s.download_button,
            status_link: s.status_link,
            not_found: s.not_found,
            loading: ui.loading,
          }}
          help={
            <>
              <PhoneList phones={config.contact_phones} />
              <Link href="/apply" className={buttonVariants({ variant: "outline" })}>
                {form.title}
              </Link>
            </>
          }
        />
      </div>
    </SubPageFrame>
  );
}
