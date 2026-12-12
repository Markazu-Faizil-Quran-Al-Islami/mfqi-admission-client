import { subPageMetadata, SubPage } from "@/components/legal/sub-page";
import { legalPages, pledges } from "@/lib/content";

const page = legalPages.pledges_page;

export const metadata = subPageMetadata(page.title, "/pledges");

/**
 * The pledges (docs/02-SITE-STRUCTURE.md): the guardian's and the student's, word for word from
 * content/pledges.json, the madrasa's own text from the paper form (never reworded). The admission
 * form links to #guardian and #student.
 */
export default function PledgesPage() {
  return (
    <SubPage title={page.title}>
      <p className="text-xl text-muted">{page.intro}</p>
      {(["guardian", "student"] as const).map((who) => (
        <section key={who} id={who} aria-labelledby={`${who}-title`} className="flex scroll-mt-24 flex-col gap-5">
          <h2 id={`${who}-title`} className="text-6xl">
            {pledges[who].title}
          </h2>
          <ol className="flex list-[bengali] flex-col gap-3 ps-7 marker:font-bold marker:text-primary">
            {pledges[who].points.map((point) => (
              <li key={point} className="ps-1">
                {point}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </SubPage>
  );
}
