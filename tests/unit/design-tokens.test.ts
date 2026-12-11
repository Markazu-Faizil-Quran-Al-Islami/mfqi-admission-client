// DESIGN.md is the source of the design tokens; src/app/globals.css is where they live.
// These checks keep the two equal, keep the colors readable in both modes, and keep values
// and the removed shadcn color vocabulary out of components.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const root = path.resolve(import.meta.dirname, "../..");
const design = readFileSync(path.join(root, "DESIGN.md"), "utf8");
const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");

// The create-next-app starter page on "/" is replaced in Phase 2 (owner decision 3 of the
// Phase 1 plan, 2026-12-11). Until then it is the only file the source checks below skip.
const REPLACED_IN_PHASE_2 = ["src/app/(site)/page.tsx"];

type Mode = "light" | "dark";
type Palette = Record<string, string>;

// ---------------------------------------------------------------------------------------
// Reading the two files
// ---------------------------------------------------------------------------------------

function section(heading: string, next: string): string {
  const start = design.indexOf(heading);
  const end = design.indexOf(next, start + heading.length);
  if (start < 0 || end < 0) throw new Error(`DESIGN.md: section "${heading}" not found`);
  return design.slice(start, end);
}

const HEX = /`(#[0-9A-Fa-f]{6})`/g;
const hexes = (cell: string) => [...cell.matchAll(HEX)].map((m) => m[1].toLowerCase());
const cells = (line: string) => line.split("|").slice(1, -1).map((c) => c.trim());

/** Colors DESIGN.md §3 and §10 give, by token name, for each mode. */
function designColors(): Record<Mode, Palette> {
  const out: Record<Mode, Palette> = { light: {}, dark: {} };
  for (const line of section("## 3. Colors", "### Contrast").split("\n")) {
    if (!line.startsWith("| `--")) continue;
    const [tokenCell, lightCell, darkCell] = cells(line);
    const tokens = [...tokenCell.matchAll(/`(--[a-z-]+)`/g)].map((m) => m[1]);
    const light = hexes(lightCell);
    const dark = hexes(darkCell);
    tokens.forEach((t, i) => {
      out.light[t] = light[i];
      out.dark[t] = dark[i];
    });
  }
  // §10: the chart series, in legend order.
  const series = ["total", "absent", "passed", "exam-scheduled", "failed", "admitted", "pending", "cancelled"];
  const rows = section("## 10. Charts", "This is a validated")
    .split("\n")
    .filter((l) => /^\| [A-Z]/.test(l) && hexes(l).length > 0);
  rows.forEach((line, i) => {
    const [, light, dark] = cells(line);
    out.light[`--series-${series[i]}`] = hexes(light)[0];
    out.dark[`--series-${series[i]}`] = hexes(dark)[0];
  });
  return out;
}

/** Colors globals.css defines, by token name, for :root (light) and .dark. */
function cssColors(): Record<Mode, Palette> {
  const block = (selector: string) => {
    const start = css.indexOf(`${selector} {`);
    return css.slice(start, css.indexOf("\n}", start));
  };
  const read = (text: string) =>
    Object.fromEntries([...text.matchAll(/(--[a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2].toLowerCase()]));
  const light = read(block(":root"));
  return { light, dark: { ...light, ...read(block(".dark")) } };
}

const fromDesign = designColors();
const fromCss = cssColors();

// ---------------------------------------------------------------------------------------
// WCAG 2.1 contrast
// ---------------------------------------------------------------------------------------

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// ---------------------------------------------------------------------------------------

describe("design tokens: globals.css matches DESIGN.md", () => {
  it("reads every token of DESIGN.md §3 and the eight chart series of §10", () => {
    expect(Object.keys(fromDesign.light)).toHaveLength(34);
    expect(Object.values(fromDesign.light).every(Boolean)).toBe(true);
    expect(Object.values(fromDesign.dark).every(Boolean)).toBe(true);
  });

  for (const mode of ["light", "dark"] as const) {
    it(`has every DESIGN.md color with its ${mode} value`, () => {
      for (const [token, value] of Object.entries(fromDesign[mode])) {
        expect({ token, value: fromCss[mode][token] }).toEqual({ token, value });
      }
    });
  }

  it("defines no color token that DESIGN.md does not give", () => {
    // --focus-on-dark is DESIGN.md §3's "on --bg-dark the ring is #FFFFFF".
    const extra = Object.keys(fromCss.light).filter((t) => !(t in fromDesign.light));
    expect(extra).toEqual(["--focus-on-dark"]);
    expect(fromCss.light["--focus-on-dark"]).toBe("#ffffff");
  });

  it("keeps the radius and shadow of DESIGN.md §6", () => {
    expect(css).toMatch(/--radius-sm: 6px;/);
    expect(css).toMatch(/--radius: 10px;/);
    expect(css).toMatch(/--radius-arch: 999px 999px 0 0;/);
    expect(css).toContain("--shadow: 0 1px 2px rgba(10, 47, 40, 0.06), 0 6px 18px rgba(10, 47, 40, 0.07);");
    expect(css).toMatch(/\.dark \{[^}]*--shadow: none;/);
  });
});

describe("contrast (WCAG 2.1 AA) in both modes", () => {
  it("states each measured ratio of DESIGN.md's contrast table correctly", () => {
    const rows = section("### Contrast", "## 4.").split("\n").filter((l) => l.startsWith("| "));
    let checked = 0;
    for (const line of rows) {
      const [pair, stated] = cells(line);
      const colors = hexes(pair);
      const numbers = (stated.match(/\d+(\.\d+)?/g) ?? []).map(Number);
      if (colors.length < 2 || numbers.length !== colors.length - 1) continue;
      colors.slice(1).forEach((bg, i) => {
        expect({ pair, ratio: Number(contrast(colors[0], bg).toFixed(1)) }).toEqual({ pair, ratio: numbers[i] });
        checked++;
      });
    }
    expect(checked).toBeGreaterThanOrEqual(15);
  });

  // [text, background, minimum]: every pairing the components use.
  const TEXT = 4.5;
  const UI = 3;
  const pairs: [string, string, number][] = [
    ...["--text-heading", "--text-body", "--text-muted"].flatMap((t) =>
      ["--bg-page", "--bg-surface", "--bg-muted"].map((b): [string, string, number] => [t, b, TEXT]),
    ),
    ["--color-primary", "--bg-page", TEXT], // links
    ["--color-primary", "--bg-surface", TEXT], // links, outline button
    ["--color-primary", "--bg-muted", TEXT], // outline button hover
    ["--on-primary", "--color-primary", TEXT], // primary button, admitted badge
    ["--on-primary", "--color-primary-hover", TEXT],
    ["--accent-text", "--bg-surface", TEXT],
    ["--accent-text", "--bg-muted", TEXT], // Arabic section title on the title bar
    ["--text-inverse", "--bg-dark", TEXT],
    ["--text-inverse-muted", "--bg-dark", TEXT],
    ["--color-accent-soft", "--bg-dark", TEXT], // gold calligraphy on the band
    ["--field-border", "--bg-surface", UI], // field boundary
    ["--focus", "--bg-page", UI],
    ["--focus", "--bg-surface", UI],
    ["--focus-on-dark", "--bg-dark", UI],
    ["--error", "--bg-surface", TEXT], // danger button, field errors
    ["--bg-surface", "--error", TEXT], // filled danger button in a confirm dialog
    ["--bg-surface", "--text-heading", TEXT], // tooltip
    ...["success", "warning", "error", "info"].flatMap((s): [string, string, number][] => [
      [`--${s}`, `--${s}-bg`, TEXT], // badges
      [`--${s}`, "--bg-surface", TEXT],
    ]),
  ];

  for (const mode of ["light", "dark"] as const) {
    it(`meets AA for every pairing the components use (${mode})`, () => {
      const p = fromCss[mode];
      const failures = pairs
        .map(([fg, bg, min]) => ({ fg, bg, min, ratio: Number(contrast(p[fg], p[bg]).toFixed(2)) }))
        .filter((r) => r.ratio < r.min);
      expect(failures).toEqual([]);
    });
  }
});

// ---------------------------------------------------------------------------------------
// The source of src/
// ---------------------------------------------------------------------------------------

const sourceFiles = readdirSync(path.join(root, "src"), { recursive: true, encoding: "utf8" })
  .map((f) => `src/${f.replaceAll("\\", "/")}`)
  .filter((f) => /\.(tsx?|css)$/.test(f) && !REPLACED_IN_PHASE_2.includes(f));

const read = (f: string) => readFileSync(path.join(root, f), "utf8");

describe("values stay in globals.css", () => {
  it("finds the source files", () => {
    expect(sourceFiles).toContain("src/app/globals.css");
    expect(sourceFiles.length).toBeGreaterThan(30);
  });

  it("has no hex color anywhere in src/ but globals.css", () => {
    // Recharts draws its default grid lines with stroke="#ccc"/"#fff"; chart.tsx selects those
    // elements by that attribute to recolor them, which is not a color of ours.
    const recharts = /\[stroke='#(?:ccc|fff)'\]/g;
    // The theme-color <meta> in the root layout cannot read a CSS variable; its two values are
    // checked against --bg-page in the next test.
    const themeColor = /color: "#[0-9a-f]{6}" \}/g;
    const strip = (f: string) => {
      const text = read(f).replace(recharts, "");
      return f === "src/app/layout.tsx" ? text.replace(themeColor, "") : text;
    };
    const found = sourceFiles
      .filter((f) => f !== "src/app/globals.css")
      .flatMap((f) => [...strip(f).matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => `${f}: ${m[0]}`));
    expect(found).toEqual([]);
  });

  it("gives the browser bar the page background, light and dark", () => {
    const layout = read("src/app/layout.tsx");
    const page = [...read("src/app/globals.css").matchAll(/--bg-page: (#[0-9a-f]{6});/g)].map((m) => m[1]);
    const meta = (scheme: string) =>
      layout.match(new RegExp(`prefers-color-scheme: ${scheme}\\)", color: "(#[0-9a-f]{6})"`))?.[1];
    expect(page).toHaveLength(2);
    expect(meta("light")).toBe(page[0]);
    expect(meta("dark")).toBe(page[1]);
  });
});

describe("the shadcn color vocabulary is gone", () => {
  // DESIGN.md names replace shadcn's (CLAUDE.md §6): a component added with "shadcn add" is
  // restyled to the DESIGN.md tokens before it is used. `primary` and `accent` stay: DESIGN.md
  // defines them (accent is gold, not shadcn's grey hover).
  const SHADCN = [
    "background",
    "foreground",
    "card",
    "card-foreground",
    "popover",
    "popover-foreground",
    "primary-foreground",
    "secondary",
    "secondary-foreground",
    "muted", // shadcn's grey surface; ours is surface-muted (text-muted is the muted text color)
    "muted-foreground",
    "accent-foreground",
    "destructive",
    "destructive-foreground",
    "border", // ours is line
    "input",
    "ring",
    "chart-[1-5]",
    "sidebar(?:-[a-z]+)*",
  ];
  const utilities = "bg|text|border|border-[trblxy]|ring|ring-offset|outline|fill|stroke|from|via|to|divide|placeholder|caret|decoration|shadow|accent";
  const forbidden = new RegExp(
    `(?<![\\w-])(?:[a-z0-9-]+:)*(?:${utilities})-(?:${SHADCN.join("|")})(?:/\\d+)?(?![\\w-])`,
    "g",
  );
  // text-muted and text-muted/… are ours (the muted text color); only bg-muted etc. are shadcn's.
  const allowed = (cls: string) => /(?:^|:)(?:text|fill|stroke|decoration|caret|placeholder)-muted(?:\/\d+)?$/.test(cls);

  it("is recognised by the check", () => {
    const sample =
      "bg-background text-foreground text-muted-foreground bg-card bg-popover border-input ring-ring bg-secondary bg-destructive dark:bg-input/30 focus-visible:ring-ring/50 bg-muted border-border bg-sidebar-accent fill-chart-2";
    const hits = (sample.match(forbidden) ?? []).filter((c) => !allowed(c));
    expect(hits).toHaveLength(sample.split(" ").length);
    expect("text-muted bg-surface-muted border-line text-primary bg-accent text-on-primary".match(forbidden)?.filter((c) => !allowed(c)) ?? []).toEqual([]);
  });

  it("appears nowhere in src/", () => {
    const found = sourceFiles.flatMap((f) =>
      (read(f).match(forbidden) ?? []).filter((c) => !allowed(c)).map((c) => `${f}: ${c}`),
    );
    expect(found).toEqual([]);
  });
});
