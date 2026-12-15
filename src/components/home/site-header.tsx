import { MenuIcon, XIcon } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, type HomeLang } from "@/lib/content";
import { linkHref, pagePath, type PageKey } from "@/lib/site-pages";
import { cn } from "@/lib/utils";

import { LanguageMenu } from "./language-menu";
import { MenuSheet } from "./menu-sheet";
import { arabicFace } from "./parts";

/**
 * Where the eight links show in the bar instead of the menu button, per language: the first window
 * width at which the whole row fits on one line, no link wrapping, the links at their tightest
 * (3px sides, 2px gap) (measured 2026-12-12: the row then needs 1112px in Bengali, 1123px in
 * English, 857px in Arabic, plus the page's 64px of sides and up to 17px of scrollbar, which a
 * media query counts as window width; DESIGN.md §5). Literal class names, so Tailwind
 * generates them.
 */
const LINKS_FROM = {
  bn: { bar: "max-[75rem]:hidden", menu: "min-[75rem]:hidden", push: "md:max-[75rem]:ms-auto" }, // 1200px
  en: { bar: "max-[75.5rem]:hidden", menu: "min-[75.5rem]:hidden", push: "md:max-[75.5rem]:ms-auto" }, // 1208px
  ar: { bar: "max-[59rem]:hidden", menu: "min-[59rem]:hidden", push: "md:max-[59rem]:ms-auto" }, // 944px
} as const;

/**
 * The fluid link spacing (owner, 2026-12-12, second round; globals.css, .header-links): each
 * link's side padding is clamp(3px, (100cqi − K) / 16, 10px), where 100cqi is the header row's
 * own width and K what the rest of the row takes in that language (the row without the links'
 * padding, plus the 2px gaps and 4px to spare). So the padding is 3px where the links first
 * show and grows to Phase 2B's 10px as the row widens; the row never overflows.
 */
const LINKS_K = { bn: "1068px", en: "1079px", ar: "813px" } as const;

/**
 * The phone row (owner, 2026-12-12, second round, G): the apply button always on one line, from
 * 320px. The row has 8px sides and 4px gaps on phones; where that is not enough, the button's text
 * shrinks first (to 11px), then the name's first line (globals.css, .phone-fit: both sizes follow
 * the row's own width, 100cqi). These are the measured widths per 1px of font size of the name's
 * first line and of the button's label.
 */
const PHONE_FIT = {
  bn: { "--n-k": 10.667, "--a-k": 5.481 },
  en: { "--n-k": 9.095, "--a-k": 8.765 },
  ar: { "--n-k": 5.149, "--a-k": 4.281 },
} as const;

/** The eight page links (owner, 2026-12-15): each to its page in this language; the current
 * page's link is marked (aria-current), in the primary color with a 2px underline. */
function PageLinks({ lang, variant, page }: { lang: HomeLang; variant: "bar" | "sheet"; page?: PageKey }) {
  return (
    <ul className={variant === "bar" ? "header-links flex items-center" : "flex flex-col gap-1"}>
      {home[lang].nav.map((label, i) => (
        <li key={homeData.nav[i]}>
          <a
            href={linkHref(lang, homeData.nav[i])}
            aria-current={homeData.nav[i] === page ? "page" : undefined}
            className={cn(
              "flex items-center rounded-sm font-medium text-heading transition-colors hover:bg-surface-muted",
              "aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[.4em]",
              // The bar: 15px, never wrapped; its side padding is fluid (.header-links; DESIGN.md §7).
              variant === "bar" ? "min-h-11 text-md whitespace-nowrap" : "min-h-12 px-4 text-xl",
            )}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * The header (DESIGN.md §7; owner, 2026-12-12): sticky, one row at every width; no top bar.
 * From 1200px (Bengali), 1208px (English) or 944px (Arabic): the logo and the name, the eight links,
 * "ভর্তি আবেদন", the theme switch and the language button (LINKS_FROM). Below that, from 761px,
 * the links are in the menu sheet and the menu button takes their place. On phones (≤ 760px): the menu button, the logo, the name in two lines and
 * the apply button at the far end; the theme switch and the language button are in the sheet's
 * top row. Every target is 44px or more, through an invisible ::before where the button is drawn
 * smaller. `page` is the site page shown (the eight pages, in three languages): its link is
 * marked, and the language button opens the same page in the other language. Without it the page
 * is a Bengali page of the admission system (/apply, /status, /pledges …): no language button,
 * no link marked.
 */
/** applyHref: on /apply itself the apply button points into the page (and is marked current), so a
 * tap mid-form does not reload the page and lose the chosen photo. */
export function SiteHeader({
  lang,
  page,
  applyHref = "/apply",
}: {
  lang: HomeLang;
  page?: PageKey;
  applyHref?: string;
}) {
  const c = home[lang];
  const theme = (className?: string) => (
    <ThemeSwitch toDark={c.ui.to_dark} toLight={c.ui.to_light} className={className} />
  );
  return (
    <header className="sticky top-0 z-30 border-b bg-header">
      {/* The row lines up with the page: the same 1304px content width. It is a size container, so
          the links' padding can follow its width (100cqi). */}
      <div
        style={{ "--links-k": LINKS_K[lang], ...PHONE_FIT[lang] } as unknown as React.CSSProperties}
        className="phone-fit @container mx-auto flex w-full max-w-content items-center gap-1 px-2 py-2 md:gap-2 md:px-8 md:py-3">
        {/* First in the row, before the logo, wherever it shows (owner, 2026-12-13, sixth round); the apply button is then
            pushed to the far end (LINKS_FROM.push). */}
        <div className={cn("flex shrink-0 max-md:me-[calc(var(--g)_-_4px)]", LINKS_FROM[lang].menu)}>
        <MenuSheet
          label={c.ui.menu}
          closeLabel={c.ui.close}
          menuIcon={<MenuIcon aria-hidden />}
          closeIcon={<XIcon aria-hidden />}
          tools={
            <>
              {page && <LanguageMenu lang={lang} page={page} id="lang-menu-sheet" placement="sheet" />}
              {theme()}
            </>
          }
        >
          <nav aria-label={c.ui.menu}>
            <PageLinks lang={lang} variant="sheet" page={page} />
          </nav>
        </MenuSheet>
        </div>
        <a
          href={page === "home" ? "#home" : pagePath(lang, "home")}
          className="flex h-11 min-w-0 shrink-0 items-center gap-1.5 text-heading max-md:gap-(--g) md:order-1 md:h-14 md:gap-3.5"
        >
          <Logo alt="" sizes="56px" className="size-8 md:size-14" />
          {/* The madrasa's name is never machine-translated (translate="no"). */}
          <span translate="no" className="flex flex-col leading-tight whitespace-nowrap">
            <span className={cn("font-bold max-md:[font-size:var(--n-fs)] md:text-3xl", arabicFace(lang).name)}>
              {c.brand.main}
            </span>
            <span className="text-xs text-muted md:text-md">{c.brand.sub}</span>
          </span>
        </a>
        <nav aria-label={c.ui.menu} className={cn("ms-auto md:order-2", LINKS_FROM[lang].bar)}>
          <PageLinks lang={lang} variant="bar" page={page} />
        </nav>
        <a
          href={applyHref}
          hrefLang="bn"
          aria-current={applyHref === "/apply" ? undefined : "page"}
          className={cn(
            buttonVariants({ variant: "primary", size: "header" }),
            // Phones: always one line (PHONE_FIT). The same 8px padding on all four sides (owner,
            // 2026-12-12, second round); an invisible ::before makes the tap area 44px tall.
            "max-md:relative max-md:ms-auto max-md:min-h-0 md:order-3 md:px-5 max-md:p-2 max-md:leading-tight max-md:[font-size:var(--a-fs)] max-md:before:absolute max-md:before:inset-x-0 max-md:before:top-1/2 max-md:before:h-11 max-md:before:-translate-y-1/2 max-md:before:content-['']",
            LINKS_FROM[lang].push,
          )}
        >
          {c.ui.apply}
        </a>
        <div className="flex shrink-0 items-center gap-1.5 max-md:hidden md:order-4">
          {theme()}
          {page && <LanguageMenu lang={lang} page={page} id="lang-menu-bar" placement="bar" />}
        </div>
      </div>
    </header>
  );
}
