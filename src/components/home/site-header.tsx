import { MailIcon, MapPinIcon, MenuIcon, PhoneIcon, XIcon } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, site, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { MenuSheet } from "./menu-sheet";
import { arabicFace, container, external, FacebookIcon, tel, YoutubeIcon } from "./parts";

/**
 * The top bar (DESIGN.md §7): phones, email, address; the language switch, the theme switch,
 * Facebook and YouTube. On phones (≤ 760px) it keeps the first phone number, the language
 * switch, the theme switch and the two social links; the second number, the email and the
 * address are in the footer (owner, 2026-12-12).
 * On the Bengali sub-pages (/pledges, /terms, /privacy, later /apply and /status) it has no
 * language switch (docs/02-SITE-STRUCTURE.md): those pages exist in Bengali only.
 */
export function TopBar({ lang, subpage = false }: { lang: HomeLang; subpage?: boolean }) {
  const c = home[lang];
  const [facebook, youtube] = homeData.topbar.social;
  const link = "flex min-h-11 items-center gap-2 transition-colors hover:text-inverse";
  return (
    <div className="band bg-topbar text-sm text-inverse-muted">
      <div className={cn(container, "flex flex-wrap items-center justify-between gap-x-8")}>
        <div className="flex flex-wrap items-center gap-x-6">
          {site.institution.phones.map((phone, i) => (
            <a key={phone} href={tel(phone)} className={cn(link, i > 0 && "max-md:hidden")}>
              <PhoneIcon aria-hidden className="size-4 shrink-0" />
              <span dir="ltr">{c.topbar.phones[i]}</span>
            </a>
          ))}
          <a href={`mailto:${site.institution.email}`} className={cn(link, "max-md:hidden")}>
            <MailIcon aria-hidden className="size-4 shrink-0" />
            <span dir="ltr" translate="no">{site.institution.email}</span>
          </a>
          <p className="flex min-h-11 items-center gap-2 max-md:hidden">
            <MapPinIcon aria-hidden className="size-4 shrink-0" />
            {c.topbar.address}
          </p>
        </div>
        {/* On a 360px phone the switch, the theme button and the two icons fill the row: the gaps
            and the pills' side padding shrink there; every target stays 44px or more. */}
        <div className="flex items-center md:gap-1">
          {!subpage && <nav aria-label={c.ui.language}>
            {/* Pills 30px tall in a 36px outline, clear of the bar's edges; each link's tap
                area is 44px through an invisible ::before (DESIGN.md §7, owner 2026-12-12). */}
            <ul className="flex items-center rounded-full p-[3px] shadow-[inset_0_0_0_1px_var(--switch-on-dark)] md:gap-1">
              {homeData.languages.items.map((item) => (
                <li key={item.lang}>
                  <a
                    href={item.href}
                    lang={item.lang}
                    hrefLang={item.lang}
                    aria-current={item.lang === lang ? "page" : undefined}
                    className={cn(
                      "relative flex h-7.5 items-center rounded-full px-2.5 transition-colors before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[''] max-[22.5rem]:px-2 md:px-3.5 hover:text-inverse",
                      item.lang !== "ar" && "font-sans",
                      "aria-[current=page]:bg-lime aria-[current=page]:font-semibold aria-[current=page]:text-on-lime",
                      "forced-colors:aria-[current=page]:outline-2 forced-colors:aria-[current=page]:outline-solid",
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>}
          <ThemeSwitch toDark={c.ui.to_dark} toLight={c.ui.to_light} tone="band" />
          <a
            href={site.social[facebook]}
            {...external}
            className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-hover-on-dark hover:text-inverse"
          >
            <FacebookIcon />
            <span className="sr-only">{c.footer.social[1]}</span>
          </a>
          <a
            href={site.social[youtube]}
            {...external}
            className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-hover-on-dark hover:text-inverse"
          >
            <YoutubeIcon />
            <span className="sr-only">{c.footer.social[2]}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

/** The eight in-page links, highlighted while their section is on screen (globals.css,
 * .section-nav: CSS scroll-target-group; browsers without it show no highlight). */
function SectionLinks({ lang, variant, base }: { lang: HomeLang; variant: "bar" | "sheet"; base: "" | "/" }) {
  return (
    <ul
      className={cn(
        "section-nav",
        variant === "bar" ? "flex items-center gap-0.5 max-xl:hidden" : "flex flex-col gap-1",
      )}
    >
      {home[lang].nav.map((label, i) => (
        <li key={homeData.nav[i]}>
          <a
            href={base + homeData.nav[i]}
            className={cn(
              "flex items-center rounded-sm font-medium text-heading transition-colors hover:bg-surface-muted",
              // The bar: 16px and 10px sides, as measured to keep the name, the eight English links
              // and the button on one row at 1240px (DESIGN.md §7).
              variant === "bar" ? "min-h-11 px-2.5 text-base" : "min-h-12 px-4 text-xl",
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
 * The header (DESIGN.md §7): sticky; the logo and the name in two lines, the eight links, and
 * the "ভর্তি আবেদন" button to /apply (docs/11-HOMEPAGE.md §5). At ≤ 1240px the links move into
 * the menu sheet and the button stays (owner, 2026-12-12). On phones only the row with the menu
 * button and the apply button stays on screen: the header sticks 68px above the top, the height
 * of its first row and the padding above it. On a sub-page the logo and the eight links lead to
 * the home page's sections.
 */
export function SiteHeader({ lang, subpage = false }: { lang: HomeLang; subpage?: boolean }) {
  const c = home[lang];
  const base = subpage ? "/" : "";
  return (
    <header className="sticky -top-17 z-30 border-b bg-header md:top-0">
      {/* The current-section highlight (globals.css, .section-nav). Written here, not in
       * globals.css, because the CSS parser of this build does not know :target-current yet and
       * warns; React moves this into <head>. */}
      <style href="section-nav" precedence="default">
        {".section-nav a:target-current{color:var(--color-primary);text-decoration:underline 2px;text-underline-offset:.4em}"}
      </style>
      <div
        className={cn(
          container,
          "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3",
        )}
      >
        <a href={subpage ? "/" : "#home"} className="flex h-14 min-w-0 items-center gap-3.5 text-heading">
          <Logo alt="" sizes="56px" className="size-12 md:size-14" />
          {/* The madrasa's name is never machine-translated (translate="no"). */}
          <span translate="no" className="flex flex-col leading-tight">
            <span className={cn("text-3xl font-bold", arabicFace(lang).name)}>{c.brand.main}</span>
            <span className="text-md text-muted">{c.brand.sub}</span>
          </span>
        </a>
        <nav aria-label={c.ui.menu} className="flex items-center gap-3 xl:gap-0.5">
          <SectionLinks lang={lang} variant="bar" base={base} />
          <MenuSheet
            label={c.ui.menu}
            closeLabel={c.ui.close}
            menuIcon={<MenuIcon aria-hidden />}
            closeIcon={<XIcon aria-hidden />}
          >
            <SectionLinks lang={lang} variant="sheet" base={base} />
          </MenuSheet>
          <a
            href="/apply"
            hrefLang="bn"
            className={cn(buttonVariants({ variant: "primary", size: "header" }), "xl:ms-3")}
          >
            {c.ui.apply}
          </a>
        </nav>
      </div>
    </header>
  );
}
