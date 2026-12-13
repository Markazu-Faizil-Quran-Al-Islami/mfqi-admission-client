"use server";

// The admission form's Server Action (docs/04-ARCHITECTURE.md → "A family applies";
// docs/06-SECURITY.md → "Public forms and routes"). In order:
//   1. honeypot "website" filled, or sent under 3 seconds after the form appeared → pretend
//      success, store nothing;
//   2. the per-IP limit (6 per 10 minutes; the IP is never stored or logged);
//   3. the Zod schema (src/lib/forms/schema.ts) → field errors;
//   4. Turnstile, verified with Cloudflare;
//   5. the photo: JPEG, at most 400 KB, uploaded as <yy>/<uuid>.jpg;
//   6. submit_application() with the secret key: it checks that registration is open and the
//      department and class, gives the registration number, inserts the row and logs it. On an
//      error the uploaded photo is deleted again.
//   7. after the answer has gone (after()): build the application PDF, send the "registration"
//      email and write email_log. The family does not wait for it, and a failed email leaves the
//      application saved; staff see the failure in the email log and can send it again.
// Logs carry an error code only, never a name, number or address.
import { headers } from "next/headers";
import { after } from "next/server";

import { applicationByToken } from "@/lib/application-data";
import { form, locations } from "@/lib/content";
import { toBn } from "@/lib/digits";
import { allowSubmit } from "@/lib/forms/limits";
import { fieldErrors, makeApplicationSchema } from "@/lib/forms/schema";
import { verifyTurnstile } from "@/lib/forms/turnstile";
import { sendEmail } from "@/lib/mail/send";
import { renderApplicationPdf } from "@/lib/pdf/application";
import { officePhones } from "@/lib/pdf/response";
import { getPublicConfig } from "@/lib/public-config";
import { deletePhoto, isJpeg, PHOTO_MAX_BYTES, uploadPhoto } from "@/lib/storage";
import { secretClient } from "@/lib/supabase/secret";

export type SubmitResult =
  | { status: "ok"; regNo: string; token: string }
  /** The honeypot or the time check caught it: the page behaves as on success. */
  | { status: "ignored" }
  | { status: "invalid"; errors: Record<string, string> }
  | { status: "closed" }
  | { status: "error"; message: string; field?: string };

const MIN_FILL_MS = 3000;
const m = form.messages;
const relations = form.sections.flatMap((s) => s.fields).find((f) => f.column === "guardian_relation")?.options as string[];

const schema = makeApplicationSchema({
  words: {
    required: m.required, date_invalid: m.date_invalid, age_range: m.age_range, birth_reg_no: m.birth_reg_no,
    too_long: m.too_long, email: m.email, pledge: m.pledge, mobile: m.mobile,
  },
  divisions: locations.divisions,
  relations,
});

/** 01777754011 → ০১৭৭৭-৭৫৪০১১ */
const showPhone = (p: string) => toBn(`${p.slice(0, 5)}-${p.slice(5)}`);

export async function submitApplication(data: FormData): Promise<SubmitResult> {
  // 1. Bots
  const website = data.get("website");
  const started = Number(data.get("started_at"));
  if ((typeof website === "string" && website !== "") || !started || Date.now() - started < MIN_FILL_MS) {
    return { status: "ignored" };
  }

  // 2. Per-IP limit
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  if (!allowSubmit(ip)) return { status: "error", message: m.server.rate_limit };

  // 3. The schema
  const values: Record<string, string> = {};
  for (const [key, value] of data.entries()) if (typeof value === "string") values[key] = value;
  const parsed = schema.safeParse(values);
  if (!parsed.success) return { status: "invalid", errors: fieldErrors(parsed.error) };

  // 4. Turnstile
  const token = data.get("cf-turnstile-response");
  if (!(await verifyTurnstile(typeof token === "string" ? token : null))) {
    return { status: "error", message: m.turnstile };
  }

  const supabase = secretClient();
  if (!supabase) return { status: "closed" };

  // 5. The photo
  let photoPath: string | null = null;
  let photoBytes: Uint8Array | null = null;
  const photo = data.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const bytes = new Uint8Array(await photo.arrayBuffer());
    photoBytes = bytes;
    if (bytes.length > PHOTO_MAX_BYTES || !isJpeg(bytes)) {
      return { status: "invalid", errors: { photo: m.photo_type } };
    }
    photoPath = await uploadPhoto(supabase, bytes);
    if (!photoPath) return { status: "error", message: m.server.failed };
  }

  // 6. The database
  const { data: rows, error } = await supabase.rpc("submit_application", {
    p: { ...parsed.data, photo_path: photoPath },
  });
  if (error || !rows?.[0]) {
    if (photoPath) await deletePhoto(supabase, photoPath);
    const message = error?.message ?? "";
    if (message.includes("registration_closed")) return { status: "closed" };
    if (message.includes("class_required")) return { status: "invalid", errors: { class_level_id: m.required } };
    if (message.includes("invalid_class")) return { status: "error", message: m.server.invalid_class, field: "department_id" };
    if (error?.code === "23505") {
      const phones = (await getPublicConfig()).contact_phones.map(showPhone).join(", ");
      return { status: "error", message: m.server.duplicate.replace("{phones}", phones) };
    }
    console.error(`submit_application failed (${error?.code || "no row"})`);
    return { status: "error", message: m.server.failed };
  }

  // 7. The registration email, after the answer has gone.
  const accessToken = rows[0].access_token;
  after(async () => {
    try {
      const app = await applicationByToken(accessToken, supabase);
      if (!app) return;
      const phones = await officePhones();
      const photoBuffer = photoBytes ? Buffer.from(photoBytes) : null;
      await sendEmail({
        kind: "registration",
        application: app,
        extras: { phones },
        supabase,
        attachment: () => renderApplicationPdf(app, { photo: photoBuffer, phones }),
      });
    } catch {
      console.error("registration email could not be prepared");
    }
  });

  return { status: "ok", regNo: rows[0].reg_no, token: accessToken };
}

/** The registration number of an application, by its 64-character access token (the success
 * page, when it was opened without the number in this browser's session). */
export async function findApplication(token: string): Promise<{ regNo: string } | null> {
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const supabase = secretClient();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("application_by_token", { p_token: token });
  if (error || !data || typeof data !== "object" || !("reg_no" in data)) return null;
  return { regNo: String((data as { reg_no: unknown }).reg_no) };
}
