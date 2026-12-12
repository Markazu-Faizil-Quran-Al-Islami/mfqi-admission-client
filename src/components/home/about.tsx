import Image from "next/image";

import { home, homeData, type HomeLang } from "@/lib/content";
import { cn } from "@/lib/utils";

import { container, Icon, Rich, SectionHeader, sectionY } from "./parts";

/** A feature card (DESIGN.md §7): a 24px line icon, the title 19px/700, the text muted. */
function Feature({
  icon,
  title,
  text,
  heading,
  className,
}: {
  icon?: React.ComponentProps<typeof Icon>["name"];
  title: string;
  text: string;
  /** Mission and vision are headings; the short feature cards and leaders are not */
  heading?: boolean;
  className?: string;
}) {
  const Title = heading ? "h3" : "p";
  return (
    <div className={cn("flex flex-col gap-2 rounded-lg p-6 ring-1 ring-line", className)}>
      {icon && <Icon name={icon} />}
      <Title className="text-2xl font-bold text-heading">{title}</Title>
      <p className="text-muted">{text}</p>
    </div>
  );
}

/**
 * About (docs/11-HOMEPAGE.md §3 row 6): the label, title and two paragraphs, mission and vision;
 * beside them the banner and the four feature cards; below, the leadership.
 */
export function About({ lang }: { lang: HomeLang }) {
  const c = home[lang].about;
  const d = homeData.about;
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className={cn(container, sectionY, "render-later flex flex-col gap-12")}
    >
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-6">
          <SectionHeader id="about-title" label={c.label} title={c.title} />
          <p>
            <Rich runs={c.lead} />
          </p>
          <p>{c.text}</p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-4">
            {c.mission.map((m, i) => (
              <Feature
                key={m.title}
                icon={d.mission_icons[i]}
                title={m.title}
                text={m.text}
                heading
                className="bg-surface"
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:order-first">
          <Image
            src={d.banner.src}
            alt={d.banner.alt_bn}
            lang={lang === "bn" ? undefined : "bn"}
            width={d.banner.width}
            height={d.banner.height}
            sizes="(max-width: 1100px) 100vw, 580px"
            className="h-auto w-full rounded-lg"
          />
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-4">
            {c.features.map((f, i) => (
              <li key={f.title} className="flex">
                <Feature
                  icon={d.feature_icons[i]}
                  title={f.title}
                  text={f.text}
                  className="flex-1 bg-surface"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <h3 className="flex items-center gap-3">
          <Icon name={d.leaders_icon} />
          {c.leaders.title}
        </h3>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-4">
          {c.leaders.people.map((p) => (
            <li key={p.name} className="flex">
              <Feature title={p.name} text={p.role} className="flex-1 bg-surface" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Educational philosophy (docs/11-HOMEPAGE.md §3 row 7): a --bg-surface band, five principles. */
export function Philosophy({ lang }: { lang: HomeLang }) {
  const c = home[lang].philosophy;
  return (
    <section aria-labelledby="philosophy-title" className="render-later border-y bg-surface">
      <div className={cn(container, sectionY, "flex flex-col gap-10")}>
        <SectionHeader id="philosophy-title" label={c.label} title={c.title} text={c.text} />
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-4">
          {c.principles.map((p) => (
            <li key={p.number} className="flex flex-col gap-2 rounded-lg bg-page p-6 ring-1 ring-line">
              <span className="text-3xl font-bold text-primary">{p.number}</span>
              <h3 className="text-2xl">{p.title}</h3>
              <p className="text-muted">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
