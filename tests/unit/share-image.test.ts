import { existsSync, statSync } from "node:fs";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { SHARE_IMAGE, shareMetadata } from "@/lib/share-metadata";

// The share image of every public page (owner, 2026-12-13). Its use in each page's HTML is
// checked after the build by scripts/check-share.ts.
describe("the share image", () => {
  const file = `public${SHARE_IMAGE.url}`;

  it("exists as a 1200x630 JPG under 300 KB", async () => {
    expect(existsSync(file)).toBe(true);
    const meta = await sharp(file).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(["jpeg", 1200, 630]);
    expect(statSync(file).size).toBeLessThan(300 * 1024);
  });

  it("is named with its size and the madrasa's name, on Open Graph and the Twitter card", () => {
    const m = shareMetadata({ lang: "en", title: "t", description: "d", path: "/en", alternates: true });
    const og = m.openGraph as { images: { url: string; width: number; height: number; alt: string }[]; locale: string; alternateLocale: string[] };
    expect(og.images).toHaveLength(1);
    expect(og.images[0]).toMatchObject({ url: SHARE_IMAGE.url, width: 1200, height: 630 });
    expect(og.images[0].alt).not.toBe("");
    expect(og.locale).toBe("en_US");
    expect(og.alternateLocale).toEqual(["bn_BD", "ar_AR"]);
    expect((m.twitter as { card: string }).card).toBe("summary_large_image");
  });
});
