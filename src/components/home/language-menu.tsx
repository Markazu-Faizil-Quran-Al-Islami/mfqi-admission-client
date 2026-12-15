import { CheckIcon, ChevronDownIcon, GlobeIcon } from "lucide-react";

import { home, homeData, type HomeLang } from "@/lib/content";
import { pagePath, type PageKey } from "@/lib/site-pages";
import { cn } from "@/lib/utils";

/**
 * The language button (DESIGN.md §7; owner, 2026-12-12): the globe, the current language's short
 * name (বাং, EN, ع; the full name for screen readers) and a chevron; it opens a small list of the three languages as links, the current one
 * marked. No JavaScript: the list is a native popover, so the browser opens it from the button,
 * closes it on Escape and on a click outside, and puts its links next in the Tab order. The same
 * button sits in the header (from 761px) and in the menu sheet's top row (phones); `placement`
 * says where the list opens (globals.css, .lang-menu). Each language links to the same page
 * (`page`) in that language: /about, /en/about, /ar/about (owner, 2026-12-15).
 */
export function LanguageMenu({
  lang,
  page,
  id,
  placement,
}: {
  lang: HomeLang;
  page: PageKey;
  id: string;
  placement: "bar" | "sheet";
}) {
  const c = home[lang];
  const current = homeData.languages.items.find((item) => item.lang === lang);
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-2.5 font-semibold text-heading shadow-[inset_0_0_0_1.5px_var(--border)] transition-colors hover:bg-surface-muted [&_svg]:size-4"
      >
        <GlobeIcon aria-hidden />
        <span className="sr-only">
          {c.ui.language}: <span lang={lang}>{current?.label}</span>
        </span>
        <span aria-hidden lang={lang} className={cn(lang !== "ar" && "font-sans")}>
          {current?.short}
        </span>
        <ChevronDownIcon aria-hidden />
      </button>
      <div id={id} popover="auto" className={cn("lang-menu", placement === "sheet" && "lang-menu-sheet")}>
        <nav aria-label={c.ui.language}>
          <ul className="flex flex-col gap-1">
            {homeData.languages.items.map((item) => (
              <li key={item.lang}>
                <a
                  href={pagePath(item.lang, page)}
                  lang={item.lang}
                  hrefLang={item.lang}
                  aria-current={item.lang === lang ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center justify-between gap-6 rounded-sm px-3.5 font-medium text-heading transition-colors hover:bg-surface-muted",
                    "aria-[current=page]:bg-selected aria-[current=page]:font-bold aria-[current=page]:text-on-selected",
                    "forced-colors:aria-[current=page]:outline-2 forced-colors:aria-[current=page]:outline-solid",
                    item.lang !== "ar" && "font-sans",
                    // On /, /en the Arabic name falls back to a system face that reads small.
                    item.lang === "ar" && lang !== "ar" && "text-lg",
                  )}
                >
                  {item.label}
                  {item.lang === lang && <CheckIcon aria-hidden className="size-4.5" />}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
