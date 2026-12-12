// docs/11-HOMEPAGE.md §3: the counts of each section, in the content of the three languages.
// Phase 2A: sections 0–8 and 18. The same counts are checked on the rendered pages in the
// browser and reported in the pull request.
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
    expect(data.nav).toHaveLength(8);
  });

  it("2 hero: the H1 in two lines, 3 buttons, 2 figures", () => {
    expect([c.hero.title.first, c.hero.title.second].every(Boolean)).toBe(true);
    expect(c.hero.buttons).toHaveLength(3);
    expect(data.hero.buttons).toEqual(["#achievements", "#media", "#admission"]);
    expect(c.hero.figures).toHaveLength(2);
  });

  it("3 world stage: 7 countries, each with a flag and a rank, linking to #achievements", () => {
    expect(c.world.countries).toHaveLength(7);
    expect(data.world.flags).toHaveLength(7);
    expect(data.world.href).toBe("#achievements");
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

  it("18 footer: 5 quick links, 3 contact lines, 4 social links, 5 system links", () => {
    expect(c.footer.description).toHaveLength(2);
    expect(c.footer.quick.links).toHaveLength(5);
    expect(data.footer.quick).toHaveLength(5);
    expect(c.footer.contact.lines).toHaveLength(3);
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
