// DESIGN.md is the source of the design tokens; src/app/globals.css is where they live.
// These checks keep the two equal, keep the colors readable in both modes, and keep values
// and the removed shadcn color vocabulary out of components.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const root = path.resolve(import.meta.dirname, "../..");
const design = readFileSync(path.join(root, "DESIGN.md"), "utf8");
const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");

// The create-next-app starter page on "/" is replaced in Phase 2A (docs/11-HOMEPAGE.md §10).
// Until then it is the only file the source checks below skip.
const REPLACED_IN_PHASE_2A = ["src/app/(site)/page.tsx"];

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

/** CSS color-mix(in srgb, <hex> <keep>%, black|white), as globals.css makes the hovers. */
function mix(hex: string, keep: number, other: "black" | "white"): string {
  const toward = other === "black" ? 0 : 255;
  return (
    "#" +
    [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16))
      .map((v) => Math.round(v * keep + toward * (1 - keep)))
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

/** The hovers globals.css makes from the base colors (DESIGN.md §7), in each mode. */
function hovers(p: Palette, mode: Mode): Palette {
  return {
    "--action-hover": mix(p["--color-action"], 0.92, mode === "light" ? "black" : "white"),
    "--lime-hover": mix(p["--color-lime"], 0.94, "white"),
  };
}

// ---------------------------------------------------------------------------------------

describe("design tokens: globals.css matches DESIGN.md", () => {
  it("reads every token of DESIGN.md §3 and the eight chart series of §10", () => {
    // §3: 15 brand and surface tokens, 8 text and line tokens, 8 state tokens; §10: 8 series.
    expect(Object.keys(fromDesign.light)).toHaveLength(42);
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
    // --focus-on-dark is DESIGN.md §3's "on --bg-dark and --bg-topbar the ring is #FFFFFF".
    const extra = Object.keys(fromCss.light).filter((t) => !(t in fromDesign.light));
    expect(extra).toEqual(["--focus-on-dark"]);
    expect(fromCss.light["--focus-on-dark"]).toBe("#ffffff");
  });

  it("keeps the radius and shadow of DESIGN.md §6", () => {
    // Values are compared without spaces and leading zeros: "rgba(10,63,82,.14)" = "rgba(10, 63, 82, 0.14)".
    const norm = (v: string) => v.replace(/\s+/g, "").replace(/(^|[^\d])0\./g, "$1.");
    const rows = section("## 6. Radius and shadow", "Ordinary cards")
      .split("\n")
      .filter((l) => l.startsWith("| `--"));
    expect(rows).toHaveLength(6);
    for (const line of rows) {
      const [tokenCell, valueCell] = cells(line);
      const token = /`(--[a-z-]+)`/.exec(tokenCell)![1];
      const [light, dark] = [...valueCell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      const value = light ?? valueCell;
      const inCss = (selector: string) => {
        const start = css.indexOf(`${selector} {`);
        const block = css.slice(start, css.indexOf("\n}", start));
        return new RegExp(`${token}: ([^;]+);`).exec(block)?.[1];
      };
      expect({ token, value: norm(inCss(":root") ?? "") }).toEqual({ token, value: norm(value) });
      if (dark) expect({ token, dark: norm(inCss(".dark") ?? "") }).toEqual({ token, dark: norm(dark) });
    }
  });

  it("makes the hovers of DESIGN.md §7 from the base colors", () => {
    // Primary: 8% darker in light mode, 8% lighter in dark mode; lime on the band: 6% lighter.
    // The contrast checks below compute the same mixes (hovers()).
    const block = (selector: string) => css.slice(css.indexOf(`${selector} {`), css.indexOf("\n}", css.indexOf(`${selector} {`)));
    expect(block(":root")).toContain("--action-hover: color-mix(in srgb, var(--color-action) 92%, black);");
    expect(block(".dark")).toContain("--action-hover: color-mix(in srgb, var(--color-action) 92%, white);");
    expect(block(":root")).toContain("--lime-hover: color-mix(in srgb, var(--color-lime) 94%, white);");
  });

  it("has no token of version 1 left", () => {
    for (const gone of ["--color-accent", "--accent-text", "--on-primary", "--radius-arch", "--radius:", "--shadow:", "--font-heading"]) {
      expect({ gone, found: css.includes(gone) }).toEqual({ gone, found: false });
    }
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
      ["--bg-page", "--bg-surface", "--bg-muted", "--bg-header"].map((b): [string, string, number] => [t, b, TEXT]),
    ),
    ...["--bg-page", "--bg-surface", "--bg-muted", "--bg-header"].map((b): [string, string, number] => ["--color-primary", b, TEXT]), // links, labels, numerals, outline button, the current menu link
    ["--on-action", "--color-action", TEXT], // primary button, admitted badge
    ["--on-action", "--action-hover", TEXT],
    ["--on-selected", "--color-selected", TEXT], // active tab, checked box
    ["--on-lime", "--color-lime", TEXT], // lime button, rank chip, the current language
    ["--on-lime", "--lime-hover", TEXT],
    ["--text-inverse", "--bg-dark", TEXT],
    ["--text-inverse", "--bg-topbar", TEXT],
    ["--text-inverse-muted", "--bg-dark", TEXT],
    ["--text-inverse-muted", "--bg-topbar", TEXT],
    ["--color-lime", "--bg-dark", TEXT], // section label and hero figures on the band
    ["--color-cyan", "--bg-dark", UI], // the thin arc
    ["--text-inverse", "--color-video", UI], // the play button's triangle
    ["--text-inverse", "--brand-youtube", TEXT], // the YouTube social card
    ["--text-inverse", "--brand-facebook", TEXT], // the Facebook social card
    ["--color-selected", "--bg-surface", UI], // checked box and radio against the card
    ["--field-border", "--bg-surface", UI], // field boundary
    ["--focus", "--bg-page", UI],
    ["--focus", "--bg-surface", UI],
    ["--focus-on-dark", "--bg-dark", UI],
    ["--focus-on-dark", "--bg-topbar", UI],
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
      const p = { ...fromCss[mode], ...hovers(fromCss[mode], mode) };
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
  .filter((f) => /\.(tsx?|css)$/.test(f) && !REPLACED_IN_PHASE_2A.includes(f));

const read = (f: string) => readFileSync(path.join(root, f), "utf8");

/** The <html> and <body> of every root layout, one per language (docs/11-HOMEPAGE.md §2). */
const ROOT_DOCUMENT = "src/components/layout/root-document.tsx";
/** Email HTML and PDFs cannot read CSS variables; their values are checked against globals.css below. */
const PRINT_COLORS = "src/lib/print-colors.ts";

describe("values stay in globals.css", () => {
  it("finds the source files", () => {
    expect(sourceFiles).toContain("src/app/globals.css");
    expect(sourceFiles.length).toBeGreaterThan(30);
  });

  it("has no hex color anywhere in src/ but globals.css", () => {
    // Recharts draws its default grid lines with stroke="#ccc"/"#fff"; chart.tsx selects those
    // elements by that attribute to recolor them, which is not a color of ours.
    const recharts = /\[stroke='#(?:ccc|fff)'\]/g;
    // The theme-color <meta> of the root layouts (root-document.tsx) cannot read a CSS variable;
    // its two values are checked against --bg-page in the next test.
    const themeColor = /color: "#[0-9a-f]{6}" \}/g;
    const strip = (f: string) => {
      const text = read(f).replace(recharts, "");
      return f === ROOT_DOCUMENT ? text.replace(themeColor, "") : text;
    };
    const found = sourceFiles
      .filter((f) => f !== "src/app/globals.css" && f !== PRINT_COLORS)
      .flatMap((f) => [...strip(f).matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => `${f}: ${m[0]}`));
    expect(found).toEqual([]);
  });

  it("gives emails and PDFs exactly the light values of their tokens", () => {
    const css = read("src/app/globals.css");
    const light = css.slice(css.indexOf("\n:root {"), css.indexOf("\n.dark {"));
    const pairs = [...read(PRINT_COLORS).matchAll(/^\s+\w+: "(#[0-9a-f]{6})", \/\/ (--[a-z-]+)$/gm)];
    expect(pairs.length).toBeGreaterThanOrEqual(15);
    // Every line of the object is a checked pair: nothing else carries a color.
    expect([...read(PRINT_COLORS).matchAll(/#[0-9a-fA-F]{3,8}\b/g)]).toHaveLength(pairs.length);
    for (const [, hex, token] of pairs) {
      const value = light.match(new RegExp(`${token}: (#[0-9a-f]{6});`))?.[1];
      expect(value, token).toBe(hex);
    }
  });

  it("gives the browser bar the page background, light and dark", () => {
    const layout = read(ROOT_DOCUMENT);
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
  // restyled to the DESIGN.md tokens before it is used. `primary` stays: DESIGN.md defines it.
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

// ---------------------------------------------------------------------------------------
// Version 2 (DESIGN.md §4, §8; docs/00-PERFORMANCE.md §3)
// ---------------------------------------------------------------------------------------

describe("version 1 of the look is gone", () => {
  it("has no arch, double frame, star pattern or gold in src/", () => {
    const V1 = /\b(?:Arch|DoubleFrame|StarPattern)\b|rounded-arch|star-pattern|decor\/frame|\b(?:text|bg|border|fill|stroke)-accent(?:-[a-z]+)?\b/g;
    const found = sourceFiles.flatMap((f) => (read(f).match(V1) ?? []).map((m) => `${f}: ${m}`));
    expect(found).toEqual([]);
  });
});

describe("fonts load by route (docs/00-PERFORMANCE.md §3)", () => {
  const fontImports = (f: string) =>
    [...read(f).matchAll(/import \{([^}]+)\} from "next\/font\/google"/g)].flatMap((m) =>
      m[1].split(",").map((n) => n.trim()).filter(Boolean),
    );

  it("loads next/font only in src/fonts/", () => {
    const users = sourceFiles.filter((f) => fontImports(f).length > 0).sort();
    expect(users).toEqual(["src/fonts/amiri.ts", "src/fonts/anek-bangla.ts", "src/fonts/arabic-home.ts"]);
  });

  it("gives Anek Bangla to every page: preloaded on Bengali and English, not preloaded on /ar", () => {
    expect(fontImports("src/fonts/anek-bangla.ts")).toEqual(["Anek_Bangla"]);
    const anek = read("src/fonts/anek-bangla.ts");
    expect(anek.match(/preload: false/g)).toHaveLength(1);
    expect(anek.indexOf("preload: false")).toBeGreaterThan(anek.indexOf("export const anekBanglaQuiet"));
    for (const layout of ["src/app/(site)/layout.tsx", "src/app/(en)/layout.tsx", "src/app/(staff)/layout.tsx", "src/app/global-not-found.tsx"]) {
      expect(read(layout), layout).toContain("fonts={[anekBangla.variable]}");
    }
    expect(read("src/app/(ar)/layout.tsx")).toContain("anekBanglaQuiet.variable");
    expect(read("src/app/(ar)/layout.tsx")).not.toContain("anekBangla.variable");
  });

  it("does not preload Amiri or Aref Ruqaa; preloads Noto Naskh Arabic", () => {
    expect(fontImports("src/fonts/amiri.ts")).toEqual(["Amiri"]);
    expect(read("src/fonts/amiri.ts")).toMatch(/preload: false/);
    const home = read("src/fonts/arabic-home.ts");
    expect(fontImports("src/fonts/arabic-home.ts").sort()).toEqual(["Aref_Ruqaa", "Noto_Naskh_Arabic"]);
    expect(home.match(/preload: false/g)).toHaveLength(1);
    expect(home.indexOf("preload: false")).toBeLessThan(home.indexOf("Noto_Naskh_Arabic({"));
  });

  it("names the next/font variables directly outside @theme, never the font tokens", () => {
    // A token such as --font-arabic is resolved on :root, where the variable next/font sets on
    // the /ar layout or an Arabic block does not exist yet: the text would fall back to serif.
    const outsideTheme = css.replace(/@theme[^{]*\{[^}]*\}/g, "");
    expect(outsideTheme).not.toMatch(/var\(--font-arabic(?:-heading|-name)?\)/);
  });

  it("brings the Arabic home faces only to /ar and /dev/components", () => {
    const users = sourceFiles.filter((f) => /from "@\/fonts\/arabic-home"/.test(read(f))).sort();
    expect(users).toEqual(["src/app/(ar)/layout.tsx", "src/app/(staff)/dev/components/page.tsx"]);
  });
});

describe("the radio tabs, filters and the lightbox (DESIGN.md §7)", () => {
  it("never give a panel, group or slide a display utility, which would outrank the hiding rule", () => {
    const panels = sourceFiles
      .map((f) => [f, read(f)] as const)
      .flatMap(([f, text]) =>
        [...text.matchAll(/data-(?:panel|group|mode-panel|slide)=\{[^}]*\}[^>]*?className="([^"]*)"/g)].map((m) => [f, m[1]] as const),
      );
    expect(panels.length).toBeGreaterThan(0);
    for (const [f, classes] of panels) {
      expect(classes.split(/\s+/), f).not.toEqual(
        expect.arrayContaining([expect.stringMatching(/^(?:\w+:)*(?:flex|grid|block|inline-\w+|contents|table)$/)]),
      );
    }
  });
});

describe("the rings (DESIGN.md §8.2)", () => {
  it("mirror only the admission band's rings in right to left, through one class", () => {
    // The hero rings are never mirrored, like the logo; the band's are (owner, 2026-12-12).
    // tests/components/components.test.tsx checks which variant carries the class.
    const rings = read("src/components/decor/rings.tsx");
    expect(rings.match(/rtl:[\w-]+/g)).toEqual(["rtl:-scale-x-100"]);
    expect(rings).not.toMatch(/scaleX|transform=/);
  });
});

describe("one root layout per language (docs/11-HOMEPAGE.md §2)", () => {
  it("sets lang and dir on <html> for each public layout", () => {
    expect(read("src/app/(site)/layout.tsx")).toContain('<RootDocument lang="bn"');
    expect(read("src/app/(en)/layout.tsx")).toContain('<RootDocument lang="en"');
    expect(read("src/app/(ar)/layout.tsx")).toMatch(/<RootDocument\s+lang="ar"/);
    expect(read(ROOT_DOCUMENT)).toContain('dir={lang === "ar" ? "rtl" : "ltr"}');
  });

  it("keeps every public layout static (CLAUDE.md §0)", () => {
    for (const layout of ["src/app/(site)/layout.tsx", "src/app/(en)/layout.tsx", "src/app/(ar)/layout.tsx"]) {
      expect(read(layout), layout).toMatch(/^export const ensureStatic = "navigation";$/m);
    }
  });
});
