import { MailIcon, MapPinIcon, MessageCircleIcon, PhoneIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button-variants";
import { home, homeData, site, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { ContactForm } from "./contact-form";
import { container, sectionY, SectionHeader, tel } from "./parts";

/**
 * Contact (docs/11-HOMEPAGE.md §3 row 17): the address, the three phones and the email, the
 * WhatsApp form, and the old map, a lazy iframe. Its title stays Bengali on /en and /ar, as on the
 * old site (owner, 2026-12-12).
 */
export function Contact({ lang }: { lang: HomeLang }) {
  const c = home[lang].contact;
  const d = homeData.contact;
  const item = "flex items-start gap-4";
  const icon = "mt-1 size-6 shrink-0 text-primary";
  return (
    <section id="contact" aria-labelledby="contact-title" className="render-later border-y bg-surface">
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionHeader id="contact-title" label={c.label} title={c.title} inColumn />
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-8">
            <ul className="flex flex-col gap-6">
              <li className={item}>
                <MapPinIcon aria-hidden className={icon} />
                <div className="flex flex-col gap-1">
                  <h3 className="text-2xl">{c.labels[0]}</h3>
                  <p className="text-muted">{c.address}</p>
                </div>
              </li>
              <li className={item}>
                <PhoneIcon aria-hidden className={icon} />
                <div className="flex flex-col gap-1">
                  <h3 className="text-2xl">{c.labels[1]}</h3>
                  <ul className="flex flex-wrap gap-x-5">
                    {d.phones.map((phone, i) => (
                      <li key={phone}>
                        <a
                          href={tel(phone)}
                          className="inline-flex min-h-11 items-center font-bold text-primary underline-offset-4 hover:underline"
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
                <div className="flex flex-col gap-1">
                  <h3 className="text-2xl">{c.labels[2]}</h3>
                  <a
                    href={`mailto:${site.institution.email}`}
                    dir="ltr"
                    translate="no"
                    className="inline-flex min-h-11 items-center self-start font-bold text-primary underline-offset-4 hover:underline"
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
              buttonClass={cn(buttonVariants({ variant: "primary" }), "self-start whitespace-normal max-md:w-full max-md:self-stretch")}
            />
          </div>
          <iframe
            title={c.map_title}
            lang={lang === "bn" ? undefined : "bn"}
            src={d.map}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="min-h-100 w-full rounded-lg bg-surface-muted ring-1 ring-line lg:h-full"
          />
        </div>
      </div>
    </section>
  );
}
