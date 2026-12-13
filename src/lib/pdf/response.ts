// The answer of the two PDF routes (docs/04-ARCHITECTURE.md → "PDFs"): the application by its
// 64-character access token, never by registration number; private, never stored by a cache.
import "server-only";

import { applicationByToken, photoFor, showPhone, type ApplicationRecord } from "@/lib/application-data";
import { getPublicConfig } from "@/lib/public-config";
import { secretClient } from "@/lib/supabase/secret";

const PRIVATE = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

export const notFound = () => new Response("Not found", { status: 404, headers: { ...PRIVATE, "Content-Type": "text/plain; charset=utf-8" } });

/** The office phones as the PDFs and emails print them: "০১৭৭৭-৭৫৪০১১, ০১৬১২-২২২০২৬". */
export async function officePhones(): Promise<string> {
  return (await getPublicConfig()).contact_phones.map(showPhone).join(", ");
}

export async function pdfResponse(
  token: string,
  filename: (a: ApplicationRecord) => string,
  render: (a: ApplicationRecord, opts: { photo: Buffer | null; phones: string }) => Promise<Buffer>,
  allowed: (a: ApplicationRecord) => boolean = () => true,
): Promise<Response> {
  const supabase = secretClient();
  const app = await applicationByToken(token, supabase);
  if (!app || !allowed(app)) return notFound();
  const [photo, phones] = await Promise.all([photoFor(app.photo_path, supabase), officePhones()]);
  const body = await render(app, { photo, phones });
  return new Response(new Uint8Array(body), {
    headers: {
      ...PRIVATE,
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename(app)}"`,
      "Content-Length": String(body.length),
    },
  });
}
