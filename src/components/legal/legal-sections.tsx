import type { LegalPagesContent } from "@/lib/content";

import { MarkedText } from "./marked-text";

type Section = LegalPagesContent["terms_page"]["sections"][number];

/** The sections of /terms and /privacy: a heading, the text, and a link where the file has one. */
export function LegalSections({ sections }: { sections: Section[] }) {
  return sections.map((section) => (
    <section key={section.heading} className="flex flex-col gap-3">
      <h2 className="text-4xl">{section.heading}</h2>
      <p>
        <MarkedText text={section.text} />
      </p>
      {section.link && (
        <a
          href={section.link.href}
          className="inline-flex min-h-11 items-center self-start font-bold text-primary underline underline-offset-4"
        >
          {section.link.label}
        </a>
      )}
    </section>
  ));
}
