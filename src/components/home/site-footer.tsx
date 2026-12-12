import { ArrowUpIcon } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Band } from "@/components/decor/band";
import { home, homeData, site, type HomeLang } from "@/lib/content";
import { contactRuns } from "@/lib/content/contact-runs";
import { cn } from "@/lib/utils";

import { arabicFace, container, external, formatNumber } from "./parts";

/** The year the site was built, in the Asia/Dhaka calendar (next.config.ts → BUILD_YEAR): a
 * static page can only show the year it was made, and every deploy renews it (owner,
 * 2026-12-12). */
const BUILD_YEAR = Number(process.env.BUILD_YEAR);

/** The year in the page's own digits, as the old site wrote it (docs/11-HOMEPAGE.md §2). */
const year = (lang: HomeLang) => formatNumber(lang, BUILD_YEAR);

const link = "rounded-sm text-inverse-muted underline-offset-4 transition-colors hover:text-inverse hover:underline";

/**
 * The footer (DESIGN.md §7, docs/11-HOMEPAGE.md §3 row 18): the name and description, quick
 * links, contact lines, four social links, the copyright with the year; below a line, the
 * admission system's own links (Bengali pages) and back to top. On a sub-page the quick links
 * lead to the home page's sections and "back to top" to the page's own top.
 */
export function SiteFooter({ lang, subpage = false }: { lang: HomeLang; subpage?: boolean }) {
  const c = home[lang];
  const f = c.footer;
  return (
    <Band as="footer" className="render-later mt-auto">
      <div
        className={cn(
          container,
          "grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,3fr)_minmax(0,4fr)] lg:gap-16",
        )}
      >
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-3.5">
            <Logo alt="" sizes="56px" className="size-14" />
            <span translate="no" className="flex flex-col leading-tight">
              <span className={cn("text-3xl font-bold text-inverse", arabicFace(lang).name)}>
                {c.brand.main}
              </span>
              <span className="text-md text-inverse-muted">{c.brand.sub}</span>
            </span>
          </p>
          <p className="text-inverse-muted">
            {f.description[0]}
            <br />
            {f.description[1]}
          </p>
        </div>
        <nav aria-labelledby="footer-quick" className="flex flex-col gap-3">
          <h2 id="footer-quick" className="text-2xl text-inverse">
            {f.quick.title}
          </h2>
          <ul className="flex flex-col">
            {f.quick.links.map((label, i) => (
              <li key={homeData.footer.quick[i]}>
                <a href={(subpage ? "/" : "") + homeData.footer.quick[i]} className={cn(link, "inline-flex min-h-11 items-center")}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-3">
          <h2 className="text-2xl text-inverse">{f.contact.title}</h2>
          {f.contact.lines.map((line) => (
            <p
              key={line}
              className={cn("text-inverse-muted", line.includes("@") && "whitespace-nowrap")}
            >
              {contactRuns(line).map((run, i) =>
                "href" in run ? (
                  <a
                    key={i}
                    href={run.href}
                    dir="ltr"
                    translate={run.kind === "email" ? "no" : undefined}
                    className="relative text-inverse underline decoration-line-on-dark underline-offset-4 transition-colors before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[''] hover:decoration-lime"
                  >
                    {run.text}
                  </a>
                ) : (
                  run.text
                ),
              )}
            </p>
          ))}
          <ul className="mt-2 flex flex-wrap gap-x-5">
            {homeData.footer.social.map((key, i) => (
              <li key={key}>
                <a href={site.social[key]} {...external} className={cn(link, "inline-flex min-h-11 items-center font-semibold")}>
                  {f.social[i]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line-on-dark">
        <div
          className={cn(
            container,
            "flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4 text-sm text-inverse-muted",
          )}
        >
          <p>
            © {year(lang)} {f.copyright}
          </p>
          <ul className="flex flex-wrap gap-x-5">
            {homeData.footer.system.map((href, i) => (
              <li key={href}>
                <a href={href} hrefLang="bn" className={cn(link, "inline-flex min-h-11 items-center")}>
                  {c.ui.system_links[i]}
                </a>
              </li>
            ))}
          </ul>
          <a href={subpage ? "#main" : "#home"} className={cn(link, "inline-flex min-h-11 items-center gap-2 font-semibold")}>
            <ArrowUpIcon aria-hidden className="size-4" />
            {c.ui.to_top}
          </a>
        </div>
      </div>
    </Band>
  );
}
