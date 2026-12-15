import { MailIcon, MapPinIcon, MessageCircleIcon, PhoneIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, site, siteText, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { ContactForm } from "./contact-form";
import { container, sectionY, SectionHeader, tel } from "./parts";

/**
 * Contact (docs/11-HOMEPAGE.md §3 row 17): the address, the three phones and the email, the
 * WhatsApp form, and the old map. Its title stays Bengali on /en and /ar, as on the old site
 * (owner, 2026-12-12). The map box first shows one button; Google's map (about 440 KiB of its
 * scripts) loads only when it is pressed: on the contact page the box is on the first screens, so a
 * lazy iframe loaded it for every visitor (D6-18). A <details>, so no script of ours is needed.
 */
export function Contact({ lang }: { lang: HomeLang }) {
  const c = home[lang].contact;
  const d = homeData.contact;
  // Each point is a centered block: the icon on top, the label, then the text (owner,
  // 2026-12-12, second round).
  const item = "flex flex-col items-center gap-2 text-center";
  const icon = "size-6 shrink-0 text-primary";
  return (
    <section id="contact" aria-labelledby="contact-title" className="render-later border-y bg-surface">
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionHeader id="contact-title" label={c.label} title={c.title} inColumn />
        <div className="grid gap-10 lg:grid-cols-2">
          <div data-reveal className="flex flex-col gap-8">
            <ul className="flex flex-col gap-6">
              <li className={item}>
                <MapPinIcon aria-hidden className={icon} />
                <div className="flex flex-col items-center gap-1">
                  <h3 className="text-2xl">{c.labels[0]}</h3>
                  <p className="text-muted">{c.address}</p>
                </div>
              </li>
              <li className={item}>
                <PhoneIcon aria-hidden className={icon} />
                <div className="flex flex-col items-center gap-1">
                  <h3 className="text-2xl">{c.labels[1]}</h3>
                  <ul className="flex flex-wrap justify-center gap-x-5">
                    {d.phones.map((phone, i) => (
                      <li key={phone}>
                        <a
                          href={tel(phone)}
                          className="inline-flex min-h-11 items-center font-bold text-primary"
                        >
                          <span dir="ltr">{c.phones[i]}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
              <li className={item}>
                <MailIcon aria-hidden className={icon} />
                <div className="flex flex-col items-center gap-1">
                  <h3 className="text-2xl">{c.labels[2]}</h3>
                  <a
                    href={`mailto:${site.institution.email}`}
                    dir="ltr"
                    translate="no"
                    className="inline-flex min-h-11 items-center font-bold text-primary"
                  >
                    {site.institution.email}
                  </a>
                </div>
              </li>
            </ul>
            <ContactForm
              labels={c.form.fields}
              placeholders={c.form.placeholders}
              submit={c.form.submit}
              sent={c.form.sent}
              whatsapp={d.whatsapp}
              icon={<MessageCircleIcon aria-hidden className="size-5" />}
              buttonClass={cn(buttonVariants({ variant: "primary" }), "self-center whitespace-normal max-md:w-full max-md:self-stretch")}
            />
          </div>
          <details
            data-reveal
            // A 4px border: the brand green in light mode, lime in dark mode (--color-action;
            // owner, 2026-12-13).
            className="group min-h-100 w-full overflow-hidden rounded-lg border-4 border-action bg-surface-muted lg:h-full"
          >
            <summary className="flex h-full min-h-[calc(25rem-8px)] cursor-pointer list-none flex-col items-center justify-center gap-3 p-6 group-open:hidden [&::-webkit-details-marker]:hidden">
              <MapPinIcon aria-hidden className="size-10 text-primary" />
              <span className={cn(buttonVariants({ variant: "outline", size: "lg" }), "pointer-events-none")}>{siteText[lang].map_show}</span>
            </summary>
            <iframe
              title={c.map_title}
              lang={lang === "bn" ? undefined : "bn"}
              src={d.map}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block min-h-[calc(25rem-8px)] w-full"
            />
          </details>
        </div>
      </div>
    </section>
  );
}
