import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

// globals.css names sizes with Tailwind's size names and colors with plain names, so the
// default `cn` rules merge them right. These are the merges the components rely on.
describe("cn with the DESIGN.md names", () => {
  it("keeps a font size and a text color together", () => {
    expect(cn("text-sm text-body")).toBe("text-sm text-body");
    expect(cn("text-md font-medium text-heading")).toBe("text-md font-medium text-heading");
    expect(cn("text-9xl text-heading")).toBe("text-9xl text-heading");
    expect(cn("text-8xl", "text-lg")).toBe("text-lg");
  });

  it("lets a later size or color win", () => {
    expect(cn("text-sm", "text-lg")).toBe("text-lg");
    expect(cn("text-md", "text-base")).toBe("text-base");
    expect(cn("text-body", "text-muted")).toBe("text-muted");
    expect(cn("text-heading", "text-on-action")).toBe("text-on-action");
    expect(cn("bg-surface", "bg-surface-muted")).toBe("bg-surface-muted");
    expect(cn("border-field", "border-error")).toBe("border-error");
  });

  it("keeps border width and border color apart", () => {
    expect(cn("border border-line", "border-field")).toBe("border border-field");
  });

  it("merges the radius and shadow names", () => {
    expect(cn("rounded-sm", "rounded-md")).toBe("rounded-md");
    expect(cn("rounded-md", "rounded-lg")).toBe("rounded-lg");
    expect(cn("rounded-lg", "rounded-full")).toBe("rounded-full");
    expect(cn("shadow-lg", "shadow-none")).toBe("shadow-none");
  });

  it("keeps a font family and a font weight together", () => {
    expect(cn("font-arabic-heading font-bold")).toBe("font-arabic-heading font-bold");
    expect(cn("font-sans", "font-arabic")).toBe("font-arabic");
  });
});
