import { MenuIcon, XIcon } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { LanguageMenu } from "./language-menu";
import { MenuSheet } from "./menu-sheet";
import { arabicFace } from "./parts";

/** The eight in-page links, highlighted while their section is on screen (globals.css,
 * .section-nav: CSS scroll-target-group; browsers without it show no highlight). */
function SectionLinks({ lang, variant, base }: { lang: HomeLang; variant: "bar" | "sheet"; base: "" | "/" }) {
  return (
    <ul
      className={cn(
        "section-nav",
        variant === "bar" ? "flex items-center gap-0.5" : "flex flex-col gap-1",
      )}
    >
      {home[lang].nav.map((label, i) => (
        <li key={homeData.nav[i]}>
          <a
            href={base + homeData.nav[i]}
            className={cn(
              "flex items-center rounded-sm font-medium text-heading transition-colors hover:bg-surface-muted",
              // The bar: 16px and 8px sides, as measured to keep the whole row on one line from 1400px
              // in all three languages (DESIGN.md §7).
              variant === "bar" ? "min-h-11 px-2 text-base" : "min-h-12 px-4 text-xl",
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
 * From 1400px: the logo and the name, the eight links, "ভর্তি আবেদন", the theme switch and the
 * language button. From 761px to 1399px the links are in the menu sheet and the menu button
 * takes their place. On phones (≤ 760px): the menu button, the logo, the name in two lines and
 * the apply button at the far end; the theme switch and the language button are in the sheet's
 * top row. Every target is 44px or more, through an invisible ::before where the button is drawn
 * smaller. On a sub-page (Bengali only) there is no language button, and the logo and the eight
 * links lead to the home page's sections.
 */
export function SiteHeader({ lang, subpage = false }: { lang: HomeLang; subpage?: boolean }) {
  const c = home[lang];
  const base = subpage ? "/" : "";
  const theme = (className?: string) => (
    <ThemeSwitch toDark={c.ui.to_dark} toLight={c.ui.to_light} className={className} />
  );
  return (
    <header className="sticky top-0 z-30 border-b bg-header">
      {/* The current-section highlight (globals.css, .section-nav). Written here, not in
       * globals.css, because the CSS parser of this build does not know :target-current yet and
       * warns; React moves this into <head>. */}
      <style href="section-nav" precedence="default">
        {".section-nav a:target-current{color:var(--color-primary);text-decoration:underline 2px;text-underline-offset:.4em}"}
      </style>
      {/* The row is wider than the content (--container-admin, 1440px) so that the eight links,
          the button and the two controls fit one line from 1400px. */}
      <div className="mx-auto flex w-full max-w-admin items-center gap-1.5 px-4 py-2 md:gap-2 md:px-8 lg:gap-3 md:py-3">
        {/* Phones: first in the row; from 761px after the name, at the end with the button. */}
        <div className="flex shrink-0 md:order-2 md:ms-auto 2xl:hidden">
        <MenuSheet
          label={c.ui.menu}
          closeLabel={c.ui.close}
          menuIcon={<MenuIcon aria-hidden />}
          closeIcon={<XIcon aria-hidden />}
          tools={
            <>
              {!subpage && <LanguageMenu lang={lang} id="lang-menu-sheet" placement="sheet" />}
              {theme()}
            </>
          }
        >
          <nav aria-label={c.ui.menu}>
            <SectionLinks lang={lang} variant="sheet" base={base} />
          </nav>
        </MenuSheet>
        </div>
        <a
          href={subpage ? "/" : "#home"}
          className="flex h-11 min-w-0 shrink-0 items-center gap-2 text-heading md:order-1 md:h-14 md:gap-3.5"
        >
          <Logo alt="" sizes="56px" className="size-8 md:size-14" />
          {/* The madrasa's name is never machine-translated (translate="no"). */}
          <span translate="no" className="flex flex-col leading-tight whitespace-nowrap">
            <span className={cn("text-xs font-bold min-[22.5rem]:text-sm md:text-3xl", arabicFace(lang).name)}>
              {c.brand.main}
            </span>
            <span className="text-xs text-muted md:text-md">{c.brand.sub}</span>
          </span>
        </a>
        <nav aria-label={c.ui.menu} className="ms-auto max-2xl:hidden md:order-2">
          <SectionLinks lang={lang} variant="bar" base={base} />
        </nav>
        <a
          href="/apply"
          hrefLang="bn"
          className={cn(
            buttonVariants({ variant: "primary", size: "header" }),
            // Phones: as small as the row needs; the label may take two lines on the narrowest.
            "min-w-0 max-md:ms-auto max-md:min-h-11 md:order-3 max-md:shrink max-md:px-3 max-md:text-xs max-md:leading-tight max-md:whitespace-normal max-md:text-balance 2xl:ms-3",
          )}
        >
          {c.ui.apply}
        </a>
        <div className="flex shrink-0 items-center gap-2 max-md:hidden md:order-4">
          {theme()}
          {!subpage && <LanguageMenu lang={lang} id="lang-menu-bar" placement="bar" />}
        </div>
      </div>
    </header>
  );
}
