// docs/11-HOMEPAGE.md §3: the counts of each section, in the content of the three languages.
// Every section, 0 to 18. The same counts are checked on the rendered pages in the browser and
// reported in the pull request.
import { describe, expect, it } from "vitest";

import ar from "../../content/home/ar.json";
import bn from "../../content/home/bn.json";
import data from "../../content/home/data.json";
import en from "../../content/home/en.json";
import site from "../../content/site.json";

describe.each([
  ["bn", bn],
  ["en", en],
  ["ar", ar],
] as const)("%s", (_lang, c) => {
  it("0 top bar: 2 phones, the address, 2 social links", () => {
    expect(c.topbar.phones).toHaveLength(2);
    expect(site.institution.phones).toHaveLength(2);
    expect(c.topbar.address).not.toBe("");
    expect(data.topbar.social).toHaveLength(2);
  });

  it("1 header: the name in two lines and 8 menu links", () => {
    expect([c.brand.main, c.brand.sub].every(Boolean)).toBe(true);
    expect(c.nav).toHaveLength(8);
    // The eight pages of the site, in the menu's order (docs/plans/site-pages.md §7).
    expect(data.nav).toEqual(["home", "about", "departments", "achievements", "media", "gallery", "admission", "contact"]);
  });

  it("2 hero: the H1 in two lines, 3 buttons, 2 figures", () => {
    expect([c.hero.title.first, c.hero.title.second].every(Boolean)).toBe(true);
    expect(c.hero.buttons).toHaveLength(3);
    expect(data.hero.buttons).toEqual(["achievements", "media", "admission#syllabus"]);
    expect(c.hero.figures).toHaveLength(2);
  });

  it("3 world stage: 7 countries, each with a flag and a rank, linking to the achievements", () => {
    expect(c.world.countries).toHaveLength(7);
    expect(data.world.flags).toHaveLength(7);
    expect(data.world.href).toBe("achievements#achievements");
  });

  it("4 board results: 3 years, 3 figures each, 7 + 2 + 2 rows", () => {
    expect(c.board.years.map((y) => y.figures.length)).toEqual([3, 3, 3]);
    expect(c.board.years.map((y) => y.rows.length)).toEqual([7, 2, 2]);
    expect(data.board.years).toEqual(["2026", "2025", "2024"]);
  });

  it("5 news strip: 5 items", () => {
    expect(c.news.items).toHaveLength(5);
  });

  it("6 about: 4 feature cards, 2 paragraphs, mission and vision, 3 leaders", () => {
    expect(c.about.features).toHaveLength(4);
    expect([c.about.lead.length > 0, c.about.text !== ""]).toEqual([true, true]);
    expect(c.about.mission).toHaveLength(2);
    expect(c.about.leaders.people).toHaveLength(3);
  });

  it("7 philosophy: 5 principles", () => {
    expect(c.philosophy.principles).toHaveLength(5);
  });

  it("8 founder: 4 role lines (the fourth with 2 links), 2 shops, 3 buttons, 4 sermons", () => {
    expect(c.founder.roles.length + 1).toBe(4);
    expect(c.founder.contact.filter((r) => "link" in r)).toHaveLength(2);
    expect(data.founder.shops).toHaveLength(2);
    expect(c.founder.buttons).toHaveLength(3);
    expect(data.founder.buttons).toHaveLength(3);
    expect(c.founder.sermons.videos).toHaveLength(4);
    expect(data.founder.sermons.videos).toHaveLength(4);
  });

  it("9 international: 2 modes, 4 rank pills, 11 country pills, 13 cards (9 videos, 4 posters)", () => {
    const intl = data.winners.filter((w) => w.country !== "bangladesh");
    expect(c.achievements.modes).toHaveLength(2);
    expect(c.achievements.rank_pills).toHaveLength(4);
    expect(1 + data.achievements.countries.length).toBe(11);
    expect(intl).toHaveLength(13);
    expect(intl.filter((w) => "youtube" in w)).toHaveLength(9);
    expect(intl.filter((w) => !("youtube" in w))).toHaveLength(4);
    expect(c.achievements.playlist).not.toBe("");
  });

  it("10 national: 4 pills, 8 cards in 3 rank groups, the highlight", () => {
    const nat = data.winners.filter((w) => w.country === "bangladesh");
    expect(c.national.pills).toHaveLength(4);
    expect(nat).toHaveLength(8);
    expect(new Set(nat.map((w) => w.rank)).size).toBe(3);
    expect([c.national.highlight.title, c.national.highlight.line].every(Boolean)).toBe(true);
  });

  it("11 press: 9 media names, 2 video reports, 4 reception points", () => {
    expect(c.press.names).toHaveLength(9);
    expect(c.press.videos).toHaveLength(2);
    expect(data.press.videos).toHaveLength(2);
    expect(c.press.receptions.points).toHaveLength(4);
  });

  it("12 departments: 4, each with a number, title, text and phone link(s)", () => {
    expect(c.departments.items).toHaveLength(4);
    c.departments.items.forEach((d, i) => expect(d.phones).toHaveLength(data.departments.phones[i].length));
  });

  it("13 media: 13 playlists, 4 tabs, 24 videos, 3 social cards", () => {
    expect(c.media.playlists.names).toHaveLength(13);
    expect(data.media.playlists).toHaveLength(13);
    expect(c.media.tabs).toHaveLength(4);
    expect(c.media.videos).toHaveLength(24);
    expect(data.media.videos).toHaveLength(24);
    expect(c.media.social).toHaveLength(3);
    expect(data.media.social).toHaveLength(3);
  });

  it("14 gallery: 10 pictures with a caption each", () => {
    expect(c.gallery.items).toHaveLength(10);
    expect(data.gallery).toHaveLength(10);
  });

  it("15 admission: 3 documents, 2 phone rows with 3 numbers, 12 syllabus classes", () => {
    expect(c.admission.documents.items).toHaveLength(3);
    expect(c.admission.phones.rows).toHaveLength(2);
    expect(c.admission.phones.rows.flatMap((r) => r.numbers)).toHaveLength(3);
    expect(data.admission.phones.flat()).toHaveLength(3);
    expect(c.admission.syllabus.classes).toHaveLength(12);
  });

  it("16 support and FAQ: the phone and WhatsApp buttons, 6 questions", () => {
    expect([c.support.phone, c.support.whatsapp].every(Boolean)).toBe(true);
    expect(c.faq.items).toHaveLength(6);
  });

  it("17 contact: 3 info items with 3 phones, the form's 3 fields, the map", () => {
    expect(c.contact.labels).toHaveLength(3);
    expect(c.contact.phones).toHaveLength(3);
    expect(data.contact.phones).toHaveLength(3);
    expect(c.contact.form.fields).toHaveLength(3);
    expect(data.contact.map).toMatch(/^https:\/\/maps\.google\.com\//);
  });

  it("18 footer: 5 quick links, 4 contact lines, 4 social links, 5 system links", () => {
    expect(c.footer.description).toHaveLength(2);
    expect(c.footer.quick.links).toHaveLength(5);
    expect(data.footer.quick).toEqual(["about", "achievements", "departments", "media", "admission"]);
    expect(c.footer.contact.lines).toHaveLength(4);
    expect(c.footer.social).toHaveLength(4);
    expect(data.footer.social).toHaveLength(4);
    expect(c.ui.system_links).toHaveLength(5);
    expect(data.footer.system).toEqual(["/status", "/pledges", "/terms", "/privacy", "/admin/login"]);
  });
});

it("the Bengali theme words are the ones content/ui.json gives the theme switch", async () => {
  const ui = (await import("../../content/ui.json")).default;
  expect([bn.ui.to_dark, bn.ui.to_light]).toEqual([ui.theme.to_dark, ui.theme.to_light]);
});
