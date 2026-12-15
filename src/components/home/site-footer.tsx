import { ArrowUpIcon } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Band } from "@/components/decor/band";
import { home, homeData, site, type HomeLang } from "@/lib/content";
import { contactRuns } from "@/lib/content/contact-runs";
import { linkHref, type PageKey } from "@/lib/site-pages";
import { cn } from "@/lib/utils";

import { arabicFace, container, external, formatNumber } from "./parts";

/** The year the site was built, in the Asia/Dhaka calendar (next.config.ts → BUILD_YEAR): a
 * static page can only show the year it was made, and every deploy renews it (owner,
 * 2026-12-12). */
const BUILD_YEAR = Number(process.env.BUILD_YEAR);

/** The year in the page's own digits, as the old site wrote it (docs/11-HOMEPAGE.md §2). */
const year = (lang: HomeLang) => formatNumber(lang, BUILD_YEAR);
/** The bottom row's widths per 1px of font size (measured 2026-12-13): the whole copyright line,
 * and the four page links together. "box" adds the spacing between the links, which grows with
 * the text (three gaps of 1.2em: 0.6em each side of a divider; owner, 2026-12-13, sixth round). */
const BOTTOM_K = {
  bn: { copy: 28.362, links: 22.212, box: 25.812 },
  en: { copy: 26.664, links: 19.04, box: 22.64 },
  ar: { copy: 22.566, links: 16.32, box: 19.92 },
} as const;

const link = "rounded-sm text-inverse-muted underline-offset-4 transition-colors hover:text-inverse hover:underline";
/** The footer's outlined pill (owner, 2026-12-12): a 1.5px --edge-on-dark outline (4.5:1 on the
 * band), 44px tall. */
const pill =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 max-md:px-[13px] text-inverse-muted shadow-[inset_0_0_0_1.5px_var(--edge-on-dark)] transition-colors hover:bg-hover-on-dark hover:text-inverse";

/**
 * The footer (DESIGN.md §7, docs/11-HOMEPAGE.md §3 row 18): the name and description, quick
 * links, contact lines, four social links, the copyright with the year; below a line, the
 * admission system's own links (Bengali pages) and back to top. The quick links lead to the
 * site's pages in this language, the current one marked; "back to top" goes to the hero on the
 * home page and to <main> on every other page.
 */
export function SiteFooter({ lang, page }: { lang: HomeLang; page?: PageKey }) {
  const c = home[lang];
  const f = c.footer;
  // The copyright's last phrase, after its " · ", may go to a second line with the dot.
  const copyright = f.copyright.split(" · ");
  return (
    <Band as="footer" className="render-later mt-auto">
      <div
        className={cn(
          container,
          // Centered on phones; from 761px start-aligned, two columns, three from 1024px (owner,
          // 2026-12-13, fifth round). The bottom bar below is not affected.
          "grid gap-10 py-16 text-center md:grid-cols-2 md:text-start min-[64rem]:grid-cols-[minmax(0,4fr)_minmax(0,3fr)_minmax(0,4fr)] min-[64rem]:gap-16",
        )}
      >
        <div className="flex flex-col items-center gap-4 md:items-start">
          <p className="flex items-center gap-3.5 text-start">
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
        <nav aria-labelledby="footer-quick" className="flex flex-col items-center gap-3 md:items-start">
          <h2 id="footer-quick" className="text-2xl text-inverse">
            {f.quick.title}
          </h2>
          <ul className="flex flex-col items-center md:items-start">
            {f.quick.links.map((label, i) => (
              <li key={homeData.footer.quick[i]}>
                <a
                  href={linkHref(lang, homeData.footer.quick[i])}
                  aria-current={homeData.footer.quick[i] === page ? "page" : undefined}
                  className={cn(link, "inline-flex min-h-11 items-center aria-[current=page]:text-inverse aria-[current=page]:underline")}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col items-center gap-3 md:items-start">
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
                    className="relative text-inverse transition-colors hover:text-lime before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-['']"
                  >
                    {run.text}
                  </a>
                ) : (
                  run.text
                ),
              )}
            </p>
          ))}
          {/* Phones: outlined pills, two rows of two equal pills: the four in one row would need
              text under 13px (owner, 2026-12-12). From 761px they are text links. */}
          <ul className="mt-2 flex flex-wrap justify-center gap-x-5 md:justify-start max-md:grid max-md:w-full max-md:grid-cols-2 max-md:gap-2">
            {homeData.footer.social.map((key, i) => (
              <li key={key}>
                <a
                  href={site.social[key]}
                  {...external}
                  className={cn(
                    link,
                    "inline-flex min-h-11 items-center font-semibold",
                    "max-md:w-full max-md:justify-center max-md:rounded-full max-md:px-3 max-md:text-xs max-md:no-underline max-md:shadow-[inset_0_0_0_1.5px_var(--edge-on-dark)] max-md:hover:bg-hover-on-dark",
                  )}
                >
                  {f.social[i]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line-on-dark">
        {/* Owner, 2026-12-12. From 1101px one line: the copyright, the four page links inside one
            outline with thin dividers, the admin login and back to top as outlined pills. On phones
            the copyright on one line at 13px where it fits, else broken before its last phrase
            (the "·" goes down with it); under it the four links in their outline (wrapping inside
            it where the screen is too narrow), then admin login and back to top, their outer
            edges on the outline's edges (owner, 2026-12-12, second round). Centered at every width. */}
        {/* Phones (owner, 2026-12-13): the copyright on one line from 375px and the four links on
            one line, their text as large as fits (11px at least; --copy-k and --fl-k are their
            widths per 1px of font size, measured). The box and the two pills are 44px tall with
            13px between the outline and the text on all four sides. */}
        <div
          style={{ "--copy-k": BOTTOM_K[lang].copy, "--fl-k": BOTTOM_K[lang].links, "--box-k": BOTTOM_K[lang].box } as React.CSSProperties}
          className={cn(
            container,
            "@container flex flex-wrap items-center justify-center gap-x-6 gap-y-4 py-4 text-center text-sm text-inverse-muted max-md:flex-col max-md:text-xs",
          )}
        >
          <p className="max-md:[font-size:clamp(11px,calc((100vw_-_34px)/var(--copy-k)),13px)]">
            <span className="inline-block">
              © {year(lang)} {copyright[0]}
            </span>{" "}
            {copyright[1] && <span className="inline-block whitespace-nowrap">· {copyright[1]}</span>}
          </p>
          {/* Phones: as wide as the outline (at most the row), so the pills below end on its edges. */}
          <div className="flex flex-wrap items-center justify-center gap-3 max-md:max-w-full max-md:flex-col max-md:items-stretch max-md:[font-size:clamp(11px,calc((100vw_-_108px)/var(--fl-k)),13px)]">
            {/* The outline shrinks to its links. A divider sits 1px before each link and the list
                clips it, so a line that wraps never starts with a divider. */}
            {/* Phones (owner, 2026-12-13, sixth round): the four links on one line at every width, never wrapped; their text as
                large as fits the row's own width (100cqi, not counting a scrollbar), at most 14px,
                and the spacing between them shrinks with it: (100cqi − 26px padding − 2px spare)
                / (the links' width per px + 3 × 1.2). */}
            <div className="max-w-full rounded-lg px-1 shadow-[inset_0_0_0_1.5px_var(--edge-on-dark)] max-md:px-[13px] max-md:[font-size:clamp(8px,calc((100cqi_-_28px)/var(--box-k)),14px)]">
            <ul className="flex flex-wrap items-center overflow-hidden max-md:flex-nowrap">
              {homeData.footer.system.slice(0, 4).map((href, i) => (
                <li
                  key={href}
                  className="relative max-md:first:[&>a]:ps-0 max-md:last:[&>a]:pe-0 before:absolute before:start-[-1px] before:top-1/2 before:h-4 before:w-px before:-translate-y-1/2 before:bg-line-on-dark before:content-['']"
                >
                  <a
                    href={href}
                    hrefLang="bn"
                    className={cn(link, "inline-flex min-h-11 items-center px-2 whitespace-nowrap focus-visible:-outline-offset-2 max-md:px-[0.6em] md:px-3")}
                  >
                    {c.ui.system_links[i]}
                  </a>
                </li>
              ))}
            </ul>
            </div>
            <div className="flex items-center gap-3 max-md:w-full max-md:justify-between">
              <a href={homeData.footer.system[4]} hrefLang="bn" className={pill}>
                {c.ui.system_links[4]}
              </a>
              <a href={page === "home" ? "#home" : "#main"} className={cn(pill, "font-semibold")}>
                <ArrowUpIcon aria-hidden className="size-4" />
                {c.ui.to_top}
              </a>
            </div>
          </div>
        </div>
      </div>
    </Band>
  );
}
