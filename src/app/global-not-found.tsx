import type { Metadata } from "next";

import { baseMetadata, RootDocument } from "@/components/layout/root-document";
import { buttonVariants } from "@/components/ui/button-variants";
import { anekBangla } from "@/fonts/anek-bangla";
import { home, ui } from "@/lib/content";

export { viewport } from "@/components/layout/root-document";

export const metadata: Metadata = {
  ...baseMetadata,
  title: ui.not_found.text,
  robots: { index: false, follow: false },
};

// The 404 of every URL that no route matches. The app has one root layout per language, so
// there is no single layout to render it in; Next.js 16's way for that is this file, behind
// experimental.globalNotFound (next.config.ts). Bengali, like every page but the home pages.
export default function GlobalNotFound() {
  return (
    <RootDocument lang="bn" fonts={[anekBangla.variable]}>
      <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-24 text-center">
        <h1>{ui.not_found.text}</h1>
        {/* A plain link: going from here to / changes the root layout, which is always a full page
            load, and next/link would add its code to the shared chunks of every home page. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={buttonVariants({ variant: "primary" })}>
          {home.bn.nav[0]}
        </a>
      </main>
    </RootDocument>
  );
}
